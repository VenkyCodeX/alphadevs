'use strict'

const {MongoClient,ObjectId}=require('mongodb')
const {createHmac,timingSafeEqual}=require('node:crypto')

module.exports.config={api:{bodyParser:false}}

const limitBytes=1024*1024
let clientPromise

function json(res,status,data){
 res.status(status).setHeader('Content-Type','application/json').end(JSON.stringify(data))
}
function rawBody(req){
 return new Promise((resolve,reject)=>{
  const chunks=[];let size=0
  req.on('data',chunk=>{
   size+=chunk.length
   if(size>limitBytes){reject(Object.assign(new Error('payload too large'),{status:413}));req.destroy();return}
   chunks.push(chunk)
  })
  req.on('end',()=>resolve(Buffer.concat(chunks)))
  req.on('error',reject)
 })
}
function digits(value){
 return String(value||'').replace(/\\D/g,'').replace(/^00/,'')
}
function samePhone(a,b){
 const x=digits(a),y=digits(b)
 return !!x&&!!y&&(x===y||(x.length>=10&&y.length>=10&&x.slice(-10)===y.slice(-10)))
}
function messageText(message){
 if(message.type==='text'&&typeof message.text?.body==='string')return message.text.body.trim()
 if(message.type==='button'&&typeof message.button?.text==='string')return message.button.text.trim()
 if(message.type==='interactive'){
  const reply=message.interactive?.button_reply||message.interactive?.list_reply
  if(reply?.title)return reply.title
 }
 return '['+String(message.type||'message')+' received]'
}
function messageTime(message){
 const seconds=Number(message.timestamp)
 return Number.isFinite(seconds)&&seconds>0?new Date(seconds*1000).toISOString():new Date().toISOString()
}
async function db(){
 if(!process.env.MONGO_URI)throw Error('MONGO_URI is not configured')
 clientPromise ||= new MongoClient(process.env.MONGO_URI,{maxPoolSize:5,serverSelectionTimeoutMS:6500}).connect()
 const client=await clientPromise
 return client.db()
}
function validWorkspaceId(){
 return /^[0-9a-f]{24}$/.test(process.env.WHATSAPP_WORKSPACE_ID||'')
}
function signatureMatches(raw,header,secret){
 if(typeof header!=='string'||!/^sha256=[a-f0-9]{64}$/i.test(header)||!secret)return false
 const expected=Buffer.from('sha256='+createHmac('sha256',secret).update(raw).digest('hex'))
 const received=Buffer.from(header)
 return expected.length===received.length&&timingSafeEqual(expected,received)
}
function messages(payload){
 const out=[]
 for(const entry of Array.isArray(payload?.entry)?payload.entry:[])
  for(const change of Array.isArray(entry?.changes)?entry.changes:[])
   for(const message of Array.isArray(change?.value?.messages)?change.value.messages:[])
    out.push({message,value:change.value||{}})
 return out
}
async function saveMessage({message,value,users}){
 const id=typeof message.id==='string'?message.id:''
 if(!id||id.length>200)return {kind:'ignored'}
 const workspace=new ObjectId(process.env.WHATSAPP_WORKSPACE_ID)
 const row=await users.findOne({_id:workspace},{projection:{revision:1,history:1,leads:1}})
 if(!row)return {kind:'workspace'}
 const history=row.history||[]
 if(history.some(item=>item.whatsapp?.messageId===id))return {kind:'duplicate'}
 const lead=(row.leads||[]).find(item=>!item.archived&&samePhone(item.phone,message.from))
 if(!lead)return {kind:'unmatched'}
 if(history.length>=2000)return {kind:'full'}
 const text=messageText(message)
 const at=messageTime(message)
 const item={
  leadId:lead.id,
  channel:'WhatsApp',
  note:text||'[Empty WhatsApp message]',
  by:'Client via WhatsApp',
  at,
  direction:'inbound',
  whatsapp:{
   messageId:id,
   from:digits(message.from),
   type:message.type||'unknown',
   phoneNumberId:value?.metadata?.phone_number_id||''
  }
 }
 const result=await users.updateOne(
  {_id:workspace,revision:row.revision,'leads.id':lead.id},
  {$set:{'leads.$.updated':at},$inc:{revision:1},$push:{history:item}}
 )
 return result.matchedCount?{kind:'saved',leadId:lead.id}:{kind:'retry'}
}
module.exports=async function(req,res){
 res.setHeader('Cache-Control','no-store')
 const verifyToken=process.env.WHATSAPP_VERIFY_TOKEN
 if(req.method==='GET'){
  if(!verifyToken)return res.status(503).send('Webhook is not configured')
  const mode=req.query?.['hub.mode'],token=req.query?.['hub.verify_token'],challenge=req.query?.['hub.challenge']
  if(mode==='subscribe'&&token===verifyToken&&typeof challenge==='string')return res.status(200).send(challenge)
  return res.status(403).send('Forbidden')
 }
 if(req.method!=='POST')return res.status(405).send('Method not allowed')
 if(!process.env.WHATSAPP_APP_SECRET||!validWorkspaceId())return json(res,503,{error:'WhatsApp webhook is not configured'})
 let raw
 try{raw=await rawBody(req)}catch(err){return json(res,err.status||400,{error:'Invalid request'})}
 if(!signatureMatches(raw,req.headers['x-hub-signature-256'],process.env.WHATSAPP_APP_SECRET))return json(res,401,{error:'Invalid signature'})
 let payload
 try{payload=JSON.parse(raw.toString('utf8'))}catch{return json(res,400,{error:'Invalid JSON'})}
 const incoming=messages(payload)
 if(incoming.length>200)return json(res,413,{error:'Too many messages'})
 if(!incoming.length)return json(res,200,{received:true,saved:0})
 try{
  const database=await db(),users=database.collection('crm_accounts')
  if(process.env.WHATSAPP_PHONE_NUMBER_ID){
   const mismatch=incoming.some(({value})=>value?.metadata?.phone_number_id&&value.metadata.phone_number_id!==process.env.WHATSAPP_PHONE_NUMBER_ID)
   if(mismatch)return json(res,403,{error:'Unknown WhatsApp phone number'})
  }
  const counts={saved:0,duplicate:0,unmatched:0,ignored:0,retry:0}
  for(const incomingMessage of incoming){
   const result=await saveMessage({...incomingMessage,users})
   counts[result.kind]=(counts[result.kind]||0)+1
  }
  if(counts.retry)return json(res,500,{received:true,...counts})
  return json(res,200,{received:true,...counts})
 }catch(err){
  clientPromise=null
  return json(res,503,{error:'Temporary webhook storage failure'})
 }
}
