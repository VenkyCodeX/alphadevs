'use strict'
function staffChange(db,actor,role,owner,cmd,now,id){
 const {tasks=[],shifts=[],plans=[],team=[]}=db
 const deny=()=>{throw Error('403')},bad=()=>{throw Error('400')}
 const today=new Date(Date.parse(now)+19800000).toISOString().slice(0,10)
 const eligible=key=>key===owner||team.some(m=>m.id===key&&m.role!=='Viewer')
 if(role==='Viewer'||!cmd)deny()
 const {kind,who,whos,status,due,title,month,target,rate}=cmd
 if(kind==='clock'){
  const active=shifts.find(s=>s.who===actor&&!s.end)
  if(cmd.mode==='out'&&active)return {shifts:shifts.map(s=>s===active?{...s,end:now}:s)}
  if(cmd.mode!=='in'||active)throw Error('409')
  if(shifts.length>=10000)throw Error('422')
  return {shifts:[...shifts,{who:actor,date:today,start:now,end:''}]}
 }
 if(kind==='task'){
  const old=tasks.find(t=>t.id===cmd.id)
  if(!['To do','In progress','Done'].includes(status))bad()
  const statusOnly=['Sales','Developer'].includes(role)
  if(statusOnly&&(!old||old.who!==actor))deny()
  if(cmd.id&&!old)throw Error('409')
  if(!old&&tasks.length>=2000)throw Error('422')
  const validate=item=>{
   if(!eligible(item.who)||typeof item.title!=='string'||!item.title.trim()||item.title.length>140||
      typeof item.due!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(item.due)||!Number.isFinite(Date.parse(item.due))||
      new Date(item.due).toISOString().slice(0,10)!==item.due)bad()
  }
  if(old){
   const item=statusOnly?{...old}:{...old,who:typeof who==='string'&&who?who:old.who,title:typeof title==='string'?title:old.title,due:typeof due==='string'?due:old.due}
   validate(item)
   item.title=item.title.trim();item.status=status
   item.done=status==='Done'?old.done||today:''
   return {tasks:[item,...tasks.filter(t=>t.id!==item.id)]}
  }
  const assignees=[...new Set((Array.isArray(whos)?whos:[who]).filter(x=>typeof x==='string'&&x))]
  if(!assignees.length||assignees.length>50)bad()
  const items=assignees.map((assignee,index)=>{
   const item={id:index===0?id:id+'-'+index,who:assignee,title,due,status,done:status==='Done'?today:''}
   validate(item);item.title=item.title.trim();return item
  })
  return {tasks:[...items,...tasks]}
 } if(kind==='plan'){
  if(role!=='Owner')deny()
  if(!eligible(who)||typeof month!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||!Number.isSafeInteger(target)||target<0||target>1e9||!Number.isInteger(rate)||rate<0||rate>10000)bad()
  const rest=plans.filter(p=>p.who!==who||p.month!==month)
  if(rest.length>=2000)throw Error('422')
  return {plans:[...rest,{who,month,target,rate}]}
 }
 bad()
}
function creditReceipt(r,records,leads,owner){
 if(r.kind==='Payment')r.credit=records.find(x=>x.id===r.id)?.credit??(leads.find(l=>l.id===r.leadId)?.assignee||owner)
}
if(typeof module!=='undefined')module.exports={staffChange,creditReceipt}
