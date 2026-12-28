const assert=require('node:assert/strict')
const {prepare,submit}=require('./ishita')
const owner='6b260818c115343df810cdf9'
const env={VERCEL_ENV:'production',ISHITA_ENABLED:'true',SARVAM_API_KEY:'mock',SARVAM_ORG_ID:'org',SARVAM_WORKSPACE_ID:'work',SARVAM_CAMPAIGN_ID:'campaign'}
const lead={id:'example',phone:'9000000000',name:'Sample',stage:'New',updated:'now'}
const base={owner,actor:owner,lead,input:{callConsent:true},user:{voiceHash:'test'},leads:[],env}
async function test(){
 for(const change of [{input:{}},{input:{callConsent:'true'}},{input:{id:'edit',callConsent:true}},{actor:'other'},{lead:{...lead,archived:true}},{lead:{...lead,stage:'Won'}}])assert.equal(prepare({...base,...change}),undefined)
 assert.equal(prepare({...base,env:{...env,VERCEL_ENV:'preview'}}),'disabled')
 assert.equal(prepare({...base,user:{ishitaBlocked:['919000000000']}}),'blocked')
 assert.equal(prepare({...base,leads:[lead]}),'duplicate')
 for(const language of ['English','Hindi','Telugu']){
 const job=prepare({...base,input:{callConsent:true,callLanguage:language}})
 const result=await submit(lead,job,env,async(url,options)=>{
 const {users}=JSON.parse(options.body)
 assert.equal(users.length,1);assert.equal(users[0].user_identifier,lead.id)
 assert.equal(users[0].app_overrides.initial_language_name,language)
 assert.equal(users[0].user_phone_number,'+919000000000')
 return {ok:true,json:async()=>({cohort_id:'mock'})}
 })
 assert.equal(result,'submitted')
 }
 assert.equal(await submit(lead,prepare(base),env,async()=>{throw Error()}),'unknown')
 console.log('Passed consent, scope, edit, duplicate, opt-out, language, payload and timeout checks')
}
test().catch(e=>{console.error(e);process.exitCode=1})
