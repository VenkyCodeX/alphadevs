'use strict'
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const demo=new URLSearchParams(location.search).get('demo')==='1'
const form=q('#editor'),modal=q('dialog')
const paths={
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
 if(!res.ok)throw Error(({400:'Check the lead details, including phone and email.',409:'Workspace changed. Reload before editing again.',422:'Workspace limit reached (2,000 records).'})[res.status]||'Workspace unavailable. Reload to check your changes.')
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
 view=name;page=0;q('#search').value=q('#stage').value=q('#source').value=''
 render();window.scrollTo(0,0)
}
all('[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page))
function render(){
 const active=state.leads.filter(l=>!l.archived),pipeline=active.filter(open),won=active.filter(l=>l.stage==='Won')
 const follow=pipeline.filter(l=>l.due).sort((a,b)=>a.due.localeCompare(b.due)),urgent=follow.filter(l=>l.due<=day()).length
 const total=ls=>money(ls.reduce((sum,l)=>sum+l.amount,0))
 const overview=view==='Overview'
 q('#crumb').textContent=view;q('h1').textContent=overview?state.business:view
 q('#subtitle').textContent=overview?'Sales overview · '+date(day())+' IST':({'Follow-ups':'Open leads by next follow-up date · India time','Archive':'Open a lead to restore it.','Won deals':'Total agreed value '+total(won)+' · Excludes payment tracking','Leads':'Select a name to edit contact details and notes.'})[view]
 q('#count').textContent=urgent;q('#count').hidden=!urgent
 all('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.page===view);b.setAttribute('aria-pressed',String(b.dataset.page===view))})
 if(salesView())return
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
 const list=base.filter(l=>(!stage||(stage==='Open'?open(l):l.stage===stage))&&(!source||source===l.source)&&[l.name,l.business,l.phone,l.email,l.service,l.note].some(s=>s.toLowerCase().includes(term)))
 if(view!=='Follow-ups')list.sort((a,b)=>b.updated.localeCompare(a.updated))
 q('#listTitle').textContent=overview?'Recent leads':view+' · '+list.length
 q('#stage').hidden=view==='Won deals'
 const body=q('tbody');body.replaceChildren()
 page=Math.min(page,Math.max(0,Math.ceil(list.length/size)-1))
 for(const l of list.slice(page*size,page*size+size)){
  const row=el('tr'),name=el('button'),stageBox=color(el('select'),stages.indexOf(l.stage)),more=el('button','Edit')
  name.append(person(l));if(l.due&&open(l)){const when=due(l);when.classList.add('mobileDate');name.querySelector('.person div:last-child').append(when)};name.onclick=more.onclick=()=>edit(l)
  stageBox.setAttribute('aria-label','Stage for '+l.name);options(stageBox,stages);stageBox.value=l.stage;stageBox.disabled=l.archived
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
 q('#archive').hidden=!l.id;q('#archive').textContent=l.archived?'Restore':'Archive'
 q('#editorTitle').textContent=(l.id?'Edit ':'Add ')+(view==='Customers'?'customer':'lead')
 q('#error').textContent='';modal.showModal();form.elements.namedItem('name').focus()
}
async function save(lead){
 if(busy)return
 busy=true;q('#app').inert=form.inert=true
 try{
  if(demo){
   if(!lead.name.trim())throw Error('Enter a name.')
   lead.id ||= crypto.randomUUID();lead.updated=new Date().toISOString()
  }else{
   const result=await api({action:'lead',lead,workspaceId:state.workspaceId,revision:state.revision})
   lead=result.lead;state.revision=result.revision
  }
  const index=state.leads.findIndex(l=>l.id===lead.id)
  if(index<0)state.leads.push(lead)
  else state.leads[index]=lead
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
q('#add').onclick=addSales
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
q('#exit').onclick=async()=>{
 try{if(!demo)await api({action:'logout'});location.replace(demo?'crm.html':'login.html')}
 catch{toast('Unable to sign out. Please retry.')}
}
window.addEventListener('pagehide',()=>{q('#app').hidden=true;modal.close()})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
async function start(){
 try{
  state=demo?sample():await api({action:'dashboard'})
  initSales()
  q('#owner').textContent=state.person;q('#org').textContent=state.business
  q('.avatar').textContent=initials(state.person)
  q('#preview').hidden=!demo
  if(demo)q('#exit').lastChild.textContent='Exit demo'
  render();q('#loading').hidden=true;q('#app').hidden=false
 }catch{
  q('#loading').textContent='Could not open the workspace. '
  const link=el('a','Return to login');link.href='login.html';q('#loading').append(link)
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
   buttons.append(action('Edit',()=>edit(l)),action('Meeting',()=>record('Meeting',l)),action('Quote',()=>record('Quote',l)))
  }else{
   const meet=kind==='Meeting'
   const badge=color(el('span',item.status,'badge'),({Completed:4,Accepted:4,Sent:2,Cancelled:5,Declined:5,Draft:1})[item.status]??0)
   info.append(el('strong',meet?item.topic:item.number+' · '+money(item.total)),el('p',meet?date(item.date)+' · '+item.time+' IST · '+item.duration+' min':(item.until<day()?'Expired ':'Valid through ')+date(item.until)))
   if(meet&&item.place)info.append(el('p',item.place))
   buttons.append(badge)
   if(!meet)buttons.append(action('Preview',()=>paper(item)))
   buttons.append(action('Edit',()=>record(kind,l,item)))
  }
  row.append(p,info,buttons);entries.append(row)
 }
 q('#salesTitle').textContent=view+' · '+entries.childElementCount
 if(!entries.childElementCount)entries.append(el('p',list.length?'No matches. Try another filter.':isClient?'Mark a lead as Won or add a customer.':'Add your first '+kind.toLowerCase()+' to get started.','nothing'))
 return true
}
q('#find').oninput=q('#filterRecords').onchange=salesView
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
 q('#sum').textContent='Total '+money(sum-Number(field('discount').value))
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
 field('until').min=old?.created||day()
 if(!meet)(old?.items||[{item:'',qty:1,rate:0}]).forEach(line)
 if(!old)chooseLead()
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
  const input={...Object.fromEntries(new FormData(rf)),kind:current.kind,id:current.id,leadId:field('leadId').value,items:items(),duration:+field('duration').value,discount:+field('discount').value}
  let r=salesRecord(input,state.leads,state.records,crypto.randomUUID(),day())
  if(!demo){
   const saved=await api({action:'record',record:input,workspaceId:state.workspaceId,revision:state.revision})
   state.revision=saved.revision;r=saved.record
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
 sheet.append(el('h3','Total   '+money(r.total)))
 if(r.terms)sheet.append(el('h4','Terms'),el('p',r.terms))
 q('#paper').showModal()
}
q('#hidePaper').onclick=()=>q('#paper').close()
q('#print').onclick=()=>window.print()

start()
