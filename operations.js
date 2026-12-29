'use strict'
const contentRole='Content & Social Media Manager'
const restricted=()=>['Sales','Viewer',contentRole,developerRole].includes(state.role)
const categories=['Software','Marketing','Team','Travel','Office','Other']
const permissions={Manager:'All leads, agreements, projects and finances. Cannot manage team access.',Sales:'Create leads and edit assigned leads, including contact details and notes.',Viewer:'Read assigned leads and notes. Cannot make changes.',[contentRole]:'Manage assigned content, video and social media projects. Cannot access finances or team permissions.',[developerRole]:'Update assigned projects and tasks, use team chat and attendance. No sales, finance or team permissions.'}
let rootDemo
function initOps(){
 if(demo){
  state.role='Owner';state.actor=state.workspaceId='demo-owner'
  state.team=[{name:'Ananya Rao',role:'Manager',id:'demo1'},{name:'Arjun Shah',role:'Sales',id:'demo2'},{name:'Maya Iyer',role:'Viewer',id:'demo3'},{name:'Dev Patel',role:developerRole,id:'demo4'}]
  state.leads.forEach((l,i)=>l.assignee=['demo2','demo3','demo1',''][i%4])
  state.expenses=[['Cloud hosting','Software',999],['Lead campaign','Marketing',1600],['Client visits','Travel',450]].map(([label,category,amount],i)=>({label,category,amount,date:day(),id:'cost'+i}))
  const project=state.records.find(r=>r.kind==='Project');if(project)project.assignee='demo4'
  seedPeople();rootDemo=state
 }
 const select=q('#spaces')
 if(demo){
  select.onchange=()=>{
   const id=select.value,member=rootDemo.team.find(m=>m.id===id)
   if(state!==rootDemo){
    for(const lead of state.leads){
     const index=rootDemo.leads.findIndex(x=>x.id===lead.id)
     if(index<0)rootDemo.leads.push(lead)
     else rootDemo.leads[index]=lead
    }
    if(state.role==='Manager'){rootDemo.records=state.records;rootDemo.expenses=state.expenses}
   }
   state=rootDemo
   if(member){
    state={...rootDemo,role:member.role,actor:id,person:member.name}
    if(restricted())state={...state,leads:member.role===developerRole?[]:rootDemo.leads.filter(l=>!l.archived&&l.assignee===id),records:member.role===developerRole?developerProjects(rootDemo.records,rootDemo.leads,id):[],expenses:[],team:[],history:member.role===developerRole?[]:rootDemo.history}
   }
   configureOps();go(state.role===developerRole?'Projects':'Overview')
  }
 }else{
  for(const s of state.spaces)select.add(new Option(s.name+(s.id===state.actor?' · My workspace':''),s.id))
  select.value=state.workspaceId
  select.onchange=()=>location.assign('workspace.html'+(select.value===state.actor?'':'?team='+encodeURIComponent(select.value)))
 }
 q('#copyId').onclick=()=>{
  const open=opDialog('My account ID')
  const input=opField('Share this ID and your registered email with your workspace owner','accountId',state.actor)
  input.readOnly=true;open('Copy ID',async()=>{await navigator.clipboard.writeText(state.actor);toast('ID copied')})
  input.select()
 }
 q('#monthFilter').onchange=render
 q('#assignedFilter').onchange=()=>{page=0;render()}
 q('#opClose').onclick=()=>q('#opBox').close()
 q('#opBox').oncancel=e=>{if(busy)e.preventDefault()}
 configureOps()
}
function configureOps(){
 const sel=q('#spaces')
 if(demo){
  sel.replaceChildren(new Option('Owner · '+rootDemo.business,rootDemo.actor))
  for(const m of rootDemo.team)sel.add(new Option(m.role+' · '+m.name,m.id))
  sel.value=state.actor
 }
 q('#copyId').hidden=demo
 q('#role').textContent=state.role
 q('#owner').textContent=state.person;q('#org').textContent=state.business
 q('.avatar').textContent=initials(state.person)
 for(const btn of all('nav button'))btn.hidden=state.role===developerRole?!['Projects','Workforce','Inbox'].includes(btn.dataset.page):(['Team','Security'].includes(btn.dataset.page)&&state.role!=='Owner')||(restricted()&&!['Overview','Workforce','Inbox','Leads','Follow-ups','Won deals',...(state.role===contentRole?['Projects']:[])].includes(btn.dataset.page))
 const filter=q('#assignedFilter');filter.hidden=restricted()||!state.team.length
 filter.replaceChildren(new Option('All assignees',''),new Option('Unassigned','none'))
 for(const m of state.team)filter.add(new Option(m.name,m.id))
}
function matchAssignee(l){
 const id=q('#assignedFilter').value
 return !id||(l.assignee||'none')===id
}
function configureLead(l){
 const sel=form.elements.assignee
 sel.replaceChildren(new Option('Unassigned',''))
 for(const m of state.team)sel.add(new Option(m.name+' · '+m.role,m.id))
 sel.value=l.assignee||''
 q('#assignLabel').hidden=restricted()
 for(const field of form.elements)if(field.id!=='close')field.disabled=state.role==='Viewer'||(field===sel&&restricted())
 q('#editor [type=submit]').hidden=state.role==='Viewer'
}
function buttonFor(label,fn){
 const b=el('button',label);b.type='button';b.onclick=fn;return b
}
function panel(title){
 const section=el('section'),head=el('div','','heading')
 head.append(el('h2',title));section.append(head);q('#reports').append(section);return section
}
function cards(metrics){
 const target=q('#opCards');target.replaceChildren()
 metrics.forEach(([name,value,detail],i)=>{
  const card=color(el('div','','stat'),[0,2,4][i]);card.append(el('span',name),el('strong',value),el('small',detail));target.append(card)
 })
}
function opsView(){
 const team=view==='Team',expense=view==='Expenses',profit=view==='Profit'
 q('#ops').hidden=!(team||expense||profit)
 q('#add').hidden=profit||state.role==='Viewer'
 if(q('#ops').hidden)return false
 for(const id of ['sales','list','stats','charts'])q('#'+id).hidden=true
 q('#reports').replaceChildren();q('#period').hidden=team
 q('#add').lastChild.textContent=team?'Invite teammate':'Add expense'
 if(team){
  q('#subtitle').textContent=demo?'Switch roles above to try each teammate’s view.':'Invite teammates by email. They can sign in or create an account to join.'
  const active=state.leads.filter(x=>!x.archived)
  cards([['Team size',state.team.length+1,'Including owner'],['Assigned',active.filter(x=>x.assignee).length,'Active lead records'],['Unassigned',active.filter(x=>!x.assignee).length,'Assign from Leads → Edit']])
  if(state.founder&&!demo)loadApprovals(panel('CRM approvals'))
  if(state.paidUntil&&!demo){
   const plan=panel('CRM subscription')
   const link=el('a','Renew or check payment');link.href='/register'
   const row=el('div','','entry')
   row.append(el('span','Active until '+new Date(state.paidUntil).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST'),link)
   plan.append(row)
  }
  const group=panel('Workspace members')
  for(const m of [{name:state.person,role:'Owner',id:state.actor},...state.team]){
   const row=el('div','','entry'),info=el('div','','details'),actions=el('div','','buttons')
   info.append(el('strong',m.role),el('p',permissions[m.role]||'Full access and team management.'))
   const ls=active.filter(l=>l.assignee===m.id)
   if(m.role!=='Owner'){
    actions.append(buttonFor(ls.length+' leads',()=>{go('Leads');q('#assignedFilter').value=m.id;render()}),buttonFor('Edit role',()=>memberForm(m)),buttonFor('Remove',()=>memberForm(m,true)))
   }
   row.append(person({name:m.name,business:m.email||m.role,stage:'New'}),info,actions);group.append(row)
  }
  return true
 }
 const allPayments=recordsOf('Payment').filter(p=>p.status==='Recorded')
 const months=[...new Set([day(),...allPayments.map(p=>p.date),...recordsOf('Invoice').map(x=>x.created),...state.expenses.map(x=>x.date)].map(d=>d.slice(0,7)))].sort().reverse()
 const select=q('#monthFilter'),previous=select.value||day().slice(0,7)
 select.replaceChildren(new Option('All time','all'))
 for(const m of months)select.add(new Option(new Date(m+'-01T00:00Z').toLocaleDateString('en-IN',{month:'long',year:'numeric',timeZone:'UTC'}),m))
 select.value=months.includes(previous)?previous:'all'
 const inPeriod=x=>select.value==='all'||x.date.startsWith(select.value)
 const payments=allPayments.filter(inPeriod),list=state.expenses.filter(inPeriod).sort((a,b)=>b.date.localeCompare(a.date)),valid=list.filter(e=>!e.voided)
 const revenue=sumOf(payments,'amount'),cost=sumOf(valid,'amount'),net=revenue-cost
 const margin=revenue?(100*net/revenue).toFixed(1)+'% cash margin':'No recorded collections'
 q('#subtitle').textContent=expense?'Track money spent by category. Voided expenses stay in history.':'Cash received minus expenses paid. Unpaid invoices and voided entries are excluded.'
 cards([['Collected',money(revenue),payments.length+' receipts'],['Expenses',money(cost),valid.length+' paid expenses'],[net<0?'Cash deficit':'Cash surplus',money(Math.abs(net)),margin]])
 if(expense){
  const group=panel('Expense history')
  for(const x of list){
   const row=el('div','','entry'),info=el('div','','details'),actions=el('div','','buttons')
   info.append(el('strong',x.label),el('p',date(x.date)+' · '+x.category))
   if(x.voided)info.append(el('p','Voided · '+x.reason))
   else actions.append(buttonFor('Edit',()=>expenseForm(x)),buttonFor('Void',()=>expenseForm(x,true)))
   row.append(info,el('strong',money(x.amount),x.voided?'voidExpense':''),actions);group.append(row)
  }
  if(!list.length)group.append(el('p','No expenses recorded for this period.','nothing'))
 }else{
  financialReport(select.value,payments,valid)
  const breakdown=panel('Spending by category')
  for(const category of categories){
   const value=sumOf(valid.filter(x=>x.category===category),'amount')
   if(!value)continue
   const line=el('div','','costRow'),bar=el('progress')
   bar.value=value;bar.max=cost;bar.setAttribute('aria-label',category)
   line.append(el('span',category),bar,el('strong',money(value)));breakdown.append(line)
  }
  if(!cost)breakdown.append(el('p','No spending recorded.','nothing'))
  const trend=panel('Monthly cash flow')
  const table=el('table'),header=el('tr')
  for(const label of ['Month','Collected','Spent','Net'])header.append(el('th',label))
  table.append(header)
  for(const m of months.filter(x=>select.value==='all'||x===select.value)){
   const calc=arr=>sumOf(arr.filter(x=>x.date.startsWith(m)),'amount')
   const a=calc(payments),b=calc(valid),row=el('tr')
   for(const x of [m,money(a),money(b),money(a-b)])row.append(el('td',x))
   trend.classList.add('trend');table.append(row)
  }
  trend.append(table)
 }
 return true
}

function opDialog(title){
 const box=q('#opBox'),editor=q('#opForm')
 q('#opFields').replaceChildren();q('#opTitle').textContent=title;q('#opError').textContent=''
 return (label,submit)=>{
  q('#opSave').textContent=label
  editor.onsubmit=async e=>{
   e.preventDefault()
   if(busy)return
   busy=editor.inert=true
   try{
    await submit(Object.fromEntries(new FormData(editor)))
    box.close();render()
   }catch(err){q('#opError').textContent=err.message}
   finally{busy=editor.inert=false}
  }
  box.showModal()
 }
}
function opField(label,name,value='',type='text',max=100){
 const wrap=el('label',label,'wide'),input=el(Array.isArray(type)?'select':'input')
 input.name=name;input.required=true
 if(Array.isArray(type))options(input,type)
 else input.type=type
 input.maxLength=max;input.value=value;wrap.append(input);q('#opFields').append(wrap);return input
}
async function updateOps(action,body){
 const result=await api({action,[action]:body,workspaceId:state.workspaceId,revision:state.revision})
 state.revision=result.revision;return result
}
async function loadApprovals(section){
 const status=el('div','Loading payments…','entry'),space=state.workspaceId
 section.append(status)
 try{
  const result=await api({action:'crmApplications',workspaceId:space})
  if(!section.isConnected||space!==state.workspaceId)return
  status.textContent=result.items.length?'Paid businesses awaiting approval':'No paid businesses waiting for approval.'
  status.append(buttonFor('Refresh',()=>render()))
  for(const item of result.items){
   const row=el('div','','entry'),info=el('div','','details')
   info.append(el('strong',item.business),el('p',item.name+' · '+item.email))
   const receipt=el('div','','details')
   receipt.append(el('strong','₹2,999 paid · '+date(item.paidAt.slice(0,10))),el('p',item.payment))
   const button=buttonFor('Approve CRM access',async()=>{
    if(button.disabled||!confirm('Approve a separate CRM workspace for '+item.business+' ('+item.email+')? Their first month starts now.'))return
    button.disabled=true
    try{
     const saved=await api({action:'approveCRM',workspaceId:space,id:item.id})
     toast(saved.emailed?'Access approved and email sent.':'Approved. Email delivery could not be confirmed.')
     render()
    }catch{button.disabled=false;toast('Could not confirm approval. Refresh and verify the payment before retrying.')}
   })
   row.append(info,receipt,button);section.append(row)
  }
 }catch{status.textContent='Could not load approval requests.';status.append(buttonFor('Retry',()=>render()))}
}
async function inviteTeammate(email,role){
 const {workspaceId,actor}=state
 email=email.trim().toLowerCase()
 for(let attempt=0;attempt<2;attempt++){
  if(state.team.some(m=>m.email?.toLowerCase()===email))throw Error('This person is already on the team. Use Edit role in the team list.')
  try{return await updateOps('invite',{email,role})}
  catch(err){
   if(err.code!=='STALE'||attempt)throw err
   const latest=await api({action:'dashboard',workspaceId})
   if(latest.actor!==actor||latest.workspaceId!==workspaceId||latest.role!=='Owner')throw Error('Workspace access changed. Sign in again.')
   state=latest;configureOps();render()
  }
 }
}
function memberForm(m,remove=false){
 const show=opDialog(remove?'Remove '+m.name+'?':m?'Edit role · '+m.name:'Invite teammate')
 if(remove)q('#opFields').append(el('p','Access will be revoked and their leads and developer projects will become unassigned. The account and records will remain.','wide'))
 else{
  if(!m){
   if(demo)opField('Sample name','name','','text',50)
   else{
    opField('Teammate email','email','','email',180)
    q('#opFields').append(el('p','New teammates create a login. Existing users sign in and accept the invitation with this email.','wide'))
   }
  }
  const select=opField('Role','role',m?.role||'Viewer',['Viewer','Sales','Manager',contentRole,developerRole]),hint=el('p','','wide')
  select.onchange=()=>hint.textContent=permissions[select.value];select.onchange()
  q('#opFields').append(hint)
 }
 show(remove?'Remove access':m?'Save role':demo?'Save sample member':'Send invitation',async values=>{
  const id=m?.id||values.id||crypto.randomUUID()
  if(demo){
   if(!m&&!values.name.trim())throw Error('Enter a name.')
   state.team=state.team.filter(x=>x.id!==id)
   if(!remove)state.team.push({id,name:m?.name||values.name.trim(),role:values.role})
  }else if(!m&&!remove){
   await inviteTeammate(values.email,values.role)
   configureOps();toast('Invitation sent to '+values.email)
   return
  }else state.team=(await updateOps('member',{...values,id,remove})).team
  if(remove)for(const l of state.leads)if(l.assignee===id)l.assignee=''
  if(remove||values.role!==developerRole)for(const r of state.records)if(r.kind==='Project'&&r.assignee===id)r.assignee=''
  configureOps();toast(remove?'Access removed':m?'Team role updated':'Team updated')
 })
}
function expenseForm(x,voided=false){
 const show=opDialog(voided?'Void expense':x?'Edit expense':'Add expense')
 if(voided){
  q('#opFields').append(el('p',x.label+' · '+money(x.amount)+' will be excluded from totals.','wide'))
  opField('Reason','reason','','text',150)
 }else{
  opField('Paid for','label',x?.label||'')
  opField('Category','category',x?.category||categories[0],categories)
  const amount=opField('Amount paid (₹)','amount',x?.amount||'','number');amount.min=1;amount.max=999999999
  opField('Payment date · IST','date',x?.date||day(),'date').max=day()
 }
 show(voided?'Confirm void':'Save expense',async data=>{
  if(!(voided?data.reason:data.label).trim())throw Error('Enter the required details.')
  const body={...data,id:x?.id||'',voided,amount:Number(data.amount||0)}
  const expense=demo?(voided?{...x,voided,reason:data.reason}:{...body,id:x?.id||crypto.randomUUID()}):(await updateOps('expense',body)).expense
  state.expenses=state.expenses.filter(e=>e.id!==expense.id).concat(expense)
  if(q('#monthFilter').value!=='all')q('#monthFilter').replaceChildren(new Option('',expense.date.slice(0,7)))
  toast(voided?'Expense voided':'Expense saved')
 })
}
