'use strict'
// Shared by the workspace and API. The server supplies the authoritative account and clock.
function salesRecord(input, leads, records, newId, today){
 const fail=msg=>{throw new Error(msg)}
 const text=(v,n,required=true)=>{
  if(typeof v!=='string'||v.length>n||(required&&!v.trim()))fail('Check required fields and text lengths.')
  return v.trim()
 }
 const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
 const amount=(v,max)=>{if(!Number.isSafeInteger(v)||v<0||v>max)fail('Use whole, non-negative rupee amounts within the allowed range.');return v}
 if(!input||!['Meeting','Quote'].includes(input.kind)||typeof input.id!=='string')fail('Invalid record.')
 const old=records.find(x=>x.id===input.id)
 if(input.id&&(!old||old.kind!==input.kind||old.leadId!==input.leadId))fail('Record changed. Reload the workspace.')
 const lead=leads.find(l=>l.id===input.leadId)
 if(!lead||(!old&&lead.archived))fail('Select an active contact.')
 if(!old&&records.length>=1000)fail('Workspace record limit reached.')
 const r={id:old?.id||newId,kind:input.kind,leadId:lead.id,created:old?.created||today,status:input.status}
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
  r.total=r.subtotal-r.discount
  r.terms=text(input.terms,700,false)
 }
 return r
}
if(typeof module!=='undefined')module.exports=salesRecord
