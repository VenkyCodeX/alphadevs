const $=s=>document.querySelector(s)
const nav=$('nav'),menu=$('#menu'),drops=[...nav.querySelectorAll('details')]
const activeLink = [...nav.querySelectorAll('a')].find(a=>a.pathname===location.pathname || (location.pathname.endsWith('/') && a.getAttribute('href')==='/'))
activeLink?.setAttribute('aria-current','page')
activeLink?.closest('.drop')?.classList.add('current')
const hoverNav=matchMedia('(hover:hover) and (min-width:1001px)')
function closeMenu(){
 nav.classList.remove('open')
 menu.setAttribute('aria-expanded','false')
 drops.forEach(x=>x.open=false)
}
menu.onclick=()=>{
 if(nav.classList.contains('open')) return closeMenu()
 nav.classList.add('open')
 menu.setAttribute('aria-expanded','true')
}
for(const d of drops){
 d.ontoggle=()=>{if(d.open)drops.forEach(x=>{if(x!==d)x.open=false})}
 d.querySelector('summary').onclick=e=>{if(matchMedia('(hover:hover) and (min-width:1001px)').matches&&e.detail&&d.open)e.preventDefault()}
 let leaveTimer
 d.onmouseenter=()=>{
   clearTimeout(leaveTimer)
   if(hoverNav.matches)d.open=true
 }
 d.onmouseleave=()=>{
   if(hoverNav.matches) leaveTimer=setTimeout(()=>{d.open=false},170)
 }
}
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu()})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if(nav.classList.contains('open'))menu.focus()
 else nav.querySelector('details[open]>summary')?.focus()
 closeMenu()
})
const api=['localhost','127.0.0.1'].includes(location.hostname)?'http://localhost:5000/api/':'https://alphadevs.onrender.com/api/'
async function request(path,data){
 if(path==='workspace' && window.openLeadBoard)return window.openLeadBoard(data)
 const r=await fetch(path==='contact'?'/api/contact-intake':api+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(40000)}:{})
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
 if(f.dataset.api!=='contact')data.message+='\nRequested time (IST) '+data.slot
 }
 if(f.dataset.api!=='contact')delete data.slot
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
 const stages=['New','Callback','Booked'],sample=()=>[['Riya Shah','WhatsApp',0],['Arjun Rao','Website',1],['Maya Patel','Meta',2],['Kiran Kumar','Meta',0],['Tara Singh','WhatsApp',1],['Aman Ali','Website',2],['Neha Das','Website',0],['Dev Nair','WhatsApp',2]]
 let rows=$('#access')?[]:sample(),key='',revision=0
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
 if(!login)select.demoRow=row
 col.append(el('p',row[0]+' · '+row[1]),select)
 }
 board.append(col)
 })
 if(!login)board.dispatchEvent(new CustomEvent("demo-render",{detail:rows}))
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
 const open=(result,token)=>{
   key=token;rows=result.rows;revision=result.revision
   $('#gate').hidden=true
   $('#workspace-name').textContent=result.business||'My lead board'
   $('#owner').textContent=result.workspaceId?'Private workspace · '+result.person:result.person?'Trial · '+result.person+' · This browser only':'Client workspace'
   login.reset();login.hidden=true;$('#private').hidden=false
   $('#panel').inert=false;status.textContent=rows.length?'':'Add your first lead below.'
   draw()
 }
 window.accountBoard=result=>open(result,{workspaceId:result.workspaceId})
 login.onsubmit=async e=>{
 e.preventDefault()
 const token=login.elements.token.value.trim()
 const submit=login.querySelector('[type=submit]')
 if(submit)submit.disabled=true
 login.querySelector('output').textContent='Opening workspace…'
 try{
 const result=await request('workspace',{key:token})
 open(result,token)
  }catch(err){login.querySelector('output').textContent=err.publicMessage||'Unable to open workspace. Check your key or contact AlphaDevs.'}
 finally{if(submit)submit.disabled=false}
 }
 $('#logout').onclick=async()=>{
   $('#logout').disabled=true
   try{
     if(typeof key==='object')await window.accountRequest({action:'logout'})
     location.replace('login')
   }catch{status.textContent='Sign-out could not be confirmed. Please retry.';$('#logout').disabled=false}
 }
 window.addEventListener('pagehide',()=>{key='';rows=[];draw();f.reset();$('#filter').value='';status.textContent='';login.reset();login.querySelector('output').textContent='';if($('#gate')){$('#gate').hidden=false;$('#owner').textContent='';$('#workspace-name').textContent='My lead board'};$('#private').hidden=true;login.hidden=false})
 }else{$('#reset').onclick=()=>{rows=sample();$('#filter').value='';draw()};draw()}
 $('#filter').oninput=draw
 f.onsubmit=e=>{
 e.preventDefault()
 const name=f.elements.person.value.trim()
 if(!name||rows.length>=50)return status.textContent='Use a name and a maximum of 50 leads.'
 change(()=>rows.push([name,f.elements.source.value,0]))
 }
}

