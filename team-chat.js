'use strict'
const maxBytes=3*1024*1024
const pageSize=40
const valid=n=>Number.isSafeInteger(n)&&n>0
const visible={_id:0,room:0,bytes:0}
const summary=m=>({seq:m.seq,by:m.by,text:(m.text||m.file.name).slice(0,160)})
function attachment(file){
 if(!file||typeof file.name!=='string'||!file.name||file.name.length>120||
    /[\\/\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(file.name)||
    typeof file.data!=='string'||file.data.length>4*maxBytes/3)return null
 const bytes=Buffer.from(file.data,'base64')
 if(!bytes.length||bytes.length>maxBytes||bytes.toString('base64')!==file.data)return null
 const prefix=bytes.subarray(0,12).toString('hex')
 const ext=file.name.toLowerCase().split('.').pop()
 const ok={
  jpg:prefix.startsWith('ffd8ff'),jpeg:prefix.startsWith('ffd8ff'),
  png:prefix.startsWith('89504e470d0a1a0a'),webp:prefix.startsWith('52494646')&&prefix.endsWith('57454250'),
  mp4:prefix.slice(8,16)==='66747970',webm:prefix.startsWith('1a45dfa3'),
  pdf:prefix.startsWith('255044462d'),txt:!bytes.includes(0)&&require('node:buffer').isUtf8(bytes)
 }
 if(!file.name.includes('.')||ok[ext]!==true)return null
 return {file:{name:file.name,size:bytes.length},bytes}
}

// Keep room/seq and nonce after removal so retries cannot resurrect a message.
let ready
module.exports=async function chat({db,input,room,sender,members,send,allow}){
 const messages=db.collection('crm_team_messages'),prefs=db.collection('crm_team_preferences')
 const {op,seq}=input,actor=sender.id,readKey=room+':'+actor
 ready||=Promise.all([
  messages.createIndex({room:1,seq:1},{unique:true}),
  messages.createIndex({room:1,visibility:1},{partialFilterExpression:{visibility:{$exists:true}}})
 ]).catch(err=>{ready=null;throw err})
 await ready
 const owner=sender.role==='Owner'&&actor===room
 const shared={room,visibility:{$exists:false}}
 const scope=owner?{room,visibility:{$ne:'gone'}}:shared
 const get=n=>messages.findOne({...shared,seq:n},{projection:visible})
 if(op==='delete'){
  if(!valid(seq))return send(400)
  const filter=owner?{...scope,seq}:{...shared,seq,actor}
  const change=owner?{
   $set:{visibility:'gone'},
   $unset:{text:1,reply:1,file:1,bytes:1,mentions:1,by:1,role:1,actor:1,at:1}
  }:{$set:{visibility:'owner'}}
  const result=await messages.updateOne(filter,change)
  if(!result.matchedCount)return send(404)
  await prefs.updateOne({_id:room,pin:seq},{$set:{pin:0}})
  // Older replies stored a copy of the quoted text. Remove that copy too.
  if(owner)await messages.updateMany({room,'reply.seq':seq},{$unset:{reply:1}})
  return send(200)
 }
 if(op==='file'){
  if(!valid(seq))return send(400)
  const row=await messages.findOne({...scope,seq},{projection:{bytes:1,file:1},promoteBuffers:true})
  if(!row?.file)return send(404)
  if(!(row.bytes instanceof Uint8Array)||row.bytes.byteLength!==row.file.size)return send(503)
  return send(200,{name:row.file.name,data:Buffer.from(row.bytes).toString('base64')})
 }
 if(op==='pin'){
  if(!owner)return send(403)
  if(seq!==0&&(!valid(seq)||!await get(seq)))return send(400)
  await prefs.updateOne({_id:room},{$set:{pin:seq}},{upsert:true})
  return send(200)
 }
 if(op==='read'){
  if(!valid(seq)||!await messages.findOne({...scope,seq},{projection:{_id:1}}))return send(400)
  await prefs.updateOne({_id:readKey},{$max:{seen:seq}},{upsert:true})
  return send(200)
 }
 if(op==='post'){
  const {nonce,reply=0}=input
  if(typeof nonce!=='string'||!/^[a-f0-9-]{36}$/.test(nonce)||typeof input.text!=='string'||input.text.length>3000)return send(400)
  const text=input.text.trim()
  if(!text&&!input.file)return send(400)
  if(!await allow('posts',180))return send(429)
  const _id=readKey+':'+nonce
  const previous=()=>messages.findOne({_id,room},{projection:{seq:1}})
  const existing=await previous()
  if(existing)return send(200,{seq:existing.seq})
  const parent=valid(reply)?await get(reply):null
  if(reply!==0&&!parent)return send(400)
  const upload=input.file?attachment(input.file):null
  if(input.file&&!upload)return send(415)
  if(upload&&!await allow('uploads',10))return send(429)
  const mentions=members.filter(m=>m.id!==actor&&text.includes('@'+m.name)).map(m=>m.id)
  const doc={_id,room,actor,by:sender.name,role:sender.role,text,mentions,reply:parent?{seq:reply}:null,...upload}
  for(let attempt=0;attempt<6;attempt++){
   const last=await messages.findOne({room},{sort:{seq:-1},projection:{seq:1}})
   const next=(last?.seq||0)+1
   try{
    await messages.insertOne({...doc,seq:next,at:new Date()})
    return send(200,{seq:next})
   }catch(err){
    if(err.code!==11000)throw err
    const same=await previous()
    if(same)return send(200,{seq:same.seq})
   }
  }
  return send(409)
 }
 if(op==='badge'){
  const read=await prefs.findOne({_id:readKey})
  const query={...scope,seq:{$gt:read?.seen||0},actor:{$ne:actor}}
  const unread=await messages.countDocuments(query,{limit:100})
  const mention=unread&&await messages.findOne({...query,mentions:actor},{projection:{_id:1}})
  return send(200,{unread,mention:!!mention})
 }
 if(op!=='list')return send(400)
 let {after=0,before=0}=input
 if((after!==0&&!valid(after))||(before!==0&&!valid(before))||(after&&before))return send(400)
 // Invalidate open chat windows even when a deletion produces no new posts.
 const version=(await Promise.all(['owner','gone'].map(visibility=>
  messages.countDocuments({room,visibility})))).join('-')
 const reset=input.version!==undefined&&input.version!==version
 if(reset)after=before=0
 const query={...scope}
 if(after||before)query.seq=after?{$gt:after}:{$lt:before}
 const [page,saved,receipt]=await Promise.all([
  messages.find(query,{projection:visible}).sort({seq:after?1:-1}).limit(pageSize+1).toArray(),
  prefs.findOne({_id:room}),prefs.findOne({_id:readKey})
 ])
 const more=page.length>pageSize
 if(more)page.pop()
 const pin=saved?.pin?await get(saved.pin):null
 // Resolve quotes from visible parents on every read, including legacy messages.
 const rows=pin?[...page,pin]:page
 const ids=[...new Set(rows.flatMap(m=>m.reply?[m.reply.seq]:[]))]
 if(ids.length){
  const parents=await messages.find({...scope,seq:{$in:ids}},{projection:visible}).limit(ids.length).toArray()
  const quotes=new Map(parents.map(m=>[m.seq,summary(m)]))
  for(const m of rows)if(m.reply)m.reply=quotes.get(m.reply.seq)||null
 }
 return send(200,{items:after?page:page.reverse(),more,pin,members,seen:receipt?.seen||0,version,reset})
}
