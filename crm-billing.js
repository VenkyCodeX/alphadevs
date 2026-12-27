'use strict'
const {createHmac, randomBytes, randomInt, timingSafeEqual}=require('node:crypto')
const amount=299900,currency='INR',day=86400000
const actions=['crmPlan','billingCode','billingVerify','billingOrder','billingCheck','billingPayment']
const isFounder=id=>/^[a-f0-9]{24}$/.test(id)&&id===process.env.CRM_FOUNDER_ID
const active=user=>user.crmLicense===undefined||
 (user.crmLicense?.status==='active'&&new Date(user.crmLicense.until)>new Date())
const reason=user=>user.crmLicense?.status==='pending'?'PENDING_APPROVAL':'RENEW'
const validId=(value,prefix)=>typeof value==='string'&&new RegExp('^'+prefix+'_[a-zA-Z0-9]{1,60}$').test(value)
const token=()=>randomBytes(32).toString('hex')
function nextMonth(date){
 // Same wall time in India, clamped to the last day of a shorter month.
 const offset=19800000,d=new Date(+date+offset),n=d.getUTCDate()
 d.setUTCMonth(d.getUTCMonth()+1,1)
 const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()
 d.setUTCDate(Math.min(n,last))
 return new Date(+d-offset)
}
function credentials(){
 const {RAZORPAY_KEY_ID:key,RAZORPAY_KEY_SECRET:secret,VERCEL_ENV}=process.env
 const prefix=VERCEL_ENV==='production'?'rzp_live_':'rzp_test_'
 if(!key?.startsWith(prefix)||!secret)return null
 return {key,secret}
}
const Razorpay=require('razorpay')
class GatewayError extends Error {}
async function gateway(request){
 const {key,secret}=credentials()
 const client=new Razorpay({key_id:key,key_secret:secret})
 Object.assign(client.api.rq.defaults,{timeout:6500,maxRedirects:0})
 try{return await request(client)}
 catch(err){
  const error=new GatewayError()
  error.status=err?.statusCode===401?401:500
  throw error
 }
}
function withPaymentErrors(handler){
 return async ctx=>{
  try{return await handler(ctx)}
  catch(err){
   if(!(err instanceof GatewayError))throw err
   return ctx.send(err.status||500,{code:'PAYMENT_SERVICE'})
  }
 }
}
function validSignature(order,payment){
 if(!payment||!validId(order,'order'))return false
 const {razorpay_order_id:id,razorpay_payment_id:pid,razorpay_signature:sig}=payment
 if(id!==order||!validId(pid,'pay')||typeof sig!=='string'||!/^[a-f0-9]{64}$/.test(sig))return false
 const expected=createHmac('sha256',credentials().secret).update(order+'|'+pid).digest()
 return timingSafeEqual(expected,Buffer.from(sig,'hex'))
}
const captured=(p,order)=>validId(p?.id,'pay')&&p.order_id===order&&p.amount===amount&&p.currency===currency&&
 p.status==='captured'&&p.captured===true&&p.amount_refunded===0&&!p.refund_status
