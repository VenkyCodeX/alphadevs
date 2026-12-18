const {MongoClient}=require('mongodb')
const {createHash,randomUUID}=require('node:crypto')
const env=process.env,min=60000,day=86400000
const services=['Web development','AI & automation','Digital marketing','Local growth','Creative design','AI calling & CRM','Help me decide']
let pending
async function connect(){
 const client=new MongoClient(env.MONGO_URI,{maxPoolSize:4,serverSelectionTimeoutMS:5500})
 try{
  await client.connect()
  const db=client.db(),meetings=db.collection('meeting_requests'),limits=db.collection('crm_limits')
  await meetings.createIndex({slot:1},{unique:true})
  await limits.createIndex({expires:1},{expireAfterSeconds:0})
  return {meetings,limits}
 }catch(e){await client.close();throw e}
}
function schedule(){
 const now=Date.now(),today=Math.floor((now+330*min)/day)*day,slots=[]
 for(let d=today;d<today+30*day;d+=day){
  if(!new Date(d).getUTCDay())continue
  for(let t=600;t<1080;t+=30){
   const start=d+(t-330)*min
   if(start>now+60*min)slots.push(start)
  }
 }
 return slots
}
const iso=t=>new Date(t).toISOString()
function google(){
 if(!env.MEETING_REFRESH_TOKEN)return null
 const {OAuth2Client}=require('google-auth-library')
 const auth=new OAuth2Client(env.MEETING_CLIENT_ID,env.MEETING_CLIENT_SECRET)
 auth.setCredentials({refresh_token:env.MEETING_REFRESH_TOKEN})
 const post=async(path,data)=>(await auth.request({method:'POST',url:'https://www.googleapis.com/calendar/v3/'+path,data,timeout:7000,retry:false})).data
 return {
  async busy(slots){
   const result=await post('freeBusy',{timeMin:iso(slots[0]),timeMax:iso(slots.at(-1)+20*min),items:[{id:'primary'}]})
   const calendar=result.calendars.primary
   if(calendar.errors?.length||!Array.isArray(calendar.busy))throw Error()
   return calendar.busy.map(x=>[Date.parse(x.start),Date.parse(x.end)])
  },
  async invite(row){
   const at=t=>({dateTime:iso(t),timeZone:'Asia/Kolkata'})
   return post('calendars/primary/events?conferenceDataVersion=1&sendUpdates=all',{
    id:row.reference,summary:'AlphaDevs • '+row.service,start:at(row.slot),end:at(row.slot+20*min),
    attendees:[{email:row.email}],guestsCanInviteOthers:false,visibility:'private',
    conferenceData:{createRequest:{requestId:row.reference,conferenceSolutionKey:{type:'hangoutsMeet'}}},
    reminders:{useDefault:false,overrides:[{method:'popup',minutes:15}]}
   })
  }
 }
}
async function updates(row){
 const url=new URL(env.MEETING_WORKFLOW_URL)
 if(url.protocol!=='https:')throw Error()
 const response=await fetch(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),
 headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.MEETING_WORKFLOW_TOKEN},
 body:JSON.stringify({reference:row.reference,email:row.email,name:row.person,whatsapp:row.wa?row.phone:null,
 status:row.status,start:iso(row.slot),remindAt:row.status==='confirmed'?iso(row.slot-30*min):null,meet:row.meet})})
 if(!response.ok)throw Error()
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private,no-store')
 const send=(status,data={})=>res.status(status).json(data)
 const post=req.method==='POST'
 if(!post&&req.method!=='GET')return send(405)
 const input=req.body||{}
 if(post&&(req.headers.origin!=='https://'+req.headers.host||req.headers['x-alphadevs']!=='meeting'||!/^application\/json\b/i.test(req.headers['content-type']||'')))return send(403)
 const slots=schedule(),slot=input.slot
 if(post){
  if(!slots.includes(slot))return send(409)
  if(!services.includes(input.service)||!['person','business','email','phone'].every((key,i)=>typeof input[key]==='string'&&input[key].trim()&&input[key].length<=[60,80,150,20][i]&&!/[\r\n]/.test(input[key]))||
   !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)||!/^\+?[0-9]{8,15}$/.test(input.phone.replaceAll(' ','')))return send(400)
 }
 if(!env.MONGO_URI)return send(503)
 try{
  pending ||= connect().catch(e=>{pending=null;throw e})
  const {meetings,limits}=await pending
  const calendar=google(),wa=!!(env.MEETING_WORKFLOW_URL&&env.MEETING_WORKFLOW_TOKEN)
  if(post||calendar){
   const bucket=Math.floor(Date.now()/3600000)
   const id=createHash('sha256').update(['meet',req.method,req.headers['x-real-ip']||req.socket?.remoteAddress,bucket].join('|')).digest('hex')
   const limit=await limits.findOneAndUpdate({_id:id},{$inc:{count:1},$setOnInsert:{expires:new Date((bucket+1)*3600000)}},{upsert:true,returnDocument:'after'})
   if(limit.count>(post?5:100))return send(429)
  }
  const busy=calendar?await calendar.busy(post?[slot]:slots):[]
  const free=t=>!busy.some(([a,b])=>t<b&&t+20*min>a)
  if(!post){
   const taken=new Set(await meetings.distinct('slot',{slot:{$gte:slots[0]}}))
   return send(200,{slots:slots.filter(t=>free(t)&&!taken.has(t)),services,instant:!!calendar,wa})
  }
  if(!free(slot)||!!input.instant!==!!calendar)return send(409)
  const row={reference:randomUUID().replaceAll('-',''),slot,service:input.service,person:input.person.trim(),business:input.business.trim(),email:input.email.trim().toLowerCase(),phone:input.phone.replaceAll(' ',''),wa:wa&&input.wa==='on',created:new Date(),status:'requested',source:'Website'}
  try{await meetings.insertOne(row)}catch(e){if(e.code===11000)return send(409);throw e}
  if(calendar){
   try{
    const event=await calendar.invite(row)
    if(event.status==='confirmed'){
     row.meet=event.hangoutLink||null
     row.status='confirmed'
     await meetings.updateOne({reference:row.reference},{$set:{status:row.status,meet:row.meet}})
    }
   }catch{console.warn('Meeting needs calendar review',row.reference)}
  }
  if(wa)try{await updates(row)}catch{console.warn('Meeting workflow failed',row.reference)}
  return send(201,{status:row.status,reference:row.reference.slice(0,8)})
 }catch{return send(503)}
}