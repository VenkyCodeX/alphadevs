const {audit,configured,notify,issue,resetDigest,securityActions}=require('../account-tools.js')
const {clientUpdate,portalData}=require('../delivery.js')
const {staffChange,creditReceipt}=require('../workforce.js')
const salesRecord=require('../sales.js')
const billing=require('../crm-billing.js')
const { MongoClient, ObjectId } = require('mongodb')
const { randomBytes, createHash, scrypt, timingSafeEqual } = require('node:crypto')
const derive = require('node:util').promisify(scrypt)
const digest = value => createHash('sha256').update(value).digest('hex')
const cookie = '__Host-ad_session'
const contentRole = 'Content & Social Media Manager'
const {developerRole,developerProjects,developerUpdate,projectAssignee}=require('../developer-projects.js')
const staffRoles = ['Manager','Sales','Viewer',contentRole,developerRole]
// A login identifies a person. Workspace privileges always come from live membership.
async function invitedWorkspace(users, identity){
  if(identity.teamWorkspace)return identity.teamWorkspace
  // The first invite implementation copied the business name and initialized team:[].
  // Require matching membership AND an acceptance event at account creation.
  // A standalone owner can also be a member elsewhere, even with the same business name.
  if(!identity.verified||!Array.isArray(identity.team)||identity.audit?.length||
     !(identity.created instanceof Date))return null
  const workspace=await users.findOne({
    'team.id':String(identity._id),business:identity.business,
    team:{$elemMatch:{id:String(identity._id),email:identity.email}},
    audit:{$elemMatch:{event:'Teammate accepted',actor:identity.person,
      at:{$gte:identity.created,$lt:new Date(identity.created.getTime()+120000)}}}
  },{projection:{_id:1}})
  if(!workspace)return null
  const id=String(workspace._id)
  await users.updateOne({_id:identity._id,teamWorkspace:{$exists:false}},{$set:{teamWorkspace:id}})
  return id
}
const lifetime = 8 * 3600
const passwordHash = (password, salt) => derive(password, salt, 32, {
  N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024
})
// Preview builds must never inherit a production database, even if an env target changes.
const staging=process.env.VERCEL_ENV==='preview'||(!process.env.VERCEL_ENV&&!!process.env.CRM_STAGE_DB)
const stageName='alphadevs_crm_stage10'
function connectionString(){
  if(!staging)return process.env.MONGO_URI
  if(process.env.CRM_STAGE_DB!==stageName)return
  try{
    const uri=new URL(process.env.CRM_STAGE_URI)
    if(uri.protocol==='mongodb+srv:'&&uri.pathname==='/'+stageName)return process.env.CRM_STAGE_URI
  }catch{}
}
const mongoUri=connectionString()
let pending
async function init() {
  const client = new MongoClient(mongoUri, {maxPoolSize: 5, serverSelectionTimeoutMS: 6500})
  try {
    await client.connect()
    const db = staging?client.db(stageName):client.db()
    const users = db.collection('crm_accounts')
    const sessions = db.collection('crm_sessions')
    const snapshots=db.collection('crm_backups')
    const limits = db.collection('crm_limits')
    await Promise.all([
      snapshots.createIndex({expires:1},{expireAfterSeconds:0}),
      snapshots.createIndex({owner:1,at:-1}),
      users.createIndex({'team.id':1}),
      users.createIndex({'delivery.account':1}),
      users.createIndex({email: 1}, {unique: true}),
      users.createIndex({googleId:1},{unique:true,sparse:true}),
      sessions.createIndex({expires: 1}, {expireAfterSeconds: 0}),
      limits.createIndex({expires: 1}, {expireAfterSeconds: 0})
    ])
    return {users,sessions,limits,snapshots,db}
  } catch (err) {
    await client.close()
    throw err
  }
}
async function allowed(limits, id, maximum) {
  const window = 900000
  const bucket = Math.floor(Date.now()/window)
  const record = await limits.findOneAndUpdate(
    {_id: digest(id+'|'+bucket)},
    {$inc: {count: 1}, $setOnInsert: {expires: new Date((bucket+1)*window)}},
    {upsert: true, returnDocument: 'after'}
  )
  return record.count <= maximum
}
function validRows(rows){
  return Array.isArray(rows) && rows.length <= 50 && rows.every(row =>
    Array.isArray(row) && row.length===3 && typeof row[0]==='string' && row[0].trim() &&
    row[0].length<=45 && ['WhatsApp','Meta','Website'].includes(row[1]) && [0,1,2].includes(row[2]))
}
async function saveVoiceEvent(input, token, source, send){
  if(!mongoUri)return send(503)
  try{
    pending ||= init().catch(err=>{pending=null;throw err})
    const {users,limits}=await pending
    return await require('../voice-events.js')({users,limits,allowed,digest,ObjectId,send,input,token,source})
  }catch{return send(503)}
}
module.exports = async (req,res) => {
  res.setHeader('Cache-Control','private, no-store')
  const send = (status, data={}) => res.status(status).json(data)
  const setCookie = token => res.setHeader('Set-Cookie',cookie+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+(token?lifetime:0))
  if(req.method!=='POST')return send(405)
  // This legacy route must never accept Sarvam events without raw-body verification.
  if(req.query?.source==='sarvam')return send(404)
  if(req.body?.action==='voiceEvent'){
    if(!/^Bearer ad_[a-f0-9]{64}$/.test(req.headers.authorization||''))return send(401)
    if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')||Buffer.byteLength(JSON.stringify(req.body))>16000)return send(400)
    return await saveVoiceEvent(req.body,req.headers.authorization,'n8n',send)
  }
  if(req.headers.origin!=='https://'+req.headers.host || req.headers['x-alphadevs']!=='crm' ||
     !/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(403)
  const input=req.body||{}
  const upload=input.action==='teamChat'&&input.op==='post'&&input.file
  if(Buffer.byteLength(JSON.stringify(input))>(upload?4250000:24000))return send(413)
  const {action, password, rows, revision, workspaceId}=input
  // Only verified paid checkout or the invitation flow can create accounts.
  if(action==='register'||action==='googleRegister')return send(402,{code:'PAID_SIGNUP'})
  const clientId=process.env.GOOGLE_CLIENT_ID
  if(action==='providers')return send(200,{google:clientId||null,mail:configured()&&!!mongoUri,staging,available:!!mongoUri})
  if(!mongoUri)return send(503)
  const raw=(req.headers.cookie||'').split(/;\s*/).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)
  const sid=raw && digest(raw)
  try {
    pending ||= init().catch(err=>{pending=null;throw err})
    const {users,sessions,limits,snapshots,db}=await pending
    if(billing.actions.includes(action))return await billing.signup({
      input,db,users,limits,allowed,send,passwordHash,audit,notify,configured,digest,ObjectId,
      ip:req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown'
    })
    if(action==='acceptInvite'){
      const token=typeof input.token==='string'?input.token.trim():''
      const person=typeof input.person==='string'?input.person.trim():''
      const email=typeof input.email==='string'?input.email.trim().toLowerCase():''
      if(!/^[A-Za-z0-9_-]{32,}$/.test(token)||!person||person.length>50||
         !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||
         typeof password!=='string'||password.length<12||password.length>128||!password.trim())return send(400)
      const tokenHash=digest(token),now=new Date()
      const owner=await users.findOne({'invites.tokenHash':tokenHash,'invites.expires':{$gt:now}},
        {projection:{person:1,business:1,team:1,invites:1,crmLicense:1}})
      const invitation=owner?.invites?.find(x=>x.tokenHash===tokenHash&&new Date(x.expires)>now)
      if(!owner||!invitation||invitation.email!==email||!staffRoles.includes(invitation.role))return send(400)
      if(!billing.active(owner))return send(402)
      if(await users.findOne({email},{projection:{_id:1}}))return send(409)
      const salt=randomBytes(16).toString('hex')
      const hash=(await passwordHash(password,salt)).toString('hex')
      let added
      try{
        added=await users.insertOne({person,business:owner.business,teamWorkspace:String(owner._id),
          email,salt,hash,verified:true,created:now,rows:[],revision:0,team:[]})
      }catch(err){if(err.code===11000)return send(409);throw err}
      const member={id:String(added.insertedId),email,name:person,role:invitation.role}
      const linked=await users.updateOne({_id:owner._id,'team.49':{$exists:false},'team.email':{$ne:email},
        invites:{$elemMatch:{tokenHash,email,role:member.role,expires:{$gt:new Date()}}}},
        {$push:{team:member,...audit('Teammate accepted',person)},$pull:{invites:{tokenHash}},$inc:{revision:1}})
      if(!linked.matchedCount){await users.deleteOne({_id:added.insertedId});return send(409)}
      const sessionToken=randomBytes(32).toString('base64url')
      await sessions.insertOne({_id:digest(sessionToken),owner:added.insertedId,sessionKey:null,expires:new Date(Date.now()+lifetime*1000)})
      setCookie(sessionToken)
      return send(200,{workspaceId:String(owner._id),business:owner.business,role:invitation.role})
    }
    if(action==='forgot'||action==='resetPassword'){
      if(!configured())return send(503)
      const email=typeof input.email==='string'?input.email.trim().toLowerCase():''
      if(!email||email.length>254)return send(400)
      const ip=req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown'
      if(!await allowed(limits,action+':ip:'+ip,20)||!await allowed(limits,action+':email:'+email,action==='forgot'?3:10))return send(429)
      if(action==='forgot'){
        const u=await users.findOne({email},{projection:{hash:1,email:1}})
        await Promise.all([u?.hash?issue(users,u,'reset'):null,new Promise(resolve=>setTimeout(resolve,1100))])
        return send(200)
      }
      if(typeof input.code!=='string'||!/^[0-9]{6}$/.test(input.code)||typeof password!=='string'||password.length<12||password.length>128||!password.trim())return send(400)
      const attempt=await users.findOneAndUpdate(
        {email,resetUntil:{$gt:new Date()},resetAttempts:{$lt:5}},
        {$inc:{resetAttempts:1}},
        {returnDocument:'after',includeResultMetadata:false,projection:{resetKey:1,resetUntil:1}})
      const expected=resetDigest(email,input.code)
      if(!attempt||attempt.resetKey!==expected)return send(400)
      const salt=randomBytes(16).toString('hex'),hash=(await passwordHash(password,salt)).toString('hex')
      const match=await users.updateOne({_id:attempt._id,email,resetKey:expected,resetUntil:{$eq:attempt.resetUntil,$gt:new Date()}},{$set:{salt,hash,verified:true,sessionKey:randomBytes(24).toString('hex')},$unset:{resetAttempts:'',resetKey:'',resetUntil:'',verifyKey:'',verifyUntil:''},$push:audit('Password reset','Account owner')})
      if(!match.matchedCount)return send(400)
      await notify(email,'Password changed','Your password was reset and previous sessions were closed. If you did not make this change, recover your account immediately.')
      return send(200)
    }
    if(action==='logout'){
      if(sid)await sessions.deleteOne({_id:sid})
      setCookie('')
      return send(200)
    }
    if(action==='login'||action==='google'){
      let owner,sessionKey
      const ip=req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown'
      if(!await allowed(limits,'ip:'+ip,60))return send(429)
      if(action==='google'){
        if(!clientId)return send(503)
        if(typeof input.credential!=='string'||input.credential.length>8192)return send(400)
        const {OAuth2Client}=require('google-auth-library')
        let profile
        try{
          const ticket=await new OAuth2Client(clientId).verifyIdToken({idToken:input.credential,audience:clientId})
          profile=ticket.getPayload()
        }catch{return send(401)}
        if(!profile?.email_verified||typeof profile.email!=='string'||typeof profile.sub!=='string'||!profile.sub)return send(401)
        const googleId=profile.sub
        const existing=await users.findOne({googleId},{projection:{_id:1,sessionKey:1,crmLicense:1}})
        if(!existing)return send(404)
        if(!billing.active(existing))return send(402,{code:billing.reason(existing)})
        owner=existing._id;sessionKey=existing.sessionKey
      }else{
        const email=typeof input.email==='string'?input.email.trim().toLowerCase():''
        if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||
          typeof password!=='string'||password.length<12||password.length>128||!password.trim())return send(400)
        if(!await allowed(limits,'email:'+email,12))return send(429)
        const user=await users.findOne({email},{projection:{salt:1,hash:1,sessionKey:1,crmLicense:1}})
        const hash=await passwordHash(password,user?.salt||randomBytes(16).toString('hex'))
        if(!user?.hash||!timingSafeEqual(hash,Buffer.from(user.hash,'hex')))return send(401)
        if(!billing.active(user))return send(402,{code:billing.reason(user)})
        owner=user._id;sessionKey=user.sessionKey
      }
      const token=randomBytes(32).toString('base64url')
      await sessions.insertOne({_id:digest(token),owner,sessionKey:sessionKey||null,expires:new Date(Date.now()+lifetime*1000)})
      if(sid)await sessions.deleteOne({_id:sid})
      await users.updateOne({_id:owner},{$push:audit('Signed in','Account owner')})
      setCookie(token)
      return send(200)
    }
    const session=sid && await sessions.findOne({_id:sid,expires:{$gt:new Date()}})
    if(!session)return send(401)
    const identity=await users.findOne({_id:session.owner},{projection:{
      sessionKey:1,teamWorkspace:1,person:1,email:1,business:1,verified:1,created:1,crmLicense:1,
      team:{$slice:1},audit:{$elemMatch:{event:'Account created'}}
    }})
    if(!identity||(identity.sessionKey||null)!==(session.sessionKey||null))return send(401)
    if(!billing.active(identity))return send(402,{code:billing.reason(identity)})
    if(action==='joinInvite'){
      // An existing login must match the recipient AND present the one-use invitation.
      if(typeof input.token!=='string'||!/^[A-Za-z0-9_-]{32,100}$/.test(input.token))return send(400)
      const tokenHash=digest(input.token),email=identity.email
      const owner=await users.findOne({'invites.tokenHash':tokenHash},{projection:{invites:1,crmLicense:1}})
      if(owner&&!billing.active(owner))return send(402)
      const invitation=owner?.invites?.find(i=>i.tokenHash===tokenHash&&new Date(i.expires)>new Date())
      if(!invitation||!staffRoles.includes(invitation.role))return send(400)
      if(!email||invitation.email!==email||String(owner._id)===String(identity._id))return send(403)
      const member={id:String(identity._id),name:identity.person,email,role:invitation.role}
      const linked=await users.updateOne({_id:owner._id,'team.49':{$exists:false},
        'team.email':{$ne:email},'team.id':{$ne:member.id},
        invites:{$elemMatch:{tokenHash,email,role:member.role,expires:{$gt:new Date()}}}},
        {$push:{team:member,...audit('Teammate accepted',member.name)},$pull:{invites:{tokenHash}},$inc:{revision:1}})
      if(!linked.matchedCount)return send(409)
      return send(200,{workspaceId:String(owner._id)})
    }
    const home=await invitedWorkspace(users,identity)
    const actor=String(session.owner)
    const founder=!home&&billing.isFounder(actor)
    if(action==='crmApplications'||action==='approveCRM'){
      if(!founder||workspaceId!==actor)return send(403)
      return await billing.admin({input,users,send,actor,notify,ObjectId})
    }
    if(home){
      if(home===actor||workspaceId===actor||action==='save')return send(403)
      // Legacy login only needs a session check. Never load the personal board here.
      if(action==='load')return send(200,{person:identity.person,workspaceId:home})
    }
    if(action==='teamChat'){
      if(typeof workspaceId!=='string'||!/^[0-9a-f]{24}$/.test(workspaceId)||input.actor!==actor)return send(403)
      const self=!home&&workspaceId===actor
      const workspace=await users.findOne({_id:new ObjectId(workspaceId),...(self?{}:{'team.id':actor})},
        {projection:{person:1,team:1,crmLicense:1}})
      if(!workspace)return send(403)
      if(!billing.active(workspace))return send(402,{code:'TEAM_EXPIRED'})
      const members=[{id:workspaceId,name:workspace.person,role:'Owner'}]
      for(const m of workspace.team||[]){
        if(staffRoles.includes(m.role))members.push({id:m.id,name:m.name,role:m.role})
      }
      const sender=members.find(m=>m.id===actor)
      if(!sender)return send(403)
      return await require('../team-chat.js')({db,input,room:workspaceId,sender,members,send,
        allow:(key,max)=>allowed(limits,'chat:'+actor+':'+key,max)})
    }
    if(['security','endSessions','sendCode','confirmCode','snapshot','restoreSnapshot'].includes(action))return await securityActions({users,limits,snapshots,input,session,send,allowed,setCookie})
    if(action==='portals'){
      const actor=String(session.owner)
      const accounts=await users.find({'delivery.account':actor},{projection:{business:1,leads:1,records:1,delivery:1,crmLicense:1}}).limit(50).toArray()
      const portals=[]
      for(const user of accounts.filter(billing.active))for(const x of user.delivery||[]){
        const l=user.leads?.find(l=>l.id===x.leadId&&!l.archived&&l.stage==='Won')
        if(x.account===actor&&l)portals.push(portalData(user,l,x))
      }
      return send(200,{portals})
    }
    if(['voiceKey','dashboard','lead','record','member','invite','expense','contact','pulse','staff','delivery'].includes(action)){
      const requested=action==='dashboard'&&workspaceId===undefined?(home||actor):workspaceId
      const self=!home&&requested===actor
      if(!self&&(typeof requested!=='string'||!/^[0-9a-f]{24}$/.test(requested)))return send(403)
      const target=self?session.owner:new ObjectId(requested)
      const query=self?{_id:target}:{_id:target,'team.id':actor}
      const user=await users.findOne(query,{projection:action==='pulse'?{revision:1,team:1,crmLicense:1}:{person:1,email:1,business:1,invites:1,rows:1,revision:1,leads:1,records:1,team:1,expenses:1,history:1,delivery:1,plans:1,tasks:1,shifts:1,voiceHash:1,crmLicense:1}})
      if(!user)return send(403)
      if(!billing.active(user))return send(402,{code:'TEAM_EXPIRED'})
      const team=user.team||[],member=team.find(m=>m.id===actor)
      if(!self&&!staffRoles.includes(member?.role))return send(403)
      const role=self?'Owner':member.role,content=role===contentRole,developer=role===developerRole,limited=role==='Sales'||role==='Viewer'||content||developer
      if(action==='pulse')return send(200,{revision:user.revision,role})
      const leads=user.leads??user.rows.map(([name,source,stage],i)=>({
        id:'original-'+i,name,source,stage:['New','Callback','Booked'][stage],
        email:'',phone:'',business:'',service:'',note:'',due:'',amount:0,archived:false,updated:''
      }))
      const owner=String(target)
      if(action==='dashboard'){
        const me=identity
        const shared=await users.find({'team.id':actor},{projection:{business:1}}).limit(100).toArray()
        const visible=developer?[]:limited?leads.filter(l=>l.assignee===actor&&!l.archived):leads
        const ids=new Set(visible.map(l=>l.id))
        const spaces=shared.map(x=>({id:String(x._id),name:x.business}))
        if(!home)spaces.unshift({id:actor,name:me.business})
        return send(200,{staging,founder:self&&founder,paidUntil:self?user.crmLicense?.until:undefined,voiceLinked:self&&!!user.voiceHash,workspaceId:owner,actor,role,spaces,person:me.person,business:user.business,revision:user.revision,
          delivery:limited?[]:(user.delivery||[]).map(x=>self?x:{...x,account:!!x.account}),
          ownerName:user.person,plans:self?user.plans||[]:[],
          tasks:(user.tasks||[]).filter(x=>!limited||x.who===actor),
          shifts:(user.shifts||[]).filter(x=>!limited||x.who===actor),
          leads:visible,history:(user.history||[]).filter(h=>ids.has(h.leadId)),
          team:self?team:limited?[]:team.map(({id,name,role})=>({id,name,role})),
          records:developer?developerProjects(user.records||[],leads,actor):content?(user.records||[]).filter(r=>r.kind==='Project'&&ids.has(r.leadId)):limited?[]:user.records||[],expenses:limited?[]:user.expenses||[]})
      }
      if(role==='Viewer'||(developer&&!['staff','record'].includes(action))||((limited&&!content&&!developer)&&action!=='lead'&&action!=='contact'&&action!=='staff')||(content&&action!=='lead'&&action!=='contact'&&action!=='staff'&&action!=='record')||(action==='member'&&!self))return send(403)
      if(workspaceId!==owner||revision!==user.revision)return send(409,action==='invite'?{code:'STALE'}:{})
      const event=({invite:'Teammate invited',voiceKey:'Call integration changed',staff:'Workforce updated',member:'Team access changed',delivery:'Client delivery updated',contact:'Conversation logged',expense:'Expenses updated',record:'Sales record updated',lead:'Lead updated'})[action]
      const log=audit(event,self?user.person:member.name)
      const commit=async(fields,response)=>{
        const saved=await users.updateOne({...query,revision},{$set:fields,$inc:{revision:1},$push:log})
        return saved.matchedCount?send(200,{...response,revision:revision+1}):send(409)
      }
      if(action==='voiceKey'){
        if(!self||!['create','revoke'].includes(input.operation))return send(403)
        if(input.operation==='revoke')return commit({voiceHash:null},{})
        if(user.voiceHash)return send(409)
        const token='ad_'+randomBytes(32).toString('hex')
        return commit({voiceHash:digest(token)},{token})
      }
      if(action==='delivery'){
        const cmd=input.delivery
        if(cmd?.kind==='access'){
          if(!self)return send(403)
          if(cmd.account!==''){
            if(typeof cmd.account!=='string'||!/^[0-9a-f]{24}$/.test(cmd.account)||cmd.account===actor||typeof cmd.email!=='string')return send(400)
            if(!await allowed(limits,'portal:'+actor,30))return send(429)
            if(!await users.findOne({_id:new ObjectId(cmd.account),email:cmd.email.trim().toLowerCase()},{projection:{_id:1}}))return send(404)
          }
        }
        let delivery
        try{delivery=clientUpdate(user,cmd,randomBytes(16).toString('hex'),self)}
        catch(e){if(['400','403','409','422'].includes(e.message))return send(Number(e.message));throw e}
        return commit({delivery},{delivery:self?delivery:delivery.map(x=>({...x,account:!!x.account}))})
      }
      if(action==='staff'){
        if((content||developer)&&input.staff?.kind==='task'){
          const {id,status}=input.staff
          if(!user.tasks?.some(t=>t.id===id&&t.who===actor))return send(403)
          input.staff={kind:'task',id,status}
        }
        let patch
        try{patch=staffChange(user,actor,role,owner,input.staff,new Date().toISOString(),randomBytes(16).toString('hex'))}
        catch(e){if(['400','403','409','422'].includes(e.message))return send(Number(e.message));throw e}
        return commit(patch,{})
      }
      if(action==='contact'){
        const {leadId,channel,note,due}=input
        const lead=leads.find(l=>l.id===leadId)
        if(!lead||lead.archived||(limited&&lead.assignee!==actor))return send(403)
        if(!['WhatsApp','Call','Email','Note'].includes(channel)||typeof note!=='string'||!note.trim()||note.length>800||
          typeof due!=='string'||(due&&(!/^\d{4}-\d{2}-\d{2}$/.test(due)||!Number.isFinite(Date.parse(due))||new Date(due).toISOString().slice(0,10)!==due)))return send(400)
        const history=user.history||[]
        if(history.length>=2000)return send(422)
        const item={leadId,channel,note:note.trim(),by:self?user.person:member.name,at:new Date().toISOString()}
        lead.due=due
        lead.updated=item.at
        return commit({leads,rows:[],history:[...history,item]},{item,lead})
      }
      if(action==='invite'){
        if(!self||role!=='Owner')return send(403)
        const i=input.invite||{}
        const email=typeof i.email==='string'?i.email.trim().toLowerCase():''
        const inviteRole=i.role
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||
           !staffRoles.includes(inviteRole))return send(400)
        if(email===String(user.email||'').toLowerCase())return send(409,{code:'SELF'})
        if(team.some(x=>x.email?.toLowerCase()===email))return send(409,{code:'MEMBER'})
        if(team.length>=50)return send(422)
        if(!configured())return send(503)
        if(!await allowed(limits,'invite:'+actor+':'+email,3))return send(429)
        const existing=await users.findOne({email},{projection:{_id:1}})
        if(existing&&team.some(x=>x.id===String(existing._id)))return send(409,{code:'MEMBER'})
        const token=randomBytes(32).toString('base64url')
        const host=String(req.headers.host||'www.alphadevs.in')
        const base=/^(localhost|127\.0\.0\.1)(:\\d+)?$/i.test(host)?'http://'+host:'https://'+host
        const link=base+'/invite.html?token='+encodeURIComponent(token)+'&email='+encodeURIComponent(email)
        const now=new Date()
        const tokenHash=digest(token)
        const invites=(user.invites||[]).filter(x=>new Date(x.expires)>now&&x.email!==email)
        invites.push({email,role:inviteRole,tokenHash,created:now,expires:new Date(Date.now()+48*3600000)})
        // Reserve before delivery. Only STALE is safe to retry without sending twice.
        const saved=await users.updateOne({...query,revision},{$set:{invites},$inc:{revision:1},$push:log})
        if(!saved.matchedCount)return send(409,{code:'STALE'})
        const sent=await notify(email,'You’re invited to your AlphaDevs CRM workspace',
          'You have been invited by '+user.person+' to join '+user.business+' as '+inviteRole+'.\n\n'+
          (existing?'Sign in with your existing account and accept the invitation:\n'+link+'&existing=1':
            'Accept your invitation and create your login:\n'+link)+
          '\n\nThis invitation expires in 48 hours. If you were not expecting it, you can ignore this email.')
        if(!sent){
          await users.updateOne({...query,'invites.tokenHash':tokenHash},{$pull:{invites:{tokenHash}},$inc:{revision:1}})
          return send(503,{code:'DELIVERY_FAILED'})
        }
        return send(200,{invited:email,revision:revision+1})
      }
      if(action==='member'){
        const m=input.member
        if(!m||typeof m.id!=='string'||!/^[0-9a-f]{24}$/.test(m.id)||m.id===actor)return send(400)
        const previous=team.find(x=>x.id===m.id)
        const next=team.filter(x=>x.id!==m.id)
        if(m.remove===true){
          if(!previous)return send(409)
          const updated=leads.map(l=>l.assignee===m.id?{...l,assignee:''}:l)
          const records=(user.records||[]).map(r=>r.kind==='Project'&&r.assignee===m.id?{...r,assignee:''}:r)
          return commit({team:next,leads:updated,rows:[],records},{team:next})
        }
        if(!staffRoles.includes(m.role)||next.length>=50)return send(400)
        if(previous)next.push({...previous,role:m.role})
        else{
          if(typeof m.email!=='string'||!await allowed(limits,'team:'+actor,30))return send(429)
          const person=await users.findOne({_id:new ObjectId(m.id),email:m.email.trim().toLowerCase()},{projection:{person:1,email:1}})
          if(!person)return send(404)
          next.push({id:m.id,email:person.email,name:person.person,role:m.role})
        }
        const records=(user.records||[]).map(r=>r.kind==='Project'&&r.assignee===m.id&&m.role!==developerRole?{...r,assignee:''}:r)
        return commit({team:next,records},{team:next})
      }
      if(action==='expense'){
        const list=user.expenses||[],x=input.expense
        if(!x||typeof x.id!=='string')return send(400)
        const old=list.find(e=>e.id===x.id)
        if(x.id&&!old||old?.voided||!old&&list.length>=2000)return send(409)
        let expense
        if(old&&x.voided===true){
          if(typeof x.reason!=='string'||!x.reason.trim()||x.reason.length>150)return send(400)
          expense={...old,voided:true,reason:x.reason.trim(),changedBy:actor}
        }else{
          if(typeof x.label!=='string'||!x.label.trim()||x.label.length>100||
            !['Software','Marketing','Team','Travel','Office','Other'].includes(x.category)||
            !Number.isSafeInteger(x.amount)||x.amount<1||x.amount>999999999||
            typeof x.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isFinite(Date.parse(x.date))||
            new Date(x.date).toISOString().slice(0,10)!==x.date||x.date>new Date(Date.now()+19800000).toISOString().slice(0,10))return send(400)
          expense={id:old?.id||randomBytes(16).toString('hex'),label:x.label.trim(),date:x.date,amount:x.amount,category:x.category,changedBy:actor}
        }
        return commit({expenses:list.filter(e=>e.id!==expense.id).concat(expense)},{expense})
      }
      if(action==='record'){
        const records=user.records||[]
        if(developer){
          let record
          try{record=developerUpdate(records,leads,actor,input.record)}catch(e){return send(e.message==='403'?403:400)}
          const next=records.map(x=>x.id===record.id?record:x)
          return commit({records:next},{record:developerProjects([record],leads,actor)[0]})
        }
        if(content&&(input.record?.kind!=='Project'||!leads.some(l=>
          l.id===input.record.leadId&&l.assignee===actor&&!l.archived)))return send(403)
        let record
        try{record=salesRecord(input.record,leads,records,randomBytes(16).toString('hex'),new Date(Date.now()+19800000).toISOString().slice(0,10))}
        catch{return send(400)}
        if(record.kind==='Project'){
          try{record.assignee=projectAssignee(records.find(x=>x.id===record.id),input.record,team,content)}catch{return send(400)}
        }
        creditReceipt(record,records,leads,owner)
        const next=records.filter(x=>x.id!==record.id).concat(record)
        const saved=await users.updateOne({...query,revision},{$set:{records:next,leads,rows:[]},$inc:{revision:1},$push:log})
        return saved.matchedCount?send(200,{record,revision:revision+1}):send(409)
      }
      const l=input.lead
      if(!l||typeof l.id!=='string'||typeof l.archived!=='boolean')return send(400)
      const index=leads.findIndex(x=>x.id===l.id)
      if(limited&&(l.archived||(l.id&&(leads[index]?.assignee!==actor||leads[index].archived))||(l.assignee&&l.assignee!==actor)))return send(403)
      if(l.id&&index<0)return send(409)
      if(!l.id&&leads.length>=2000)return send(422)
      const lead={id:l.id||randomBytes(16).toString('hex'),archived:l.archived,updated:new Date().toISOString()}
      for(const [field,max] of Object.entries({name:80,business:100,email:180,phone:25,service:80,note:1500,due:10,stage:20,source:24})){
        if(typeof l[field]!=='string'||l[field].length>max)return send(400)
        lead[field]=l[field].trim()
      }
      if(!lead.name||!['New','Callback','Booked','Proposal','Won','Lost'].includes(lead.stage)||
        !['Website','WhatsApp','Meta','Phone','Referral','Google','Other'].includes(lead.source)||
        !Number.isSafeInteger(l.amount)||l.amount<0||l.amount>999999999||
        (lead.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email))||
        (lead.phone&&!/^[+\d() .-]{7,25}$/.test(lead.phone))||
        (lead.due&&(!/^\d{4}-\d{2}-\d{2}$/.test(lead.due)||!Number.isFinite(Date.parse(lead.due))||new Date(lead.due).toISOString().slice(0,10)!==lead.due)))return send(400)
      lead.assignee=limited?actor:(l.assignee??leads[index]?.assignee??'')
      if(typeof lead.assignee!=='string'||lead.assignee&&!team.some(m=>m.id===lead.assignee))return send(400)
      lead.amount=l.amount
      if(index===-1)leads.push(lead)
      else leads[index]=lead
      const fields={leads,rows:[]}
      if((lead.archived||lead.stage!=='Won')&&user.delivery?.some(x=>x.leadId===lead.id&&x.account)){
        fields.delivery=user.delivery.map(x=>x.leadId===lead.id?{...x,account:''}:x)
      }
      const saved=await users.updateOne({...query,revision},{$set:fields,$inc:{revision:1},$push:log})
      return saved.matchedCount?send(200,{lead,revision:revision+1}):send(409)
    }
    if(action==='load'){
      const user=await users.findOne({_id:session.owner},{projection:{person:1,business:1,rows:1,revision:1}})
      if(!user)return send(401)
      const {_id,...data}=user
      return send(200,{...data,workspaceId:String(_id)})
    }
    if(action!=='save'||!validRows(rows)||!Number.isSafeInteger(revision)||revision<0)return send(400)
    if(workspaceId!==String(session.owner))return send(409)
    const result=await users.updateOne({_id:session.owner,revision,leads:{$exists:false}},{$set:{rows},$inc:{revision:1},$push:audit("Lead board updated","Account owner")})
    return result.matchedCount?send(200,{revision:revision+1}):send(409)
  }catch{return send(503)}
}

module.exports.saveVoiceEvent = saveVoiceEvent