async function verify(order,input){
 if(input.payment){
  if(!validSignature(order,input.payment))return false
  const pid=input.payment.razorpay_payment_id
  const p=await gateway(client=>client.payments.fetch(pid))
  return p.id===pid&&captured(p,order)?p:null
 }
 // Recovery after the checkout tab closed. Use only the server's stored order.
 const list=await gateway(client=>client.orders.fetchPayments(order))
 return list.items?.find(p=>captured(p,order))||null
}
async function signup(ctx){
 const {input,db,users,limits,allowed,send,passwordHash,audit,notify,configured,digest,ObjectId,ip}=ctx
 const {action}=input,keys=credentials(),founder=process.env.CRM_FOUNDER_ID
 const ready=!!(keys&&configured()&&isFounder(founder)&&await users.findOne(
  {_id:new ObjectId(founder),teamWorkspace:{$exists:false},crmLicense:{$exists:false}},{projection:{_id:1}}))
 if(action==='crmPlan')return send(200,{amount,currency,ready})
 if(!ready)return send(503,{code:'OFFLINE'})
 // Price and currency come from the plan, never from browser input.
 if(action==='billingOrder'){
  const requested=input.amount===undefined?amount:input.amount
  if(!Number.isSafeInteger(requested)||requested<100||requested!==amount||
     (input.currency!==undefined&&input.currency!==currency))return send(400)
 }
 const callback=action==='billingPayment'||Object.hasOwn(input,'payment')
 if(callback&&(!['billingPayment','billingCheck'].includes(action)||!input.payment||
    !validId(input.payment.razorpay_order_id,'order')||!validId(input.payment.razorpay_payment_id,'pay')||
    typeof input.payment.razorpay_signature!=='string'))return send(400)
 const email=typeof input.email==='string'?input.email.toLowerCase().trim():''
 if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return send(400)
 const sessions=db.collection('crm_billing_sessions'),orders=db.collection('crm_billing_orders')
 const address=digest('billing|'+email)
 const codeHash=code=>createHmac('sha256',keys.secret).update(address+'|'+code).digest('hex')
 if(action==='billingCode'){
  if(!await allowed(limits,'bill-ip:'+ip,20)||!await allowed(limits,'bill-code:'+address,3))return send(429)
  await sessions.createIndex({expires:1},{expireAfterSeconds:0})
  const code=String(randomInt(1000000)).padStart(6,'0')
  await sessions.updateOne({_id:address},{$set:{code:codeHash(code),attempts:0,expires:new Date(Date.now()+600000)}},{upsert:true})
  const sent=await notify(email,'Verify your billing email','Your AlphaDevs CRM billing code is '+code+'. It expires in 10 minutes. Do not share this code.')
  return send(sent?200:503)
 }
 if(action==='billingVerify'){
  if(typeof input.code!=='string'||!/^\d{6}$/.test(input.code))return send(400)
  const row=await sessions.findOneAndUpdate({_id:address,expires:{$gt:new Date()},attempts:{$lt:5}},
   {$inc:{attempts:1}},{returnDocument:'after',includeResultMetadata:false})
  if(row?.code!==codeHash(input.code))return send(401)
  const consumed=await sessions.deleteOne({_id:address,code:row.code,expires:{$gt:new Date()}})
  if(!consumed.deletedCount)return send(401)
  const ticket=token()
  await sessions.insertOne({_id:digest(ticket),address,expires:new Date(Date.now()+30*60000)})
  return send(200,{ticket})
 }
 if(typeof input.ticket!=='string'||!/^[a-f0-9]{64}$/.test(input.ticket)||
    !await sessions.findOne({_id:digest(input.ticket),address,expires:{$gt:new Date()}}))return send(401)
 if(!await allowed(limits,'bill-check:'+address,60))return send(429)
 const user=await users.findOne({email},{projection:{crmLicense:1}})
 const plan=user?.crmLicense
 const pending=plan?.status==='pending'
 const current=plan?.status==='active'&&new Date(plan.until)>new Date(Date.now()+7*day)
 // Only an exact, signed replay can acknowledge an already applied payment.
 if(callback&&(pending||current)){
  if(plan.payment!==input.payment.razorpay_payment_id||!validSignature(plan.order,input.payment))return send(400)
 }
 if(user&&!plan)return callback?send(400):send(200,{state:'existing'})
 if(pending)return send(200,{state:'pending'})
 if(plan&&plan.status!=='active')return send(403)
 if(current)return send(200,{state:'active',until:plan.until})
 const cycle=plan?String(user._id)+'|'+new Date(plan.until).toISOString():'initial'
 const _id=digest(address+'|'+cycle)
 let row=await orders.findOne({_id})
 if(callback&&!row?.order)return send(400)
 if(!row?.order){
  if(action!=='billingOrder')return send(200,{state:plan?'renew':'new',until:plan?.until})
  const person=typeof input.person==='string'?input.person.trim():'',business=typeof input.business==='string'?input.business.trim():''
  if(!plan&&(!person||person.length>50||!business||business.length>75||
   typeof input.password!=='string'||input.password.length<12||input.password.length>128||!input.password.trim()))return send(400)
  if(!await allowed(limits,'bill-order:'+address,5))return send(429)
  const lock=token()
  try{
   await orders.insertOne({_id,lock,created:new Date()})
  }catch(e){
   if(e.code!==11000)throw e
   const claimed=await orders.updateOne({_id,order:{$exists:false},created:{$lt:new Date(Date.now()-60000)}},{$set:{lock,created:new Date()}})
   if(!claimed.matchedCount)return send(409)
  }
  try{
   const details={}
   if(!plan){
    const salt=token()
    Object.assign(details,{person,business,salt,hash:(await passwordHash(input.password,salt)).toString('hex')})
   }
   const receipt='crm_'+_id.slice(0,32)
   const created=await gateway(client=>client.orders.create({amount,currency,receipt}))
   if(!validId(created.id,'order')||created.amount!==amount||created.currency!==currency||created.receipt!==receipt)throw new GatewayError()
   row={order:created.id,details,receipt,key:keys.key,amount,currency}
   if(!(await orders.updateOne({_id,lock},{$set:row,$unset:{lock:1}})).matchedCount)return send(409)
  }catch(err){await orders.deleteOne({_id,lock});throw err}
 }else{
  if(row.key!==keys.key||!validId(row.order,'order'))return send(409)
  const payment=await verify(row.order,input)
  if(payment===false)return send(400)
  if(payment){
   const now=new Date(),receipt={payment:payment.id,order:row.order,amount,currency,paidAt:now}
   if(!plan){
    if(!row.details?.hash)return send(409)
    try{
     await users.insertOne({...row.details,email,verified:true,created:now,rows:[],revision:0,team:[],
      crmLicense:{status:'pending',...receipt},crmPayments:[receipt],audit:[{event:'CRM payment received',actor:'Razorpay',at:now}]})
    }catch(err){
     if(err.code!==11000)throw err
     const same=await users.findOne({email,'crmLicense.order':row.order},{projection:{_id:1}})
     return same?send(200,{state:'pending'}):send(409)
    }
    await orders.updateOne({_id},{$unset:{details:1},$set:{payment:payment.id}})
    const admin=await users.findOne({_id:new ObjectId(founder)},{projection:{email:1}})
    if(admin?.email)await notify(admin.email,'Approval requested','A new CRM payment has been verified. Open Team → CRM approvals in your AlphaDevs workspace to review it.')
    return send(200,{state:'pending'})
   }
   const until=nextMonth(new Date(Math.max(+now,+new Date(plan.until))))
   const renewed=await users.updateOne({_id:user._id,'crmLicense.status':'active','crmLicense.until':plan.until},
    {$set:{crmLicense:{...plan,...receipt,until}},$push:{crmPayments:receipt,...audit('CRM renewed','Razorpay')}})
   if(!renewed.matchedCount)return send(409)
   await orders.updateOne({_id},{$set:{payment:payment.id}})
   return send(200,{state:'active',until})
  }
  if(input.payment)return send(202,{state:'processing'})
 }
 return send(200,{state:'checkout',order_id:row.order,order:row.order,amount,currency,key:keys.key,renewal:!!plan})
}
async function admin({input,users,send,actor,notify,ObjectId}){
 if(!isFounder(actor))return send(403)
 if(input.action==='crmApplications'){
  const rows=await users.find({'crmLicense.status':'pending'},
   {projection:{person:1,business:1,email:1,crmLicense:1}}).limit(100).toArray()
  return send(200,{items:rows.map(u=>({id:String(u._id),name:u.person,business:u.business,email:u.email,
   payment:u.crmLicense.payment,paidAt:u.crmLicense.paidAt}))})
 }
 if(typeof input.id!=='string'||!/^[a-f0-9]{24}$/.test(input.id))return send(400)
 const filter={_id:new ObjectId(input.id),'crmLicense.status':'pending'}
 const entry=await users.findOne(filter,{projection:{crmLicense:1,email:1}})
 if(!entry)return send(409)
 const {order,payment}=entry.crmLicense
 if(!credentials()||!validId(payment,'pay')||!validId(order,'order'))return send(503)
 const receipt=await gateway(client=>client.payments.fetch(payment))
 if(receipt.id!==payment||!captured(receipt,order))return send(422)
 const now=new Date(),until=nextMonth(now)
 const done=await users.updateOne({...filter,'crmLicense.payment':payment},
  {$set:{'crmLicense.status':'active','crmLicense.approvedBy':actor,'crmLicense.approvedAt':now,'crmLicense.until':until}})
 if(!done.matchedCount)return send(409)
 const emailed=await notify(entry.email,'CRM access approved','Your subscription is active. Sign in at https://www.alphadevs.in/login with the email and password you used for checkout.')
 return send(200,{until,emailed})
}
module.exports={actions,signup:withPaymentErrors(signup),admin:withPaymentErrors(admin),active,isFounder,reason,nextMonth}
