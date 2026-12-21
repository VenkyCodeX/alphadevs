'use strict'
const restricted=()=>['Sales','Viewer'].includes(state.role)
const categories=['Software','Marketing','Team','Travel','Office','Other']
const permissions={Manager:'All leads, agreements, projects and finances. Cannot manage team access.',Sales:'Create leads and edit assigned leads, including contact details and notes.',Viewer:'Read assigned leads and notes. Cannot make changes.'}
let rootDemo,lastTestInvite
// The API supplies accessible workspaces and still authorizes each dashboard request.
async function loadInitialWorkspace(request, search){
 const params=new URLSearchParams(search),team=params.get('team')
 if(team)return request({action:'dashboard',workspaceId:team})
 const own=await request({action:'dashboard'})
 if(params.get('personal')==='1')return own
 const shared=[...new Set((own.spaces||[]).map(space=>space.id).filter(id=>id&&id!==own.actor))]
 // Never guess between companies or silently open a different workspace on error.
 return shared.length===1?request({action:'dashboard',workspaceId:shared[0]}):own
}
function workspaceHref(workspaceId,actor){
 return 'workspace.html'+(workspaceId===actor?'?personal=1':'?team='+encodeURIComponent(workspaceId))
}
function initOps(){
 if(demo){
  state.role='Owner';state.actor=state.workspaceId='demo-owner'
  state.team=[{name:'Ananya Rao',role:'Manager',id:'demo1'},{name:'Arjun Shah',role:'Sales',id:'demo2'},{name:'Maya Iyer',role:'Viewer',id:'demo3'}]
  state.leads.forEach((l,i)=>l.assignee=['demo2','demo3','demo1',''][i%4])
  state.expenses=[['Cloud hosting','Software',999],['Lead campaign','Marketing',1600],['Client visits','Travel',450]].map(([label,category,amount],i)=>({label,category,amount,date:day(),id:'cost'+i}))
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
    if(restricted())state={...state,leads:rootDemo.leads.filter(l=>!l.archived&&l.assignee===id),records:[],expenses:[],team:[]}
   }
   configureOps();go('Overview')
  }
 }else{
  for(const s of state.spaces)select.add(new Option(s.name+(s.id===state.actor?' · My workspace':''),s.id))
  select.value=state.workspaceId
  select.onchange=()=>location.assign(workspaceHref(select.value,state.actor))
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
 for(const btn of all('nav button'))btn.hidden=(['Team','Security'].includes(btn.dataset.page)&&state.role!=='Owner')||(restricted()&&!['Overview','Workforce','Inbox','Leads','Follow-ups','Won deals'].includes(btn.dataset.page))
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
 q('#add').lastChild.textContent=team?(demo?'Add teammate':'Invite teammate'):'Add expense'
 if(team){
  q('#subtitle').textContent=demo?'Switch roles above to try each teammate’s view.':'Invite a teammate by work email and choose their access role.'
  const active=state.leads.filter(x=>!x.archived)
  cards([['Team size',state.team.length+1,'Including owner'],['Assigned',active.filter(x=>x.assignee).length,'Active lead records'],['Unassigned',active.filter(x=>!x.assignee).length,'Assign from Leads → Edit']])
  if(!demo){
   const invites=panel('Pending invitations')
   invites.append(buttonFor('Add by account ID instead',()=>memberForm()))
   if(lastTestInvite){
    const row=el('div','','entry')
    row.append(el('p','Preview only: email was not sent.'),buttonFor('Copy test invite link',async()=>{
     try{await navigator.clipboard.writeText(lastTestInvite.url);toast('Test link copied')}
     catch{toast('Could not copy the test link.')}
    }))
    invites.append(row)
   }
   for(const i of state.invites||[]){
    const row=el('div','','entry'),info=el('div','','details')
    info.append(el('strong',i.email),el('p',i.role+' · expires '+new Date(i.expires).toLocaleString('en-IN')))
    row.append(info,buttonFor('Revoke',()=>inviteForm(i)));invites.append(row)
   }
   if(!(state.invites||[]).length)invites.append(el('p','No pending invitations.'))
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
function inviteForm(pending){
 const show=opDialog(pending?'Revoke invitation?':'Invite teammate')
 if(pending)q('#opFields').append(el('p','This will invalidate the link sent to '+pending.email+'.','wide'))
 else{
  opField('Work email','email','','email',254)
  const select=opField('Role','role','Sales',['Sales','Viewer','Manager']),hint=el('p','','wide')
  select.onchange=()=>hint.textContent=permissions[select.value];select.onchange()
  q('#opFields').append(hint)
  if(state.staging)q('#opFields').append(el('p','Preview: use a fictional email. No invitation email will be sent.','wide'))
 }
 show(pending?'Revoke invitation':state.staging?'Create test invitation':'Send invitation',async values=>{
  const result=await api({action:pending?'teamInviteRevoke':'teamInviteCreate',workspaceId:state.workspaceId,
   revision:state.revision,...(pending?{inviteId:pending.id}:{email:values.email,role:values.role})})
  state.invites=result.invites;state.revision=result.revision
  lastTestInvite=result.testLink?{url:result.testLink}:null
  toast(pending?'Invitation revoked':result.emailSent?'Invitation email sent':'Test invitation created')
 })
}
function memberForm(m,remove=false){
 const show=opDialog(remove?'Remove '+m.name+'?':m?'Edit role · '+m.name:'Add teammate')
 if(remove)q('#opFields').append(el('p','Access will be revoked and their leads will become unassigned. The account and records will remain.','wide'))
 else{
  if(!m){
   if(demo)opField('Sample name','name','','text',50)
   else{
    opField('CRM account ID','id','','text',24).pattern='[a-f0-9]{24}'
    opField('Registered email','email','','email',180)
    q('#opFields').append(el('p','Ask your teammate for the ID under My account ID. Confirm their identity before granting access. No invitation email is sent.','wide'))
   }
  }
  const select=opField('Role','role',m?.role||'Viewer',['Viewer','Sales','Manager']),hint=el('p','','wide')
  select.onchange=()=>hint.textContent=permissions[select.value];select.onchange()
  q('#opFields').append(hint)
 }
 show(remove?'Remove access':demo?'Save sample member':'Save access',async values=>{
  const id=m?.id||values.id||crypto.randomUUID()
  if(demo){
   if(!m&&!values.name.trim())throw Error('Enter a name.')
   state.team=state.team.filter(x=>x.id!==id)
   if(!remove)state.team.push({id,name:m?.name||values.name.trim(),role:values.role})
  }else state.team=(await updateOps('member',{...values,id,remove})).team
  if(remove)for(const l of state.leads)if(l.assignee===id)l.assignee=''
  configureOps();toast(remove?'Access removed':'Team updated')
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
if(typeof module!=='undefined'&&module.exports)module.exports={loadInitialWorkspace,workspaceHref}
