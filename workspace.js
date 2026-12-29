'use strict'
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const demo=new URLSearchParams(location.search).get('demo')==='1'
const form=q('#editor'),modal=q('dialog')
const paths={
 voice:'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4',
 plug:'M8 3v5m8-5v5M5 8h14v3a7 7 0 0 1-14 0zM12 18v4',
 shield:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12l3 3 5-6',
 chat:'M3 4h18v13H9l-6 4z M7 9h10 M7 12h6',
 staff:'M8 21v-3a6 6 0 0 1 12 0v3 M10 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M3 8v6 M0 11h6',
 expense:'M3 6h18v14H3z M3 6l13-4v4 M21 11h-7v5h7',
 profit:'M3 3v18h18 M7 15l5-6 4 3 5-7 M16 5h5v5',
 receipt:'M5 3h14v18l-4-2-3 2-3-2-4 2z M8 7h8 M8 11h8 M8 15h4',
 contract:'M14 4H4v17h16v-9 M9 15l1-4 9-9 3 3-9 9z M8 18h8',
 tasks:'M3 6l2 2 4-4 M12 6h9 M3 14l2 2 4-4 M12 14h9 M12 20h9',
 customer:'M5 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M15 21v-2q0-5-6-5t-6 5v2 M15 12l2 2 5-6',
 calendar:'M3 5h18v16H3Z M7 3v4 M17 3v4 M3 10h18 M7 15h3 M14 15h3',
 quote:'M5 3h10l4 4v14H5Z M14 3v5h5 M9 12h6 M9 16h4',
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 users:'M15 21v-2q0-5-6-5t-6 5v2 M5 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M17 4q6 3 0 7 M18 15q4 1 3 6',
 clock:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M12 7v5l3 2',
 trophy:'M7 3h10v6a5 5 0 0 1-10 0z M7 5H3q0 6 4 6 M17 5h4q0 6-4 6 M12 14v6 M7 21h10',
 box:'M3 4h18v5H3z M5 9v11h14V9 M10 13h4',
 exit:'M10 4H4v16h6 M9 12h12 M16 7l5 5-5 5',
 plus:'M5 12h14 M12 5v14',money:'M5 5h14 M5 10h14 M5 5q14 0 8 8-2 2-8 2l8 7'
}
function icon(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 svg.innerHTML='<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="'+paths[name]+'"/>'
 return svg
}
all('[data-icon]').forEach(b=>b.prepend(icon(b.dataset.icon)))
const stages=['New','Callback','Booked','Proposal','Won','Lost'],sources=['Website','WhatsApp','Meta','Phone','Referral','Google','Other']
const palette=[['#285ad7','#e8efff','#78bcff'],['#a45a06','#fff2d9','#ffc875'],['#6434c6','#f0eaff','#b299ff'],['#03768f','#dcf7ff','#55d8ee'],['#087958','#dbf8ed','#51d7a4'],['#ac384a','#ffe8ec','#ff9d9d']]
function color(el,i){['--ink','--tint','--light'].forEach((key,n)=>el.style.setProperty(key,palette[i][n]));return el}
function el(tag,txt='',cls=''){const e=document.createElement(tag);e.textContent=txt;e.className=cls;return e}
function options(s,arr,first){if(first)s.add(new Option(first,''));for(const v of arr)s.add(new Option(v,v))}
options(q('#source'),sources,'All sources');options(q('#stage'),stages,'All stages')
options(form.elements.source,sources);options(form.elements.stage,stages)
const initials=s=>s.trim().split(/\s+/).slice(0,2).map(t=>t[0]).join('').toUpperCase()
const day=(n=0)=>new Date(Date.now()+19800000+n*86400000).toISOString().slice(0,10)
const date=s=>new Date(s+'T00:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
const money=n=>'₹'+n.toLocaleString('en-IN')
const open=l=>!['Won','Lost'].includes(l.stage)
const blank={name:'',business:'',source:'Website',stage:'New',due:'',email:'',phone:'',service:'',note:'',updated:'',amount:0,id:'',archived:false}
function sample(){
 const names=['Riya Sharma','Kabir Rao','Meera Shah','Nikhil Jain','Aditi Kumar','Naveen Roy','Kavya Singh','Aman Das','Devika Nair','Arun Rao','Tara Paul','Rohan Patel']
 const businesses=['River Dental','Northline Rentals','Mango Studio','Indigo Homes','Green Leaf Cafe','Veda Classes','Salt & Lime','Summit Interiors','Lotus Care','City Cycles','Studio Nine','Bluebird Tours']
 return {business:'AlphaDevs',person:'Demo user',leads:names.map((name,i)=>({...blank,id:'s'+i,name,business:businesses[i],stage:stages[[1,3,2,0,4,1,5,4,0,2,0,0][i]],service:['Website','AI automation','Local SEO','Custom CRM'][i%4],source:sources[i%6],amount:[24000,14999,5000,30000,20000,18000,4999,24999,14000,7500,0,30000][i],due:i<3?day(i-1):i===5?day(3):''}))}
}
let state,view='Overview',page=0,editing,busy=false,timer
const size=10
async function api(data){
 const res=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json','X-AlphaDevs':'crm'},body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(20000)})
 if(res.status===401){location.replace('login.html');throw Error('Sign in again.')}
 if(res.status===402){
  const data=await res.json()
  if(data.code==='TEAM_EXPIRED'){
   q('#app').hidden=true;q('#loading').hidden=false
   q('#loading').textContent='This workspace is paused. Ask the business owner to renew the CRM plan.'
  }else location.replace('/register')
  throw Error('Workspace access is paused.')
 }
 if(res.status===403&&data.action==='pulse')location.replace('workspace.html')
 if(!res.ok&&data.action==='invite'){
  const {code}=await res.json().catch(()=>({}))
  const reason={
   SELF:'This is your own account. Enter a teammate’s email.',
   MEMBER:'This person is already on the team. Use Edit role in the team list.',
   STALE:'The team changed while you were inviting. Review the email and role, then try again.',
   DELIVERY_FAILED:'Email delivery failed. Try sending the invitation again.'
  }[code]
  const fallback={400:'Check the email and role.',403:'Only the workspace owner can invite teammates.',
   409:'Check whether this person is already a member before sending another invitation.',
   422:'The team has reached its 50-member limit.',429:'Too many invitation attempts. Wait 15 minutes before trying again.'}
  throw Object.assign(Error(reason||fallback[res.status]||'Could not confirm delivery. Check with the recipient before retrying.'),{code})
 }
 if(!res.ok)throw Error(({403:'Access denied. Refresh or switch to your own workspace.',404:'Account not found. Check the account ID and email.',429:'Too many attempts. Please try again later.',400:view==='Security'?'Check your confirmation or request a fresh code.':'Check the lead details, including phone and email.',409:'Workspace changed. Reload before editing again.',422:'Workspace limit reached (2,000 records).'})[res.status]||'Workspace unavailable. Reload to check your changes.')
 return res.json()
}
function toast(msg){clearTimeout(timer);q('#toast').textContent=msg;q('#toast').hidden=false;timer=setTimeout(()=>q('#toast').hidden=true,5000)}
function person(l){
 const e=el('div','','person'),info=el('div')
 info.append(el('strong',l.name),el('span',l.business||l.phone||l.service||l.source))
 e.append(color(el('div',initials(l.name),'avatar'),stages.indexOf(l.stage)),info)
 return e
}
function due(l){
 if(!open(l)||!l.due)return el('span','—')
 return el('span',l.due===day()?'Today':l.due===day(1)?'Tomorrow':date(l.due),l.due<day()?'late':l.due===day()?'today':'')
}
function go(name){
 if(state?.role===developerRole&&!['Projects','Workforce','Inbox'].includes(name))name='Projects'
 view=name;page=0;q('#assignedFilter').value=q('#search').value=q('#stage').value=q('#source').value=''
 render();window.scrollTo(0,0)
}
all('[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page))
function render(){
 if(state.role===developerRole&&!['Projects','Workforce','Inbox'].includes(view))view='Projects'
 const active=state.leads.filter(l=>!l.archived),pipeline=active.filter(open),won=active.filter(l=>l.stage==='Won')
 const follow=pipeline.filter(l=>l.due).sort((a,b)=>a.due.localeCompare(b.due)),urgent=follow.filter(l=>l.due<=day()).length
 const total=ls=>money(ls.reduce((sum,l)=>sum+l.amount,0))
 const overview=view==='Overview'
 q('#crumb').textContent=view;q('h1').textContent=overview?state.business:view
 q('#subtitle').textContent=overview?'Sales overview · '+date(day())+' IST':({'Follow-ups':'Open leads by next follow-up date · India time','Archive':'Open a lead to restore it.','Won deals':'Total agreed value '+total(won)+' · Excludes payment tracking','Leads':'Select a name to edit contact details and notes.'})[view]
 q('#count').textContent=urgent;q('#count').hidden=!urgent
 all('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.page===view);b.setAttribute('aria-pressed',String(b.dataset.page===view))})
 q('#people').hidden=view!=='Workforce'
 clientLinks(overview)
 q('#delivery').hidden=view!=='Delivery'
 q('#security').hidden=view!=='Security'
 q('#voice').hidden=!['AI Calling','Integrations'].includes(view)
 if(inboxView()||voiceView()||securityView()||deliveryView()||peopleView()||opsView()||workView()||salesView())return
 q('#charts').hidden=q('#stats').hidden=!overview
 if(overview){
  const stats=q('#stats');stats.replaceChildren()
  for(const [name,value,detail,img,c,to] of [
   ['Total leads',active.length,pipeline.length+' open','users',0,'Leads'],
   ['Follow-ups',urgent,'Due today or overdue','clock',1,'Follow-ups'],
   ['Open pipeline',total(pipeline),'Potential deal value','money',2,'Leads'],
   ['Won value',total(won),won.length+' deals won','trophy',4,'Won deals']]){
    const b=el('button','','stat'),a=el('div',name,'metric'),i=color(el('span','','icon'),c)
    i.append(icon(img));a.append(i);b.append(a,el('strong',value),el('small',detail));b.onclick=()=>{go(to);if(name==='Open pipeline'){q('#stage').value='Open';render()}};stats.append(b)
   }
  const bars=q('#bars'),queue=q('#queue');bars.replaceChildren();queue.replaceChildren()
  const counts=stages.map(s=>active.filter(l=>l.stage===s).length)
  stages.forEach((s,i)=>{
   const b=color(el('button','','bar'),i),bar=el('i')
   bar.style.height=counts[i]*70/Math.max(...counts,1)+'%'
   b.append(el('strong',counts[i]),bar,el('small',s))
   b.onclick=()=>{go('Leads');q('#stage').value=s;render()};bars.append(b)
  })
  for(const l of follow.slice(0,4)){const b=el('button','','task');b.append(person(l),due(l));b.onclick=()=>edit(l);queue.append(b)}
  if(!follow.length)queue.append(el('p','Set a follow-up date on a lead to see it here.'))
 }
 const term=q('#search').value.trim().toLowerCase(),stage=q('#stage').value,source=q('#source').value
 const base=view==='Archive'?state.leads.filter(l=>l.archived):view==='Follow-ups'?follow:view==='Won deals'?won:active
 const list=base.filter(l=>matchAssignee(l)&&(!stage||(stage==='Open'?open(l):l.stage===stage))&&(!source||source===l.source)&&[l.name,l.business,l.phone,l.email,l.service,l.note].some(s=>s.toLowerCase().includes(term)))
 if(view!=='Follow-ups')list.sort((a,b)=>b.updated.localeCompare(a.updated))
 q('#listTitle').textContent=overview?'Recent leads':view+' · '+list.length
 q('#stage').hidden=view==='Won deals'
 const body=q('tbody');body.replaceChildren()
 page=Math.min(page,Math.max(0,Math.ceil(list.length/size)-1))
 for(const l of list.slice(page*size,page*size+size)){
  const row=el('tr'),name=el('button'),stageBox=color(el('select'),stages.indexOf(l.stage)),more=el('button','Edit')
  name.append(person(l));if(l.assignee&&!restricted()){const title=state.team.find(x=>x.id===l.assignee)?.name;if(title)name.querySelector('.person div:last-child').append(el('span','→ '+title,'assigned'))};if(l.due&&open(l)){const when=due(l);when.classList.add('mobileDate');name.querySelector('.person div:last-child').append(when)};name.onclick=more.onclick=()=>edit(l)
  stageBox.setAttribute('aria-label','Stage for '+l.name);options(stageBox,stages);stageBox.value=l.stage;stageBox.disabled=l.archived||state.role==='Viewer';if(state.role==='Viewer')more.textContent='View'
  stageBox.onchange=()=>save({...l,stage:stageBox.value})
  for(const value of [name,l.source,stageBox,due(l),l.amount?money(l.amount):'—',more]){const cell=el('td');cell.append(value);row.append(cell)}
  body.append(row)
 }
 q('#empty').hidden=!!list.length;q('#empty').textContent=base.length?'No matching leads. Try a different filter.':overview?'Add your first lead to start your pipeline.':'No records in this view.'
 q('#range').textContent=list.length?(page*size+1)+'–'+Math.min((page+1)*size,list.length)+' of '+list.length:'0 records'
 q('#prev').disabled=!page;q('#next').disabled=(page+1)*size>=list.length
}
q('#stage').add(new Option('Open deals','Open'))
for(const s of ['#source','#stage','#search'])q(s).oninput=()=>{page=0;render()}
q('#prev').onclick=()=>{page--;render()}
q('#next').onclick=()=>{page++;render()}
function edit(l){
 editing=l
 for(const field of form.elements)if(field.name)field.value=l[field.name]
 configureLead(l);q('#messageLead').hidden=!l.id||l.archived||state.role==='Viewer';q('#archive').hidden=!l.id||restricted();q('#archive').textContent=l.archived?'Restore':'Archive'
 q('#editorTitle').textContent=(l.id?'Edit ':'Add ')+(view==='Customers'?'customer':'lead')
 q('#error').textContent='';modal.showModal();form.elements.namedItem('name').focus()
}
async function save(lead){
 if(state.role==='Viewer')return
 if(busy)return
 busy=true;q('#app').inert=form.inert=true
 try{
  if(demo){
   if(!lead.name.trim())throw Error('Enter a name.')
   if(restricted())lead.assignee=state.actor
   lead.id ||= crypto.randomUUID();lead.updated=new Date().toISOString()
  }else{
   const result=await api({action:'lead',lead,workspaceId:state.workspaceId,revision:state.revision})
   lead=result.lead;state.revision=result.revision
  }
  const index=state.leads.findIndex(l=>l.id===lead.id)
  if(index<0)state.leads.push(lead)
  else state.leads[index]=lead
  if(lead.archived||lead.stage!=='Won'){
   const client=state.delivery?.find(x=>x.leadId===lead.id)
   if(client)client.account=''
  }
  modal.close()
  if(index<0)go(view==='Overview'||(view==='Customers'&&lead.stage==='Won')?view:'Leads')
  else render()
  toast(lead.archived?'Lead archived':demo?'Updated in sample workspace':'Lead saved')
 }catch(e){
  render()
  const message=e instanceof TypeError?'Connection interrupted. Reload before retrying.':e.message
  if(modal.open)q('#error').textContent=message
  else toast(message)
 }finally{busy=false;q('#app').inert=form.inert=false}
}
q('#add').onclick=()=>view==='Team'?memberForm():view==='Expenses'?expenseForm():workKinds[view]?workEdit(workKinds[view]):addSales()
q('#close').onclick=()=>modal.close()
modal.oncancel=e=>{if(busy)e.preventDefault()}
form.onsubmit=e=>{
 e.preventDefault()
 const lead={...editing,...Object.fromEntries(new FormData(form))}
 lead.name=lead.name.trim();lead.amount=Number(lead.amount)
 if(!lead.name){q('#error').textContent='Enter a lead name.';return}
 save(lead)
}
q('#archive').onclick=()=>save({...editing,archived:!editing.archived})
q('#messageLead').onclick=()=>{if(editing?.id){modal.close();openInboxForLead(editing.id)}}
q('#exit').onclick=async()=>{
 try{if(!demo)await api({action:'logout'});location.replace(demo?'crm.html':'login.html')}
 catch{toast('Unable to sign out. Please retry.')}
}
window.addEventListener('pagehide',()=>{q('#app').hidden=true;modal.close()})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
window.addEventListener('hashchange',()=>{
 if(demo&&state&&!busy&&state.role==='Owner'&&location.hash==='#security')go('Security')
 if(demo&&state&&!busy&&!restricted()&&location.hash==='#finance')go('Profit')
 if(demo&&state&&!busy&&location.hash==='#delivery')go('Delivery')
 if(demo&&state&&!busy&&location.hash==='#workforce')go('Workforce')
})
async function start(){
 try{
  state=demo?sample():await api({action:'dashboard',workspaceId:new URLSearchParams(location.search).get('team')||undefined})
  initSales();if(demo)seedWork();initOps();initInbox();initClients();initVoice()
  q('#owner').textContent=state.person;q('#org').textContent=state.business
  q('.avatar').textContent=initials(state.person)
  q('#preview').hidden=!demo&&!state.staging
  if(!demo&&state.staging)q('#preview').textContent='Test workspace · Changes are saved to a separate test database. Use fictional details only.'
  if(demo)q('#exit').lastChild.textContent='Exit demo'
  if(demo&&location.hash==='#security')view='Security'
  if(demo&&location.hash==='#finance')view='Profit'
  if(demo&&location.hash==='#delivery')view='Delivery'
  if(demo&&location.hash==='#workforce')view='Workforce'
  if(state.role===developerRole)view='Projects'
  render();q('#loading').hidden=true;q('#app').hidden=false
 }catch(err){
  if(err.message==='Workspace access is paused.')return
  q('#loading').textContent='Could not open this workspace. '
  const link=el('a','Open my workspace');link.href='login.html';q('#loading').append(link)
 }
}
const rf=q('#recordForm'),box=q('#recordBox'),field=k=>rf.elements.namedItem(k)
const labels={Customers:'Customer',Meetings:'Meeting',Quotations:'Quote'}
const statuses={Meeting:['Scheduled','Completed','Cancelled'],Quote:['Draft','Sent','Accepted','Declined']}
let current
function initSales(){
 state.records ||= []
 if(!demo)return
 function seed(input){
  state.records.push(salesRecord(input,state.leads,state.records,crypto.randomUUID(),day()))
 }
 for(const [i,time,topic,n] of [[1,'11:00','Booking workflow',0],[4,'14:30','Website handover',0],[2,'10:30','Search visibility review',1]]){
  seed({id:'',leadId:'s'+i,kind:'Meeting',status:'Scheduled',date:day(n),time,duration:30,topic,place:'Video call',note:''})
 }
 for(const [i,status] of [[1,'Sent'],[4,'Accepted'],[2,'Draft']]){
  const l=state.leads[i]
  seed({id:'',leadId:l.id,kind:'Quote',status,until:day(14),discount:0,terms:'50% advance and 50% on delivery.',items:[{item:l.service,qty:1,rate:l.amount}]})
 }
}
function salesView(){
 const kind=labels[view],panel=q('#sales'),isClient=kind==='Customer'
 panel.hidden=!kind;q('#list').hidden=!!kind
 q('#add').lastChild.textContent=kind?'Add '+kind.toLowerCase():'Add lead'
 if(!kind)return false
 q('#stats').hidden=q('#charts').hidden=true
 q('#subtitle').textContent={Customers:'Contacts with won deals · Update details from their lead record.',Meetings:'Plan conversations and record outcomes · India time',Quotations:'Build itemised quotes and export them as PDFs.'}[view]
 const filter=q('#filterRecords')
 if(panel.dataset.view!==view){
  panel.dataset.view=view;filter.replaceChildren();filter.hidden=isClient
  options(filter,statuses[kind]||[],'All statuses')
  q('#find').value=''
 }
 const records=state.records.filter(r=>r.kind===kind)
 const clients=state.leads.filter(l=>l.stage==='Won'&&!l.archived)
 const meetings=state.records.filter(r=>r.kind==='Meeting'),quotes=state.records.filter(r=>r.kind==='Quote')
 const total=ls=>money(ls.reduce((s,x)=>s+(x.total??x.amount),0))
 const summary=q('#summary');summary.replaceChildren()
 const metrics=isClient?[['Customers',clients.length],['Won value',total(clients)],['With follow-up meetings',clients.filter(l=>meetings.some(m=>m.status==='Scheduled'&&m.leadId===l.id&&m.date>=day())).length]]:
 kind==='Meeting'?[['Today',records.filter(r=>r.date===day()&&r.status==='Scheduled').length],['Scheduled',records.filter(r=>r.status==='Scheduled').length],['Completed',records.filter(r=>r.status==='Completed').length]]:
 [['Quotations',records.length],['Awaiting response',total(records.filter(x=>x.status==='Sent'&&x.until>=day()))],['Accepted value',total(records.filter(x=>x.status==='Accepted'))]]
 metrics.forEach(([title,value],i)=>{const card=color(el('div','','stat'),[0,2,4][i]);card.append(el('span',title),el('strong',value));summary.append(card)})
 const entries=q('#entries');entries.replaceChildren()
 const term=q('#find').value.trim().toLowerCase()
 const contacts=new Map(state.leads.map(l=>[l.id,l]))
 const list=isClient?clients:records
 if(kind==='Meeting')list.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
 if(kind==='Quote')list.sort((a,b)=>b.number.localeCompare(a.number))
 function action(title,fn){const b=el('button',title);b.onclick=fn;return b}
 for(const item of list){
  const l=isClient?item:contacts.get(item.leadId)
  if(!l||(!isClient&&filter.value&&filter.value!==item.status))continue
  if(![l.name,l.business,l.phone,l.email,l.service,item.topic,item.number,item.place,item.recipient?.business,item.items?.map(i=>i.item).join(' ')].join(' ').toLowerCase().includes(term))continue
  const row=el('div','','entry'),info=el('div','','details'),buttons=el('div','','buttons')
  const p=person(l)
  if(isClient){
   const count=rs=>rs.filter(x=>x.leadId===l.id).length
   info.append(el('strong',l.phone||l.email||l.service||'Contact details pending'),el('p',count(meetings)+' meetings · '+count(quotes)+' quotes · '+money(l.amount)))
   buttons.append(action('Edit',()=>edit(l)),action('Meeting',()=>record('Meeting',l)),action('Quote',()=>record('Quote',l)),action('Project',()=>workEdit('Project',l)))
  }else{
   const meet=kind==='Meeting'
   const badge=color(el('span',item.status,'badge'),({Completed:4,Accepted:4,Sent:2,Cancelled:5,Declined:5,Draft:1})[item.status]??0)
   info.append(el('strong',meet?item.topic:item.number+' · '+money(item.total)),el('p',meet?date(item.date)+' · '+item.time+' IST · '+item.duration+' min':(item.until<day()?'Expired ':'Valid through ')+date(item.until)))
   if(meet&&item.place)info.append(el('p',item.place))
   buttons.append(badge)
   if(!meet){
    buttons.append(action('Preview',()=>paper(item)))
    if(item.status==='Accepted'&&!l.archived){
     if(!hasInvoice(item))buttons.append(action('Invoice',()=>workEdit('Invoice',item)))
     buttons.append(action('Agreement',()=>workEdit('Agreement',item)))
    }
   }
   if(meet||!state.records.some(x=>x.parentId===item.id))buttons.append(action('Edit',()=>record(kind,l,item)))
  }
  row.append(p,info,buttons);entries.append(row)
 }
 q('#salesTitle').textContent=view+' · '+entries.childElementCount
 if(!entries.childElementCount)entries.append(el('p',list.length?'No matches. Try another filter.':isClient?'Mark a lead as Won or add a customer.':'Add your first '+kind.toLowerCase()+' to get started.','nothing'))
 return true
}
q('#find').oninput=q('#filterRecords').onchange=()=>workView()||salesView()
function addSales(){
 const k=labels[view]
 if(k==='Customer')edit({...blank,stage:'Won'})
 else if(k)record(k)
 else edit({...blank})
}
function line(i={item:'',qty:1,rate:0}){
 if(q('#lines').children.length>=12)return
 const div=el('div','','line')
 for(const [key,label] of [['item','Service'],['qty','Quantity'],['rate','Rate in rupees']]){
  const x=el('input');x.required=true;x.value=i[key];x.setAttribute('aria-label',label)
  if(key==='item')x.maxLength=100
  else{x.type='number';x.min=key==='qty'?1:0;x.max=key==='qty'?999:999999999}
  div.append(x)
 }
 const remove=el('button','×');remove.type='button';remove.setAttribute('aria-label','Remove service')
 remove.onclick=()=>{if(q('#lines').children.length>1)div.remove();calc()}
 div.append(remove);q('#lines').append(div);calc()
}
function items(){return all('#lines .line').map(({children:[i,n,r]})=>({item:i.value,qty:+n.value,rate:+r.value}))}
function calc(){
 const sum=items().reduce((s,x)=>s+x.qty*x.rate,0)
 field('discount').max=sum
 const net=Math.max(0,sum-Number(field('discount').value))
 const bps=Math.round(Number(field('taxRate').value)*100)
 const tax=Number.isSafeInteger(net)&&Number.isSafeInteger(bps)?gstAmount(net,bps):0
 const show=bps>0&&current.kind==='Quote'
 q('#gstMode').hidden=q('#gstin').hidden=!show
 field('gstin').disabled=field('gstMode').disabled=!show
 field('gstin').required=show
 q('#sum').textContent=(show?'GST '+money(tax)+' · ':'')+'Total '+money(net+tax)
 q('#addItem').disabled=q('#lines').children.length>=12
}
rf.oninput=calc
q('#addItem').onclick=()=>line()
function chooseLead(){
 const l=state.leads.find(x=>x.id===field('leadId').value)
 if(!l)return
 if(current.kind==='Meeting'){if(!field('topic').value)field('topic').value=l.service}
 else if(!current.id&&items().length===1&&!items()[0].item&&!items()[0].rate){
  q('#lines').replaceChildren();line({item:l.service,qty:1,rate:l.amount})
 }
}
field('leadId').onchange=chooseLead
function record(kind,l,old){
 const meet=kind==='Meeting'
 if(!old&&!state.leads.some(x=>!x.archived)){toast('Add a lead first, then select that contact.');go('Leads');edit({...blank});return}
 current=old||{kind,id:''}
 rf.reset();q('#lines').replaceChildren()
 q('#recordTitle').textContent=(old?'Edit ':'New ')+(meet?'meeting':'quotation')
 q('#recordError').textContent=''
 for(const e of all('#recordForm .quote,#recordForm .meeting')){
  e.hidden=e.classList.contains('quote')===meet
  e.querySelectorAll('input,textarea,select').forEach(x=>x.disabled=e.hidden)
 }
 const contact=field('leadId');contact.replaceChildren();contact.add(new Option('Select a contact',''))
 for(const x of state.leads.filter(x=>!x.archived||x.id===l?.id))contact.add(new Option([x.name,x.business,x.phone].filter(Boolean).join(' · '),x.id))
 contact.value=l?.id||'';contact.disabled=!!old
 field('status').replaceChildren();options(field('status'),statuses[kind]);field('status').value=old?.status||statuses[kind][0]
 field('duration').replaceChildren();options(field('duration'),[15,20,30,45,60,90])
 for(const [key,value] of Object.entries({date:day(),time:'10:00',duration:20,topic:'',place:'',note:'',until:day(14),discount:0,terms:''}))field(key).value=old?.[key]??value
 field('taxRate').value=(old?.gstBps||0)/100
 field('gstin').value=old?.gstin||''
 field('gstMode').value=old?.gstMode||'CGST + SGST'
 field('until').min=old?.created||day()
 if(!meet)(old?.items||[{item:'',qty:1,rate:0}]).forEach(line)
 if(!old)chooseLead()
 if(!meet)calc()
 q('#hint').textContent=meet?'Saved in this workspace only. No invitation will be sent.':'Statuses are manual. Saving a quote does not email it or change the deal stage.'
 box.showModal()
}
q('#dismiss').onclick=()=>box.close()
box.oncancel=e=>{if(busy)e.preventDefault()}
rf.onsubmit=async e=>{
 e.preventDefault()
 if(busy)return
 busy=true;rf.inert=true
 try{
  const input={...Object.fromEntries(new FormData(rf)),kind:current.kind,id:current.id,leadId:field('leadId').value,items:items(),duration:+field('duration').value,discount:+field('discount').value,gstBps:Math.round(+field('taxRate').value*100)}
  let r=salesRecord(input,state.leads,state.records,crypto.randomUUID(),day())
  if(!demo){
   const saved=await api({action:'record',record:input,workspaceId:state.workspaceId,revision:state.revision})
   state.revision=saved.revision;r=saved.record
  }
  if(demo){
   if(kind==='Project')r.assignee=projectAssignee(old,input,state.team,restricted())
   creditReceipt(r,state.records,state.leads,state.workspaceId)
  }
  state.records=state.records.filter(x=>x.id!==r.id).concat(r)
  box.close();q('#find').value=q('#filterRecords').value='';render()
  if(r.kind==='Quote')paper(r)
  else toast(demo?'Meeting saved in demo':'Meeting saved')
 }catch(err){q('#recordError').textContent=err.message}
 finally{rf.inert=false;busy=false}
}
function paper(r){
 const sheet=q('#printSheet');sheet.replaceChildren()
 const head=el('div','','paperHead');head.append(el('strong',state.business),el('span',r.number))
 sheet.append(head,el('h2',demo?'Sample quotation':'Quotation'),el('p','Issued '+date(r.created)+' · Valid through '+date(r.until)),el('h4','Prepared for'),el('strong',[r.recipient.name,r.recipient.business].filter(Boolean).join(' · ')),el('p',r.recipient.email))
 function row(...v){const a=el('div','','paperRow');v.forEach(x=>a.append(el('span',x)));sheet.append(a)}
 row('Service','Qty','Rate','Amount')
 for(const i of r.items)row(i.item,i.qty,money(i.rate),money(i.qty*i.rate))
 if(r.discount){row('Subtotal','','',money(r.subtotal));row('Discount','','','−'+money(r.discount))}
 taxLines(r,row,sheet)
 sheet.append(el('h3','Total   '+money(r.total)))
 if(r.terms)sheet.append(el('h4','Terms'),el('p',r.terms))
 brandPaper(r,sheet)
 q('#paper').showModal()
}
q('#hidePaper').onclick=()=>q('#paper').close()
q('#print').onclick=()=>window.print()

const workKinds={Invoices:'Invoice',Payments:'Payment',Agreements:'Agreement',Projects:'Project'}
const workStates={Invoice:['Unpaid','Partial','Overdue','Paid','Cancelled'],Payment:['Recorded','Voided'],Agreement:['Draft','In review','Signed','Cancelled'],Project:['Planned','In progress','On hold','Completed']}
const recordsOf=k=>state.records.filter(x=>x.kind===k)
const sourceOf=r=>state.records.find(x=>x.id===r.parentId)
const leadOf=r=>state.leads.find(l=>l.id===r.leadId)
const hasInvoice=r=>recordsOf('Invoice').some(x=>x.parentId===r.id&&x.status!=='Cancelled')
function seedWork(){
 const create=x=>{
  const r=salesRecord({id:'',...x},state.leads,state.records,crypto.randomUUID(),day())
  state.records.push(r);return r
 }
 const quote=recordsOf('Quote').find(x=>x.status==='Accepted')
 const base={leadId:quote.leadId,parentId:quote.id}
 const inv=create({...base,kind:'Invoice',due:day(7),terms:'Balance due on handover.'})
 create({...base,kind:'Payment',parentId:inv.id,amount:8000,date:day(),method:'UPI',ref:'DEMO-001'})
 create({...base,kind:'Agreement',title:'Website design and delivery',status:'Draft',scope:'Design, development and launch of a mobile-friendly website.',timeline:'First review in 7 working days.',terms:'Advance of ₹8,000, with the balance due on handover.'})
 create({leadId:quote.leadId,kind:'Project',title:'Website launch',status:'In progress',due:day(10),note:'Review the mobile layout with the client.',tasks:['Collect photos','Confirm layout','Build website','Launch'].map((title,i)=>({title,done:i<2}))})
}
const sumOf=(a,key)=>a.reduce((s,x)=>s+x[key],0)
function ledger(){
 const paid=new Map()
 for(const r of recordsOf('Payment'))if(r.status==='Recorded')paid.set(r.parentId,(paid.get(r.parentId)||0)+r.amount)
 return recordsOf('Invoice').map(x=>{
  const received=paid.get(x.id)||0,remaining=x.status==='Cancelled'?0:x.total-received
  return {...x,received,remaining,status:x.status==='Cancelled'?'Cancelled':!remaining?'Paid':x.due<day()?'Overdue':received?'Partial':'Unpaid'}
 })
}
function workView(){
 const kind=workKinds[view]
 if(!kind)return false
 q('#list').hidden=q('#stats').hidden=q('#charts').hidden=true
 const panel=q('#sales'),filter=q('#filterRecords'),entries=q('#entries'),summary=q('#summary')
 panel.hidden=filter.hidden=false
 const isInv=kind==='Invoice',pay=kind==='Payment',project=kind==='Project'
 q('#subtitle').textContent=state.role===developerRole?'Your assigned projects · Update progress and project notes.':{Invoice:'Issue invoices from accepted quotations and track balances.',Payment:'Manually recorded receipts · No money moves through this dashboard.',Agreement:'Prepare drafts and track signatures collected outside the CRM.',Project:'Manage customer deadlines, tasks and progress.'}[kind]
 q('#add').lastChild.textContent=(pay?'Record ':'Add ')+kind.toLowerCase()
 if(state.role===developerRole)q('#add').hidden=true
 if(panel.dataset.view!==view){
  panel.dataset.view=view;filter.replaceChildren();options(filter,workStates[kind],'All statuses');q('#find').value=''
 }
 const docs=(isInv?ledger():recordsOf(kind)).reverse()
 const count=s=>docs.filter(x=>x.status===s).length
 const active=docs.filter(x=>!['Completed','Cancelled','Voided'].includes(x.status))
 const metrics=isInv?[['Invoiced',money(sumOf(active,'total'))],['Collected',money(sumOf(active,'received'))],['Outstanding',money(sumOf(active,'remaining'))]]:
 pay?[['Collected',money(sumOf(active,'amount'))],['Payments',active.length],['Voided',count('Voided')]]:
 project?[['Active projects',active.length],['Past deadline',active.filter(x=>x.due<day()).length],['Completed',count('Completed')]]:
 [['Drafts',count('Draft')],['In review',count('In review')],['Signed',count('Signed')]]
 summary.replaceChildren();entries.replaceChildren()
 metrics.forEach(([name,value],i)=>{const e=color(el('div','','stat'),[0,4,2][i]);e.append(el('span',name),el('strong',value));summary.append(e)})
 const term=q('#find').value.trim().toLowerCase()
 const activeLeads=new Map(state.leads.map(l=>[l.id,l]))
 for(const r of docs){
  const l=state.role===developerRole&&project?{name:r.clientLabel||'Assigned project',business:'Project client',stage:'Won'}:activeLeads.get(r.leadId),src=sourceOf(r)
  if(!l||filter.value&&filter.value!==r.status||![l.name,l.business,r.title,r.number,r.ref,r.method,src?.number].join(' ').toLowerCase().includes(term))continue
  const row=el('div','','entry'),info=el('div','','details'),buttons=el('div','','buttons')
  const badge=color(el('span',r.status,'badge'),['Paid','Signed','Completed','Recorded'].includes(r.status)?4:['Overdue','Cancelled','Voided'].includes(r.status)?5:['Partial','On hold'].includes(r.status)?1:0)
  buttons.append(badge)
  const action=(title,fn)=>{const b=el('button',title);b.onclick=fn;buttons.append(b)}
  if(project){
   const done=r.tasks.filter(t=>t.done).length
   info.append(el('strong',r.title),el('p',date(r.due)+' · '+done+'/'+r.tasks.length+' tasks',r.status!=='Completed'&&r.due<day()?'late':''))
   const bar=el('progress');bar.max=r.tasks.length||1;bar.value=r.status==='Completed'?bar.max:done;bar.setAttribute('aria-label','Tasks completed')
   if(state.role!==developerRole&&!restricted()){
    const assignee=state.team.find(m=>m.id===r.assignee&&m.role===developerRole)
    info.append(el('p',assignee?'Developer: '+assignee.name:'Developer: Unassigned'))
   }
   info.append(bar);action(state.role===developerRole?'Update progress':'Manage',()=>state.role===developerRole?developerEdit(r):workEdit(kind,l,r))
  }else{
   info.append(el('strong',r.number+' · '+(isInv?money(r.total):pay?money(r.amount):r.title)))
   if(isInv){
    info.append(el('p','Due '+date(r.due)+' · '+money(r.remaining)+' left'))
    if(r.remaining&&!l.archived)action('Record payment',()=>workEdit('Payment',r))
    if(!r.received&&r.remaining)action('Cancel',()=>workEdit(kind,src,r))
   }else if(pay){
    info.append(el('p',src.number+' · '+r.method+' · '+date(r.date)),el('p',r.ref))
    if(r.reason)info.append(el('p','Voided · '+r.reason))
    else action('Void',()=>workEdit(kind,src,r))
   }else{
    info.append(el('p',src.number+' · '+date(r.created)))
    if(!['Signed','Cancelled'].includes(r.status))action('Edit',()=>workEdit(kind,src,r))
   }
   if(pay&&r.status==='Recorded')action('Receipt',()=>receipt(r))
   if(!pay)action('Preview',()=>workPaper(r))
  }
  row.append(person(l),info,buttons);entries.append(row)
 }
 q('#salesTitle').textContent=view+' · '+entries.childElementCount
 if(!entries.childElementCount)entries.append(el('p',docs.length?'No matching records.':isInv?'Accept a quotation to start invoicing.':pay?'Record a payment against an outstanding invoice.':project?(state.role===developerRole?'No projects assigned yet. Ask your workspace owner to assign one.':'Create a project for a contact.'):'Start a draft from an accepted quotation.','nothing'))
 return true
}
const workBox=q('#workBox'),wf=q('#workForm'),fields=q('#workFields'),control=k=>wf.elements.namedItem(k)
let job
function makeField(label,name,value='',type='text',max=100){
 const wrap=el('label',label,'wide'),input=el(Array.isArray(type)?'select':type==='textarea'?'textarea':'input')
 input.name=name;input.required=true
 if(Array.isArray(type))options(input,type)
 else if(type==='textarea')input.rows=3
 else input.type=type
 input.maxLength=max;input.value=value;wrap.append(input);fields.append(wrap)
 return input
}
function taskLine(t={title:'',done:false}){
 if(all('#workFields .taskLine').length>=30)return
 const row=el('div','','taskLine'),check=el('input'),title=el('input'),remove=el('button','×')
 check.type='checkbox';check.checked=t.done;check.setAttribute('aria-label','Completed')
 title.placeholder='Task name';title.required=true;title.maxLength=100;title.value=t.title;title.setAttribute('aria-label','Task name')
 remove.type='button';remove.setAttribute('aria-label','Remove task');remove.onclick=()=>row.remove()
 row.append(check,title,remove);q('#taskList').append(row)
}
function workEdit(kind,source,old){
 if(state.role===developerRole)return
 const isInv=kind==='Invoice',pay=kind==='Payment',project=kind==='Project'
 const optionsList=old?[source]:project?state.leads.filter(l=>!l.archived):pay?ledger().filter(x=>x.remaining&&!leadOf(x).archived):recordsOf('Quote').filter(x=>x.status==='Accepted'&&!leadOf(x).archived&&(!isInv||!hasInvoice(x)))
 if(!optionsList.length){
  go(project?'Leads':pay?'Invoices':'Quotations')
  toast(project?'Add an active lead first.':pay?'Issue an invoice with an outstanding balance first.':isInv?'Choose an accepted, uninvoiced quote for an active contact.':'Accept a quotation for an active contact first.')
  return
 }
 job={kind,old,optionsList}
 fields.replaceChildren();q('#workError').textContent=''
 q('#workTitle').textContent=old?(pay?'Void payment':isInv?'Cancel invoice':'Edit '+kind.toLowerCase()):pay?'Record payment':'New '+kind.toLowerCase()
 const parent=makeField(project?'Contact':pay?'Invoice':'Accepted quotation','parentId','',[])
 if(!source)parent.add(new Option('Select…',''))
 for(const item of optionsList){
  const l=project?item:leadOf(item)
  parent.add(new Option([item.number,l.name,l.business,project?'':money(pay&&!old?item.remaining:item.total)].filter(Boolean).join(' · '),item.id))
 }
 parent.value=source?.id||'';parent.disabled=!!old
 let submit='Save '+kind.toLowerCase()
 const tip=msg=>fields.append(el('p',msg,'wide'))
 if(old&&(pay||isInv)){
  submit=pay?'Confirm void':'Confirm cancellation'
  tip(old.number+' · '+money(pay?old.amount:old.total)+' · This record will remain in the history. This action cannot be undone.')
  if(pay)makeField('Reason for voiding','reason','','text',180)
 }else if(isInv){
  makeField('Payment due','due',day(14),'date').min=day()
  const terms=makeField('Payment instructions (optional)','terms',source?.terms||'','textarea',700);terms.required=false
  parent.onchange=()=>{terms.value=optionsList.find(x=>x.id===parent.value)?.terms||''}
  tip('Uses the accepted quotation, including its discount and any configured GST. Check details before issuing.')
  submit='Issue invoice'
 }else if(pay){
  const value=makeField('Amount received (₹)','amount','','number')
  value.min=1
  parent.onchange=()=>{const inv=optionsList.find(x=>x.id===parent.value);value.value='';value.max=inv?.remaining||0;value.placeholder=inv?'Up to '+money(inv.remaining):''}
  parent.onchange()
  makeField('Date received','date',day(),'date').max=day()
  makeField('Method','method','UPI',['UPI','Bank transfer','Cash','Card','Other'])
  makeField('Payment reference (optional)','ref','','text',90).required=false
  tip('Only record money already received. Do not enter card details or banking credentials.')
  submit='Record payment'
 }else if(project){
  makeField('Project name','title',old?.title||source?.service||'')
  makeField('Status','status',old?.status||'Planned',workStates.Project)
  makeField('Deadline','due',old?.due||day(14),'date')
  if(!restricted()){
   const assign=makeField('Assigned developer','assignee','',[]);assign.required=false
   assign.add(new Option('Unassigned',''))
   for(const m of state.team.filter(m=>m.role===developerRole))assign.add(new Option(m.name,m.id))
   assign.value=state.team.some(m=>m.id===old?.assignee&&m.role===developerRole)?old.assignee:''
   tip('Assignment shares project name, client label, tasks, deadline and notes with that developer. Sales and financial records remain private.')
  }
  const list=el('div','','wide');list.id='taskList';fields.append(list)
  const add=el('button','+ Add task','wide');add.type='button';add.onclick=()=>taskLine();fields.append(add)
  old?.tasks.forEach(taskLine)
  makeField('Project notes (visible to assigned developer)','note',old?.note||'','textarea',800).required=false
 }else{
  makeField('Agreement title','title',old?.title||'Service agreement')
  makeField('Status','status',old?.status||'Draft',workStates.Agreement)
  const scope=makeField('Scope and deliverables','scope',old?.scope||'','textarea',1200)
  makeField('Delivery schedule','timeline',old?.timeline||'','text',350)
  const terms=makeField('Payment and other terms','terms',old?.terms||'','textarea',1500)
  parent.onchange=()=>{const quote=optionsList.find(x=>x.id===parent.value);scope.value=quote?.items.map(i=>i.qty+' × '+i.item).join('\n')||'';terms.value=quote?.terms||''}
  if(!old)parent.onchange()
  tip('Prepare a draft for review. Mark Signed only after offline signature. Signed and cancelled records are locked.')
 }
 q('#workSubmit').textContent=submit
 workBox.showModal()
}

function developerEdit(r){
 if(state.role!==developerRole||!state.records.some(p=>p.id===r.id&&p.kind==='Project'))return
 job={kind:'Project',old:r,developer:true}
 fields.replaceChildren();q('#workError').textContent=''
 q('#workTitle').textContent='Update project progress'
 fields.append(el('strong',r.title,'wide'),el('p','Deadline: '+date(r.due)+' · Project scope and assignment are managed by your owner or manager.','wide'))
 makeField('Status','status',r.status,workStates.Project)
 const list=el('div','','wide');list.id='taskList';fields.append(list)
 for(const t of r.tasks){
  const label=el('label','','taskLine'),check=el('input'),title=el('span',t.title)
  check.type='checkbox';check.checked=t.done;check.setAttribute('aria-label','Completed: '+t.title)
  label.append(check,title);list.append(label)
 }
 makeField('Project notes','note',r.note||'','textarea',800).required=false
 q('#workSubmit').textContent='Save progress';workBox.showModal()
}
q('#workClose').onclick=()=>workBox.close()
workBox.oncancel=e=>{if(busy)e.preventDefault()}
wf.onsubmit=async e=>{
 e.preventDefault()
 if(busy)return
 busy=wf.inert=true
 try{
  const {kind,old,optionsList}=job
  if(job.developer){
   const input={id:old.id,kind:'Project',status:control('status').value,note:control('note').value,taskDone:all('#taskList input[type=checkbox]').map(x=>x.checked)}
   let r
   if(demo){
    const updated=developerUpdate(rootDemo.records,rootDemo.leads,state.actor,input)
    rootDemo.records=rootDemo.records.map(p=>p.id===updated.id?updated:p)
    r=developerProjects([updated],rootDemo.leads,state.actor)[0]
   }else{
    const saved=await api({action:'record',record:input,workspaceId:state.workspaceId,revision:state.revision})
    state.revision=saved.revision;r=saved.record
   }
   state.records=state.records.map(p=>p.id===r.id?r:p)
   workBox.close();go('Projects');toast('Project progress saved');return
  }
  const parent=optionsList.find(x=>x.id===control('parentId').value)
  const input={...Object.fromEntries(new FormData(wf)),id:old?.id||'',kind,parentId:parent.id,leadId:kind==='Project'?parent.id:parent.leadId}
  if(kind==='Payment'){
   if(old)input.status='Voided'
   else input.amount=Number(input.amount)
  }
  if(old&&kind==='Invoice')input.status='Cancelled'
  if(kind==='Project')input.tasks=all('#taskList .taskLine').map(row=>({title:row.children[1].value,done:row.children[0].checked}))
  let r=salesRecord(input,state.leads,state.records,crypto.randomUUID(),day())
  if(!demo){
   const saved=await api({action:'record',record:input,workspaceId:state.workspaceId,revision:state.revision})
   state.revision=saved.revision;r=saved.record
  }
  if(demo){
   if(kind==='Project')r.assignee=projectAssignee(old,input,state.team,restricted())
   creditReceipt(r,state.records,state.leads,state.workspaceId)
  }
  state.records=state.records.filter(x=>x.id!==r.id).concat(r)
  workBox.close()
  q('#find').value=q('#filterRecords').value=''
  go(Object.keys(workKinds).find(k=>workKinds[k]===kind))
  if(kind==='Invoice'&&!old||kind==='Agreement')workPaper(r)
  else toast(kind+' '+(r.status==='Cancelled'?'cancelled':r.status==='Voided'?'voided':'saved')+(demo?' in demo':''))
 }catch(err){q('#workError').textContent=err.message}
 finally{busy=wf.inert=false}
}
function workPaper(r){
 const sheet=q('#printSheet'),src=sourceOf(r),invoice=r.kind==='Invoice'
 sheet.replaceChildren()
 const head=el('div','','paperHead')
 head.append(el('strong',state.business),el('span',r.number))
 sheet.append(head,el('h2',(demo?'Sample · ':'')+(invoice?'Invoice':r.title)),el('p',src.number+' · '+date(r.created)+' · '+r.status),el('h4',invoice?'Bill to':'Client'),el('strong',[src.recipient.name,src.recipient.business].filter(Boolean).join(' · ')),el('p',src.recipient.email))
 if(invoice){
  const entry=ledger().find(x=>x.id===r.id)
  const row=(...v)=>{const div=el('div','','paperRow');for(const x of v)div.append(el('span',x));sheet.append(div)}
  sheet.append(el('h4','Due '+date(r.due)))
  row('Service','Qty','Rate','Amount')
  for(const i of src.items)row(i.item,i.qty,money(i.rate),money(i.rate*i.qty))
  if(src.discount)row('Discount','','','−'+money(src.discount))
  taxLines(src,row,sheet)
  row('Total','','',money(r.total))
  row('Received','','',money(entry.received))
  sheet.append(el('h3',entry.status==='Cancelled'?'CANCELLED':'Balance due '+money(entry.remaining)))
 }else{
  sheet.append(el('h4','Scope'),el('p',r.scope),el('h4','Delivery schedule'),el('p',r.timeline),el('h4','Agreed fee'),el('p',money(src.total)))
 }
 if(r.terms)sheet.append(el('h4','Terms'),el('p',r.terms))
 if(!invoice)sheet.append(el('p','\nService provider ____________________    Date __________\n\nClient _____________________________    Date __________'))
 brandPaper(r,sheet)
 q('#paper').showModal()
}
start()

