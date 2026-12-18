'use strict'
function gstAmount(net,bps){
 return Number((BigInt(net)*BigInt(bps)+5000n)/10000n)
}
// Shared by the workspace and API. The server supplies the authoritative account and clock.
function salesRecord(input, leads, records, newId, today){
 const fail=msg=>{throw new Error(msg)}
 const text=(v,n,required=true)=>{
  if(typeof v!=='string'||v.length>n||(required&&!v.trim()))fail('Check required fields and text lengths.')
  return v.trim()
 }
 const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
 const amount=(v,max)=>{if(!Number.isSafeInteger(v)||v<0||v>max)fail('Use whole, non-negative rupee amounts within the allowed range.');return v}
 if(!input||!['Meeting','Quote','Invoice','Payment','Agreement','Project'].includes(input.kind)||typeof input.id!=='string')fail('Invalid record.')
 const old=records.find(x=>x.id===input.id)
 if(input.id&&(!old||old.kind!==input.kind||old.leadId!==input.leadId))fail('Record changed. Reload the workspace.')
 const lead=leads.find(l=>l.id===input.leadId)
 if(!lead||(!old&&lead.archived))fail('Select an active contact.')
 if(!old&&records.length>=1000)fail('Workspace record limit reached.')
 const r={id:old?.id||newId,kind:input.kind,leadId:lead.id,created:old?.created||today,status:input.status}
 const seq=prefix=>prefix+'-'+String(records.filter(x=>x.kind===r.kind).length+1).padStart(4,'0')
 const parent=kind=>{
  const source=records.find(x=>x.kind===kind&&x.id===input.parentId&&x.leadId===r.leadId)
  if(!source||(old&&old.parentId!==source.id))fail('Choose a matching '+kind.toLowerCase()+'.')
  r.parentId=source.id
  return source
 }
 if(r.kind==='Payment'){
  const inv=parent('Invoice')
  if(old){
   if(old.status!=='Recorded'||input.status!=='Voided')fail('Only recorded payments can be voided.')
   return {...old,status:'Voided',voided:today,reason:text(input.reason,180)}
  }
  if(inv.status==='Cancelled'||!validDate(input.date)||input.date>today||!['UPI','Bank transfer','Cash','Card','Other'].includes(input.method))fail('Check the invoice, payment date and method.')
  const balance=inv.total-records.filter(x=>x.parentId===inv.id&&x.kind==='Payment'&&x.status==='Recorded').reduce((s,x)=>s+x.amount,0)
  if(!Number.isSafeInteger(input.amount)||input.amount<1||input.amount>balance)fail('Payment must be at least ₹1 and cannot exceed the balance.')
  const ref=text(input.ref,90,false)
  if(ref&&records.some(x=>x.kind==='Payment'&&x.status==='Recorded'&&x.ref.toLowerCase()===ref.toLowerCase()))fail('This payment reference was already recorded.')
  return {...r,status:'Recorded',number:seq('PAY'),amount:input.amount,date:input.date,method:input.method,ref}
 }
 if(r.kind==='Invoice'||r.kind==='Agreement'){
  const quote=parent('Quote')
  if(!old&&quote.status!=='Accepted')fail('Select an accepted quotation.')
  if(r.kind==='Invoice'){
   if(old){
    if(old.status==='Cancelled'||input.status!=='Cancelled'||records.some(x=>x.parentId===old.id&&x.status==='Recorded'))fail('Only unpaid invoices can be cancelled.')
    return {...old,status:'Cancelled',cancelled:today}
   }
   if(!validDate(input.due)||input.due<today||!quote.total)fail('Choose a valid due date and a positive quote amount.')
   if(records.some(x=>x.kind==='Invoice'&&x.parentId===quote.id&&x.status!=='Cancelled'))fail('This quote already has an invoice.')
   return {...r,number:seq('INV'),status:'Issued',due:input.due,total:quote.total,terms:text(input.terms,700,false)}
  }
  if(!['Draft','In review','Signed','Cancelled'].includes(input.status)||['Signed','Cancelled'].includes(old?.status))fail('Check agreement status.')
  return {...r,number:old?.number||seq('AGR'),title:text(input.title,100),scope:text(input.scope,1200),terms:text(input.terms,1500),timeline:text(input.timeline,350)}
 }
 if(r.kind==='Project'){
  if(!['Planned','In progress','On hold','Completed'].includes(input.status)||!validDate(input.due)||!Array.isArray(input.tasks)||input.tasks.length>30)fail('Check project details and deadline.')
  const tasks=input.tasks.map(t=>({title:text(t.title,100),done:t.done===true}))
  if(r.status==='Completed'&&tasks.some(t=>!t.done))fail('Finish the remaining tasks before completing this project.')
  return {...r,title:text(input.title,100),due:input.due,tasks,note:text(input.note,800,false)}
 }
 if(old&&r.kind==='Quote'&&records.some(x=>x.parentId===old.id))fail('This quote is linked to an invoice or agreement. Create a new quotation to revise it.')
 if(r.kind==='Meeting'){
  if(!['Scheduled','Completed','Cancelled'].includes(r.status)||!validDate(input.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(input.time))||typeof input.time!=='string'||![15,20,30,45,60,90].includes(input.duration))fail('Check meeting date, time and duration.')
  Object.assign(r,{date:input.date,time:input.time,duration:input.duration,topic:text(input.topic,120),place:text(input.place,250,false),note:text(input.note,600,false)})
  const start=x=>Date.parse(x.date+'T'+x.time+':00+05:30')
  if(r.status==='Scheduled'&&records.some(x=>x.kind==='Meeting'&&x.id!==r.id&&x.status==='Scheduled'&&start(r)<start(x)+60000*x.duration&&start(x)<start(r)+60000*r.duration))fail('Another meeting overlaps this time. Pick a different time.')
 }else{
  if(!['Draft','Sent','Accepted','Declined'].includes(r.status)||!validDate(input.until)||input.until<r.created)fail('Check the status and validity date.')
  if(!Array.isArray(input.items)||!input.items.length||input.items.length>12)fail('Include 1 to 12 services.')
  r.number=old?.number||'Q-'+String(1+records.filter(x=>x.kind==='Quote').length).padStart(4,'0')
  r.recipient=old?.recipient||{name:lead.name,business:lead.business,email:lead.email}
  r.until=input.until
  r.items=input.items.map(i=>{
   if(!i||!Number.isInteger(i.qty)||i.qty<1||i.qty>999)fail('Quantity must be between 1 and 999.')
   return {item:text(i.item,100),qty:i.qty,rate:amount(i.rate,999999999)}
  })
  r.subtotal=r.items.reduce((sum,i)=>sum+i.qty*i.rate,0)
  r.discount=amount(input.discount,r.subtotal)
  const net=r.subtotal-r.discount
  r.gstBps=amount(input.gstBps===undefined?0:input.gstBps,10000)
  if(r.gstBps){
   if(!['IGST','CGST + SGST'].includes(input.gstMode))fail('Choose the GST type.')
   r.gstMode=input.gstMode
   r.gstin=text(input.gstin,15).toUpperCase()
   if(!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(r.gstin))fail('Check the 15-character supplier GSTIN.')
  }
  r.tax=gstAmount(net,r.gstBps)
  r.total=net+r.tax
  r.terms=text(input.terms,700,false)
 }
 return r
}
if(typeof module!=='undefined')module.exports=salesRecord
