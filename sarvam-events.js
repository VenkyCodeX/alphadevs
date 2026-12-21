'use strict'
// Sarvam campaign callbacks: https://docs.sarvam.ai/voice-agents/api/campaigns/webhooks/webhook-payload
// The CRM workspace ID is supplied by the webhook URL. The scoped bearer header
// is required in addition to the campaign's lead ID and matching phone number.
const phone=value=>{
 if(typeof value!=='string')return ''
 const digits=value.replace(/[^0-9]/g,'')
 return digits.length===10?'91'+digits:digits.length===11&&digits.startsWith('0')?'91'+digits.slice(1):digits
}
const clip=(value,max)=>typeof value==='string'?value.trim().slice(0,max):''
const validDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value
const disposition={
 interested:'Interested',callback:'Callback',not_interested:'Not interested',
 opted_out:'Opted out',needs_review:'Needs review'
}
function normalize(body,workspaceId){
 if(!body||typeof body!=='object'||Array.isArray(body))return null
 const leadId=body.user_identifier,attemptId=body.attempt_id
 if(typeof leadId!=='string'||!/^[a-zA-Z0-9-]{1,80}$/.test(leadId)||
    typeof attemptId!=='string'||!/^[a-zA-Z0-9_.:-]{1,80}$/.test(attemptId)||
    typeof body.app_id!=='string'||!body.app_id||typeof body.campaign_id!=='string'||!body.campaign_id||
    typeof body.user_phone_number!=='string'||!/^\+[1-9]\d{6,14}$/.test(body.user_phone_number))return null
 const status=body.connectivity_status
 if(!['connected','busy','no_answer','failed',null].includes(status))return null
 const vars={...body.final_agent_variables,...body.output_agent_variables}
 const raw=typeof vars.disposition==='string'?vars.disposition.trim().toLowerCase().replace(/[ -]+/g,'_'):''
 let outcome=status==='connected'?(Object.hasOwn(disposition,raw)?disposition[raw]:'Needs review'):status==='busy'?'Busy':status==='no_answer'?'No answer':'Failed'
 const due=outcome==='Callback'&&validDate(vars.callback_date)?vars.callback_date:''
 if(outcome==='Callback'&&!due)outcome='Needs review'
 const seconds=typeof body.duration==='number'&&Number.isFinite(body.duration)?Math.round(body.duration):0
 const ts=Array.isArray(body.interaction_transcript)?body.interaction_transcript.filter(t=>t&&['agent','user'].includes(t.role)&&typeof t.en_text==='string').map(t=>(t.role==='agent'?'Ishita: ':'Customer: ')+t.en_text).join('\n'):''
 // Limit storage in the existing account document; retain the interaction ID for retrieval of the full conversation in Sarvam.
 let transcript=ts.slice(0,4000)
 while(Buffer.byteLength(transcript)>4000)transcript=transcript.slice(0,-1)
 const summary=clip(vars.call_summary,600)|| (status==='connected'?'Conversation completed; review the transcript and extracted fields.':clip(body.failure_reason,300)||'Call did not connect.')
 return {workspaceId,leadId,eventId:'sarvam:'+attemptId,direction:'Outbound',source:'Sarvam',seconds,outcome,summary,
  transcript,due,phone:phone(body.user_phone_number),interactionId:clip(body.interaction_id,120),
  campaignId:clip(body.campaign_id,120),agentId:clip(body.app_id,120),requirements:clip(vars.requirements,500),
  transcriptTruncated:transcript!==ts,connectivity:status||'failed'}
}
module.exports={normalize,phone}
