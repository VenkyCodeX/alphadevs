'use strict'
const onboarding=['Confirm scope','Collect brand assets','Approve timeline','Complete kickoff']
let clientId='',sharedPortals=[],clientTab='Onboarding'
function initClients(){
 if(demo){
  const project=state.records.find(r=>r.kind==='Project')
  state.delivery=[{leadId:project.leadId,steps:[0,1,2],account:'',renewal:day(18),docs:[],milestones:['Design approval','Website build','Launch & handover'].map((title,i)=>({id:'m'+i,title,project:project.id,due:day(i*5),status:['Delivered','In progress','Planned'][i]}))}]
  clientId=project.leadId
 }else{
  const refresh=async()=>{
   if(document.hidden){q('#portalBox').close();return}
   try{sharedPortals=(await api({action:'portals'})).portals;clientLinks(view==='Overview')}
   catch{sharedPortals=[];clientLinks(view==='Overview')}
  }
  refresh();document.addEventListener('visibilitychange',refresh)
 }
 window.addEventListener('pagehide',()=>q('#portalBox').close())
}
function deliveryDue(){
 if(restricted())return []
 const active=state.leads.filter(l=>!l.archived&&l.stage==='Won')
 const due=[]
 for(const inv of ledger())if(inv.remaining>0&&inv.due<=day(7)&&active.some(l=>l.id===inv.leadId))
  due.push({id:inv.leadId,date:inv.due,title:inv.number+' · '+money(inv.remaining)+' outstanding'})
 for(const x of state.delivery||[])if(x.renewal&&x.renewal<=day(30)&&active.some(l=>l.id===x.leadId))
  due.push({id:x.leadId,date:x.renewal,title:'Maintenance renewal'})
 return due.sort((a,b)=>a.date.localeCompare(b.date))
}
function clientLinks(overview){
 const root=q('#clientLinks')
 root.replaceChildren();root.hidden=true
 if(!overview)return
 for(const [i,p] of sharedPortals.entries()){
  root.append(buttonFor('Client portal · '+p.agency+' / '+p.client,async()=>{
   try{
    const data=(await api({action:'portals'})).portals
    if(data[i]?.agency!==p.agency||data[i]?.client!==p.client)throw Error()
    showClient(data[i],false)
   }catch{toast('Portal access changed. Reload your workspace.')}
  }))
 }
 const n=deliveryDue().length
 if(n)root.append(buttonFor('Payments & renewals · '+n+' to review →',()=>{clientTab='Reminders';go('Delivery')}))
 root.hidden=!root.childElementCount
}
function clientLine(parent,title,info,...buttons){
 const row=el('div','','staffRow'),desc=el('div')
 desc.append(el('strong',title),el('p',info));row.append(desc,...buttons);parent.append(row)
}
function docLink(d){
 const a=el('a','Open ↗');a.href=d.url;a.target='_blank';a.rel='noopener noreferrer';return a
}
function showClient(p,preview=true){
 const box=q('#portalBox'),head=el('div','','heading')
 head.append(el('h2',preview?'Client preview':'Client portal'),buttonFor('Close',()=>box.close()))
 box.replaceChildren(head)
 clientHero(box,p)
 box.append(el('h3','Onboarding'))
 for(const [i,title] of onboarding.entries())clientLine(box,title,p.steps.includes(i)?'Complete':'Pending')
 box.append(el('h3','Project milestones'))
 for(const m of p.milestones)clientLine(box,m.title,m.project+' · '+date(m.due),el('strong',m.status))
 if(!p.milestones.length)box.append(el('p','No milestones shared yet.','nothing'))
 box.append(el('h3','Billing & maintenance'))
 for(const inv of p.invoices)clientLine(box,inv.number,inv.remaining?'Due '+date(inv.due):'Paid',el('strong',money(inv.remaining)))
 clientLine(box,'Maintenance renewal',p.renewal?date(p.renewal):'Not scheduled')
 box.append(el('h3','Shared documents'))
 for(const d of p.docs)clientLine(box,d.title,new URL(d.url).hostname,docLink(d))
 if(!p.docs.length)box.append(el('p','No shared documents.','nothing'))
 box.showModal();box.scrollTop=0
}
function clientHero(root,p){
 const card=el('div','','clientHero')
 const done=p.milestones.filter(m=>m.status==='Delivered').length
 const progress=el('progress');progress.max=p.milestones.length||1;progress.value=done;progress.setAttribute('aria-label','Milestones delivered')
 card.append(el('small',p.agency+'  /  Client delivery'),el('h2',p.client),el('span',done+' of '+p.milestones.length+' milestones delivered'),progress)
 const amount=p.invoices.reduce((sum,x)=>sum+x.remaining,0)
 card.append(el('strong',money(amount)+' outstanding'),el('span',p.renewal?'Renewal · '+date(p.renewal):'No renewal scheduled'))
 root.append(card)
}
async function sendClient(cmd){
 const input={...cmd,leadId:clientId}
 if(demo){
  rootDemo.delivery=clientUpdate(rootDemo,input,crypto.randomUUID(),state.role==='Owner')
  state.delivery=rootDemo.delivery
 }else state.delivery=(await updateOps('delivery',input)).delivery
}
function clientSetup(x){
 const show=opDialog('Client onboarding')
 const checks=onboarding.map((title,i)=>{
  const c=opField(title,'step'+i,'yes','checkbox')
  c.required=false;c.checked=x.steps.includes(i);return c
 })
 opField('Maintenance renewal · optional','renewal',x.renewal||'','date').required=false
 show('Save onboarding',d=>sendClient({kind:'setup',steps:checks.flatMap((c,i)=>c.checked?[i]:[]),renewal:d.renewal}))
}
function clientItem(kind,entry,remove=false){
 const docs=kind==='docs',label=docs?'document':'milestone'
 const show=opDialog((remove?'Remove ':entry?'Edit ':'Add ')+label)
 if(remove)q('#opFields').append(el('p','Remove “'+entry.title+'” from the workspace and portal?','wide'))
 else{
  opField('Title','title',entry?.title||'')
  if(docs){
   const link=opField('Document link · HTTPS','url',entry?.url||'','url',600);link.pattern='https://.+'
   opField('Visibility','visibility',entry?.shared?'Client portal':'Internal',['Internal','Client portal'])
   q('#opFields').append(el('p','Manage file permissions with your storage provider. A shared link does not change those permissions.','wide'))
  }else{
   const project=opField('Project','project','',[])
   for(const r of state.records.filter(r=>r.kind==='Project'&&r.leadId===clientId))project.add(new Option(r.title,r.id))
   if(entry)project.value=entry.project
   opField('Due date','due',entry?.due||day(),'date')
   opField('Status','status',entry?.status||'Planned',['Planned','In progress','Delivered'])
  }
 }
 show(remove?'Remove':'Save '+label,d=>sendClient({...d,kind,key:entry?.id||'',shared:d.visibility==='Client portal',remove}))
}
function clientAccess(x){
 const show=opDialog(x.account?'Revoke portal access?':'Grant portal access')
 if(!x.account&&!demo){
  opField('Client’s registered email','email','','email',254)
  opField('Client’s CRM account ID','account').pattern='[a-f0-9]{24}'
 }
 q('#opFields').append(el('p',x.account?'This client will lose access on their next portal request.':(demo?'Sample access only. ':'')+'The selected account can view onboarding, milestones, invoice balances, renewal dates and shared links from Overview. Review the preview first. No invitation email is sent.','wide'))
 show(x.account?'Revoke access':'Grant access',d=>sendClient({...d,kind:'access',account:x.account?'':demo?'sample':d.account}))
}
function deliveryView(){
 if(view!=='Delivery')return false
 for(const id of ['ops','charts','list','stats','sales','add'])q('#'+id).hidden=true
 const root=q('#delivery');root.replaceChildren()
 q('#subtitle').textContent='Manage won clients, project handovers and upcoming renewals.'
 const clients=state.leads.filter(l=>!l.archived&&l.stage==='Won')
 if(!clients.length){root.append(el('p','Mark a lead as Won to start onboarding.'),buttonFor('Open leads',()=>go('Leads')));return true}
 const bar=el('div','','staffTabs'),select=el('select')
 select.setAttribute('aria-label','Delivery client')
 const l=clients.find(l=>l.id===clientId)||clients[0];clientId=l.id
 for(const c of clients)select.add(new Option([c.business,c.name].filter(Boolean).join(' · '),c.id))
 select.value=clientId;select.onchange=()=>{clientId=select.value;clientTab='Onboarding';render()}
 const x=state.delivery?.find(x=>x.leadId===clientId)||{steps:[],docs:[],milestones:[]}
 const p=portalData(state,l,x)
 bar.append(select,buttonFor('Preview portal',()=>showClient(p)))
 if(state.role==='Owner')bar.append(buttonFor(x.account?'Revoke access':'Grant access',()=>clientAccess(x)))
 root.append(bar);clientHero(root,p)
 const tabs=el('div','','staffTabs'),panel=el('section'),head=el('div','','heading')
 for(const label of ['Onboarding','Milestones','Documents','Reminders']){
  const b=buttonFor(label,()=>{clientTab=label;render()})
  b.setAttribute('aria-pressed',String(label===clientTab));tabs.append(b)
 }
 root.append(tabs,panel);panel.append(head)
 if(clientTab==='Onboarding'){
  head.append(el('h2','Kickoff · '+x.steps.length+'/4'),buttonFor('Edit checklist',()=>clientSetup(x)))
  for(const [i,t] of onboarding.entries())clientLine(panel,t,x.steps.includes(i)?'Complete':'Pending',el('span',x.steps.includes(i)?'✓':'○','workTag'))
  clientLine(panel,'Maintenance renewal',x.renewal?date(x.renewal):'Set a date using Edit checklist')
 }else if(clientTab==='Reminders'){
  head.append(el('h2','All clients · reminders'))
  panel.append(el('p','Invoices due within 7 days and renewals within 30 days, including overdue items. In-app only.','nothing'))
  const rows=deliveryDue()
  for(const r of rows){
   const c=clients.find(l=>l.id===r.id)
   clientLine(panel,c.business||c.name,r.title+' · '+(r.date<day()?'Overdue · ':'')+date(r.date),buttonFor('Review',()=>{clientId=c.id;clientTab='Onboarding';render()}))
  }
  if(!rows.length)panel.append(el('p','No upcoming payments or renewals.','nothing'))
 }else{
  const docs=clientTab==='Documents',kind=docs?'docs':'milestones'
  const projects=state.records.filter(r=>r.kind==='Project'&&r.leadId===l.id)
  head.append(el('h2',clientTab))
  if(!docs&&!projects.length){
   head.append(buttonFor('Open projects',()=>go('Projects')))
   panel.append(el('p','Create a project for this customer first.','nothing'));return true
  }
  head.append(buttonFor(docs?'Add document':'Add milestone',()=>clientItem(kind)))
  if(!x[kind].length)panel.append(el('p',docs?'Add a document link. Links start as internal.':'Add client-facing milestones for this project.','nothing'))
  for(const m of [...x[kind]].sort((a,b)=>docs?a.title.localeCompare(b.title):a.due.localeCompare(b.due))){
   const info=docs?(m.shared?'Client portal':'Internal')+' · '+new URL(m.url).hostname:projects.find(r=>r.id===m.project)?.title+' · '+date(m.due)+' · '+m.status
   clientLine(panel,m.title,info,...(docs?[docLink(m)]:[]),buttonFor('Edit',()=>clientItem(kind,m)),buttonFor('Remove',()=>clientItem(kind,m,true)))
  }
 }
 return true
}
