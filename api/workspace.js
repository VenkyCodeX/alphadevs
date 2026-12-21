const crypto=require('node:crypto')
const {MongoClient}=require('mongodb')
let connection
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST')return res.status(405).end()
 if(!process.env.MONGO_URI||!process.env.CRM_KEY_HASHES)return res.status(503).end()
 if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).end()
 try{
   const {key,rows,revision}=req.body||{}
   if(typeof key!=='string'||key.length<32||key.length>128)return res.status(401).end()
   const hash=crypto.createHash('sha256').update(key).digest('hex')
   const tenant=JSON.parse(process.env.CRM_KEY_HASHES)[hash]
   if(typeof tenant!=='string'||!tenant)return res.status(401).end()
   if(rows!==undefined&&(!Number.isSafeInteger(revision)||revision<0||!Array.isArray(rows)||rows.length>50||
     !rows.every(r=>Array.isArray(r)&&r.length===3&&typeof r[0]==='string'&&r[0].trim()&&r[0].length<=45&&['WhatsApp','Website','Meta'].includes(r[1])&&[0,1,2].includes(r[2]))))return res.status(400).end()
   if(!connection)connection=(async()=>{
     const client=await MongoClient.connect(process.env.MONGO_URI,{maxPoolSize:4,serverSelectionTimeoutMS:6000})
     const collection=client.db().collection('workspaces')
     await collection.createIndex({tenant:1},{unique:true})
     return collection
   })().catch(err=>{connection=null;throw err})
   const collection=await connection
   const doc=rows===undefined?
     await collection.findOneAndUpdate({tenant},{$setOnInsert:{tenant,rows:[],revision:0}},{upsert:true,returnDocument:'after'}):
     await collection.findOneAndUpdate({tenant,revision},{$set:{rows},$inc:{revision:1}},{returnDocument:'after'})
   if(!doc)return res.status(409).end()
   return res.json({success:true,data:{rows:doc.rows,revision:doc.revision}})
 }catch{return res.status(503).end()}
}