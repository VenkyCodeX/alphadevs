'use strict'
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),vm=require('node:vm')
const digest=x=>crypto.createHash('sha256').update(x).digest('hex')
const owner='1'.repeat(24),actor='2'.repeat(24),role='Content & Social Media Manager',email='content@example.test'
const password=crypto.randomBytes(25).toString('hex')
const issued=crypto.randomBytes(32).toString('base64url')
const team={_id:owner,business:'Agency',person:'Founder',team:[],rows:[],revision:1,
  invites:[{email,role,tokenHash:digest(issued),expires:new Date(Date.now()+300000)}],audit:[],
  leads:[{id:'a',assignee:actor},{id:'b',assignee:owner},{id:'c',assignee:actor,archived:true}],
  records:[{kind:'Project',leadId:'a'},{kind:'Invoice',leadId:'a'},{kind:'Project',leadId:'b'},{kind:'Project',leadId:'c'}],
  expenses:[{amount:500}],tasks:[{who:actor,id:'mine',title:'Edit',status:'To do',due:'2027-01-20'},{who:owner,id:'other'}]}
const db={crm_accounts:[team],crm_sessions:[]}
function matches(x,q){
 return Object.entries(q).every(([k,v])=>{
  if(k==='team.id')return v?.$ne?!x.team?.some(t=>t.id===v.$ne):x.team?.some(t=>t.id===v)
  if(k==='team.email')return !x.team?.some(t=>t.email===v.$ne)
  if(k==='invites.tokenHash')return x.invites?.some(t=>t.tokenHash===v)
  if(k==='invites.expires')return x.invites?.some(t=>t.expires>v.$gt)
  const a=k.split('.').reduce((obj,field)=>obj?.[field],x)
  if(v?.$in)return v.$in.includes(a)
  if(v?.$elemMatch)return a?.some(t=>matches(t,v.$elemMatch))
  if(v?.$exists!==undefined)return (a!==undefined)===v.$exists
  if(v?.$gt!==undefined)return a>v.$gt
  if(v?.$ne!==undefined)return a!==v.$ne
  if(v?.$lt!==undefined)return a<v.$lt
  if(Array.isArray(a))return a.includes(v)
  if(v?.$gte)return a>=v.$gte&&a<v.$lt
  return String(a)===String(v)
 })
}
class ObjectId{constructor(id){this.id=id} toString(){return this.id}}
class MongoClient{
 async connect(){}
 db(){return {collection(name){
  const rows=db[name]??=[]
  return {
   async createIndex(){},findOneAndUpdate(q,d){
 if(name==='crm_limits')return {count:1}
 const r=this.updateOne(q,d)
 return r.matchedCount?this.findOne({_id:q._id}):null
},
   findOne(q,opt){
    const row=(opt?.sort?.seq===-1?rows.slice().sort((a,b)=>b.seq-a.seq):rows).find(x=>matches(x,q))
    if(!row)return null
    if(opt?.projection?._id===0)return Object.fromEntries(Object.entries(row).filter(([k])=>opt.projection[k]!==0))
    const out={_id:row._id}
    for(const [k,v] of Object.entries(opt?.projection||row)){
     if(row[k]===undefined)continue
     out[k]=structuredClone(v?.$elemMatch?row[k].filter(e=>matches(e,v.$elemMatch)).slice(0,1):v?.$slice?row[k].slice(0,v.$slice):row[k])
    }
    return out
   },
   countDocuments(q){return rows.filter(r=>matches(r,q)).length},
   find(q,opt){let a=rows.filter(r=>matches(r,q));return {
    sort(s){a.sort((x,y)=>(x.seq-y.seq)*s.seq);return this},
    limit(n){return {toArray:()=>a.slice(0,n).map(row=>Object.fromEntries(Object.entries(row).filter(([k])=>opt?.projection?.[k]!==0)))}}}},
   insertOne(x){x._id??='4'.repeat(24);if(rows.some(r=>r._id===x._id||x.room&&x.room===r.room&&r.seq===x.seq))throw {code:11000};rows.push(x);return {insertedId:x._id}},
   updateMany(q,d){for(const r of rows.filter(x=>matches(x,q)))this.updateOne({_id:r._id},d)},
   updateOne(q,d,opt){
    let row=rows.find(x=>matches(x,q))
    if(!row&&opt?.upsert){row={...q};rows.push(row)}
    if(!row)return {matchedCount:0}
    for(const k in d.$unset)delete row[k]
    for(const [k,val] of Object.entries(d.$max||{}))row[k]=Math.max(row[k]||0,val)
    for(const [key,value] of Object.entries(d.$set||{})){
 const parts=key.split('.'),field=parts.pop()
 parts.reduce((o,k)=>o[k],row)[field]=value
 }
    for(const [k,val] of Object.entries(d.$push||{}))(row[k]??=[]).push(...(val.$each||[val]))
    for(const [k,val] of Object.entries(d.$pull||{}))row[k]=row[k].filter(y=>!matches(y,val))
    for(const [k,val] of Object.entries(d.$inc||{}))row[k]+=val
    return {matchedCount:1}
   },
   deleteOne(q){const n=rows.findIndex(x=>matches(x,q));if(n>=0)rows.splice(n,1);return {deletedCount:n>=0?1:0}}
  }
 }}}
}
const Module=require('node:module'),old=Module._load
Module._load=function(id,...rest){return id==='mongodb'?{ObjectId,MongoClient}:old.call(this,id,...rest)}
process.env.MONGO_URI='mock'
delete process.env.CRM_STAGE_DB

