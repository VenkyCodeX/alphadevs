'use strict'
function taxLines(r,row,sheet){
 if(!r.gstBps)return
 row('Taxable value','','',money(r.subtotal-r.discount))
 const split=r.gstMode==='CGST + SGST'
 for(const label of split?['CGST','SGST']:['IGST']){
  row(label+' '+r.gstBps/(split?200:100)+'%','','',money(r.tax/(split?2:1)))
 }
 sheet.append(el('p','Supplier GSTIN · '+r.gstin))
}
function brandPaper(r,sheet){
 const head=sheet.querySelector('.paperHead')
 const img=el('img');img.src='favicon.png';img.alt='';img.width=36;img.height=36
 head.prepend(img)
 sheet.append(el('small',(demo?'Sample document · ':'')+'Created with AlphaDevs CRM','docCredit'))
 q('#downloadPdf').onclick=async e=>{
  const b=e.currentTarget;b.disabled=true;b.textContent='Preparing…'
  try{await renderPDF(sheet,r.number)}
  catch{b.textContent='Use Print to save';return}
  finally{b.disabled=false}
  b.textContent='Download PDF'
 }
}
function receipt(r){
 const inv=sourceOf(r),client=sourceOf(inv).recipient,sheet=q('#printSheet')
 const head=el('div','','paperHead')
 head.append(el('strong',state.business),el('span',r.number))
 sheet.replaceChildren(head,el('h2',demo?'Sample payment receipt':'Payment receipt'),el('p',date(r.date)+' · Invoice '+inv.number),el('h4','Received from'),el('strong',[client.name,client.business].filter(Boolean).join(' · ')),el('p',client.email),el('h4','Method'),el('p',r.method))
 if(r.ref)sheet.append(el('p','Reference · '+r.ref))
 sheet.append(el('h3','Amount received   '+money(r.amount)))
 brandPaper(r,sheet);q('#paper').showModal()
}
function saveFile(blob,name){
 const url=URL.createObjectURL(blob),link=el('a')
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function downloadCSV(name,rows){
 const cell=v=>{
  let s=String(v??'')
  if(typeof v==='string'&&/^[\s\uFEFF]*[=+@\-＝＋＠－]|^[\t\r\n]/u.test(s))s="'"+s
  return '"'+s.replaceAll('"','""')+'"'
 }
 saveFile(new Blob(['\uFEFF',rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'AlphaDevs-'+name+'.csv')
}
function financialReport(period,payments,expenses){
 const invoices=ledger().filter(r=>r.status!=='Cancelled'&&(period==='all'||r.created.startsWith(period)))
 const section=panel('Billing & exports')
 const total=key=>sumOf(invoices,key)
 const tax=invoices.reduce((n,i)=>n+(sourceOf(i).tax||0),0)
 const metrics=el('div','','billTotals')
 for(const [label,n] of [['Invoiced',total('total')],['GST included',tax],['Still due',total('remaining')]]){
  const d=el('div');d.append(el('small',label),el('strong',money(n)));metrics.append(d)
 }
 const buttons=el('div','','billActions')
 buttons.append(buttonFor('Invoices CSV',()=>{
  const rows=invoices.map(r=>{
   const src=sourceOf(r)
   return [r.created,r.number,src.recipient.business||src.recipient.name,r.due,src.subtotal,src.discount,src.gstMode||'',(src.gstBps||0)/100,src.tax||0,r.total,r.received,r.remaining,r.status]
  })
  downloadCSV('invoices-'+period,[['Issued','Invoice','Customer','Due','Subtotal INR','Discount INR','GST type','GST %','GST INR','Total INR','Received to date INR','Balance INR','Status'],...rows])
 }),buttonFor('Cash flow CSV',()=>{
  const rows=payments.map(r=>[r.date,'Payment',r.number,sourceOf(r).number,r.method,r.ref,r.amount,0,r.amount])
  for(const x of expenses)rows.push([x.date,'Expense','','',x.category,x.label,0,x.amount,-x.amount])
  rows.sort((a,b)=>a[0].localeCompare(b[0]))
  downloadCSV('cash-flow-'+period,[['Date','Type','Payment','Invoice','Method or category','Reference or description','Received INR','Spent INR','Net INR'],...rows])
 }))
 section.append(metrics,el('p','Invoices use issue date and current balance. Cash flow uses payment and expense dates. Cancelled invoices and voided entries are excluded.','nothing'),buttons)
}
// Encode each A4 canvas as a JPEG page with byte offsets into the PDF.
function pagesPDF(images){
 const enc=new TextEncoder(),parts=[],offsets=[0]
 let bytes=0
 function push(data){
  const chunk=typeof data==='string'?enc.encode(data):data
  parts.push(chunk);bytes+=chunk.length
 }
 function object(id,body){
  offsets[id]=bytes;push(id+' 0 obj\n'+body+'\nendobj\n')
 }
 push('%PDF-1.4\n')
 object(1,'<< /Type /Catalog /Pages 2 0 R >>')
 object(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>')
 images.forEach((image,i)=>{
  const id=3+i*3
  object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /PageImage '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>')
  const command='q 595 0 0 842 0 0 cm /PageImage Do Q'
  object(id+1,'<< /Length '+command.length+' >>\nstream\n'+command+'\nendstream')
  offsets[id+2]=bytes
  push((id+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.length+' >>\nstream\n')
  push(image);push('\nendstream\nendobj\n')
 })
 const xref=bytes
 push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 for(const n of offsets.slice(1))push(String(n).padStart(10,'0')+' 00000 n \n')
 push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n')
 return new Blob(parts,{type:'application/pdf'})
}
async function renderPDF(source,number){
 const sheet=source.cloneNode(true),logo=source.querySelector('img')
 const canvas=el('canvas');canvas.width=1190;canvas.height=1684
 const c=canvas.getContext('2d'),images=[]
 const heading=sheet.querySelector('.paperHead strong').textContent
 try{await logo.decode()}catch{}
 let y=0
 const ink='#162344',blue='#3154d3',muted='#586884'
 function paint(s,x,yy,size=24,color=ink,bold=false,max=1040){
  c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px Arial';c.fillText(s,x,yy,max)
 }
 function page(){
  c.fillStyle='white';c.fillRect(0,0,1190,1684)
  c.fillStyle='#101d39';c.fillRect(0,0,1190,164)
  const gradient=c.createLinearGradient(0,0,1190,0);gradient.addColorStop(0,'#05c8f4');gradient.addColorStop(1,'#7844ef')
  c.fillStyle=gradient;c.fillRect(0,164,1190,9)
  if(logo.naturalWidth)c.drawImage(logo,70,45,76,76)
  paint(heading,logo.naturalWidth?166:74,95,42,'white',true,638)
  c.textAlign='right';paint(number,1116,94,31,'#81ecff',true,280);c.textAlign='left'
  c.fillStyle='#e1e6f1';c.fillRect(74,1576,1042,2)
  paint(sheet.querySelector('.docCredit').textContent,74,1622,20,muted)
  paint('Page '+(images.length+1),993,1622,20,muted)
  y=222
 }
 function finish(){
  images.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.94).split(',')[1]),s=>s.charCodeAt(0)))
 }
 function space(h){if(y+h>1545){finish();page()}}
 function lines(value,width,size,bold){
  c.font=(bold?'bold ':'')+size+'px Arial'
  const result=[]
  for(const para of value.split('\n')){
   let line=''
   for(const word of para.split(/(\s+)/)){
    if(c.measureText(line+word).width>width&&line){result.push(line);line=''}
    for(const ch of word){
     if(c.measureText(line+ch).width>width){result.push(line);line=''}
     line+=ch
    }
   }
   result.push(line)
  }
  return result
 }
 page()
 for(const node of sheet.children){
  if(node.matches('.paperHead,.docCredit')||!node.textContent)continue
  if(node.matches('.paperRow')){
   const cells=[...node.children].map(n=>n.textContent),header=cells[0]==='Service'&&cells[1]==='Qty'
   const label=lines(cells[0],420,23,true),height=30+label.length*31
   space(height+(header?65:0))
   c.fillStyle=header?'#e9efff':'#f6f8fc';c.fillRect(74,y,1042,height-3)
   label.forEach((s,i)=>paint(s,90,y+37+i*31,23,header?blue:ink,true,420))
   c.textAlign='right'
   cells.slice(1).forEach((s,i)=>paint(s,[595,814,1096][i],y+37,23,ink,header,[75,205,266][i]))
   c.textAlign='left';y+=height
  }else{
   const size=({H2:44,H3:31,H4:23})[node.tagName]||24,bold=node.tagName!=='P'
   if(bold)y+=12
   for(const s of lines(node.textContent,1038,size,bold)){
    space(size+22+(node.tagName==='H4'?44:0))
    paint(s,74,y+size,size,bold?blue:muted,bold)
    y+=size+11
   }
   y+=11
  }
 }
 finish()
 saveFile(pagesPDF(images),'AlphaDevs-'+number+'.pdf')
}
