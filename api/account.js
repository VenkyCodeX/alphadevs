const salesRecord=require('../sales.js')
const { MongoClient } = require('mongodb')
const { randomBytes, createHash, scrypt, timingSafeEqual } = require('node:crypto')
const derive = require('node:util').promisify(scrypt)
const digest = value => createHash('sha256').update(value).digest('hex')
const cookie = '__Host-ad_session'
const lifetime = 8 * 3600
const passwordHash = (password, salt) => derive(password, salt, 32, {
  N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024
})
let pending
async function init() {
  const client = new MongoClient(process.env.MONGO_URI, {maxPoolSize: 5, serverSelectionTimeoutMS: 6500})
  try {
    await client.connect()
    const db = client.db()
    const users = db.collection('crm_accounts')
    const sessions = db.collection('crm_sessions')
    const limits = db.collection('crm_limits')
    await Promise.all([
      users.createIndex({email: 1}, {unique: true}),
      users.createIndex({googleId:1},{unique:true,sparse:true}),
      sessions.createIndex({expires: 1}, {expireAfterSeconds: 0}),
      limits.createIndex({expires: 1}, {expireAfterSeconds: 0})
    ])
    return {users,sessions,limits}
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
module.exports = async (req,res) => {
  res.setHeader('Cache-Control','private, no-store')
  const send = (status, data={}) => res.status(status).json(data)
  const setCookie = token => res.setHeader('Set-Cookie',cookie+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+(token?lifetime:0))
  if(req.method!=='POST')return send(405)
  if(req.headers.origin!=='https://'+req.headers.host || req.headers['x-alphadevs']!=='crm' ||
     !/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(403)
  if(!process.env.MONGO_URI)return send(503)
  const input=req.body||{}
  if(Buffer.byteLength(JSON.stringify(input))>24000)return send(413)
  const {action, password, rows, revision, workspaceId}=input
  const clientId=process.env.GOOGLE_CLIENT_ID
  if(action==='providers')return send(200,{google:clientId||null})
  const raw=(req.headers.cookie||'').split(/;\s*/).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)
  const sid=raw && digest(raw)
  try {
    pending ||= init().catch(err=>{pending=null;throw err})
    const {users,sessions,limits}=await pending
    if(action==='logout'){
      if(sid)await sessions.deleteOne({_id:sid})
      setCookie('')
      return send(200)
    }
    if(['login','register','google','googleRegister'].includes(action)){
      let owner
      const ip=req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown'
      if(!await allowed(limits,'ip:'+ip,60))return send(429)
      if(action==='google'||action==='googleRegister'){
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
        const existing=await users.findOne({googleId},{projection:{_id:1}})
        if(existing)owner=existing._id
        else{
          if(action!=='googleRegister')return send(404)
          const person=(profile.name||profile.email.split('@')[0]).slice(0,50)
          try{
            const added=await users.insertOne({person,business:person+"'s workspace",googleId,
              email:profile.email.trim().toLowerCase(),created:new Date(),rows:[],revision:0})
            owner=added.insertedId
          }catch(err){if(err.code===11000)return send(409);throw err}
        }
      }else{
      const email=typeof input.email==='string'?input.email.trim().toLowerCase():''
      if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||
        typeof password!=='string'||password.length<12||password.length>128||!password.trim())return send(400)
      if(!await allowed(limits,'email:'+email,12))return send(429)
      if(action==='register'){
        const {person,business}=input
        if(typeof person!=='string'||!person.trim()||person.length>50||
           typeof business!=='string'||!business.trim()||business.length>75)return send(400)
        const salt=randomBytes(16).toString('hex')
        const hash=(await passwordHash(password,salt)).toString('hex')
        try{
          const added=await users.insertOne({person:person.trim(),business:business.trim(),email,
            salt,hash,created:new Date(),rows:[],revision:0})
          owner=added.insertedId
        }catch(err){if(err.code===11000)return send(409);throw err}
      }else{
        const user=await users.findOne({email},{projection:{salt:1,hash:1}})
        const hash=await passwordHash(password,user?.salt||randomBytes(16).toString('hex'))
        if(!user?.hash||!timingSafeEqual(hash,Buffer.from(user.hash,'hex')))return send(401)
        owner=user._id
      }
      }
      const token=randomBytes(32).toString('base64url')
      await sessions.insertOne({_id:digest(token),owner,expires:new Date(Date.now()+lifetime*1000)})
      if(sid)await sessions.deleteOne({_id:sid})
      setCookie(token)
      return send(200)
    }
    const session=sid && await sessions.findOne({_id:sid,expires:{$gt:new Date()}})
    if(!session)return send(401)
    if(['dashboard','lead','record'].includes(action)){
      const user=await users.findOne({_id:session.owner},{projection:{person:1,business:1,rows:1,revision:1,leads:1,records:1}})
      if(!user)return send(401)
      const leads=user.leads??user.rows.map(([name,source,stage],i)=>({
        id:'original-'+i,name,source,stage:['New','Callback','Booked'][stage],
        email:'',phone:'',business:'',service:'',note:'',due:'',amount:0,archived:false,updated:''
      }))
      const owner=String(session.owner)
      if(action==='dashboard')return send(200,{workspaceId:owner,person:user.person,business:user.business,revision:user.revision,leads,records:user.records||[]})
      if(workspaceId!==owner||revision!==user.revision)return send(409)
      if(action==='record'){
        const records=user.records||[]
        let record
        try{record=salesRecord(input.record,leads,records,randomBytes(16).toString('hex'),new Date(Date.now()+19800000).toISOString().slice(0,10))}
        catch{return send(400)}
        const next=records.filter(x=>x.id!==record.id).concat(record)
        const saved=await users.updateOne({_id:session.owner,revision},{$set:{records:next,leads,rows:[]},$inc:{revision:1}})
        return saved.matchedCount?send(200,{record,revision:revision+1}):send(409)
      }
      const l=input.lead
      if(!l||typeof l.id!=='string'||typeof l.archived!=='boolean')return send(400)
      const index=leads.findIndex(x=>x.id===l.id)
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
      lead.amount=l.amount
      if(index===-1)leads.push(lead)
      else leads[index]=lead
      const saved=await users.updateOne({_id:session.owner,revision},{$set:{leads,rows:[]},$inc:{revision:1}})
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
    const result=await users.updateOne({_id:session.owner,revision,leads:{$exists:false}},{$set:{rows},$inc:{revision:1}})
    return result.matchedCount?send(200,{revision:revision+1}):send(409)
  }catch{return send(503)}
}