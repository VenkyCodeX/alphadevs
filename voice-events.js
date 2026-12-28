'use strict'
// Only trusted, normalized post-call events for existing leads. Never dial.
module.exports=async function receive({users,limits,allowed,digest,ObjectId,send,input,token,source='n8n'}){
 const {workspaceId,leadId,eventId,outcome,summary,transcript='',seconds,direction,due=''}=input
 if(typeof workspaceId!=='string'||!/^[a-f0-9]{24}$/.test(workspaceId)||!/^Bearer ad_[a-f0-9]{64}$/.test(token))return send(401)
 const query={_id:new ObjectId(workspaceId),voiceHash:digest(token.slice(7))}
 const row=await users.findOne(query,{projection:{revision:1,history:1,leads:1}})
 if(!row)return send(401)
 if(!await allowed(limits,'calls:'+workspaceId,600))return send(429)
 if(typeof eventId!=='string'||!/^[a-zA-Z0-9_.:-]{1,100}$/.test(eventId)||typeof leadId!=='string'||
   !['Interested','Callback','No answer','Not interested','Needs review','Busy','Failed','Opted out'].includes(outcome)||!['Inbound','Outbound'].includes(direction)||
   !Number.isInteger(seconds)||seconds<0||seconds>86400||typeof summary!=='string'||!summary.trim()||summary.length>600||
   typeof transcript!=='string'||Buffer.byteLength(transcript)>(source==='Sarvam'?4000:1200)||typeof due!=='string'||
   (due&&(!/^\d{4}-\d{2}-\d{2}$/.test(due)||!Number.isFinite(Date.parse(due))||new Date(due).toISOString().slice(0,10)!==due))||
   (outcome==='Callback'?!due:!!due))return send(400)
 const history=row.history||[]
 if(history.some(x=>x.voice?.eventId===eventId))return send(200,{duplicate:true})
 const lead=row.leads?.find(x=>x.id===leadId&&!x.archived)
 if(!lead)return send(404)
 if(source==='Sarvam'&&(!input.phone||require('./sarvam-events.js').phone(lead.phone)!==input.phone))return send(422,{reason:'Lead phone does not match campaign recipient'})
 if(history.length>=2000)return send(422)
 const at=new Date().toISOString()
 const item={at,leadId,channel:'Call',by:source==='Sarvam'?'Ishita (Sarvam)':'n8n',note:outcome+' · '+summary.trim(),voice:{eventId,outcome,seconds,direction,transcript,due}}
 if(source==='Sarvam')Object.assign(item.voice,{source,interactionId:input.interactionId,campaignId:input.campaignId,agentId:input.agentId,requirements:input.requirements,transcriptTruncated:input.transcriptTruncated,connectivity:input.connectivity})
 const fields={'leads.$.updated':at}
 if(due&&['New','Callback'].includes(lead.stage)){
   fields['leads.$.stage']='Callback'
   if(!lead.due||due<lead.due)fields['leads.$.due']=due
 }
 const result=await users.updateOne({...query,revision:row.revision,'leads.id':leadId},
  {$set:fields,...(outcome==='Opted out'?{$addToSet:{ishitaBlocked:require('./sarvam-events.js').phone(lead.phone)}}:{}),$inc:{revision:1},$push:{history:item}})
 return result.matchedCount?send(200,{saved:true}):send(409,{retry:true})
}

