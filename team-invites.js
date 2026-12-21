'use strict'
const {createHash,randomBytes}=require('node:crypto')
const roles=new Set(['Sales','Viewer','Manager'])
const hash=t=>createHash('sha256').update(t).digest('hex')
const normalize=v=>typeof v==='string'?v.trim().toLowerCase():''
const validEmail=e=>e.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
const ticketPattern=/^[A-Za-z0-9_-]{43}$/
const idPattern=/^[0-9a-f]{32}$/
const expiryMs=24*60*60*1000
const cap=50
function visibleInvites(list,now=new Date()){
 return (list||[]).filter(x=>x.expires>now).map(({id,email,role,expires})=>({id,email,role,expires}))
}
function inviteLink(token,staging,previewHost){
 if(!staging)return 'https://www.alphadevs.in/team-invite.html#'+token
 if(typeof previewHost!=='string'||!/^[-a-z0-9]+\.vercel\.app$/i.test(previewHost))return null
 return 'https://'+previewHost+'/team-invite.html#'+token
}

async function teamInviteActions({users,limits,input,session,identity,send,allowed,notify,configured,audit,staging,previewHost,now=()=>new Date()}){
 const actor=String(session.owner), action=input.action
 const noMatch=()=>send(404,{code:'INVITE_UNAVAILABLE'})
 if(action==='teamInviteAccept'){
  if(typeof input.token!=='string'||!ticketPattern.test(input.token))return noMatch()
  if(!await allowed(limits,'team-invite-accept:'+actor,20))return send(429)
  const email=normalize(identity.email)
  if(!validEmail(email))return noMatch()
  const digest=hash(input.token)
  const conditions={digest,email,expires:{$gt:now()}}
  const owner=await users.findOne({teamInvites:{$elemMatch:conditions}},{projection:{teamInvites:1,team:1,revision:1}})
  if(!owner||String(owner._id)===actor)return noMatch()
  const entry=(owner.teamInvites||[]).find(x=>x.digest===digest&&x.email===email&&x.expires>now())
  if(!entry||!roles.has(entry.role))return noMatch()
  if(!identity.verified&&!identity.googleId)return send(403,{code:'VERIFY_INVITE_EMAIL',workspaceId:actor})
  const team=owner.team||[]
  if(team.some(m=>m.id===actor)||team.length>=cap)return send(409,{code:'ALREADY_MEMBER_OR_FULL'})
  const result=await users.updateOne(
   {_id:owner._id,revision:owner.revision,'team.id':{$ne:actor},teamInvites:{$elemMatch:{...conditions,expires:{$gt:now()}}}},
   {$set:{team:[...team,{id:actor,email,name:identity.person,role:entry.role}],teamInvites:owner.teamInvites.filter(x=>x.id!==entry.id)},
    $inc:{revision:1},$push:audit('Team invitation accepted',identity.person)})
  return result.matchedCount?send(200,{workspaceId:String(owner._id)}):send(409,{code:'INVITE_CHANGED'})
 }
 if(input.workspaceId!==actor)return send(403)
 const owner=await users.findOne({_id:session.owner},{projection:{business:1,person:1,team:1,teamInvites:1,revision:1}})
 if(!owner)return send(401)
 if(!Number.isSafeInteger(input.revision)||input.revision!==owner.revision)return send(409)
 const filter={_id:session.owner,revision:owner.revision}
 const existing=(owner.teamInvites||[]).filter(x=>x.expires>now())
 if(action==='teamInviteRevoke'){
  if(typeof input.inviteId!=='string'||!idPattern.test(input.inviteId))return send(400)
  if(!existing.some(x=>x.id===input.inviteId))return noMatch()
  const next=existing.filter(x=>x.id!==input.inviteId)
  const result=await users.updateOne(filter,{$set:{teamInvites:next},$inc:{revision:1},$push:audit('Team invitation revoked',owner.person)})
  return result.matchedCount?send(200,{invites:visibleInvites(next,now()),revision:owner.revision+1}):send(409)
 }
 if(action!=='teamInviteCreate')return send(400)
 const email=normalize(input.email),role=input.role, team=owner.team||[]
 if(!validEmail(email)||!roles.has(role)||email===normalize(identity.email))return send(400)
 if(team.length>=cap||team.some(m=>normalize(m.email)===email))return send(409,{code:'ALREADY_MEMBER_OR_FULL'})
 const prior=existing.filter(x=>x.email!==email)
 if(prior.length>=cap)return send(409,{code:'INVITE_LIMIT'})
 if(!await allowed(limits,'team-invite-create:'+actor,12))return send(429)
 if(!staging&&!configured())return send(503,{code:'INVITE_EMAIL_UNAVAILABLE'})
 const token=randomBytes(32).toString('base64url'),url=inviteLink(token,staging,previewHost)
 if(!url)return send(503,{code:'INVITE_PREVIEW_UNAVAILABLE'})
 const entry={id:randomBytes(16).toString('hex'),digest:hash(token),email,role,expires:new Date(+now()+expiryMs)}
 const next=[...prior,entry]
 const result=await users.updateOne(filter,{$set:{teamInvites:next},$inc:{revision:1},$push:audit('Team invitation created',owner.person)})
 if(!result.matchedCount)return send(409)
 if(!staging&&!await notify(email,'Workspace invitation',[
  'You have been invited to join '+owner.business+' as '+role+'.',
  'Use this link within 24 hours and sign in with this email address:',url,
  'If you did not expect an invitation, you can ignore this message.'
 ].join('\n\n'))){
  await users.updateOne({_id:session.owner,'teamInvites.id':entry.id},{$pull:{teamInvites:{id:entry.id}},$inc:{revision:1},$push:audit('Undelivered invitation revoked',owner.person)})
  return send(503,{code:'INVITE_DELIVERY_UNCONFIRMED'})
 }
 return send(200,{invites:visibleInvites(next,now()),revision:owner.revision+1,...(staging?{testLink:url}:{emailSent:true})})
}
module.exports={teamInviteActions,visibleInvites,inviteLink}
