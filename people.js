'use strict'
let staffPage='',staffMonth='',staffKey=''
const taskStates=['To do','In progress','Done']
function seedPeople(){
 state.ownerName=state.person
 state.tasks=['Send the clinic proposal','Review rental chatbot flow','Confirm discovery call','Prepare the project brief','Test website mobile layout'].map((title,i)=>({id:'t'+i,title,who:['demo2','demo1','demo2',state.actor,'demo4'][i],status:taskStates[i%3],due:day(i-1),done:i===2?day():''}))
 state.plans=[{who:'demo2',month:day().slice(0,7),target:20000,rate:500}]
 const stamp=n=>new Date(Date.now()-n*60000).toISOString()
 state.shifts=[{who:'demo2',date:day(),start:stamp(1),end:''},{who:'demo1',date:day(-1),start:day(-1)+'T04:30:00Z',end:day(-1)+'T12:30:00Z'}]
 for(const r of state.records)creditReceipt(r,[],state.leads,state.workspaceId)
}
function roster(){
 return restricted()?[{id:state.actor,name:state.person,role:state.role}]:[{id:state.workspaceId,name:state.ownerName,role:'Owner'},...state.team.filter(m=>m.role!=='Viewer')]
}
async function changePeople(cmd){
 if(demo){
  const patch=staffChange(rootDemo,state.actor,state.role,state.workspaceId,cmd,new Date().toISOString(),crypto.randomUUID())
  Object.assign(rootDemo,patch);Object.assign(state,patch)
 }else{
  await updateOps('staff',cmd)
  state=await api({action:'dashboard',workspaceId:state.workspaceId})
 }
}
function pickPeople(selected,editing){
 const wrap=el('div','','wide assigneePicker')
 const selectedIds=new Set(Array.isArray(selected)?selected.filter(Boolean):selected?[selected]:[])
 const selectedPerson=roster().find(p=>selectedIds.has(p.id))
 const teamLabel=el('label','Assign to team')
 const team=el('select');team.name='assigneeTeam';team.add(new Option('All teams',''))
 for(const role of ['Manager','Sales',developerRole])team.add(new Option(role+' team',role))
 team.value=selectedPerson?.role||''
 teamLabel.append(team);wrap.append(teamLabel)
 const list=el('div','','assigneeList');list.dataset.assigneeList='1';wrap.append(list)
 const renderChoices=()=>{
  const current=[...list.querySelectorAll('input[data-assignee]:checked')].map(input=>input.value)
  if(current.length)current.forEach(id=>selectedIds.add(id))
  list.replaceChildren()
  const members=roster().filter(p=>!team.value||p.role===team.value)
  for(const p of members){
   const label=el('label','','assigneeChoice'),check=el('input'),text=el('span',p.name+' · '+p.role)
   check.type=editing?'radio':'checkbox';check.name=editing?'assignee-single':'assignee';check.value=p.id;check.dataset.assignee='1'
   check.checked=selectedIds.has(p.id)
   check.onchange=()=>{if(editing){selectedIds.clear();selectedIds.add(p.id)}else if(check.checked)selectedIds.add(p.id);else selectedIds.delete(p.id)}
   label.append(check,text);list.append(label)
  }
  if(!members.length)list.append(el('small','No employees found in this team.'))
 }
 team.onchange=renderChoices
 renderChoices()
 q('#opFields').append(wrap)
 return wrap
}
function staffTask(t){
 const show=opDialog(t?'Update task':'Assign a task')
 let picker
 if(!restricted()){
  opField('Task','title',t?.title||'','text',140)
  picker=pickPeople(t?.who||'',Boolean(t));opField('Due date · IST','due',t?.due||day(),'date')
 }else q('#opFields').append(el('strong',t.title,'wide'))
 opField('Status','status',t?.status||'To do',taskStates)
 show('Save task',data=>{
  const whos=picker?[...picker.querySelectorAll('input[data-assignee]:checked')].map(input=>input.value):[]
  if(!restricted()&&!whos.length)throw Error('Select at least one employee.')
  return changePeople({...data,kind:'task',id:t?.id||'',...(t?{who:whos[0]}:{whos})})
 }) 
}
function staffPlan(p,plan){
 const show=opDialog(p.name+' · '+staffMonth)
 const goal=opField('Collections target (₹)','target',plan.target,'number')
 goal.min=0;goal.max=1000000000
 const rate=opField('Estimated commission (%)','rate',plan.rate/100,'number')
 rate.step='0.01';rate.min=0;rate.max=100
 q('#opFields').append(el('p','Applies to all credited receipts for this month. Set the rate to zero to turn estimates off.','wide'))
 show('Save plan',d=>changePeople({kind:'plan',who:p.id,month:staffMonth,target:Number(d.target),rate:Math.round(Number(d.rate)*100)}))
}
function peopleView(){
 if(view!=='Workforce')return false
 for(const id of ['ops','charts','list','stats','sales','add'])q('#'+id).hidden=true
 const box=q('#people'),owner=state.role==='Owner',viewer=state.role==='Viewer'
 const tabs=[...(owner?['Founder']:[]),'Tasks','Attendance',...(!restricted()?['Performance']:[])]
 if(staffKey!==state.actor||!tabs.includes(staffPage)){staffPage=tabs[0];staffMonth=day().slice(0,7);staffKey=state.actor}
 const current=staffPage,month=staffMonth
 const monthly=s=>s?.startsWith(month)
 const staff=roster(),name=id=>staff.find(m=>m.id===id)?.name||'Inactive teammate'
 const tasks=state.tasks.filter(t=>!restricted()||t.who===state.actor),shifts=state.shifts.filter(t=>!restricted()||t.who===state.actor)
 const receipts=state.records.filter(x=>x.kind==='Payment'&&x.status==='Recorded'&&monthly(x.date))
 const total=rs=>rs.reduce((a,r)=>a+r.amount,0)
 const summary=staff.map(p=>{
  const plan=state.plans.find(x=>x.who===p.id&&x.month===month)||{target:0,rate:0}
  const collected=total(receipts.filter(r=>r.credit===p.id))
  const done=tasks.filter(t=>t.who===p.id&&monthly(t.done)).length
  const days=new Set(shifts.filter(s=>s.who===p.id&&monthly(s.date)).map(s=>s.date)).size
  return {p,plan,collected,done,days,commission:Math.round(collected*plan.rate/100)/100}
 })
 const bar=el('div','','staffTabs')
 for(const label of tabs){
  const b=buttonFor(label,()=>{staffPage=label;render()})
  b.setAttribute('aria-pressed',String(current===label));bar.append(b)
 }
 if(current!=='Tasks'){
  const input=el('input');input.type='month';input.value=month;input.setAttribute('aria-label','Workforce month')
  input.onchange=()=>{staffMonth=input.value||day().slice(0,7);render()};bar.append(input)
 }
 box.replaceChildren(bar)
 q('#subtitle').textContent=restricted()?'My tasks and attendance · India time':'Team activity and monthly results · India time'
 function group(label,action){
  const s=el('section'),h=el('div','','heading');h.append(el('h2',label));if(action)h.append(action)
  s.append(h);box.append(s);return s
 }
 function line(s,title,detail,...controls){
  const row=el('div','','staffRow'),info=el('div')
  info.append(el('strong',title),el('p',detail));row.append(info,...controls);s.append(row);return row
 }
 function metrics(values){
  const strip=el('div','','teamMetrics')
  for(const [label,value] of values){const card=el('div');card.append(el('small',label),el('strong',value));strip.append(card)}
  box.append(strip)
 }
 const pending=tasks.filter(t=>t.status!=='Done'),late=pending.filter(t=>t.due<day())
 const active=shifts.filter(s=>!s.end&&staff.some(p=>p.id===s.who))
 if(current==='Tasks'){
  metrics([['Open',pending.length],['Overdue',late.length],['Done',tasks.length-pending.length]])
  const s=group('Task list · all dates',restricted()?null:buttonFor('+ Assign task',()=>staffTask()))
  for(const t of tasks.sort((a,b)=>Number(a.status==='Done')-Number(b.status==='Done')||a.due.localeCompare(b.due))){
   const tag=el('span',t.status,'workTag')
   const overdue=t.status!=='Done'&&t.due<day()
   const row=line(s,t.title,name(t.who)+' · '+(overdue?'Overdue · ':'Due ')+date(t.due),tag)
   if(overdue)row.classList.add('pastDue')
   if(!viewer)row.append(buttonFor('Update',()=>staffTask(t)))
  }
  if(!tasks.length)s.append(el('p','No tasks assigned.','nothing'))
 }else if(current==='Attendance'){
  const mine=active.find(s=>s.who===state.actor)
  const time=s=>new Date(s).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})
  const duration=s=>Math.max(0,Math.round(((s.end?Date.parse(s.end):Date.now())-Date.parse(s.start))/60000))
  const hours=n=>Math.floor(n/60)+'h '+n%60+'m'
  const rows=shifts.filter(s=>monthly(s.date)).reverse()
  metrics([['Clocked in now',active.length],['Shifts started',rows.length],['Hours worked',hours(rows.reduce((n,s)=>n+duration(s),0))]])
  const btn=buttonFor(mine?'Clock out':'Clock in',async()=>{
   if(busy)return
   busy=true;btn.disabled=true
   try{await changePeople({kind:'clock',mode:mine?'out':'in'});render()}
   catch(e){toast(e.message)}finally{busy=false;btn.disabled=false}
  })
  const s=group('Shift log · '+month,viewer?null:btn)
  if(mine)s.append(el('p','Your shift started '+date(mine.date)+' at '+time(mine.start)+' IST.','nothing'))
  for(const x of rows)line(s,name(x.who),date(x.date)+' · '+time(x.start)+' – '+(x.end?time(x.end):active.includes(x)?'Active':'No clock-out'),el('strong',x.end?hours(duration(x)):active.includes(x)?'On shift':'Incomplete'))
  if(!rows.length)s.append(el('p','No shifts started this month.','nothing'))
 }else{
  const founder=current==='Founder'
  const sum=k=>summary.reduce((a,r)=>a+r[k],0)
  if(founder){
   const spent=total(state.expenses.filter(x=>!x.voided&&monthly(x.date)))
   metrics([['Collected',money(total(receipts))],['Cash after expenses',money(total(receipts)-spent)],['Est. commissions',money(Math.round(sum('commission')*100)/100)]])
   const s=group('Today · '+date(day()))
   line(s,active.length+' on shift · '+pending.length+' open tasks',late.length+' overdue · '+state.leads.filter(l=>!l.archived&&priority(l)<2).length+' follow-ups due',buttonFor('View tasks',()=>{staffPage='Tasks';render()}))
  }else metrics([['Credited sales',money(sum('collected'))],['Tasks completed',sum('done')],['Attendance days',sum('days')]])
  const s=group((founder?'Targets & commissions':'Team performance')+' · '+month)
  for(const {p,plan,collected,done,days,commission} of summary){
   const row=line(s,p.name+' · '+p.role,done+' tasks completed · '+days+' days attended')
   const data=el('div','','attainment')
   data.append(el('strong',money(collected)))
   if(founder){
    const ratio=plan.target?Math.round(100*collected/plan.target):0
    data.append(el('small',plan.target?' of '+money(plan.target)+' · '+ratio+'%':' · No target'))
    const progress=el('progress');progress.max=100;progress.value=Math.min(100,ratio);progress.setAttribute('aria-label',p.name+' target progress')
    data.append(progress,el('small',plan.rate/100+'% commission · '+money(commission)))
   }
   row.append(data)
   if(founder)row.append(buttonFor('Set plan',()=>staffPlan(p,plan)))
  }
  const other=total(receipts)-sum('collected')
  s.append(el('p',(other?money(other)+' uncredited or outside the active roster. ':'')+'Sales use recorded payments credited at entry. Payments for unassigned leads count toward the owner. Voided payments are excluded.'+(founder?' Estimates use the selected month’s rate. No payouts or expenses are created.':''),'nothing'))
 }
 return true
}
