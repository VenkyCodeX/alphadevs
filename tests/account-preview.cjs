// Explicit preview-only smoke test. Runs the actual account handler with disposable identities.
const assert=require('node:assert/strict')
const {randomUUID}=require('node:crypto')
const {MongoClient}=require('mongodb')
const handler=require('../api/account.js')
async function main(){
 assert.equal(process.env.VERCEL_ENV,'preview')
 const client=new MongoClient(process.env.MONGO_URI)
 assert.equal(client.db().databaseName,'alphadevs_crm_preview')
 const users=client.db().collection('crm_accounts'),sessions=client.db().collection('crm_sessions')
 const emails=[randomUUID()+'@example.invalid',randomUUID()+'@example.invalid']
 const password=randomUUID()
 let cookie=''
 async function run(action,fields={},expected=200){
   let code,body
   await handler({method:'POST',headers:{host:'test.invalid',origin:'https://test.invalid','content-type':'application/json','x-alphadevs':'crm','x-real-ip':emails[0],cookie},body:{action,...fields}},{
     setHeader(name,value){if(name==='Set-Cookie')cookie=value.split(';')[0]},
     status(n){code=n;return this},json(data){body=data}
   })
   assert.equal(code,expected)
   return body
 }
 try{
   const profile={business:'Preview check',person:'Test',email:emails[0],password}
   await run('register',profile)
   const first=await run('load')
   const update={rows:[['Sample','Website',2]],revision:0,workspaceId:first.workspaceId}
   await run('save',update)
   await run('save',update,409)
   await run('logout')
   await run('load',{},401)
   await run('register',{...profile,email:emails[1]})
   assert.deepEqual((await run('load')).rows,[])
   await run('save',update,409)
   await run('logout')
   await run('login',{...profile,password:randomUUID()},401)
   await run('login',profile)
   assert.deepEqual((await run('load')).rows,update.rows)
   await run('logout')
 }finally{
   const accounts=await users.find({email:{$in:emails}},{projection:{_id:1}}).toArray()
   for(const {_id} of accounts){
     await sessions.deleteMany({owner:_id})
     await users.deleteOne({_id,email:{$in:emails}})
   }
   assert.equal(await users.countDocuments({email:{$in:emails}}),0)
   await client.close()
 }
}
main().then(()=>{console.log('ACCOUNT_PREVIEW_CHECK_PASSED');process.exit(0)},e=>{console.error('ACCOUNT_PREVIEW_CHECK_FAILED',e.name,Number(e.actual)||0);process.exit(1)})