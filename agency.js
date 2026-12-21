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


;(() => {
  const page = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const routes = ['/', '/index', '/crm', '/contact', '/web-development', '/ai-automation'];
  if (!routes.includes(page) || document.querySelector('alphadevs-avi')) return;
  const home = page === '/' || page === '/index';
  const key = 'alphadevs.avi.pilot.v1';
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(key) || '{}') || {}; } catch {}
  const state = { mode: ['active', 'later', 'hidden'].includes(saved.mode) ? saved.mode : '',
    name: typeof saved.name === 'string' ? saved.name.slice(0, 35) : '' };
  if (state.mode === 'hidden' || (!home && state.mode !== 'active')) return;
  const persist = () => { try { sessionStorage.setItem(key, JSON.stringify(state)); } catch {} };
  const mount = document.createElement('alphadevs-avi');
  mount.dataset.page = page === '/contact' || page === '/crm' ? 'inline-mobile' : 'floating';
  const root = mount.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    :host{display:block;position:fixed;z-index:35;inset:auto max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) auto;width:min(322px,calc(100vw - 32px));color:#eef6ff;font:500 14px/1.45 system-ui,sans-serif;pointer-events:none}
    *,*::before,*::after{box-sizing:border-box}
    [hidden]{display:none!important}
    .avi-wrap{display:grid;gap:8px;justify-items:end}
    button,a,input{font:inherit}
    button,a{cursor:pointer}
    button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid #92e8ff;outline-offset:3px}
    .avi-panel{pointer-events:auto;width:100%;max-height:min(65vh,520px);overflow:auto;padding:17px;border:1px solid #4b6896;border-radius:18px;background:#101e36;color:#eef6ff;box-shadow:0 18px 40px #0008}
    .avi-panel h2{font-size:18px;margin:0 25px 7px 0;line-height:1.25;color:#fff}
    .avi-panel p{margin:0 0 13px;color:#c6d7ef}
    .avi-panel label{display:grid;gap:5px;margin:0 0 8px;color:#edf7ff}
    .avi-panel input{width:100%;min-height:42px;padding:8px;border:1px solid #56709d;border-radius:8px;background:#0a1528;color:#fff}
    .avi-actions{display:flex;flex-wrap:wrap;gap:7px}
    .avi-actions button,.avi-actions a{border:1px solid #56709d;border-radius:9px;padding:8px 10px;min-height:40px;background:#192e51;color:#f2f8ff;text-decoration:none}
    .avi-actions .primary{background:#a6e9ff;color:#07172a;border-color:#a6e9ff;font-weight:750}
    .avi-close{float:right;border:0;background:transparent;color:#d4e6ff;font-size:23px;line-height:24px;padding:0 4px}
    .avi-hide{margin-top:10px;padding:5px 0;min-height:30px;color:#b9cbe6;background:none;border:0;text-decoration:underline}
    .avi-launch{pointer-events:auto;min-height:48px;border:1px solid #5575ad;border-radius:999px;padding:3px 13px 3px 4px;box-shadow:0 8px 22px #0006;background:#111f37;color:#f0f7ff;display:inline-flex;align-items:center;gap:7px;font-weight:750}
    .avi-icon{display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:50%;background:#1b3358}
    .avi-icon svg{width:36px;height:32px;animation:avi-bob 3.2s ease-in-out infinite}
    @keyframes avi-bob{0%,100%{transform:translateY(1px)}50%{transform:translateY(-2px)}}
    @media(prefers-reduced-motion:reduce){.avi-icon svg{animation:none}}
    @media(max-width:720px){:host{inset:auto 12px max(12px,env(safe-area-inset-bottom)) auto;width:min(304px,calc(100vw - 24px))}.avi-panel{max-height:57vh}
      :host([data-page="inline-mobile"]){position:relative;inset:auto;width:auto;margin:10px 16px}.avi-wrap{justify-items:end}:host([data-page="inline-mobile"]) .avi-panel{max-width:322px}}
  </style><div class="avi-wrap">
    <div class="avi-panel" id="avi-panel" role="region" aria-labelledby="avi-title" hidden>
      <button type="button" class="avi-close" aria-label="Close Avi panel">×</button>
      <h2 id="avi-title" tabindex="-1"></h2><p class="avi-copy"></p>
      <label hidden>First name (optional)<input maxlength="35" autocomplete="off" placeholder="Skip if you prefer"></label>
      <div class="avi-actions"></div><button type="button" class="avi-hide">Hide Avi for this visit</button>
    </div>
    <button type="button" class="avi-launch" aria-controls="avi-panel" aria-expanded="false">
      <span class="avi-icon"><svg viewBox="144 18 340 284" aria-hidden="true" focusable="false">
<defs>
 <linearGradient id="alphaInk" x1=".25" y1="1" x2=".64" y2=".03"><stop stop-color="#00a6ef"/><stop offset=".46" stop-color="#0064de"/><stop offset="1" stop-color="#a000d5"/></linearGradient>
 <linearGradient id="tailInk" x2="0" y2="1"><stop stop-color="#343edd"/><stop offset="1" stop-color="#0076df"/></linearGradient>
 <linearGradient id="shell" x1=".15" y1=".1" x2=".84" y2=".94">
 <stop stop-color="#88edff"/><stop offset=".16" stop-color="#f7fdff"/><stop offset=".52" stop-color="#c5d7fc"/><stop offset=".82" stop-color="#738fd9"/><stop offset="1" stop-color="#3c437e"/></linearGradient>
 <linearGradient id="rim"><stop stop-color="#36faff"/><stop offset=".55" stop-color="#627eff"/><stop offset="1" stop-color="#bd6dff"/></linearGradient>
 <linearGradient id="glass" x2=".25" y2="1"><stop stop-color="#224783"/><stop offset=".33" stop-color="#081c3a"/><stop offset="1" stop-color="#060a23"/></linearGradient>
 <radialGradient id="pool"><stop stop-color="#3eafff" stop-opacity=".85"/><stop offset="1" stop-color="#374cff" stop-opacity="0"/></radialGradient>
 <g id="sat"><rect x="-27" y="-27" width="54" height="54" rx="16" fill="#0a1831" stroke="currentColor" stroke-opacity=".58"/><rect x="-24" y="-24" width="48" height="48" rx="14" stroke="currentColor" stroke-opacity=".1"/></g>
</defs>
<g fill="none" stroke="url(#rim)">
 <ellipse cx="280" cy="159" rx="248" ry="93" transform="rotate(-10 280 159)" opacity=".34"/>
 <ellipse cx="280" cy="159" rx="248" ry="93" transform="rotate(10 280 159)" opacity=".28" stroke-dasharray="3 6"/>
 <circle cx="280" cy="158" r="147" opacity=".22"/>
 <circle cx="280" cy="158" r="155" opacity=".4" stroke-dasharray="1 8" stroke-width="3" class="turn"/>
 <ellipse cx="280" cy="304" rx="113" ry="22" fill="url(#pool)" opacity=".7"/><ellipse cx="280" cy="304" rx="85" ry="14" opacity=".72"/>
</g>
<g stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
<g class="node lit" transform="translate(89 98)"><use href="#sat" stroke-width="1"/><path stroke="currentColor" d="M-12-10H12V7H-4L-11 13V7H-12ZM-6-3H6M-6 1H1"/></g><g class="node" transform="translate(465 79)"><use href="#sat" stroke-width="1"/><path stroke="currentColor" d="M-10-9H10V8H-3L-9 13V8H-10ZM-5 0L-2 3L5-4"/></g><g class="node" transform="translate(482 215)"><use href="#sat" stroke-width="1"/><path stroke="currentColor" d="M-11-9H11V11H-11ZM-11-3H11M-6-12V-6M6-12V-6M-4 3L-1 6L5 0"/></g><g class="node" transform="translate(75 231)"><use href="#sat" stroke-width="1"/><path stroke="currentColor" d="M-11-6H11V11H-11ZM-5-6V-11H5V-6M-11 1H11M0-1V4"/></g>
</g>
<g class="pilot"><g class="hoverbot" id="alpha-guide">
 <path d="M223 194Q194 192 183 238C177 271 205 259 220 233L231 209Z" fill="url(#shell)" stroke="#64baff" stroke-width="2"/>
 <g class="point-arm">
 <path d="M328 212Q348 202 378 216L407 216V237L375 242Q342 243 328 230Z" fill="url(#shell)" stroke="#a1b9ff" stroke-width="2"/>
 <rect x="391" y="211" width="14" height="30" rx="7" fill="#223664" stroke="#63eaff" stroke-width="3"/>
 <path d="M405 218L419 204Q426 196 431 205L426 213H458Q469 213 468 221Q467 228 459 228H439Q445 236 435 239Q437 248 425 248L405 238Z" fill="url(#shell)" stroke="#92ceff" stroke-width="2"/>
 <path d="M437 228H427M435 239H425" stroke="#415f9e" stroke-width="2" stroke-linecap="round"/>
 <circle cx="479" cy="221" r="4" fill="#76ffff" class="shine"/>
 </g>
 <g class="wave"><path d="M334 205Q364 222 377 182C385 152 407 164 399 194Q386 248 349 238L329 220Z" fill="url(#shell)" stroke="#ad96ff" stroke-width="2"/><path d="M373 193Q382 205 397 203" fill="none" stroke="#374c87" stroke-width="3"/></g>
 <path d="M216 197C211 237 235 281 280 281S349 238 344 197Q280 174 216 197Z" fill="url(#shell)" stroke="url(#rim)" stroke-width="2"/>
 <path d="M222 205Q280 239 338 205L341 191H219Z" fill="#253865"/>
 <circle cx="280" cy="244" r="27" fill="#07142c" stroke="url(#rim)" stroke-width="2"/>
 <g transform="translate(280 244) scale(.161) translate(-330.5 -320)"><path d="M364 289C333 238 252 238 218 295C181 358 229 435 296 429.5Q344 426 368 375L372 382L391 348L387 341L431 257H396L371 302L368 296L349.5 328L354 337L337 370C309 421 237.5 399 237.5 343C237.5 279 318 258 346.5 321Z" fill="url(#alphaInk)"/><path d="M369 239L438.5 209.5L453.5 283L431 257H396L403 243Z" fill="#0824ee"/><path d="M394 355L375.5 389Q391 430 432.5 426.5V395Q413 395 406 380Z" fill="url(#tailInk)"/><path d="M434 395C455 396 455 426 434 426Z" fill="#d69cff"/><path d="M436 400C449 401 449 420 436 420Z" fill="#080919"/><path d="M437 393L456 385.5L452 405Q448 395 437 393Z" fill="#0051b7"/></g>
 <g class="head">
 <path d="M280 74V35" stroke="#859bdc" stroke-width="5"/>
 <circle cx="280" cy="32" r="8" fill="#7affff" class="shine"/>
 <rect x="162" y="103" width="236" height="63" rx="25" fill="#202e67" stroke="url(#rim)" stroke-width="4"/>
 <rect x="175" y="56" width="210" height="152" rx="69" fill="url(#shell)" stroke="url(#rim)" stroke-width="2.5"/>
 <path d="M207 80Q233 54 318 64" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/>
 <g class="visor"><rect x="188" y="81" width="184" height="112" rx="51" fill="url(#glass)" stroke="#445e98" stroke-width="5"/>
 <rect x="190" y="83" width="180" height="108" rx="49" fill="none" stroke="url(#rim)" stroke-width="1.5"/>
 <path d="M202 119Q220 78 301 92Q220 98 202 119" fill="#99edff" opacity=".36"/>
 <g class="look"><g fill="#6cffff" class="shine"><g class="blink"><rect x="237" y="116" width="17" height="29" rx="9"/><rect x="306" y="116" width="17" height="29" rx="9"/></g>
 <path d="M267 154Q280 169 293 154" stroke="#7effff" stroke-width="5" fill="none" stroke-linecap="round"/></g></g></g>
 </g>
</g></g></svg></span><span class="avi-launch-label"></span>
    </button>
  </div>`;
  const find = query => root.querySelector(query);
  const launch = find('.avi-launch');
  const label = find('.avi-launch-label');
  const panel = find('.avi-panel');
  const title = find('#avi-title');
  const copy = find('.avi-copy');
  const nameField = find('input');
  const nameLabel = find('label');
  const actions = find('.avi-actions');
  const close = () => { panel.hidden = true; launch.setAttribute('aria-expanded', 'false'); };
  const button = (caption, onClick, primary = false) => {
    const node = document.createElement('button'); node.type = 'button'; node.textContent = caption;
    if (primary) node.className = 'primary'; node.addEventListener('click', onClick); actions.append(node);
  };
  const link = (caption, path, primary = false) => {
    const node = document.createElement('a'); node.href = path; node.textContent = caption;
    if (primary) node.className = 'primary'; actions.append(node);
  };
  const choose = () => {
    state.mode = 'active'; state.name = nameField.value.trim().slice(0, 35); persist();
    render(); title.focus();
  };
  function render() {
    label.textContent = state.mode === 'active' ? 'Avi · Guide' : 'Explore with Avi';
    actions.replaceChildren();
    nameLabel.hidden = state.mode === 'active';
    nameField.value = state.name;
    if (state.mode !== 'active') {
      title.textContent = 'Explore AlphaDevs with Avi';
      copy.textContent = 'I’ll point you to the right demo or service. You can skip the tour anytime.';
      button('Yes, guide me', choose, true);
      button('Maybe later', () => { state.mode = 'later'; persist(); close(); launch.focus(); });
      return;
    }
    if (page === '/crm') {
      title.textContent = 'Try one sample lead';
      copy.textContent = 'Open a card to see the lead history. This demo uses fictional data and resets when you reload.';
      button('Find the pipeline', () => document.querySelector('.topline')?.scrollIntoView({ block: 'center' }));
      link('Discuss your CRM', '/contact?service=Custom%20CRM', true);
    } else if (page === '/contact') {
      title.textContent = 'Tell us what gets stuck';
      copy.textContent = 'A few lines about how you track enquiries today are enough. A preferred time is optional and isn’t a confirmed booking.';
      button('Go to the form', () => { close(); document.querySelector('#consultation input[name="name"]')?.focus(); }, true);
    } else if (!home) {
      title.textContent = page === '/web-development' ? 'See what we can build' : 'See automation in action';
      copy.textContent = 'Explore the examples on this page, or tell AlphaDevs what you want to improve.';
      link('Talk to AlphaDevs', '/contact', true);
    } else {
      title.textContent = state.name ? 'Hi, ' + state.name + '! What are you here for?' : 'What are you here for?';
      copy.textContent = 'Pick a starting point. I’ll point you to the most useful next step.';
      link('Try the CRM demo', '/crm', true);
      link('Build a website', '/web-development');
      link('Explore automation', '/ai-automation');
    }
  }
  render();
  launch.addEventListener('click', () => {
    if (!panel.hidden) { close(); return; }
    panel.hidden = false; launch.setAttribute('aria-expanded', 'true'); title.focus();
  });
  find('.avi-close').addEventListener('click', () => { close(); launch.focus(); });
  find('.avi-hide').addEventListener('click', () => { state.mode = 'hidden'; state.name = ''; persist(); mount.remove(); document.querySelector('main h1')?.setAttribute('tabindex', '-1'); document.querySelector('main h1')?.focus({preventScroll:true}); });
  nameField.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); choose(); } });
  root.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) { event.stopPropagation(); close(); launch.focus(); } });
  const body = document.querySelector('body');
  const main = document.querySelector('main');
  if (mount.dataset.page === 'inline-mobile' && main) main.before(mount); else body.append(mount);
})();
