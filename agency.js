const $=s=>document.querySelector(s)
const nav=$('nav'),menu=$('#menu'),drops=[...nav.querySelectorAll('details')]
function closeMenu(){
 nav.classList.remove('open')
 menu.setAttribute('aria-expanded','false')
 drops.forEach(x=>x.open=false)
}
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'))
for(const d of drops){
 d.ontoggle=()=>{if(d.open)drops.forEach(x=>{if(x!==d)x.open=false})}
 d.querySelector('summary').onclick=e=>{if(matchMedia('(hover:hover) and (min-width:1001px)').matches&&e.detail&&d.open)e.preventDefault()}
 d.onmouseenter=()=>{if(matchMedia('(hover:hover) and (min-width:1001px)').matches)d.open=true}
 d.onmouseleave=()=>{if(matchMedia('(hover:hover) and (min-width:1001px)').matches)d.open=false}
}
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()})
const api=['localhost','127.0.0.1'].includes(location.hostname)?'http://localhost:5000/api/':'https://alphadevs.onrender.com/api/'
async function request(path,data){
 const r=await fetch(api+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(40000)}:{})
 const json=await r.json()
 if(!r.ok||!json.success)throw Error('Request failed')
 return json.data
}
if($('[name=subject]'))$('[name=subject]').value=new URLSearchParams(location.search).get('service')||''
for(const f of document.querySelectorAll('[data-api]'))f.onsubmit=async e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(f)),out=f.querySelector('output'),btn=f.querySelector('button')
 if(Object.values(data).some(x=>x&&!x.trim()))return out.textContent='Please complete the fields.'
 if(data.rating)data.rating=Number(data.rating)
 if(data.slot){
 if(Date.parse(data.slot+':00+05:30')<=Date.now())return out.textContent='Choose a future time in India.'
 data.message+='\nRequested time (IST) '+data.slot
 }
 delete data.slot
 btn.disabled=true
 out.textContent='Sending…'
 try{await request(f.dataset.api,data);f.reset();out.textContent=data.rating?'Submitted for moderation.':'Request sent. Please wait for confirmation.'}
 catch{out.textContent='Could not confirm delivery. Please contact us via WhatsApp.'}
 finally{btn.disabled=false}
}
function el(tag,text){const x=document.createElement(tag);x.textContent=text;return x}
if($('#reviews'))request('reviews').then(list=>{
 for(const r of list){const x=el('article',r.message);x.append(el('p',r.name+' · '+r.rating+'/5'));$('#reviews').append(x)}
 if(!list.length)$('#reviews').textContent='No published reviews yet.'
}).catch(()=>$('#reviews').textContent='Reviews are temporarily unavailable.')
if($('#lang')){
 const scripts={'en-IN':'Hello, this is the automated assistant. Are you looking for a scooter? Yes, for Saturday morning. What time would you like to pick it up? At ten. Thanks, our team will check availability and confirm on WhatsApp.','hi-IN':'नमस्ते, मैं डिजिटल सहायक हूँ। क्या आपको स्कूटर चाहिए? जी, शनिवार सुबह। कितने बजे? दस बजे। धन्यवाद, हमारी टीम उपलब्धता जाँचकर व्हाट्सऐप पर बताएगी।','te-IN':'నమస్కారం, నేను డిజిటల్ అసిస్టెంట్‌ని. మీకు స్కూటర్ కావాలా? అవును, శనివారం ఉదయం. ఎన్ని గంటలకు? పది గంటలకు. ధన్యవాదాలు, మా టీమ్ అందుబాటులో ఉందో చూసి వాట్సాప్‌లో చెబుతుంది.'}
 const stop=()=>window.speechSynthesis?.cancel()
 $('#stop').onclick=stop
 $('#lang').onchange=()=>{stop();$('#script').textContent=scripts[$('#lang').value];$('output').textContent=''}
 $('#lang').onchange()
 $('#play').onclick=()=>{
 stop()
 const warn=()=>$('output').textContent='Voice unavailable on this device. Read the transcript above.'
 if(!window.speechSynthesis)return warn()
 const u=new SpeechSynthesisUtterance($('#script').textContent)
 u.lang=$('#lang').value;u.onerror=warn;speechSynthesis.speak(u)
 }
 window.addEventListener('pagehide',stop)
}
if($('#calc')){
 const f=$('#calc')
 f.onsubmit=e=>{
 e.preventDefault()
 const [cost,n,s,r]=[...f.querySelectorAll('input')].map(x=>Number(x.value))
 $('output').textContent=s>n||!Number.isInteger(n)||!Number.isInteger(s)?'Use whole counts with sales no greater than leads.':['Cost per lead '+(n?'₹'+(cost/n).toFixed(2):'—'),'Cost per sale '+(s?'₹'+(cost/s).toFixed(2):'—'),'ROAS '+(cost?(r/cost).toFixed(2)+'×':'—')].join('\n')
 }
 f.requestSubmit()
}
if($('#audit'))$('#audit').onsubmit=e=>{
 e.preventDefault()
 const tpl=document.createElement('template')
 tpl.innerHTML=$('textarea').value
 const doc=tpl.content
 const checks={'Descriptive title':!!doc.querySelector('title')?.textContent.trim(),'Meta description':!!doc.querySelector('meta[name=description]')?.content.trim(),'One H1':doc.querySelectorAll('h1').length===1,'Canonical URL':!!doc.querySelector('link[rel=canonical][href]'),'Structured data':!!doc.querySelector('script[type="application/ld+json"]'),'Answer headings':!!doc.querySelector('h2,h3'),'Image alt attributes':!doc.querySelector('img:not([alt])')}
 $('output').textContent=Object.values(checks).filter(Boolean).length+'/7 signals present\n'+Object.entries(checks).map(([k,v])=>(v?'✓ ':'Review · ')+k).join('\n')
}
if($('#board')){
 const stages=['New','Callback','Booked'],sample=()=>[['Riya','Meta',0],['Arjun','Website',1],['Maya','WhatsApp',2]]
 let rows=sample(),key='',revision=0
 const f=$('#lead'),login=$('#access'),status=$('#status')
 function draw(){
 const board=$('#board');board.replaceChildren()
 stages.forEach((stage,i)=>{
 const col=el('article',''),items=rows.filter(([name,,s])=>s===i&&name.toLowerCase().includes($('#filter').value.toLowerCase()))
 col.append(el('h3',stage+' · '+items.length))
 for(const row of items){
 const select=el('select','')
 select.setAttribute('aria-label',row[0]+' stage')
 stages.forEach((v,j)=>select.add(new Option(v,j,false,j===i)))
 select.onchange=()=>change(()=>row[2]=Number(select.value))
 col.append(el('p',row[0]+' · '+row[1]),select)
 }
 board.append(col)
 })
 }
 async function change(fn){
 const old=structuredClone(rows)
 fn()
 if(key){
 $('#panel').inert=true
 try{const saved=await request('workspace',{key,rows,revision});revision=saved.revision;status.textContent='Saved'}
 catch{rows=old;status.textContent='Save not confirmed. Sign in again to refresh before editing.';draw();return}
 finally{if(status.textContent==='Saved')$('#panel').inert=false}
 }
 draw();f.reset()
 }
 if(login){
 login.onsubmit=async e=>{
 e.preventDefault()
 const token=login.elements.token.value
 try{
 const result=await request('workspace',{key:token})
 key=token;rows=result.rows;revision=result.revision
 login.reset();login.hidden=true;$('#private').hidden=false;draw()
 }catch{login.querySelector('output').textContent='Unable to open workspace. Check your key or contact AlphaDevs.'}
 }
 $('#logout').onclick=()=>location.reload()
 window.addEventListener('pagehide',()=>{key='';rows=[];draw();$('#private').hidden=true;login.hidden=false})
 }else{$('#reset').onclick=()=>{rows=sample();$('#filter').value='';draw()};draw()}
 $('#filter').oninput=draw
 f.onsubmit=e=>{
 e.preventDefault()
 const name=f.elements.person.value.trim()
 if(!name||rows.length>=50)return status.textContent='Use a name and a maximum of 50 leads.'
 change(()=>rows.push([name,f.elements.source.value,0]))
 }
}