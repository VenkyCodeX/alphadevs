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
  const path=location.pathname.replace(/\.html$/,'');
  if(!document.querySelector('main') || !document.querySelector('link[rel=canonical]') || /^\/(?:api|admin|workspace|login|join|invite|register|signup|reset|privacy|terms)(?:[\/-]|$)/.test(path))return;
  if(document.querySelector('alphadevs-support'))return;
  const rootHost=document.createElement('alphadevs-support'), root=rootHost.attachShadow({mode:'open'});
  root.innerHTML=`<style>
    :host{position:fixed;--avi-side:max(18px,calc(env(safe-area-inset-right,0px) + 12px));--avi-bottom:max(50px,calc(env(safe-area-inset-bottom,0px) + 12px));inset:auto var(--avi-side) var(--avi-bottom) auto;z-index:48;display:block;width:min(354px,calc(100vw - var(--avi-side) - 14px));color:#edf6ff;font:500 14px/1.45 system-ui,sans-serif;pointer-events:none}
    *,*::before,*::after{box-sizing:border-box}
    [hidden]{display:none!important}
    button,input,a{font:inherit}
    button,a{cursor:pointer}
    :is(button,input,a):focus-visible{outline:2px solid #a6eaff;outline-offset:2px}
    .dock{display:grid;justify-items:end;gap:9px}
    .launcher{pointer-events:auto;position:relative;width:55px;height:55px;display:grid;place-items:center;border:0;border-radius:12px;background:none;box-shadow:none;color:#f2faff;padding:0}
    .launcher svg{width:55px;height:48px;overflow:visible;filter:drop-shadow(0 3px 5px #06152d80);animation:avi-float 3.4s ease-in-out infinite}
    .avi-tip{position:relative;pointer-events:none;width:max-content;max-width:min(240px,100%);padding:9px 12px;border:1px solid #6489bf;border-radius:12px 12px 2px 12px;background:#13253feF;color:#eef7ff;font-size:12px;font-weight:500;line-height:1.4;text-align:left;box-shadow:0 5px 20px #06132655;animation:avi-open .2s ease-out}
    .avi-tip p{margin:0}
    .launcher-label{position:absolute;right:calc(100% + 8px);pointer-events:none;white-space:nowrap;border:1px solid #577cb6;border-radius:9px;background:#14243e;color:#f5faff;padding:6px 9px;opacity:0;transform:translateX(3px);transition:opacity .15s,transform .15s}
    .launcher:is(:hover,:focus-visible) .launcher-label{opacity:1;transform:none}
    .launcher[aria-expanded=true] .launcher-label{display:none}
    @keyframes avi-float{0%,100%{transform:translateY(1px)}50%{transform:translateY(-2px)}}
    @keyframes avi-open{from{opacity:.35;transform:translateY(7px)}to{opacity:1;transform:none}}
    .chat{pointer-events:auto;display:grid;grid-template-rows:auto minmax(100px,1fr) auto auto;width:100%;height:min(458px,calc(100dvh - var(--avi-bottom) - 77px));overflow:hidden;border:1px solid #5576aa;border-radius:17px;background:#0f1c32;box-shadow:0 18px 46px #000a;animation:avi-open .16s ease-out}
    .header{display:grid;grid-template-columns:1fr auto;align-items:center;padding:12px 15px;background:#192c4a;border-bottom:1px solid #38517b}
    .header h2{font-size:17px;line-height:1.2;margin:0}
    .header p{margin:2px 0 0;font-size:12px;color:#c1d4ef}
    .close{min-width:36px;min-height:36px;background:none;border:0;color:#e9f4ff;font-size:23px}
    .messages{display:flex;flex-direction:column;gap:8px;overflow:auto;overscroll-behavior:contain;padding:12px 13px;scrollbar-color:#5276a7 #101e35}
    .message{align-self:flex-start;max-width:94%;padding:9px 10px;background:#1b304e;color:#f2f8ff;border-radius:11px 11px 11px 3px;overflow-wrap:anywhere;flex:none}
    .message.user{align-self:flex-end;background:#235379;border-radius:11px 11px 3px 11px}
    .message p{margin:0}
    .message-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}
    .message-links a{color:#b0f1ff;text-underline-offset:2px;min-height:30px;display:inline-flex;align-items:center}
    .quick{display:flex;gap:6px;flex-wrap:wrap;padding:4px 12px 8px}
    .quick button{min-height:32px;padding:3px 8px;border-radius:999px;border:1px solid #50719e;color:#e1f0ff;background:#152b47;font-size:12px}
    form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;padding:8px 12px 11px;border-top:1px solid #38517b}
    input{min-width:0;width:100%;min-height:42px;border:1px solid #53729d;border-radius:8px;background:#0a1528;color:#eff7ff;padding:8px}
    input::placeholder{color:#a8bdd9}
    form button{border:0;border-radius:8px;padding:0 10px;background:#a2e6ff;color:#0a2338;font-weight:750}
    @media(max-width:480px){:host{--avi-side:max(14px,calc(env(safe-area-inset-right,0px) + 10px));--avi-bottom:max(34px,calc(env(safe-area-inset-bottom,0px) + 10px))}.chat{height:min(424px,calc(100dvh - var(--avi-bottom) - 67px))}input{font-size:16px}.launcher{width:49px;height:49px}.launcher svg{width:49px;height:43px}}
    @media(prefers-reduced-motion:reduce){.launcher svg,.chat,.avi-tip{animation:none}.launcher-label{transition:none}}
  </style><div class="dock">
   <div class="chat" id="avi-support-panel" role="region" aria-labelledby="avi-support-title" hidden>
    <div class="header"><div><h2 id="avi-support-title" tabindex="-1">Chat with Avi</h2><p>AlphaDevs automated support</p></div><button class="close" type="button" aria-label="Close chat">×</button></div>
    <div class="messages" role="log" aria-label="Support conversation" aria-live="polite" aria-relevant="additions"></div>
    <div class="quick" role="group" aria-label="Quick questions"><button type="button" data-topic="offers">Services</button><button type="button" data-topic="crm">CRM demo</button><button type="button" data-topic="consult">Consultation</button><button type="button" data-topic="person">Talk to a person</button></div>
    <form><input aria-label="Your question" placeholder="Ask a question" maxlength="220" autocomplete="off" required><button type="submit">Send</button></form>
   </div>
   <aside class="avi-tip" hidden aria-label="Avi business tip"><p></p></aside>
   <button type="button" class="launcher" aria-label="Chat with Avi" aria-expanded="false" aria-controls="avi-support-panel"><span class="launcher-label" aria-hidden="true">Chat with Avi</span><svg viewBox="155 18 320 270" aria-hidden="true" focusable="false">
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
</g></g></svg></button>
  </div>`;
  document.body.append(rootHost);
  const q=s=>root.querySelector(s),launch=q('.launcher'),panel=q('.chat'), title=q('h2'), list=q('.messages'), input=q('input');
  const tip=q('.avi-tip'), tipText=tip.querySelector('p');
  const businessTips=[
    'Your business may close at night, but your website doesn’t have to.',
    'Being easy to find online is the first step to being chosen.',
    'A strong website makes a first impression before you meet your customer.',
    'Every missed enquiry is a chance to improve your follow-up.',
    'Make it easy for customers to find you, trust you and take the next step.',
    'Automate the repetitive work so your team can focus on people.',
    'A clear online presence helps customers understand what makes you different.',
    'Good customer service starts with a reply at the right time.'
  ];
  const TIP_FIRST=10000, TIP_INTERVAL=120000, TIP_VISIBLE=8000, TIP_KEY='alphadevs-avi-tip-v2';
  let tipIndex=0, nextTipAt=Date.now()+TIP_FIRST, tipTimer;
  try{
    const saved=JSON.parse(sessionStorage.getItem(TIP_KEY)||'null');
    if(saved && Number.isFinite(saved.next) && saved.next>0 && Number.isInteger(saved.index) && saved.index>=0){
      nextTipAt=saved.next;tipIndex=saved.index%businessTips.length;
    }
  }catch(_){}
  function saveTipClock(){
    try{sessionStorage.setItem(TIP_KEY,JSON.stringify({next:nextTipAt,index:tipIndex}));}catch(_){}
  }
  function hideTip(){tip.hidden=true;clearTimeout(tipTimer);}
  function scheduleTip(){
    clearTimeout(tipTimer);tip.hidden=true;
    if(document.hidden)return;
    tipTimer=setTimeout(showTip,Math.max(0,nextTipAt-Date.now()));
  }
  function showTip(){
    if(document.hidden){hideTip();return;}
    if(!panel.hidden || document.activeElement?.matches?.('input,textarea,select,[contenteditable=true]')){
      nextTipAt=Date.now()+15000;saveTipClock();scheduleTip();return;
    }
    tipText.textContent=businessTips[tipIndex];tip.hidden=false;
    tipIndex=(tipIndex+1)%businessTips.length;
    nextTipAt=Date.now()+TIP_INTERVAL;saveTipClock();
    tipTimer=setTimeout(scheduleTip,TIP_VISIBLE);
  }
  saveTipClock();scheduleTip();
  document.addEventListener('visibilitychange',scheduleTip);
  const whatsapp=['WhatsApp AlphaDevs ↗','https://wa.me/916300003773'];
  const enquiry=['Send a project enquiry','/contact'];
  const answers = {
    offers: ['AlphaDevs builds websites and online stores, booking workflows, WhatsApp automations, and custom CRMs. We also offer digital marketing and local growth services.', [['Explore all services','/services']]],
    website: ['We build business websites, online stores, and custom web apps. If you need bookings, payments, or a dashboard, mention that in your enquiry.', [['Web development','/web-development'],enquiry]],
    automation: ['AlphaDevs can help with WhatsApp FAQs, booking enquiries, lead capture, and reminders. Tell us what your team repeats most often.', [['Explore automation','/ai-automation'],enquiry]],
    crm: ['Try the public CRM demo with sample leads. Open a lead to see its history and move it through the pipeline. The demo resets when you reload.', [['Open the CRM demo','/crm'],['Discuss your CRM','/contact?service=Custom%20CRM']]],
    consult: ['You can request a free 20-minute consultation. Add a preferred time if you like; the AlphaDevs team will confirm separately.', [enquiry]],
    price: ['Pricing depends on the features and scope. Send a short description of what you need so the AlphaDevs team can give you a quote.', [enquiry,whatsapp]],
    person: ['You can reach the AlphaDevs team on WhatsApp or send a project enquiry. This chat doesn’t notify a teammate.', [whatsapp,enquiry]],
    unknown: ['I don’t have an answer for that yet. You can ask about services, the CRM demo, or consultations, or reach the AlphaDevs team directly.', [whatsapp,enquiry]],
  };
  function addMessage(text, links=[], outgoing=false){
    const entry=document.createElement('div');entry.className='message'+(outgoing?' user':'');
    const line=document.createElement('p');line.textContent=text;entry.append(line);
    if(links.length){
      const group=document.createElement('div');group.className='message-links';
      for(const [label,href] of links){
        const link=document.createElement('a');link.textContent=label;link.href=href;
        if(href.startsWith('https://')){link.target='_blank';link.rel='noopener noreferrer';}
        group.append(link);
      }
      entry.append(group);
    }
    list.append(entry);
    while(list.children.length>24)list.firstElementChild.remove();
    list.scrollTop=list.scrollHeight;
  }
  const rules = [
    ['person',/(?:\bhuman\b|\bperson\b|\bsupport\b|\bphone\b|\bcontact\b|\bnumber\b|\bteam\b|इंसान|नंबर|संपर्क)/iu],
    ['price',/(?:\bpric\w*\b|\bcost\b|\bquote\b|\bcharges?\b|\bkitn[aei]\b|\bpaisa\b|कीमत|चार्ज|कितन)/iu],
    ['consult',/(?:consult|appointment|book a (?:call|meeting)|free call|schedule|कंसल्ट|मीटिंग)/iu],
    ['crm',/(?:\bcrm\b|\bdemo\b|sales pipeline|सीआरएम|डेमो)/iu],
    ['automation',/(?:automat|whatsapp bot|chatbot|reminder|ऑटोमेशन|चैटबॉट)/iu],
    ['website',/(?:website|web ?design|e.?commerce|online store|वेबसाइट)/iu],
    ['offers',/(?:service|what do you|help with|kaam|सेवा|सर्विस)/iu]
  ];
  function reply(topic){
    const [text,links]=answers[topic]||answers.unknown;addMessage(text,links);
  }
  function open(isOpen){
    panel.hidden=!isOpen;launch.setAttribute('aria-expanded',String(isOpen));
    if(isOpen){
      hideTip();
      if(!list.children.length)addMessage('Hi, I’m Avi. I can help with AlphaDevs services, the CRM demo, or a consultation. Please don’t share passwords or payment details here.');
      title.focus({preventScroll:true});
    }else {launch.focus({preventScroll:true});scheduleTip();}
  }
  launch.addEventListener('click',()=>open(panel.hidden));
  q('.close').addEventListener('click',()=>open(false));
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();open(false);}});
  q('.quick').addEventListener('click',e=>{
    const chip=e.target.closest('button[data-topic]');
    if(!chip)return;addMessage(chip.textContent,[],true);reply(chip.dataset.topic);
  });
  q('form').addEventListener('submit',e=>{
    e.preventDefault();const text=input.value.trim();if(!text)return;
    input.value='';addMessage(text,[],true);reply(rules.find(([,pattern])=>pattern.test(text))?.[0]||'unknown');
  });
})();
