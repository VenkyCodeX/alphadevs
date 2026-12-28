'use strict'
const {phone}=require('./sarvam-events.js')
const languages=['English','Telugu','Hindi']
function configured(owner,env=process.env){
 return env.VERCEL_ENV==='production' && owner==='6b260818c115343df810cdf9' &&
 env.ISHITA_ENABLED==='true' && !!env.SARVAM_API_KEY &&
 ['SARVAM_ORG_ID','SARVAM_WORKSPACE_ID','SARVAM_CAMPAIGN_ID'].every(k=>/^[\w-]+$/.test(env[k]||'')) &&
 env.SARVAM_CAMPAIGN_ID!=='Ishita-CRM--b256f789-04e5'
}
function prepare({lead,input,user,leads,actor,owner,env=process.env}){
 if(input.id || actor!==owner || input.callConsent!==true || lead.archived || lead.stage!=='New')return
 const number=phone(lead.phone)
 const language=input.callLanguage||'English'
 if(!/^91[6-9]\d{9}$/.test(number)||!languages.includes(language))return 'invalid'
 const same=leads.filter(l=>phone(l.phone)===number)
 if(user.ishitaBlocked?.includes(number)||same.some(l=>user.history?.some(h=>h.leadId===l.id&&h.voice?.outcome==='Opted out')))return 'blocked'
 if(same.length||user.ishitaNumbers?.includes(number))return 'duplicate'
 if(!configured(owner,env)||!user.voiceHash)return 'disabled'
 return {number,language,at:lead.updated,by:actor,status:'pending'}
}
async function submit(lead,job,env=process.env,request=fetch){
 if(!job||job.status!=='pending'||!configured(job.by,env)||phone(lead.phone)!==job.number)return 'blocked'
 const url='https://apps.sarvam.ai/api/scheduling/v1/orgs/'+env.SARVAM_ORG_ID+'/workspaces/'+env.SARVAM_WORKSPACE_ID+'/campaigns/'+env.SARVAM_CAMPAIGN_ID+'/cohorts/stream'
 const user={user_identifier:lead.id,user_phone_number:'+'+job.number,
  app_variables:{lead_name:lead.name,company_name:lead.business||'Individual',enquiry_notes:lead.service||'Service enquiry',test_id:lead.id,user_name:lead.name},
  app_overrides:{initial_language_name:job.language}}
 try{
  const res=await request(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(6000),
   headers:{'Content-Type':'application/json','X-API-Key':env.SARVAM_API_KEY},
   body:JSON.stringify({name:'lead-'+lead.id,users:[user]})})
  if(!res.ok)return res.status>=500?'unknown':'rejected'
  const data=await res.json()
  if(data.result?.rejected_records||data.status==='failed')return 'rejected'
  return data.cohort_id?'submitted':'unknown'
 }catch{return 'unknown'}
}
module.exports={configured,prepare,submit}
