'use strict'
let voicePick='',voiceFilter='All',voiceSearch=''
const voiceOutcomes=['Interested','Callback','No answer','Not interested','Needs review','Busy','Failed','Opted out']
const voiceBtn=(s,f,c='')=>{const b=el('button',s,c);b.type='button';b.onclick=f;return b}
function initVoice(){
 if(demo){
  for(const [i,o,seconds,note,reply] of [
   [5,1,54,'Requested a call after classes on the scheduled date.','Please call me after the last class.'],
   [8,0,102,'Requested a website walkthrough for the clinic.','Can you show me the appointment flow?'],
   [10,2,0,'No answer. No conversation took place.',''],
   [3,0,86,'Asked about a CRM for interior design enquiries.','Can we track leads by project?']]){
   const l=state.leads[i]
   state.history.push({leadId:l.id,channel:'Call',by:'Simulation',at:new Date(Date.now()-(state.history.length>2?8-state.history.length:6)*210000).toISOString(),note:voiceOutcomes[o]+' · '+note,
    voice:{eventId:'sample-'+i,outcome:voiceOutcomes[o],seconds,direction:i===8?'Inbound':'Outbound',due:o===1?l.due:'',transcript:reply?'Agent: How can we help?\nCustomer: '+reply:''}})
  }
 }
 const anchor=()=>location.hash==='#calling'?'AI Calling':location.hash==='#integrations'?'Integrations':''
 if(anchor()&&!restricted())view=anchor()
 window.addEventListener('hashchange',()=>{if(anchor()&&!restricted())go(anchor())})
}
function voiceView(){
 const box=q('#voice')
 box.replaceChildren()
 box.hidden=!['AI Calling','Integrations'].includes(view)||restricted()
 if(box.hidden)return false
 for(const id of ['ops','charts','list','stats','sales','add'])q('#'+id).hidden=true
 const integrate=view==='Integrations'
 q('#subtitle').textContent=integrate?'Manage how call results reach this workspace.':'Call outcomes, conversation notes and next steps · IST'
 const calls=state.history.filter(h=>h.voice).reverse()
 const hero=el('div','','vcHero'),intro=el('div'),wave=el('div','','vcWave')
 wave.setAttribute('aria-hidden','true')
 for(let i=0;i<48;i++){const bar=el('i');bar.style.height=12+Math.abs(Math.sin(i*.39)*Math.cos(i*.13))*85+'%';bar.style.animationDelay=-i*.12+'s';wave.append(bar)}
 intro.append(el('small',demo?'●   SIMULATION   /   NO PHONE CALLS':calls.length?'●   CALL HISTORY':'VOICE   /   SETUP'),el('h2',integrate?'Connect Ishita to your CRM':demo?'Practice a customer call':'Call activity'),
 el('p',integrate?'Receive Sarvam call results directly, or use n8n for custom workflows.':demo?'Choose a sample lead and see how a call changes your Inbox and follow-ups.':'Review results from Ishita and n8n. Configure calling schedules in Sarvam; this CRM does not initiate calls.'))
 intro.append(voiceBtn(integrate?'View calls →':demo?'Simulate call →':'Manage integrations →',()=>integrate?go('AI Calling'):demo?simulateVoice():go('Integrations'),'vcMain'))
 if(demo&&!integrate)intro.append(voiceBtn('Integrations',()=>go('Integrations'),'vcAlt'))
 hero.append(intro,wave);box.append(hero)
 if(integrate){voiceSetup(box,calls);return true}
 const metrics=el('div','','vcMetrics')
 for(const [title,filter] of [['All calls','All'],['Interested','Interested'],['Callbacks','Callback'],['Unanswered','No answer']]){
  const b=voiceBtn('',()=>{voiceFilter=filter;voiceSearch='';render()},voiceFilter===filter?'selected':'')
  b.append(el('span',title),el('strong',calls.filter(x=>filter==='All'||x.voice.outcome===filter).length))
  metrics.append(b)
 }
 const grid=el('div','','vcGrid'),left=el('section'),right=el('section'),list=el('div','','vcList'),search=el('input'),filters=el('select'),tools=el('div','','vcTools')
 search.type='search';search.placeholder='Search calls';search.setAttribute('aria-label','Search calls');search.value=voiceSearch
 for(const f of ['All',...voiceOutcomes,'Inbound','Outbound'])filters.add(new Option(f==='All'?'All calls':f,f))
 filters.setAttribute('aria-label','Filter calls');filters.value=voiceFilter
 filters.onchange=()=>{voiceFilter=filters.value;render()}
 search.oninput=()=>{voiceSearch=search.value;draw()}
 tools.append(search,filters);left.append(el('h2','Call log'),tools,list);grid.append(left,right);box.append(metrics,grid)
 function draw(){
  list.replaceChildren();right.replaceChildren()
  const rows=calls.filter(x=>voiceFilter==='All'||[x.voice.outcome,x.voice.direction].includes(voiceFilter)).map(x=>[x,state.leads.find(l=>l.id===x.leadId)]).filter(([x,l])=>l&&[l.name,l.business,x.note].join(' ').toLowerCase().includes(voiceSearch.trim().toLowerCase()))
  if(!rows.length){list.append(el('p',calls.length?'No matching calls.':'No results received yet.'));right.append(el('h2','Call details'),el('p','Select a call to review its outcome.'));return}
  if(!rows.some(([x])=>x.voice.eventId===voicePick))voicePick=rows[0][0].voice.eventId
  for(const [x,l] of rows){
   const v=x.voice,selected=v.eventId===voicePick,time=new Date(x.at).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})
   const row=voiceBtn('',()=>{voicePick=v.eventId;draw();if(matchMedia('(max-width:850px)').matches)right.scrollIntoView({block:'start'})},selected?'selected':'')
   row.setAttribute('aria-pressed',String(selected))
   const title=el('div');title.append(el('strong',l.name),el('small',v.direction+' · '+time))
   const pill=()=>el('span',v.outcome,'vcBadge vc'+voiceOutcomes.indexOf(v.outcome))
   row.append(title,pill());list.append(row)
   if(!selected)continue
   right.append(pill(),el('h2',l.name),el('p',[l.business,v.direction,Math.floor(v.seconds/60)+'m '+v.seconds%60+'s'].filter(Boolean).join(' · ')),el('small',time+' IST · '+x.by),el('h3','Call summary'),el('p',x.note.slice(v.outcome.length+3)))
   if(v.due)right.append(el('p','Callback requested · '+date(v.due)))
   if(v.requirements)right.append(el('h3','Customer requirements'),el('p',v.requirements))
   if(v.outcome==='Opted out')right.append(el('p','Do not contact again. Exclude this recipient from future campaigns.','vcWarning'))
   right.append(el('h3','Transcript'),el('div',v.transcript||'No transcript provided.','vcText'))
   if(v.transcriptTruncated)right.append(el('small','Excerpt only. Open this interaction in Sarvam for the full transcript.'))
   if(v.interactionId)right.append(el('h3','Sarvam interaction ID'),el('code',v.interactionId))
   if(v.campaignId)right.append(el('h3','Campaign ID'),el('code',v.campaignId))
   if(!l.archived)right.append(voiceBtn('Open conversation →',()=>{chosen=l.id;queueMode='All';inboxTerm='';go('Inbox')},'primary'),voiceBtn('View lead',()=>edit(l)))
  }
 }
 draw();return true
}
function simulateVoice(){
 const dlg=el('dialog','','vcDialog'),f=el('form'),contact=el('select'),out=el('select'),due=el('input'),msg=el('textarea')
 for(const l of state.leads.filter(l=>!l.archived&&open(l)))contact.add(new Option(l.name+' · '+l.stage,l.id))
 if(!contact.length)return toast('Add an open sample lead first.')
 for(const name of voiceOutcomes.slice(0,4))out.add(new Option(name,name))
 out.value='Callback';due.type='date';due.min=day();due.value=day(1)
 msg.maxLength=500;msg.required=true;msg.rows=3
 const field=(title,item)=>{const label=el('label',title);label.append(item);f.append(label);return label}
 f.append(el('h2','Simulate a call'),el('p','Fictional details only. No number is dialled.'))
 field('Lead',contact);field('Outcome',out);const when=field('Callback date · IST',due);field('Sample conversation summary',msg)
 const refresh=()=>{when.hidden=due.disabled=out.value!=='Callback';due.required=!when.hidden;msg.value=['Requested a product demo.','Requested a return call.','No answer.','Declined the offer.'][out.selectedIndex]}
 refresh();out.onchange=refresh
 const save=el('button','Save simulation','primary');save.type='submit'
 f.append(save,voiceBtn('Cancel',()=>dlg.close()))
 f.onsubmit=e=>{
  e.preventDefault()
  const l=state.leads.find(l=>l.id===contact.value)
  if(!demo||!l||!msg.value.trim())return
  const at=new Date().toISOString(),callback=due.disabled?'':due.value
  if(callback&&['New','Callback'].includes(l.stage)){l.stage='Callback';if(!l.due||callback<l.due)l.due=callback}
  l.updated=at;voicePick=crypto.randomUUID();voiceFilter='All';voiceSearch=''
  state.history.push({leadId:l.id,at,channel:'Call',by:'Simulation',note:out.value+' · '+msg.value.trim(),voice:{eventId:voicePick,due:callback,outcome:out.value,direction:'Outbound',seconds:out.value==='No answer'?0:48}})
  dlg.close();render();toast('Simulation saved in call log and Inbox')
 }
 dlg.append(f);document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal()
}
function voiceSetup(box,calls){
 const area=el('div','','vcGrid'),info=el('section'),flow=el('section')
 box.append(area);area.append(info,flow)
 info.append(el('h2','Sarvam AI · Ishita'),el('p','Receive a campaign result for each call attempt. Call results are written to an existing lead only when the CRM ID and phone number match. The CRM records outcomes, summaries, extracted requirements, callback dates and a transcript excerpt.'))
 const docs=el('a','Sarvam webhook setup ↗');docs.href='https://docs.sarvam.ai/voice-agents/settings/webhooks';docs.target='_blank';docs.rel='noopener noreferrer';info.append(docs)
 flow.append(el('h2','Connection checklist'),el('p','1. Create a CRM key below. In Sarvam → Settings → Webhooks, create a saved webhook using the HTTPS URL below and add the Authorization custom header. Have your administrator configure the Sarvam signing secret server-side before testing.'),
 el('p','2. In Ishita, configure output variables: disposition (interested, callback, not_interested, opted_out, needs_review), call_summary, requirements and callback_date (YYYY-MM-DD).'),
 el('p','3. Map the cohort user identifier to the exact CRM lead ID and the recipient phone to E.164. Choose the saved webhook in your campaign settings.'),
 el('p','4. Test with your own, consenting test lead first. Use a consented contact list, honour opt-outs and keep dialing schedules and budgets in Sarvam.'),
 el('h3','Optional · n8n'),el('p','For a custom flow, use the normalized CRM result format and the same scoped Authorization header.'))
 const link=el('a','Download n8n test workflow ↓');link.href='alphadevs-calls.json';link.download='alphadevs-calls.json';flow.append(link)
 if(demo||state.role!=='Owner'){info.append(el('p',demo?'Demo only. Sign in to your own workspace to configure a key.':'Only the workspace owner can manage access.'));return}
 const active=state.leads.filter(l=>!l.archived),select=el('select'),leadId=el('code')
 select.setAttribute('aria-label','Test lead for Sarvam')
 for(const l of active)select.add(new Option(l.name+' · '+l.business,l.id))
 select.onchange=()=>leadId.textContent=select.value||'Create a test lead first.'
 select.onchange()
 info.append(el('h3','Sarvam webhook URL'),el('code',location.origin+'/api/sarvam-callback?workspaceId='+encodeURIComponent(state.workspaceId)),el('h3','n8n endpoint'),el('code',location.origin+'/api/account'),el('h3','Workspace ID'),el('code',state.workspaceId),el('h3','Test lead ID'),select,leadId,
 el('h3',state.voiceLinked?'Key enabled (not proof of connection)':'No key issued'),el('p',calls.length?'Last result received '+new Date(calls[0].at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST':'Waiting for the first result.'))
 info.append(voiceBtn(state.voiceLinked?'Revoke key':'Create key',async()=>{
  if(busy||!confirm(state.voiceLinked?'Stop this integration from writing new call results?':'Allow this key to log calls and schedule callbacks in this workspace?'))return
  busy=true;q('#app').inert=true
  try{
   const result=await api({action:'voiceKey',workspaceId:state.workspaceId,operation:state.voiceLinked?'revoke':'create',revision:state.revision})
   state.revision=result.revision;state.voiceLinked=!!result.token;render()
   if(result.token){
    const d=el('dialog','','vcDialog'),key=el('input')
    key.readOnly=true;key.value='Bearer '+result.token;key.setAttribute('aria-label','Authorization value')
    d.append(el('h2','Save this Authorization header securely'),el('p','Header name: Authorization. Paste the complete value in Sarvam’s saved webhook headers or n8n Header Auth. Shown once; revoke it if exposed.'),key,voiceBtn('Select value',()=>key.select()),voiceBtn('Done',()=>d.close()))
    document.body.append(d);d.onclose=()=>d.remove();d.showModal()
   }
  }catch(e){toast(e.message)}finally{busy=false;q('#app').inert=false}
 },'primary'))
}

