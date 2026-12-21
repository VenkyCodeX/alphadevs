'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {normalize}=require('../sarvam-events')
const receive=require('../voice-events')
const workspaceId='a'.repeat(24),leadId='b'.repeat(32),token='Bearer ad_'+'c'.repeat(64)
const payload={app_id:'test-agent',app_version:1,campaign_id:'test-campaign',cohort_id:'test-cohort',attempt_id:'test-001',user_identifier:leadId,user_phone_number:'+919000000000',connectivity_status:'connected',completion_status:'completed',duration:41.2,interaction_id:'test/interaction',output_agent_variables:{disposition:'callback',callback_date:'2026-12-23',call_summary:'Requested a website demo',requirements:'Appointment booking'},interaction_transcript:[{role:'agent',en_text:'How can I help?'},{role:'user',en_text:'Please call later.'}]}
const fixture=()=>({revision:1,history:[],leads:[{id:leadId,phone:'9000000000',stage:'New',due:'',archived:false}]})
function runner(row,expected=true){
 let update
 const args={users:{findOne:async q=>expected&&q.voiceHash==='digest:'+token.slice(7)?row:null,updateOne:async(q,change)=>{update={q,change};return{matchedCount:1}}},limits:{},allowed:async()=>true,digest:s=>'digest:'+s,ObjectId:class {constructor(s){this.id=s}},send:(status,body)=>({status,body}),token,source:'Sarvam'}
 return {run:input=>receive({...args,input}),updated:()=>update,args}
}
test('native payload maps exact lead, disposition, follow-up, interaction and transcript',()=>{
 const x=normalize(payload,workspaceId)
 assert.equal(x.leadId,leadId);assert.equal(x.outcome,'Callback');assert.equal(x.due,'2026-12-23')
 assert.equal(x.seconds,41);assert.equal(x.requirements,'Appointment booking')
 assert.equal(x.interactionId,'test/interaction');assert.match(x.transcript,/Customer: Please call later/)
})
test('unanswered, failed, busy and missing disposition are not marked interested',()=>{
 for(const [status,want] of [['no_answer','No answer'],['busy','Busy'],['failed','Failed'],[null,'Failed']])assert.equal(normalize({...payload,connectivity_status:status},workspaceId).outcome,want)
 assert.equal(normalize({...payload,output_agent_variables:{}},workspaceId).outcome,'Needs review')
 assert.equal(normalize({...payload,output_agent_variables:{disposition:'callback',callback_date:'2026-02-30'}},workspaceId).outcome,'Needs review')
 assert.equal(normalize({...payload,output_agent_variables:{disposition:'opted_out'}},workspaceId).outcome,'Opted out')
})
test('unknown identifiers and invalid payload rejected',()=>{
 assert.equal(normalize({...payload,user_identifier:''},workspaceId),null)
 assert.equal(normalize({...payload,user_phone_number:'9000000000'},workspaceId),null)
 assert.equal(normalize({...payload,attempt_id:''},workspaceId),null)
 assert.equal(normalize(null,workspaceId),null)
})
test('transcript extraction is bounded and truncation is explicit',()=>{
 const x=normalize({...payload,interaction_transcript:[{role:'user',en_text:'తెలుగు'.repeat(3000)}]},workspaceId)
 assert.ok(Buffer.byteLength(x.transcript)<=4000);assert.equal(x.transcriptTruncated,true)
})
test('matching lead writes one call and callback with revision guard',async()=>{
 const r=runner(fixture()),result=await r.run(normalize(payload,workspaceId))
 assert.equal(result.status,200);assert.equal(result.body.saved,true)
 const {q,change}=r.updated();assert.equal(q.revision,1);assert.equal(q['leads.id'],leadId)
 assert.equal(change.$push.history.by,'Ishita (Sarvam)');assert.equal(change.$push.history.voice.requirements,'Appointment booking')
 assert.equal(change.$set['leads.$.stage'],'Callback');assert.equal(change.$set['leads.$.due'],'2026-12-23')
})
test('wrong phone, missing lead, revoked key and duplicate do not write',async()=>{
 for(const [row,input,want,expected] of [
 [fixture(),normalize({...payload,user_phone_number:'+919000000001'},workspaceId),422,true],
 [{...fixture(),leads:[]},normalize(payload,workspaceId),404,true],
 [fixture(),normalize(payload,workspaceId),401,false],
 [{...fixture(),history:[{voice:{eventId:'sarvam:test-001'}}]},normalize(payload,workspaceId),200,true]
 ]){
 const r=runner(row,expected);assert.equal((await r.run(input)).status,want);assert.equal(r.updated(),undefined)
 }
})
test('preserves proposal and won stages, and existing earlier callback',async()=>{
 for(const stage of ['Proposal','Won','Callback']){
 const row=fixture();row.leads[0].stage=stage;row.leads[0].due='2026-12-22'
 const r=runner(row);assert.equal((await r.run(normalize(payload,workspaceId))).status,200)
 assert.equal(r.updated().change.$set['leads.$.due'],undefined)
 if(stage!=='Callback')assert.equal(r.updated().change.$set['leads.$.stage'],undefined)
 }
})
test('bad credentials rejected and concurrency returns retry',async()=>{
 const r=runner(fixture())
 assert.equal((await receive({...r.args,token:'bad',input:normalize(payload,workspaceId)})).status,401)
 r.args.users.updateOne=async()=>({matchedCount:0})
 assert.equal((await r.run(normalize(payload,workspaceId))).status,409)
})
test('existing n8n normalized event remains supported',async()=>{
 const r=runner(fixture())
 const response=await receive({...r.args,source:'n8n',input:{workspaceId,leadId,eventId:'n8n-test',outcome:'Interested',summary:'Demo requested',transcript:'',seconds:30,direction:'Outbound'}})
 assert.equal(response.status,200);assert.equal(r.updated().change.$push.history.by,'n8n')
})