let otp='',pid='pay_first',sequence=0,cookie='',fail=false
const verified=new Map()
const sent=[]
process.env.CRM_FOUNDER_ID=owner
team.email='founder@example.test'
const key='rzp_test_mock',secret=crypto.randomBytes(20).toString('hex')
Object.assign(require('../account-tools'),{configured:()=>true,notify:async(to,subject,body)=>{
 if(subject.includes('billing email'))otp=body.match(/\b\d{6}\b/)[0]
 sent.push(subject)
 return true
}})
delete process.env.RAZORPAY_KEY_ID
delete process.env.RAZORPAY_KEY_SECRET
delete process.env.VERCEL_ENV
require('axios').defaults.adapter=async config=>{
 assert.equal(config.baseURL,'https://api.razorpay.com')
 assert.equal(config.auth.username,key)
 assert.equal(config.auth.password,secret)
 if(fail)throw {response:{status:fail,data:{error:{}}}}
 const url=config.url,id=url.split('/').at(-1)
 let result
 if(config.method==='post'){
  assert.equal(url,'/v1/orders')
  const body=JSON.parse(config.data)
  assert.equal(body.amount,299900);assert.equal(body.currency,'INR')
  result={...body,id:'order_test'+(++sequence)}
 }else if(id==='payments')result={items:[...verified.values()].filter(x=>x.order_id===url.split('/').at(-2))}
 else result=verified.get(id)
 return {data:result,status:200,config,headers:{}}
}
const handler=require('../api/account')
const billing=require('../crm-billing')
const buyer='buyer@example.test'
let ticket
async function call(action,data={},expected=200){
 const res={setHeader(k,v){if(k==='Set-Cookie')cookie=v.split(';')[0]},status(s){this.code=s;return this},json(body){this.body=body}}
 await handler({method:'POST',headers:{cookie,origin:'https://crm.test',host:'crm.test','content-type':'application/json','x-alphadevs':'crm'},body:{action,email:buyer,ticket,...data}},res)
 assert.equal(res.code,expected,action+' got '+res.code+' instead of '+expected)
 return res.body
}
function signed(order,payment){
 const signature=crypto.createHmac('sha256',secret).update(order+'|'+payment).digest('hex')
 return {razorpay_order_id:order,razorpay_payment_id:payment,razorpay_signature:signature}
}
function mockPayment(order,id){verified.set(id,{id,order_id:order,amount:299900,currency:'INR',status:'captured',captured:true,amount_refunded:0})}
function as(id){
 const session=crypto.randomBytes(24).toString('hex')
 db.crm_sessions.push({_id:digest(session),expires:new Date(Date.now()+3600000),owner:id})
 cookie='__Host-ad_session='+session
}
async function test(){
 await call('register',{password,business:'X',person:'X'},402)
 await call('googleRegister',{},402)
 assert.equal((await call('crmPlan')).ready,false)
 await call('billingOrder',{},503)
 process.env.RAZORPAY_KEY_ID=key;process.env.RAZORPAY_KEY_SECRET=secret
 process.env.VERCEL_ENV='production'
 assert.equal((await call('crmPlan')).ready,false)
 delete process.env.VERCEL_ENV
 assert.equal((await call('crmPlan')).ready,true)
 await call('billingOrder',{},401)
 await call('billingCode')
 await call('billingVerify',{code:otp==='123456'?'999999':'123456'},401)
 ticket=(await call('billingVerify',{code:otp})).ticket
 await call('billingVerify',{code:otp},401)
 await call('billingOrder',{email:'other@example.test'},401)
 assert.equal((await call('billingCheck')).state,'new')
 const details={person:'Customer',business:'Studio',password}
 for(const amount of [0,99,100,100.5,'299900',null])await call('billingOrder',{...details,amount},400)
 for(const status of [401,503]){
  fail=status
  await call('billingOrder',details,status===401?401:500)
 }
 fail=false
 const first=await call('billingOrder',{amount:299900,...details})
 assert.equal(first.order_id,first.order)
 assert(!JSON.stringify(first).includes(secret))
 await call('billingPayment',{},400)
 await call('billingPayment',{payment:null},400)
 await call('billingPayment',{payment:{razorpay_payment_id:pid}},400)
 assert.equal(first.amount,299900)
 assert.equal((await call('billingOrder')).order,first.order)
 assert.equal(db.crm_accounts.length,1)
 console.log('PASS free email/Google signup blocked, offline fail-closed, key mode, single-use OTP, ticket binding, order reuse, fixed price')
 const payment=signed(first.order,pid)
 await call('billingPayment',{payment:{...payment,razorpay_signature:'0'.repeat(64)}},400)
 await call('billingCheck',{payment:signed('order_unrelated',pid)},400)
 mockPayment(first.order,pid)
 const good=verified.get(pid)
 for(const bad of [{amount:1},{currency:'USD'},{status:'authorized'},{captured:false},{order_id:'order_wrong'},{amount_refunded:299900}]){
  verified.set(pid,{...good,...bad})
  assert.equal((await call('billingCheck',{payment},202)).state,'processing')
  assert.equal(db.crm_accounts.length,1)
 }
 verified.set(pid,good)
 assert.equal((await call('billingPayment',{payment})).state,'pending')
 assert.equal((await call('billingPayment',{payment})).state,'pending')
 await call('billingPayment',{payment:{...payment,razorpay_signature:'0'.repeat(64)}},400)
 assert.equal(db.crm_accounts.length,2)
 const client=db.crm_accounts.find(u=>u.email===buyer)
 assert(!db.crm_billing_orders[0].details)
 assert.equal((await call('login',{password},402)).code,'PENDING_APPROVAL')
 as(client._id);await call('dashboard',{},402)
 console.log('PASS invalid signatures, amount mismatch, refund, wrong order and replay handling. Payment alone gives no access.')
 const args={workspaceId:owner,id:client._id}
 const other='5'.repeat(24)
 db.crm_accounts.push({_id:other,business:'Unrelated',person:'Other',rows:[],revision:0})
 as(other)
 await call('approveCRM',args,403);await call('crmApplications',args,403)
 as(owner)
 assert.equal((await call('dashboard')).founder,true)
 const apps=await call('crmApplications',args)
 assert.equal(apps.items.length,1);assert(!apps.items[0].hash)
 verified.set(pid,{...good,amount_refunded:299900})
 await call('approveCRM',args,422)
 verified.set(pid,good)
 await call('approveCRM',args);await call('approveCRM',args,409)
 await call('login',{password})
 const own=await call('dashboard')
 assert.equal(own.workspaceId,client._id);assert.equal(own.founder,false)
 await call('dashboard',{workspaceId:owner},403)
 await call('crmApplications',{workspaceId:client._id},403)
 assert.equal((await call('billingOrder')).state,'active')
 console.log('PASS founder-only approval, refunded payment cannot be approved, duplicate approval rejected, separate business dashboard')
 const snapshot=client.crmLicense.until
 client.crmLicense.until=new Date(Date.now()-1000)
 await call('dashboard',{},402)
 await call('login',{password},402)
 client.team.push({id:other,role:'Sales',name:'Staff'})
 as(other);await call('dashboard',{workspaceId:client._id},402)
 await call('teamChat',{actor:other,workspaceId:client._id,op:'list'},402)
 const second=await call('billingOrder')
 assert.notEqual(second.order,first.order)
 await call('billingCheck',{payment},400)
 mockPayment(second.order,'pay_second')
 assert.equal((await call('billingCheck')).state,'active')
 const end=+client.crmLicense.until
 assert(end>Date.now())
 assert.equal((await call('billingCheck')).state,'active')
 assert.equal(+client.crmLicense.until,end)
 assert.equal(client.crmPayments.length,2)
 assert.equal((await call('dashboard',{workspaceId:client._id})).role,'Sales')
 client.crmLicense.until=new Date(Date.now()+2*86400000)
 const expected=billing.nextMonth(client.crmLicense.until)
 const third=await call('billingOrder')
 mockPayment(third.order,'pay_third')
 await call('billingCheck',{payment:signed(third.order,'pay_third')})
 assert.equal(+client.crmLicense.until,+expected)
 assert.equal(billing.nextMonth(new Date('2028-01-31T04:00Z')).toISOString(),'2028-02-29T04:00:00.000Z')
 console.log('PASS expiry for owner, sessions, staff and chat, paid renewal, interrupted checkout recovery, no duplicate month, early renewal, leap year')
}
test().catch(e=>{console.error(e);process.exitCode=1})
