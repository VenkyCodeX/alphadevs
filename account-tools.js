'use strict'
const {randomBytes,randomInt,createHmac,createHash}=require('node:crypto')
const hashCode=s=>createHash('sha256').update(s).digest('hex')
const configured=()=>!!(process.env.RESEND_API_KEY&&process.env.CRM_MAIL_FROM)
const audit=(event,actor)=>({audit:{$each:[{event,actor,at:new Date()}],$slice:-150}})
async function notify(to,subject,text){
 if(!configured())return false
 try{
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.CRM_MAIL_FROM,to:[to],subject:'AlphaDevs CRM · '+subject,text}),signal:AbortSignal.timeout(4000),redirect:'error'})
  return r.ok
 }catch{return false}
}
const resetDigest=(email,code)=>createHmac('sha256',process.env.CRM_RESET_SECRET||process.env.RESEND_API_KEY)
 .update(JSON.stringify(['crm:reset:v1',email,code])).digest('hex')
async function issue(users,u,purpose){
 const reset=purpose==='reset', minutes=reset?5:15
 const code=reset?String(randomInt(1000000)).padStart(6,'0'):randomBytes(16).toString('hex')
 const message=purpose==='reset'?'Reset your password':'Verify your email'
 const result=await users.updateOne({_id:u._id},{$set:{...(reset?{resetAttempts:0}:{}),[purpose+'Key']:reset?resetDigest(u.email,code):hashCode(code),[purpose+'Until']:new Date(Date.now()+minutes*60000)}})
 if(!result.matchedCount)return false
 return notify(u.email,message,message+' with this single-use code. It expires in '+minutes+' minutes.\n\n'+code+'\n\nEnter it only in AlphaDevs CRM. If you did not request this, ignore this email.')
}
const parts=['rows','leads','records','history','expenses','tasks','plans','shifts','delivery']
async function securityActions(ctx){
 const {users,limits,snapshots,input,session,send,allowed,setCookie}=ctx
 const {action,workspaceId,revision}=input
 const actor=String(session.owner)
 if(workspaceId!==actor)return send(403)
 const u=await users.findOne({_id:session.owner})
 if(!u)return send(401)
 const query={_id:u._id},verified=!!(u.verified||u.googleId)
 if(action==='security'){
  const list=await snapshots.find({owner:actor,expires:{$gt:new Date()}},{projection:{at:1,reason:1,revision:1}}).sort({at:-1}).limit(20).toArray()
  return send(200,{email:u.email,mail:configured(),verified,audit:(u.audit||[]).slice().reverse(),list:list.map(x=>({id:x._id,at:x.at,reason:x.reason,revision:x.revision}))})
 }
 if(action==='endSessions'){
  await users.updateOne(query,{$set:{sessionKey:randomBytes(24).toString('hex')},$push:audit('All sessions closed',u.person)})
  setCookie('');return send(200)
 }
 if(action==='sendCode'){
  if(verified)return send(409)
  if(!configured())return send(503)
  if(!await allowed(limits,'verify:'+actor,3))return send(429)
  return send(await issue(users,u,'verify')?200:503)
 }
 if(action==='confirmCode'){
  if(typeof input.code!=='string'||!/^[a-f0-9]{32}$/.test(input.code))return send(400)
  if(!await allowed(limits,'confirm:'+actor,10))return send(429)
  const result=await users.updateOne({...query,verifyKey:hashCode(input.code),verifyUntil:{$gt:new Date()}},{$set:{verified:true},$unset:{verifyKey:'',verifyUntil:''},$push:audit('Email verified',u.person)})
  return send(result.matchedCount?200:400)
 }
 if(revision!==u.revision||!Number.isSafeInteger(revision))return send(409)
 if(!await allowed(limits,'backup:'+actor,8))return send(429)
 const restore=action==='restoreSnapshot'
 let backup
 if(restore){
  if(typeof input.id!=='string'||input.confirm!=='RESTORE')return send(400)
  backup=await snapshots.findOne({_id:input.id,owner:actor,expires:{$gt:new Date()}})
  if(!backup)return send(404)
 }
 const at=new Date(),reason=restore?'Before restore':'Manual backup'
 const data=Object.fromEntries(parts.filter(k=>u[k]!==undefined).map(k=>[k,u[k]]))
 await snapshots.insertOne({_id:randomBytes(16).toString('hex'),owner:actor,reason,at,revision,data,expires:new Date(Date.now()+30*86400000)})
 if(!restore){
  await users.updateOne(query,{$push:audit('Backup created',u.person)})
  return send(200)
 }
 const fields=Object.fromEntries(parts.map(k=>[k,backup.data[k]||[]]))
 if(!backup.data.leads)delete fields.leads
 fields.delivery=fields.delivery.map(x=>({...x,account:''}))
 const members=new Set((u.team||[]).map(m=>m.id))
 for(const l of fields.leads||[])if(!members.has(l.assignee))l.assignee=''
 const update={$set:fields,$inc:{revision:1},$push:audit('Restored revision '+backup.revision,u.person)}
 if(!fields.leads)update.$unset={leads:''}
 const result=await users.updateOne({...query,revision},update)
 if(!result.matchedCount)return send(409)
 if(verified)await notify(u.email,'Workspace restored','Your workspace was restored to revision '+backup.revision+'. A pre-restore backup is available in Security. Check your recent activity if you did not request this.')
 return send(200)
}
module.exports={resetDigest,audit,configured,notify,issue,hashCode,securityActions}
