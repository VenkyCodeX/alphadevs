(()=>{
const $=s=>document.querySelector(s),root=$('.hub'),area=$('#content')
const names=['Overview','Sales pipeline','Inbound calls','Outbound calls','Bulk campaigns','Hot leads','Calendar','Call logs','Recordings','Contacts','Phone numbers','Voice agent','Analytics','Billing','Integrations','Settings']
const keys=names.map(n=>n.toLowerCase().replaceAll(' ','-'))
const paths=[
'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
'M4 4h16v16H4zM9 4v16m6-16v16',
'M3 4q0 15 16 17l2-5-6-3-2 3q-4-2-5-6l3-2-3-6ZM21 3l-7 7m0-5v5h5',
'M3 4q0 15 16 17l2-5-6-3-2 3q-4-2-5-6l3-2-3-6ZM14 10l7-7m0 5V3h-5',
'M3 9h5l12-5v16L8 15H3zm3 7 2 5h3l-2-5',
'M12 2C17 9 21 10 20 16a8 8 0 0 1-16-1c0-4 3-6 4-7l1 5q5-5 3-11Z',
'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
'M4 4h16v16H4zm4 5h8m-8 4h8m-8 4h5',
'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
'M4 21v-3q0-5 8-5t8 5v3M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
'M10 3 6 21M18 3l-4 18M3 9h18M3 15h18',
'M3 8h18v12H3zM12 3v5m-4 5v2m8-2v2',
'M3 3v18h18M8 16v-5m5 5V5m5 11V9',
'M3 5h18v14H3zM3 10h18m-14 5h3',
'M6 3v5m7-5v5M3 8h13v5a6.5 6.5 0 0 1-13 0zM10 20v2',
'M3 7h7m4 0h7M3 17h12m4 0h2M14 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M19 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0']
const icon=i=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[i]+'"/></svg>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const action=(label,attr)=>'<button '+attr+'>'+label+'</button>'
const go=(i,t)=>'<a href="#'+keys[i]+'">'+t+'</a>'
$('#apps').innerHTML=names.map((n,i)=>go(i,icon(i)+n)).join('')
const iso=d=>new Date(+d+19800000).toISOString().slice(0,10)
const date=d=>new Date(d+'T00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:'UTC'})
const day=n=>iso(Date.now()+n*86400000)
const time=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
const duration=s=>Math.floor(s/60)+'m '+s%60+'s'
const stages=['New','Callback','Booked']
let leads=[],calls=[],meetings=[],campaigns=[],days=14,view=0,tabular=[false,false],query='',result='',agent='Astra',business='AlphaDevs',language='en-IN',linked=new Set(['WhatsApp','Calendar'])
const board=$('#board')
board.addEventListener('demo-render',e=>{leads=e.detail})
$('#filter').dispatchEvent(new Event('input'))
const subjects=['Scooter pickup','Website enquiry','Clinic visit','Design consultation','Course enquiry','Site visit','Price enquiry','Table booking']
const voice=i=>language==='hi-IN'?'नमस्ते, मैं '+agent+' हूँ। क्या आप कॉल बैक चाहते हैं?':language==='te-IN'?'నమస్కారం, నేను '+agent+'. మీకు తిరిగి కాల్ చేయాలా?':'Hello, I’m '+agent+', the AI assistant at '+business+'. Thanks for your enquiry. Would you like to schedule a callback?'
function record(person,inbound,state,seconds,d,t,topic){
 calls.unshift({person,inbound,state,seconds:state==='Answered'?seconds:0,d,t,topic,script:voice(),language})
}
for(let i=29;i>=0;i--){
 const count=[7,4,9,6,3,8,5,7,9,4,6,8,5,9,6,4,8][i%17]
 for(let j=0;j<count;j++){
 const n=(i*7+j*3)%8
 record(leads[n],(j+i)%5<2,(i+j*4)%17===0?'Failed':(j+i*3)%5===0?'Missed':'Answered',60+(i*37+j*31)%211,day(-i),time(i?540+j*49:Math.floor((new Date(Date.now()+19800000).getUTCHours()*60)*j/count)),subjects[n])
 }
}
let nextId=0
function book(person,d,t,topic){meetings.push({id:nextId++,person,d,t,topic});meetings.sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t))}
;[2,5,7].forEach((i,j)=>book(leads[i],day(j+1),['10:00','14:30','16:00'][j],subjects[i]))
function change(row,to){
 $('#filter').value='';$('#channel').value=''
 $('.stats button').click()
 const s=[...board.querySelectorAll('select')].find(a=>a.demoRow===row)
 if(s){s.value=to;s.dispatchEvent(new Event('change'))}
}
function choices(){return leads.map((p,i)=>'<option value="'+i+'">'+esc(p[0])+'</option>').join('')}
function table(head,rows){
 return '<div class="scroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(rows.length?'':'<p>No matching records.</p>')+'</div>'
}
const card=(title,body,extra='')=>'<div class="box"><div class="boxhead"><h2>'+title+'</h2>'+extra+'</div>'+body+'</div>'
const period=()=>calls.filter(c=>c.d>=day(1-days))
function chart(data,k){
 let series=Array.from({length:days},(_,i)=>{
 const d=day(i-days+1),list=data.filter(c=>c.d===d),inbound=list.filter(c=>c.inbound).length
 return [date(d),k?list.length:inbound,k?list.filter(c=>c.state==='Answered').length:list.length-inbound]})
 const labels=k?['Total calls','Answered']:['Inbound','Outbound']
 const max=Math.max(4,...series.map(x=>k?x[1]:x[1]+x[2]))
 const x=i=>34+(i+.5)*410/days,y=v=>162-140*v/max
 let svg='<svg viewBox="0 0 450 188" role="img" aria-label="'+labels.join(' and ')+' per day">'
 for(let i=0;i<=4;i++){
 const v=Math.round(max*i/4)
 svg+='<path d="M31 '+y(v)+'H446" stroke="#e4eaf3"/><text x="6" y="'+(y(v)+4)+'">'+v+'</text>'
 }
 if(k)[1,2].forEach((col,i)=>svg+='<polyline points="'+series.map((a,j)=>x(j)+','+y(a[col])).join(' ')+'" stroke="'+(i?'#854fec':'#148de7')+'" stroke-width="2.8" stroke-linejoin="round" fill="none"/>')
 series.forEach(([d,a,b],i)=>{
 const w=314/days
 svg+='<g><title>'+d+' · '+labels[0]+' '+a+' · '+labels[1]+' '+b+'</title>'
 if(k)svg+='<circle cx="'+x(i)+'" cy="'+y(b)+'" r="3.1" fill="#854fec"/><rect x="'+(x(i)-w/2)+'" width="'+w+'" height="163" fill="transparent"/>'
 else svg+='<rect x="'+(x(i)-w/2)+'" y="'+y(a+b)+'" width="'+w+'" height="'+(162-y(a+b))+'" rx="3" fill="#885bee"/><rect x="'+(x(i)-w/2)+'" y="'+y(a)+'" width="'+w+'" height="'+(162-y(a))+'" fill="#188fe8"/>'
 if(i%Math.ceil(days/6)===0)svg+='<text text-anchor="middle" x="'+x(i)+'" y="181">'+d+'</text>'
 svg+='</g>'
 })
 return card(k?'Answered calls':'Calls per day',tabular[k]?table(['Date',...labels],series):'<div class="legend"><span>'+labels[0]+'</span><span>'+labels[1]+'</span></div>'+svg+'</svg>',action(tabular[k]?'Chart':'Table','data-chart="'+k+'"'))
}
function overview(){
 const data=period(),n=data.length,incoming=data.filter(c=>c.inbound).length,ans=data.filter(c=>c.state==='Answered'),missed=data.filter(c=>c.state==='Missed').length,secs=ans.reduce((a,c)=>a+c.seconds,0)
 const values=[n,incoming,n-incoming,ans.length,missed,n-ans.length-missed,duration(Math.round(secs/(ans.length||1))),Math.floor(secs/3600)+'h '+Math.floor(secs%3600/60)+'m']
 const titles=['Total calls','Incoming','Outgoing','Answered','Missed','Failed','Avg. duration','Talk time']
 const tiles=values.map((v,i)=>'<div class="metric"><div>'+titles[i]+icon([7,2,3,6,2,3,8,12][i])+'</div><b>'+v+'</b><sub>'+(i===0?'Last '+days+' days':i>5?'Answered calls':Math.round(v*100/(n||1))+'% of calls')+'</sub></div>').join('')
 const bars=stages.map((s,i)=>{
 const count=leads.filter(p=>p[2]===i).length
 return '<div class="stage">'+s+'<b>'+count+'</b><progress max="'+leads.length+'" value="'+count+'"></progress></div>'}).join('')
 return '<div class="metrics">'+tiles+'</div><div class="pair">'+chart(data,0)+chart(data,1)+card('Leads by stage',bars,go(1,'Open pipeline →'))+card('Upcoming meetings',meetings.filter(m=>m.d>=day(0)).slice(0,4).map(m=>'<div class="appt"><b>'+date(m.d)+' · '+m.t+'</b> '+esc(m.person[0])+'<sub>'+esc(m.topic)+'</sub></div>').join('')||'No meetings scheduled',go(6,'Calendar →'))+'</div>'
}
const input=(title,field)=>'<label>'+title+field+'</label>'
const personField=()=>input('Contact','<select name="person">'+choices()+'</select>')
const form=(fields,label)=>'<form id="edit">'+fields+'<button>'+label+'</button></form>'
const line=(c)=>c.inbound?'Inbound':'Outbound'
const search=()=>'<input id="find" type="search" aria-label="Search by name" placeholder="Search by name" value="'+esc(query)+'">'
function records(){
 const list=calls.filter(c=>(view!==2||c.inbound)&&(view!==3||!c.inbound)&&(view!==8||c.state==='Answered')&&(!result||c.state===result)&&c.person[0].toLowerCase().includes(query.toLowerCase()))
 return table(['Contact','Date · IST','Direction','Result','Duration',''],list.map(c=>[esc(c.person[0]),date(c.d)+' · '+c.t,line(c),'<span class="tag '+c.state+'">'+c.state+'</span>',time(c.seconds),action(view===8?'Listen':'Details','data-call="'+calls.indexOf(c)+'"')]))
}
function people(){
 return table(['Name','Source','Stage','Calls','Actions'],leads.flatMap((p,i)=>p[0].toLowerCase().includes(query.toLowerCase())&&(view!==5||p[2]===1)?[[esc(p[0]),esc(p[1]),stages[p[2]],calls.filter(c=>c.person===p).length,action('Open','data-person="'+i+'"')+action('Schedule','data-book="'+i+'"')]]:[]))
}
function viewBody(){
 if(view===0)return overview()
 if(view===12){
 const data=period()
 const rows=['WhatsApp','Meta','Website'].map(source=>{
 const contacts=leads.filter(p=>p[1]===source)
 const group=data.filter(c=>c.person[1]===source)
 const answered=group.filter(c=>c.state==='Answered').length
 return [source,contacts.length,contacts.filter(p=>p[2]===2).length,group.length,answered,group.length?Math.round(100*answered/group.length)+'%':'—']
 })
 return card('Current pipeline and calls over '+days+' days',table(['Source','Leads','Booked','Calls','Answered','Answer rate'],rows))+'<div class="pair">'+chart(data,0)+chart(data,1)+'</div>'
 }
 if(view===1)return ''
 if([2,3,7,8].includes(view)){
 const simulate=view===2||view===3?card('Simulate a call',form(personField()+input('Result','<select name="result"><option>Answered</option><option>Missed</option><option>Failed</option></select>'),'Log sample call')):''
 return simulate+card(view===8?'Synthetic call samples':'Call history','<div class="filters">'+search()+(view===8?'':'<select aria-label="Call result" id="result"><option value="">All results</option><option>Answered</option><option>Missed</option><option>Failed</option></select>')+'</div><div id="rows">'+records()+'</div>')
 }
 if(view===4)return card('Create a sample campaign',form(input('Campaign name','<input name="topic" required maxlength="45" value="Weekend follow-up">')+input('Audience','<select name="audience">'+stages.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select>'),'Simulate campaign'))+card('Campaign history',table(['Campaign','Audience','Calls','Answered'],campaigns))
 if(view===5||view===9)return card(view===5?'Waiting for a callback':'Customer directory',search()+'<div id="rows">'+people()+'</div>',action('＋ Add lead','data-add'))
 if(view===6)return card('Schedule a meeting',form(personField()+input('Date','<input name="date" type="date" required min="'+day(0)+'" value="'+day(1)+'">')+input('Time · IST','<input name="at" type="time" required value="11:00">')+input('Meeting','<input name="topic" required maxlength="60" value="Consultation">'),'Schedule'))+card('Agenda',table(['Date','Time · IST','Contact','Meeting',''],meetings.map(m=>[date(m.d),m.t,esc(m.person[0]),esc(m.topic),action('Cancel','data-cancel="'+m.id+'"')])))
 if(view===10)return card('Demo lines',table(['Line','Direction','Calls','Status'],[['Line 01','Inbound',calls.filter(c=>c.inbound).length,'Simulated'],['Line 02','Outbound',calls.filter(c=>!c.inbound).length,'Simulated']]))
 if(view===11)return card('Assistant',form(input('Agent name','<input name="agent" required maxlength="32" value="'+esc(agent)+'">')+input('Language','<select name="language" id="language"><option value="en-IN">English</option><option value="hi-IN">Hindi</option><option value="te-IN">Telugu</option></select>'),'Save agent'))+card('Greeting',esc(voice()),action('▶ Preview voice','data-preview'))
 if(view===13){
 const mins=Math.ceil(calls.reduce((s,c)=>s+c.seconds,0)/60)
 return card('Illustrative usage · Last 30 days',table(['Item','Minutes','Example rate','Example cost'],[['AI talk time',mins,'₹1 / min','₹'+mins]])+'<p>Practice figures only. No subscription or payment is connected.</p>')
 }
 if(view===14)return card('Practice connections',table(['Integration','Use','Demo status'],['WhatsApp','Calendar','Meta','Website'].map((n,i)=>[n,['New enquiries','Upcoming meetings','Lead forms','Website requests'][i],action(linked.has(n)?'Disconnect':'Connect','data-link="'+n+'"')])))
 return card('Workspace preferences',form(input('Business name','<input name="business" required maxlength="40" value="'+esc(business)+'">')+input('Report period',range()),'Save changes'))+card('Demo data','This workspace runs in your browser. Reload to restore the original sample records.',action('Reset demo','data-reset'))
}
function range(){return '<select name="period" id="period" aria-label="Report period">'+[7,14,30].map(n=>'<option value="'+n+'" '+(days===n?'selected':'')+'>Last '+n+' days</option>').join('')+'</select>'}
const notes=['Calls, leads and meetings in one place. Times in IST.','Drag cards or choose a stage to update a lead.','Test an incoming enquiry.','Try a callback without dialling a number.','Run a fictional outreach campaign.','Leads in the callback stage.','Scheduling a meeting moves the lead to Booked.','All inbound and outbound calls.','Generated voice previews for answered calls. No customer audio.','View contacts and schedule follow-ups.','Fictional numbers only.','Customise future sample greetings.','Explore trends by date range.','Sample usage only.','Try connecting services without signing in.','Preferences last until you reload.']
function render(){
 $('#title').textContent=view===0?business+' CRM':names[view]
 $('#intro').textContent=notes[view]
 $('#commands').innerHTML=view===0||view===12?range()+action('＋ Add lead','data-add'):''
 $('.workspace').hidden=view!==1
 area.innerHTML=viewBody()
 if($('#language'))$('#language').value=language
 if($('#result'))$('#result').value=result
 document.querySelectorAll('#apps a').forEach((a,i)=>{if(i===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
}
const modal=document.createElement('dialog')
modal.id='popup'
root.append(modal)
modal.onclose=()=>window.speechSynthesis?.cancel()
function popup(title,text,extra=''){
 modal.innerHTML='<button class="dismiss" aria-label="Close">×</button><h2>'+esc(title)+'</h2><p>'+esc(text)+'</p>'+extra
 modal.querySelector('button').onclick=()=>modal.close()
 modal.showModal()
}
function speak(script,lang){
 const fallback=()=>{if(modal.open)modal.querySelector('p').textContent=script+' · Voice unavailable on this device.'}
 if(!window.speechSynthesis)return fallback()
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(script)
 u.lang=lang;u.onerror=fallback;speechSynthesis.speak(u)
}
function openPage(){
 view=Math.max(0,keys.indexOf(location.hash.slice(1)))
 query='';result=''
 root.classList.remove('expanded')
 $('#drawer').setAttribute('aria-expanded','false')
 render()
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',openPage)
$('#drawer').onclick=()=>$('#drawer').setAttribute('aria-expanded',String(root.classList.toggle('expanded')))
$('#apps').addEventListener('click',e=>{if(e.target.closest('a')?.hash===location.hash)openPage()})
$('#reset').hidden=true
$('#restart').onclick=()=>location.reload()
root.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const d=btn.dataset
 if('add'in d){history.pushState(null,'','#sales-pipeline');openPage();$('#add').click()}
 if('reset'in d)location.reload()
 if('chart'in d){tabular[d.chart]=!tabular[d.chart];render()}
 if('book'in d){history.pushState(null,'','#calendar');openPage();$('#edit select').value=d.book}
 if('cancel'in d){
 const item=meetings.find(m=>m.id===+d.cancel)
 meetings=meetings.filter(m=>m!==item)
 if(!meetings.some(m=>m.person===item.person)&&item.person[2]===2)change(item.person,1)
 render()
 }
 if('person'in d){
 $('#filter').value='';$('#channel').value='';$('.stats button').click()
 const select=[...board.querySelectorAll('select')].find(a=>a.demoRow===leads[d.person])
 if(select){history.pushState(null,'','#sales-pipeline');openPage();select.closest('.lead-card').querySelector('button').click()}
 }
 if('call'in d){
 const c=calls[d.call]
 popup(c.person[0],date(c.d)+' · '+c.t+' IST · '+c.topic+' · '+c.state+(c.seconds?' · '+c.script:''),c.seconds?action('▶ Play sample','data-play="'+d.call+'"'):'')
 if(view===8)speak(c.script,c.language)
 }
 if('play'in d){const c=calls[d.play];speak(c.script,c.language)}
 if('preview'in d){popup('Voice preview',voice());speak(voice(),language)}
 if('link'in d){if(linked.has(d.link))linked.delete(d.link);else linked.add(d.link);render()}
})
area.addEventListener('input',e=>{
 if(e.target.id==='find'){query=e.target.value;$('#rows').innerHTML=view===9||view===5?people():records()}
})
root.addEventListener('change',e=>{
 if(e.target.id==='period'&&view!==15){days=+e.target.value;render()}
 if(e.target.id==='result'){result=e.target.value;$('#rows').innerHTML=records()}
})
area.addEventListener('submit',e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(e.target))
 const now=new Date(Date.now()+19800000).toISOString().slice(11,16)
 let feedback='Changes saved in this demo.'
 if(view===2||view===3){
 record(leads[data.person],view===2,data.result,142,day(0),now,'Sample call')
 result='';query='';feedback='Sample call added to the logs and overview.'
 }else if(view===4){
 const group=leads.filter(p=>p[2]===+data.audience)
 if(!group.length)return popup('No leads','Choose a stage with at least one lead.')
 group.forEach((p,i)=>record(p,false,i%3===2?'Missed':'Answered',100+i,day(0),now,data.topic))
 campaigns.unshift([esc(data.topic),stages[data.audience],group.length,group.length-Math.floor(group.length/3)])
 feedback='Added '+group.length+' simulated calls.'
 }else if(view===6){
 if(data.date===day(0)&&data.at<=now)return popup('Choose a later time','Please select a future time in IST.')
 if(meetings.some(m=>m.d===data.date&&m.t===data.at))return popup('Time already booked','Choose another slot.')
 const person=leads[data.person]
 book(person,data.date,data.at,data.topic)
 change(person,2)
 feedback='Meeting added. The lead is now booked.'
 }else if(view===11){agent=data.agent;language=data.language}
 else if(view===15){business=data.business;days=+data.period}
 render()
 popup('Demo updated',feedback)
})
openPage()
})()