// Original AlphaDevs particle network, scoped to the homepage hero.
;(function initParticles() {
  const hero = document.querySelector('.hero#hero');
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.id = 'particles-canvas';
  Object.assign(canvas.style, {
    position: 'absolute', left: '50%', top: '0', transform: 'translateX(-50%)',
    height: '100%', pointerEvents: 'none', zIndex: '-1'
  });
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  hero.style.isolation = 'isolate';
  hero.append(canvas);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = {x: -9999, y: -9999};
  let W, H, particles, frame, last = 0, visible = false;

  function resize() {
    W = document.documentElement.clientWidth;
    H = hero.offsetHeight;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.style.width = W + 'px';
    canvas.width = W * scale;
    canvas.height = H * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    particles = Array.from({length: W <= 800 ? 40 : 100}, mkParticle);
    sync();
  }

  function mkParticle() {
    const colors = ['rgba(0,212,255,', 'rgba(124,58,237,', 'rgba(255,0,110,'];
    const c = colors[Math.floor(Math.random() * colors.length)];
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 2 + 0.5,
      color: c,
      pulse: Math.random() * Math.PI * 2
    };
  }



  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const step = Math.min(2, (now - last) * 0.06);
    last = now;

    particles.forEach(p => {
      p.x += p.vx * step; p.y += p.vy * step;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      p.pulse += 0.02 * step;
      const alpha = 0.4 + Math.sin(p.pulse) * 0.3;
      const r = p.r + Math.sin(p.pulse) * 0.5;

      // glow
      const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
      grd.addColorStop(0, p.color + alpha + ')');
      grd.addColorStop(1, p.color + '0)');
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 4, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + (alpha + 0.2) + ')';
      ctx.fill();
    });

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          const grad = ctx.createLinearGradient(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
          grad.addColorStop(0, particles[i].color + (0.2 * (1 - dist/130)) + ')');
          grad.addColorStop(1, particles[j].color + (0.2 * (1 - dist/130)) + ')');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
      const dx = particles[i].x - mouse.x;
      const dy = particles[i].y - mouse.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist > 0 && dist < 180) {
        // repel slightly
        particles[i].vx += (dx / dist) * 0.02 * step;
        particles[i].vy += (dy / dist) * 0.02 * step;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(0,212,255,${0.4 * (1 - dist/180)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // dampen velocity
      particles[i].vx *= Math.pow(0.999, step);
      particles[i].vy *= Math.pow(0.999, step);
    }
    if (!reduced.matches) frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    last = performance.now();
    draw(last);
  }
  function reset() { mouse.x = mouse.y = -9999; }
  hero.addEventListener('pointermove', e => {
    if (reduced.matches) return;
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  hero.addEventListener('pointerleave', reset);
  hero.addEventListener('pointercancel', reset);
  window.addEventListener('blur', reset);
  reduced.addEventListener('change', () => { reset(); sync(); });
  document.addEventListener('visibilitychange', sync);
  resize();
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);
})();

// Keep the text wordmark visible if the logo asset cannot load.
document.querySelectorAll('.brand img').forEach(image => {
  const fallback = () => { image.hidden = true }
  image.addEventListener('error', fallback, { once: true })
  if (image.complete && !image.naturalWidth) fallback()
})
