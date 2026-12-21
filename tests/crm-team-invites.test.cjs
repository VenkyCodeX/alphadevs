const test=require('node:test')
const assert=require('node:assert/strict')
const {teamInviteActions,visibleInvites,inviteLink}=require('../team-invites')
const ownerId='200000000000000000000001',salesId='200000000000000000000002'
const to='synthetic-sales@example.invalid', from='owner@example.invalid'
const copy=structuredClone
function fixture(overrides={}){
 const owner={_id:ownerId,business:'Fictional Team',person:'Fixture Owner',team:[],teamInvites:[],revision:0}
 let stamp=Date.parse('2026-12-21T09:00:00Z')
 let writes=0,mails=[]
 const matches=(q)=>{
  if(q._id&&owner._id!==q._id)return false
  if(q.revision!==undefined&&owner.revision!==q.revision)return false
  if(q['team.id']&&owner.team.some(m=>m.id===q['team.id'].$ne))return false
  if(q['teamInvites.id']&&!owner.teamInvites.some(i=>i.id===q['teamInvites.id']))return false
  const elem=q.teamInvites?.$elemMatch
  if(elem&&!owner.teamInvites.some(i=>i.digest===elem.digest&&i.email===elem.email&&i.expires>elem.expires.$gt))return false
  return true
 }
 const users={
  findOne:async q=>matches(q)?copy(owner):null,
  updateOne:async(q,u)=>{
   if(!matches(q))return {matchedCount:0}
   writes++
   if(u.$set)Object.assign(owner,copy(u.$set))
   if(u.$pull)owner.teamInvites=owner.teamInvites.filter(i=>i.id!==u.$pull.teamInvites.id)
   if(u.$inc)owner.revision+=u.$inc.revision
   return {matchedCount:1}
  }
 }
 function invoke(input,id=ownerId,identity={},opts={}){
  return teamInviteActions({users,input,session:{owner:id},identity:{email:id===ownerId?from:to,person:'Fictional Staff',verified:true,...identity},
   send:(status,data)=>({status,data}),allowed:async()=>true,configured:()=>true,now:()=>new Date(stamp),
   notify:async(...args)=>{mails.push(args);return true},audit:()=>({audit:{}}),
   staging:true,previewHost:'fixture-team.vercel.app',...overrides,...opts})
 }
 const create=(opts={},more={})=>invoke({action:'teamInviteCreate',workspaceId:ownerId,revision:owner.revision,email:to,role:'Sales',...opts},ownerId,{},more)
 const accept=(token,identity={})=>invoke({action:'teamInviteAccept',token},salesId,identity)
 return {owner,invoke,create,accept,mails,forward:ms=>{stamp+=ms},writes:()=>writes}
}
function split(r){return r.data.testLink.split('#')[1]}
test('preview saves only a digest, lists safe metadata and sends no email',async()=>{
 const f=fixture();const r=await f.create({email:to.toUpperCase()})
 assert.equal(r.status,200);assert.equal(r.data.invites[0].email,to)
 assert.equal(f.mails.length,0);assert.match(split(r),/^[A-Za-z0-9_-]{43}$/)
 assert.equal(f.owner.teamInvites[0].digest.length,64)
 assert.equal(JSON.stringify(f.owner).includes(split(r)),false)
 assert.deepEqual(Object.keys(r.data.invites[0]).sort(),['email','expires','id','role'])
})
test('an existing verified employee joins using the role in the invitation',async()=>{
 const f=fixture();const t=split(await f.create({role:'Viewer'}))
 assert.deepEqual(await f.accept(t),{status:200,data:{workspaceId:ownerId}})
 assert.deepEqual(f.owner.team.map(({id,role})=>({id,role})),[{id:salesId,role:'Viewer'}])
 assert.equal(f.owner.teamInvites.length,0)
 assert.equal((await f.accept(t)).status,404)
})
test('wrong mailbox and unverified identity cannot acquire workspace access',async()=>{
 const f=fixture();const t=split(await f.create())
 assert.equal((await f.accept(t,{email:'wrong@example.invalid'})).status,404)
 assert.equal((await f.accept(t,{verified:false})).data.code,'VERIFY_INVITE_EMAIL')
 assert.equal(f.owner.team.length,0);assert.equal(f.owner.teamInvites.length,1)
})
test('verified Google identity can accept without separate CRM verification',async()=>{
 const f=fixture();const t=split(await f.create())
 assert.equal((await f.accept(t,{verified:false,googleId:'fixture-google-id'})).status,200)
})
test('wrong token or expired token cannot be accepted',async()=>{
 const f=fixture();const t=split(await f.create())
 assert.equal((await f.accept('a'.repeat(43))).status,404)
 f.forward(24*60*60*1000)
 assert.equal((await f.accept(t)).status,404)
 assert.deepEqual(visibleInvites(f.owner.teamInvites,new Date('2026-12-23')),[])
})
test('non-owner cannot create or revoke invitations in the company',async()=>{
 const f=fixture()
 for(const action of ['teamInviteCreate','teamInviteRevoke']){
  const res=await f.invoke({action,workspaceId:ownerId,revision:0,email:to,role:'Sales'},salesId)
  assert.equal(res.status,403)
 }
 assert.equal(f.writes(),0)
})
test('stale owner edits, owner email and Owner role are rejected',async()=>{
 const f=fixture()
 assert.equal((await f.create({revision:42})).status,409)
 assert.equal((await f.create({email:from})).status,400)
 assert.equal((await f.create({role:'Owner'})).status,400)
 assert.equal(f.writes(),0)
})
test('revoke invalidates a pending invitation',async()=>{
 const f=fixture();const r=await f.create()
 const result=await f.invoke({action:'teamInviteRevoke',workspaceId:ownerId,revision:f.owner.revision,inviteId:r.data.invites[0].id})
 assert.equal(result.status,200)
 assert.equal((await f.accept(split(r))).status,404)
})
test('issuing a replacement link invalidates the earlier link',async()=>{
 const f=fixture();const old=split(await f.create()), current=split(await f.create())
 assert.equal((await f.accept(old)).status,404)
 assert.equal((await f.accept(current)).status,200)
})
test('concurrent acceptance grants access only once',async()=>{
 const f=fixture();const t=split(await f.create())
 const results=await Promise.all([f.accept(t),f.accept(t)])
 assert.equal(results.filter(x=>x.status===200).length,1)
 assert.equal(f.owner.team.length,1)
})
test('invitations never overwrite an existing team role',async()=>{
 const f=fixture();const t=split(await f.create())
 f.owner.team.push({id:salesId,role:'Viewer',email:to})
 assert.equal((await f.accept(t)).status,409)
 assert.equal(f.owner.team[0].role,'Viewer')
})
test('production email uses a canonical origin and no secret is returned to the inviter',async()=>{
 const f=fixture();const r=await f.create({}, {staging:false,previewHost:'evil.example.invalid'})
 assert.equal(r.data.emailSent,true)
 assert.equal(r.data.testLink,undefined)
 assert.equal(f.mails.length,1)
 assert.equal(f.mails[0][0],to)
 assert.match(f.mails[0][2],/https:\/\/www\.alphadevs\.in\/team-invite\.html#[A-Za-z0-9_-]{43}/)
 assert.equal(inviteLink('t',true,'evil.example.invalid'),null)
})
test('failed delivery revokes the invite and missing config writes nothing',async()=>{
 const f=fixture()
 assert.equal((await f.create({}, {staging:false,configured:()=>false})).status,503)
 assert.equal(f.writes(),0)
 assert.equal((await f.create({}, {staging:false,notify:async()=>false})).status,503)
 assert.equal(f.owner.teamInvites.length,0)
})

function invitationPage(responses,token='b'.repeat(43)){
 const fs=require('node:fs'),vm=require('node:vm')
 const elements=new Map(),storage=new Map(),requests=[],redirects=[]
 const get=id=>{
  if(!elements.has(id))elements.set(id,{id,hidden:true,querySelector:()=>get('verify-submit')})
  return elements.get(id)
 }
 const location={hash:'#'+token,pathname:'/team-invite.html',replace:value=>redirects.push(value)}
 const sandbox={document:{getElementById:get},sessionStorage:{
  getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  location,history:{replaceState(){location.hash=''}},AbortSignal,
  fetch:async(_path,options)=>{
   const request=JSON.parse(options.body);requests.push(request)
   const response=responses.shift()
   assert.equal(request.action,response.action)
   return {status:response.status,json:async()=>response.data||{}}
  }}
 vm.runInNewContext(fs.readFileSync(require.resolve('../team-invite-page.js'),'utf8'),sandbox)
 return {get,location,requests,storage,redirects,ready:()=>new Promise(resolve=>setImmediate(resolve))}
}
test('opening an invite does not grant access; Accept opens the shared workspace and clears the token',async()=>{
 const p=invitationPage([{action:'load',status:200,data:{workspaceId:salesId}},
  {action:'teamInviteAccept',status:200,data:{workspaceId:ownerId}}])
 await p.ready()
 assert.deepEqual(p.requests.map(x=>x.action),['load'])
 assert.equal(p.location.hash,'')
 assert.equal(p.get('accept').hidden,false)
 await p.get('join').onclick()
 assert.deepEqual(p.redirects,['workspace.html?team='+ownerId])
 assert.equal(p.storage.size,0)
})
test('a new invitee can verify their work email before accepting',async()=>{
 const p=invitationPage([{action:'load',status:200,data:{workspaceId:salesId}},
  {action:'teamInviteAccept',status:403,data:{code:'VERIFY_INVITE_EMAIL',workspaceId:salesId}},
  {action:'confirmCode',status:200},
  {action:'teamInviteAccept',status:200,data:{workspaceId:ownerId}}])
 await p.ready();await p.get('join').onclick()
 assert.equal(p.get('verify').hidden,false)
 p.get('code').value='c'.repeat(32)
 p.get('verify').onsubmit({preventDefault(){}});await p.ready()
 assert.equal(p.requests[2].workspaceId,salesId)
 assert.deepEqual(p.redirects,['workspace.html?team='+ownerId])
})
test('a signed-out invitee gets account options without consuming the invitation',async()=>{
 const p=invitationPage([{action:'load',status:401}])
 await p.ready()
 assert.equal(p.get('login').hidden,false)
 assert.equal(p.requests.length,1)
 assert.equal(p.storage.size,1)
})
