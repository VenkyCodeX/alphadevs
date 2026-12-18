'use strict'
const trialVault={email:'owner@example.invalid',verified:true,list:[],audit:[{at:new Date(),event:'Sample workspace opened',actor:'Demo user'}]}
const securityCall=(action,extra={})=>api({action,workspaceId:state.workspaceId,revision:state.revision,...extra})
const securityTime=s=>new Date(s).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Kolkata'})+' IST'
function trialBackup(reason){
 const record={id:crypto.randomUUID(),at:new Date(),reason,revision:trialVault.audit.length,data:{}}
 for(const key of ['leads','records','history','expenses','tasks','plans','shifts','delivery'])record.data[key]=structuredClone(state[key]||[])
 trialVault.list.unshift(record);trialVault.list.length=Math.min(20,trialVault.list.length)
 trialVault.audit.unshift({event:reason,actor:state.person,at:new Date()})
}
function securityView(){
 if(view!=='Security'||state.role!=='Owner')return false
 for(const id of ['ops','charts','list','stats','sales','add'])q('#'+id).hidden=true
 q('#subtitle').textContent='Owner controls · '+(demo?'Sample data resets on reload.':'Account access and workspace recovery.')
 const root=q('#security'),loading=el('p','Loading account details…')
 root.replaceChildren(loading)
 const data=demo?Promise.resolve(trialVault):securityCall('security')
 data.then(info=>{
  if(!loading.isConnected||view!=='Security'||state.role!=='Owner')return
  const card=el('div','','sessionCard'),identity=el('div'),actions=el('div','','staffTabs')
  identity.append(el('strong',info.email),el('p',demo?'Sample account · No emails sent':(info.verified?'Verified email':'Email unverified')+' · '+(info.mail?'Email service configured':'Email service not connected')))
  if(!demo&&info.mail&&!info.verified){
   actions.append(buttonFor('Send code',()=>{
    const show=opDialog('Send verification code')
    q('#opFields').append(el('p','Send a single-use code to '+info.email+'?','wide'))
    show('Send email',async()=>{await securityCall('sendCode');toast('Check your inbox, then choose Enter code.')})
   }),buttonFor('Enter code',()=>{
    const show=opDialog('Verify email')
    opField('Email code · expires after 15 minutes','code','','text',32).autocomplete='one-time-code'
    show('Verify',d=>securityCall('confirmCode',{code:d.code.trim()}))
   }))
  }
  if(!demo)actions.append(buttonFor('Sign out everywhere',()=>{
   const show=opDialog('Close all sessions?')
   q('#opFields').append(el('p','You will need to sign in again on every device, including this one.','wide'))
   show('Close all sessions',async()=>{await securityCall('endSessions');location.replace('login.html')})
  }))
  card.append(identity,actions)
  const vault=el('section'),head=el('div','','heading')
  head.append(el('h2','Workspace backups'),buttonFor('Create backup',()=>{
   const show=opDialog('Create backup')
   q('#opFields').append(el('p','Save current CRM records without credentials or team membership. Linked files remain with their storage provider.','wide'))
   show('Save backup',async()=>{if(demo)trialBackup('Manual backup');else await securityCall('snapshot');toast('Backup saved')})
  }))
  vault.append(head,el('p',demo?'Test a backup, edit a sample record, then restore.':'The latest 20 snapshots from the past 30 days are shown. Snapshots live in the same database.','nothing'))
  for(const item of info.list){
   clientLine(vault,item.reason+' · Revision '+item.revision,securityTime(item.at),buttonFor('Restore',()=>{
    const show=opDialog('Restore '+securityTime(item.at)+'?')
    q('#opFields').append(el('p','This replaces CRM data, including invoices, payments and attendance. Current team access stays in place. Client portal access is cleared. A backup of the current data is saved first.','wide'))
    opField('Type RESTORE to continue','confirm').pattern='RESTORE'
    show('Restore workspace',async d=>{
     if(demo){
      trialBackup('Before restore')
      Object.assign(state,structuredClone(item.data))
      for(const x of state.delivery)x.account=''
      for(const l of state.leads)if(!state.team.some(m=>m.id===l.assignee))l.assignee=''
      drafts.clear()
      trialVault.audit.unshift({at:new Date(),actor:state.person,event:'Workspace restored'})
      toast('Sample workspace restored')
     }else{
      await securityCall('restoreSnapshot',{id:item.id,confirm:d.confirm})
      location.reload()
     }
    })
   }))
  }
  const activity=el('section'),title=el('div','','heading')
  title.append(el('h2','Recent activity'),el('small',demo?'Sample backup events':'Latest 150 events'))
  activity.append(title)
  for(const entry of info.audit){
   const row=el('div','','auditItem')
   row.append(el('strong',entry.event),el('span',entry.actor+' · '+securityTime(entry.at)));activity.append(row)
  }
  if(!info.audit.length)activity.append(el('p','New workspace changes will appear here.','nothing'))
  root.replaceChildren(card,vault,activity)
 }).catch(()=>{loading.textContent='Unable to load account controls. Reopen Security to retry.'})
 return true
}
