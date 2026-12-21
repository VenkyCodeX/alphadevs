'use strict'
function clientUpdate(user,cmd,id,owner){
 const invalid=()=>{throw Error('400')}
 const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
 const label=s=>{if(typeof s!=='string'||!s.trim()||s.length>100)invalid();return s.trim()}
 const all=user.delivery||[],lead=user.leads?.find(l=>l.id===cmd?.leadId)
 if(!lead)invalid()
 const old=all.find(x=>x.leadId===lead.id)
 if(!old&&all.length>=500)throw Error('422')
 const item=old?{...old}:{leadId:lead.id,steps:[],renewal:'',docs:[],milestones:[],account:''}
 const {kind,key}=cmd
 if(kind==='access'){
  if(!owner)throw Error('403')
  if(cmd.account!==''&&(lead.archived||lead.stage!=='Won'||typeof cmd.account!=='string'||!cmd.account))invalid()
  item.account=cmd.account
 }else if(lead.archived||lead.stage!=='Won')invalid()
 else if(kind==='setup'){
  if(!Array.isArray(cmd.steps)||cmd.steps.length>4||cmd.steps.some(n=>![0,1,2,3].includes(n))||cmd.renewal!==''&&!valid(cmd.renewal))invalid()
  item.steps=[...new Set(cmd.steps)];item.renewal=cmd.renewal
 }else if(kind==='docs'||kind==='milestones'){
  const list=item[kind],prev=list.find(x=>x.id===key)
  if(key&&!prev)throw Error('409')
  item[kind]=list.filter(x=>x.id!==key)
  if(!cmd.remove){
   if(item[kind].length>=30)throw Error('422')
   const entry={id:prev?.id||id,title:label(cmd.title)}
   if(kind==='docs'){
    if(typeof cmd.url!=='string'||cmd.url.length>600)invalid()
    let link
    try{link=new URL(cmd.url)}catch{invalid()}
    if(link.protocol!=='https:'||link.username||link.password)invalid()
    entry.url=link.href;entry.shared=cmd.shared===true
   }else{
    const project=user.records?.find(r=>r.kind==='Project'&&r.leadId===lead.id&&r.id===cmd.project)
    if(!project||!valid(cmd.due)||!['Planned','In progress','Delivered'].includes(cmd.status))invalid()
    Object.assign(entry,{project:project.id,due:cmd.due,status:cmd.status})
   }
   item[kind].push(entry)
  }
 }else invalid()
 return [...all.filter(x=>x.leadId!==lead.id),item]
}
function portalData(user,lead,x){
 const records=(user.records||[]).filter(r=>r.leadId===lead.id)
 const invoices=records.filter(r=>r.kind==='Invoice'&&r.status!=='Cancelled').map(r=>{
  const paid=records.filter(p=>p.kind==='Payment'&&p.parentId===r.id&&p.status==='Recorded').reduce((a,p)=>a+p.amount,0)
  return {number:r.number,due:r.due,remaining:r.total-paid}
 })
 const milestones=(x?.milestones||[]).map(m=>({title:m.title,due:m.due,status:m.status,project:records.find(r=>r.id===m.project)?.title||'Project'})).sort((a,b)=>a.due.localeCompare(b.due))
 return {agency:user.business,client:lead.business||lead.name,steps:x?.steps||[],renewal:x?.renewal||'',invoices,milestones,docs:(x?.docs||[]).filter(d=>d.shared).map(({title,url})=>({title,url}))}
}
if(typeof module!=='undefined')module.exports={clientUpdate,portalData}
