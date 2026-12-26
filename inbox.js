'use strict'
let chosen='',queueMode='Priority',inboxTerm='',lastDay,checking=false
const drafts=new Map()
function priority(l){
 if(!open(l))return 3
 if(l.due)return l.due<day()?0:l.due===day()?1:3
 return l.stage==='New'?2:3
}
const signals=['Overdue','Today','New lead','All']
function initInbox(){
 lastDay=day()
 if(demo)state.history=[
  {leadId:'s0',channel:'Call',note:'Asked about a booking page for the clinic. Follow up with a quote.',by:'Arjun Shah',at:new Date(Date.now()-86400000).toISOString()},
  {leadId:'s1',channel:'WhatsApp',note:'Interested in rental reminders. Requested a short demo.',by:'Maya Iyer',at:new Date(Date.now()-3600000).toISOString()}
 ]
 q('#notice').onclick=()=>{queueMode='Priority';chosen=inboxTerm='';go('Inbox')}
 async function check(){
  if(checking||document.hidden||busy)return
  checking=true
  try{
   if(!demo){
    const pulse=await api({action:'pulse',workspaceId:state.workspaceId})
    if(pulse.role!==state.role){location.reload();return}
    if(pulse.revision!==state.revision&&!busy){
     if(document.querySelector('dialog[open]')||drafts.size){
      toast('Workspace updated. Copy any unsaved edits before reloading.');return
     }
     const before=new Set(state.leads.map(l=>l.id)),rev=state.revision
     const latest=await api({action:'dashboard',workspaceId:state.workspaceId})
     if(rev!==state.revision||busy||drafts.size||document.querySelector('dialog[open]'))return
     state=latest;configureOps();render()
     if(state.leads.some(l=>!before.has(l.id)&&!l.archived))toast('New lead available. Check your Inbox.')
    }
   }
   if(lastDay!==day()){
    lastDay=day();render()
    if(state.leads.some(l=>!l.archived&&priority(l)<2))toast('You have follow-ups due. Open Inbox to review.')
   }
  }catch{toast('Could not refresh alerts. Retrying in a minute.')}
  finally{checking=false}
 }
 setInterval(check,60000)
 document.addEventListener('visibilitychange',check)
}
function inboxView(){
 const live=state.leads.filter(l=>!l.archived),counts=[0,0,0,0]
 for(const l of live)counts[priority(l)]++
 const total=live.length-counts[3],badge=q('#alerts'),notice=q('#notice'),box=q('#inbox')
 badge.textContent=total;badge.hidden=!total
 notice.hidden=view!=='Overview'||!total
 notice.textContent=counts[0]+' overdue  ·  '+counts[1]+' due today  ·  '+counts[2]+' new without a follow-up     →   Open Inbox'
 box.hidden=view!=='Inbox'
 if(box.hidden){box.replaceChildren();return false}
 for(const id of ['ops','charts','list','stats','sales','add'])q('#'+id).hidden=true
 q('#subtitle').textContent='Follow-ups and conversations · In-app alerts refresh every minute while open · IST'
 const left=el('section'),right=el('section'),list=el('div','','threads'),tabs=el('div','','channels')
 const search=el('input');search.type='search';search.placeholder='Search contacts…';search.value=inboxTerm;search.setAttribute('aria-label','Search conversations')
 left.append(tabs,search,list);box.replaceChildren(left,right)
 const sorted=live.sort((a,b)=>priority(a)-priority(b)||a.due.localeCompare(b.due)||b.updated.localeCompare(a.updated))
 function draw(){
  list.replaceChildren();right.replaceChildren()
  for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.mode===queueMode))
  const rows=sorted.filter(l=>(queueMode==='All'||priority(l)<3)&&[l.name,l.business,l.phone,l.service].join(' ').toLowerCase().includes(inboxTerm.trim().toLowerCase()))
  if(!rows.length){
   list.append(el('p',inboxTerm?'No matching leads.':'Your queue is clear.'))
   right.append(el('h2','Conversation history'),el('p','Choose All to browse active contacts or add a contact in Leads.'))
   return
  }
  const lead=rows.find(l=>l.id===chosen)||rows[0];chosen=lead.id
  for(const l of rows){
   const btn=buttonFor('',()=>{chosen=l.id;draw()})
   const n=priority(l)
   btn.append(person(l),color(el('small',n===3?l.stage:signals[n],'signal'),[5,1,0,2][n]))
   btn.setAttribute('aria-pressed',String(l===lead));list.append(btn)
  }
  conversation(right,lead)
 }
 for(const mode of ['Priority','All']){
  const b=buttonFor(mode+' · '+(mode==='All'?live.length:total),()=>{queueMode=mode;chosen='';draw()})
  b.dataset.mode=mode;tabs.append(b)
 }
 search.oninput=()=>{inboxTerm=search.value;draw()}
 draw()
 list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 return true
}
function whatsappNumber(value){
 const digits=value.replace(/\D/g,'')
 if(!value.startsWith('+')&&/^[6-9]\d{9}$/.test(digits))return '91'+digits
 return /^[1-9]\d{7,14}$/.test(digits)&&(value.startsWith('+')||/^91[6-9]\d{9}$/.test(digits))?digits:''
}
function conversation(target,l){
 const head=el('div','','heading'),key=state.actor+'-'+l.id
 head.append(person(l),buttonFor('Lead details',()=>edit(l)))
 target.append(head,el('p',[l.phone,l.service,l.stage,open(l)&&l.due?'Follow up '+date(l.due):''].filter(Boolean).join(' · ')))
 if(state.role!=='Viewer'){
  const editor=el('form'),channel=el('select'),msg=el('textarea'),when=el('input'),label=el('label','Next follow-up'),actions=el('div','','channels'),submit=el('button','Save log','primary'),error=el('output')
  const draft=drafts.get(key)
  options(channel,['WhatsApp','Call','Email','Note']);channel.value=draft?.channel||'WhatsApp';channel.setAttribute('aria-label','Contact channel')
  msg.placeholder='Write a message or record what happened…';msg.required=true;msg.maxLength=800;msg.value=draft?.note||'';msg.setAttribute('aria-label','Conversation note')
  when.type='date';when.value=draft?.due??l.due;label.append(when);label.hidden=!open(l)
  function remember(){drafts.set(key,{channel:channel.value,note:msg.value,due:when.value})}
  const wa=buttonFor(demo?'Preview WhatsApp':'Open WhatsApp',()=>{
   if(!msg.value.trim()){msg.focus();return}
   if(demo){error.textContent='Demo preview · '+l.name+' — '+msg.value;return}
   const phone=whatsappNumber(l.phone)
   if(!phone){error.textContent='Add a mobile number in Lead details. Include + and country code outside India.';return}
   window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(msg.value.trim()),'_blank','noopener,noreferrer')
   error.textContent='Send in WhatsApp. Save the log here after confirming the conversation.'
  })
  wa.className='wa'
  const template=buttonFor('Insert greeting',()=>{
   if(msg.value.trim())return
   msg.value='Hi '+l.name.split(/\s+/)[0]+', this is '+state.person+' from '+state.business+'. I’m following up on your '+(l.service?l.service+' ':'')+'enquiry. Is this a good time to talk?'
   remember();update();msg.focus()
  })
  function update(){wa.hidden=template.hidden=channel.value!=='WhatsApp';template.disabled=!!msg.value.trim();error.textContent=''}
  editor.oninput=()=>{remember();update()}
  const reset=buttonFor('Discard draft',()=>{drafts.delete(key);target.replaceChildren();conversation(target,l)})
  actions.append(wa,template,reset,submit)
  const fields=el('div','','channels');fields.append(channel,label)
  editor.append(fields,msg,actions,el('small','Save log records a manual entry. It never sends a message.'),error)
  target.append(editor);update()
  editor.onsubmit=async e=>{
   e.preventDefault()
   if(busy||!msg.value.trim()||state.role==='Viewer')return
   busy=true;q('#app').inert=true
   try{
    const data={leadId:l.id,channel:channel.value,note:msg.value.trim(),due:when.value}
    let item
    if(demo){
     item={...data,at:new Date().toISOString(),by:state.person}
     l.updated=item.at;l.due=data.due
    }else{
     const saved=await api({action:'contact',...data,workspaceId:state.workspaceId,revision:state.revision})
     state.revision=saved.revision;Object.assign(l,saved.lead);item=saved.item
    }
    state.history.push(item);drafts.delete(key)
    if(priority(l)===3)queueMode='All'
    render();toast('Conversation logged')
   }catch(err){error.textContent=err.message}
   finally{busy=false;q('#app').inert=false}
  }
 }
 const items=state.history.filter(x=>x.leadId===l.id).reverse()
 target.append(el('h2','History · '+items.length))
 if(!items.length)target.append(el('p','No conversations logged yet.'))
 for(const item of items){
  const line=el('article')
  line.append(el('strong',item.channel+' · '+(item.direction==='inbound'?'Client':item.by)),el('small',new Date(item.at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST'),el('div',item.note))
  target.append(line)
 }
}

function openInboxForLead(id){
 const lead=state?.leads?.find(l=>l.id===id)
 if(!lead)return
 chosen=id;queueMode='All';inboxTerm=''
 go('Inbox')
}
