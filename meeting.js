(()=>{
 const q=s=>document.querySelector(s),form=q('#info'),picker=q('#picker'),status=q('#status'),submit=q('#info [type=submit]')
 const fmt=(t,options)=>new Date(t).toLocaleString('en-US',{...options,timeZone:'Asia/Kolkata'})
 const time=t=>fmt(t,{hour:'numeric',minute:'2-digit'}),date=t=>fmt(t,{weekday:'short',month:'short',day:'numeric'})
 const key=t=>new Date(t+19800000).toISOString().slice(0,10)
 let slots,months,chosen,slot,instant
 function button(text,click){
  const el=document.createElement('button')
  el.type='button';el.textContent=text;el.onclick=click;return el
 }
 function show(target){
  for(const part of [form,picker,q('#result')])part.hidden=part!==target
  q('.planner').scrollIntoView({block:'start'})
 }
 function render(){
  const month=key(chosen).slice(0,7),i=months.indexOf(month)
  q('#month').textContent=fmt(chosen,{month:'long',year:'numeric'})
  for(const [id,step] of [['#prev',-1],['#next',1]]){
   q(id).disabled=!months[i+step]
   q(id).onclick=()=>{chosen=slots.find(t=>key(t).startsWith(months[i+step]));render()}
  }
  const days=q('#dates')
  days.replaceChildren()
  for(const name of ['Mo','Tu','We','Th','Fr','Sa','Su']){
   const s=document.createElement('span');s.textContent=name;days.append(s)
  }
  const start=Date.parse(month+'-01T00:00:00Z')
  for(let n=0;n<(new Date(start).getUTCDay()+6)%7;n++)days.append(document.createElement('span'))
  for(let t=start;key(t).startsWith(month);t+=86400000){
   const first=slots.find(s=>key(s)===key(t))
   const b=button(new Date(t).getUTCDate(),()=>{chosen=first;render();q('#dates [aria-pressed=true]').focus({preventScroll:true})})
   b.disabled=!first;b.setAttribute('aria-label',date(t));b.setAttribute('aria-pressed',key(t)===key(chosen));days.append(b)
  }
  q('#day').textContent=date(chosen)
  const times=q('#times');times.replaceChildren()
  for(const t of slots.filter(t=>key(t)===key(chosen)))times.append(button(time(t),()=>{
   slot=t;q('#back').textContent='←  '+date(t)+' · '+time(t)+' IST　 Change'
   q('#info output').textContent='';show(form);q('#back').focus({preventScroll:true})
  }))
 }
 async function load(note=''){
  q('#retry').hidden=q('#schedule').hidden=true;status.textContent='Checking available times…'
  try{
   const res=await fetch('/api/meeting',{signal:AbortSignal.timeout(16000)})
   if(!res.ok)throw Error()
   const data=await res.json()
   slots=data.slots;instant=data.instant
   if(!slots.length){status.textContent='No times available this month. Contact us on WhatsApp for another date.';return}
   const select=form.elements.service
   if(!select.options.length){
    select.add(new Option('Select a service',''))
    for(const name of data.services)select.add(new Option(name,name))
    select.value=new URLSearchParams(location.search).get('service')||''
   }
   q('#opt').hidden=!data.wa
   submit.textContent=instant?'Book meeting →':'Request meeting →'
   q('#mode').textContent=instant?'Google Meet':'Online meeting'
   months=[...new Set(slots.map(t=>key(t).slice(0,7)))]
   chosen=slots.find(t=>chosen&&key(t)===key(chosen))||slots[0]
   render();q('#schedule').hidden=false
   status.textContent=note||(instant?'You’ll receive a calendar invitation by email.':'Choose a preferred time. We’ll confirm your request after reviewing it.')
  }catch{status.textContent='We couldn’t load times. Try again or message us on WhatsApp.';q('#retry').hidden=false}
 }
 q('#retry').onclick=()=>load()
 q('#back').onclick=()=>show(picker)
 form.onsubmit=async e=>{
  e.preventDefault()
  submit.disabled=q('#back').disabled=true
  const out=q('#info output')
  out.textContent='Saving your meeting…'
  try{
   const res=await fetch('/api/meeting',{method:'POST',headers:{'Content-Type':'application/json','X-AlphaDevs':'meeting'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),slot,instant}),signal:AbortSignal.timeout(30000)})
   if(res.status===409){show(picker);await load('That time is no longer available. Please select another.');return}
   if(res.status===429){out.textContent='Too many attempts. Please try again later.';return}
   if(res.status===400){out.textContent='Check your name, business, email and phone number.';return}
   if(res.status!==201)throw Error()
   const data=await res.json(),confirmed=data.status==='confirmed'
   q('#result h2').textContent=confirmed?'Meeting booked':'Request received'
   q('#result h3').textContent=date(slot)+' · '+time(slot)+' IST'
   q('#result p').textContent=(confirmed?'Check your email for the calendar invitation.':'Your time is pending confirmation. We’ll contact you using the details you provided.')+' Reference '+data.reference+'.'
   if(confirmed){
    const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').replace('.000','')
    const a=q('#calendar')
    a.href='https://calendar.google.com/calendar/render?action=TEMPLATE&text=AlphaDevs+discovery+call&dates='+stamp(slot)+'/'+stamp(slot+1200000)
    a.textContent='Add to Google Calendar ↗';a.hidden=false
   }
   form.reset();show(q('#result'));q('#result').focus()
  }catch{out.textContent='We couldn’t verify your request. Please check with us on WhatsApp before retrying.'}
  finally{submit.disabled=q('#back').disabled=false}
 }
 load()
})()