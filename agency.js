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
  const path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const canonical = document.querySelector('link[rel=canonical]');
  const main = document.querySelector('main');
  if (!main || !canonical || /^(?:\/(?:api|admin|login|workspace|reset|invite|signup|join|terms|privacy|register)(?:[\/-]|$))/.test(path)) return;
  const home = path === '/' || path === '/index';
  const key = 'alphadevs.avi.scroll.v2';
  let state = {};
  try { state = JSON.parse(sessionStorage.getItem(key) || '{}') || {}; } catch {}
  if (state.hidden || (!home && !state.started)) return;
  const save = () => { try { sessionStorage.setItem(key, JSON.stringify(state)); } catch {} };
  const services = [
    ['Web development', 'Turn visits into enquiries with a fast website, online store, or booking flow.', '/web-development'],
    ['AI & automation', 'Answer repeat questions, capture new leads and send follow-ups without copying messages by hand.', '/ai-automation'],
    ['Digital marketing', 'Run targeted campaigns and measure which enquiries turn into bookings.', '/digital-marketing'],
    ['Local growth', 'Help nearby customers find you on Google and make it easy to leave a review.', '/local-growth'],
    ['Creative design', 'Make your logo, visuals and marketing materials feel like they belong to the same business.', '/creative-design'],
    ['AI calling & CRM', 'Keep details, call outcomes and next steps in one place so enquiries don’t go cold.', '/ai-calling-crm']
  ];
  const intro = ['A quick look around', 'Scroll to see tips for each section. You can pause me anytime.'];
  const homeTips = [
    ['.hero', ...intro],
    ['#problems', 'Why enquiries stall', 'A customer messages after closing time. By morning they’ve booked elsewhere. AlphaDevs helps you reply sooner and keep track of who still needs a follow-up.'],
    ['#services', 'What AlphaDevs can build', 'From websites to automation and marketing, here’s how each service helps. Tap “Next service” to explore them one at a time.'],
    ['.stack', 'Behind a booking', 'Pick a technology to see its role in taking an enquiry from first message to booking.'],
    ['.journey', 'Try an after-hours enquiry', 'Pick a time in the example to see how an automated reply can keep an enquiry moving.'],
    ['#projects', 'See real examples', 'Pick a project to see what AlphaDevs built and the business problem behind it.'],
    ['.industries', 'Find your industry', 'Choose the business closest to yours and see where a website, CRM or automation can help.'],
    ['#faq', 'A few practical answers', 'Open any question to check whether you need a CRM, can keep your website, or want to discuss cost.']
  ];
  const routeTips = {
    '/crm': ['Try a sample lead', 'Open a card to see its history. This demo uses sample data and resets when you reload.'],
    '/contact': ['Tell us what gets stuck', 'A few lines about your project are enough. Adding a preferred time does not book it.'],
    '/web-development': services[0].slice(0,2), '/ai-automation': services[1].slice(0,2),
    '/digital-marketing': services[2].slice(0,2), '/local-growth': services[3].slice(0,2),
    '/creative-design': services[4].slice(0,2), '/ai-calling-crm': services[5].slice(0,2),
    '/showcase': ['See what we built', 'Open a project to see the business problem and what was delivered.']
  };
  const host = document.createElement('alphadevs-avi');
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
    :host{position:fixed;inset:auto max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) auto;z-index:35;display:block;width:min(305px,calc(100vw - 24px));pointer-events:none;color:#ecf6ff;font:500 14px/1.42 system-ui,sans-serif}
    *,*::before,*::after{box-sizing:border-box}[hidden]{display:none!important}
    .dock{display:grid;justify-items:end;gap:4px}
    :host([data-follow]){inset:0 auto auto 0;transform:translate3d(var(--avi-x,0px),var(--avi-y,0px),0);will-change:transform}
    :host([data-follow][data-side="right"]) .dock{justify-items:start}
    .pin{position:fixed;inset:auto 12px max(12px,env(safe-area-inset-bottom)) auto;z-index:35;pointer-events:auto;min-height:30px;border-radius:999px;padding:3px 9px;background:#10223e;color:#e6f5ff;border:1px solid #5779a6;font:600 12px/1.2 system-ui,sans-serif;cursor:pointer}
    button,a,input{font:inherit}button,a{cursor:pointer}
    :is(button,a,input):focus-visible{outline:2px solid #92e8ff;outline-offset:2px}
    .robot{pointer-events:auto;width:50px;height:50px;border:1px solid #638fcb;border-radius:50%;display:grid;place-items:center;background:#122747;color:#eefaff;box-shadow:0 6px 18px #0008}
    .robot:hover,.robot:focus-visible{background:#1d3c6b;border-color:#9ae8ff}
    svg{display:block;width:44px;height:39px;animation:aviHover 3s ease-in-out infinite}
    @keyframes aviHover{0%,100%{transform:translateY(1px)}50%{transform:translateY(-2px)}}
    @media(prefers-reduced-motion:reduce){svg{animation:none}}
    .bubble{pointer-events:auto;width:100%;max-height:48vh;overflow:auto;border:1px solid #486eab;border-radius:15px;padding:12px 13px;background:#10223e;color:#ecf6ff;box-shadow:0 12px 28px #0008}
    .bubble h2{color:#fff;font-size:16px;line-height:1.25;margin:0 27px 6px 0}
    .bubble p{margin:0 0 8px;color:#cbdcf3}
    .bubble button,.bubble a{display:inline-flex;align-items:center;min-height:36px;border:1px solid #557aab;border-radius:8px;background:#193759;color:#ecf7ff;padding:5px 8px;text-decoration:none}
    .bubble .primary{background:#a5e8ff;color:#09203a;border-color:#a5e8ff;font-weight:730}
    .bubble .close{float:right;border:0;padding:0 4px;min-height:28px;font-size:20px;background:none}
    .actions{display:flex;gap:6px;flex-wrap:wrap}
    .bubble label{display:grid;gap:4px;margin:0 0 8px}.bubble input{border:1px solid #6c90ba;background:#08182c;color:#fff;border-radius:7px;min-height:40px;padding:6px 8px;width:100%}
    @media(max-width:600px){:host{width:min(265px,calc(100vw - 24px));font-size:13px}.bubble{max-height:37vh}.robot{width:45px;height:45px}svg{width:39px;height:34px}}
  </style><div class="dock"><div class="bubble" id="avi-bubble" role="region" aria-labelledby="avi-title" hidden>
    <button class="close" type="button" aria-label="Collapse Avi">×</button>
    <h2 id="avi-title" tabindex="-1"></h2><p></p>
    <label hidden>First name (optional)<input type="text" maxlength="35" autocomplete="off"></label><div class="actions"></div>
  </div><button class="robot" type="button" aria-label="Avi’s guide" aria-expanded="false" aria-controls="avi-bubble"><svg viewBox="144 18 340 284" aria-hidden="true" focusable="false">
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
</g></g></svg></button></div>`;
  document.body.append(host);
  const pinMount = document.createElement('alphadevs-avi-controls');
  const pinRoot = pinMount.attachShadow({mode:'open'});
  pinRoot.innerHTML = '<style>:host{position:fixed;inset:auto 12px max(12px,env(safe-area-inset-bottom)) auto;z-index:36}button{min-height:30px;border-radius:999px;padding:3px 9px;background:#10223e;color:#e6f5ff;border:1px solid #5779a6;font:600 12px/1.2 system-ui,sans-serif;cursor:pointer}button:focus-visible{outline:2px solid #92e8ff;outline-offset:2px}[hidden]{display:none}</style><button type="button" hidden>Pin Avi</button>';
  const pin = pinRoot.querySelector('button');
  document.body.append(pinMount);
  const q = s => root.querySelector(s), robot = q('.robot'), bubble = q('.bubble'), title = q('h2'), body = q('p'), actions = q('.actions'), input = q('input'), label = q('label');
  let panel = state.started ? 'tip' : 'offer', sticky = false, paused = false, seen = '', current = '', service = -1, frame = 0, closeTimer;
  const show = open => { bubble.hidden = !open; robot.setAttribute('aria-expanded', String(open)); if (target) queueFlight(); };
  const pointer = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pinned=false, target=null, pos=null, flight=0, pointedService=-1, serviceTimer=0, idleTimer=0, tipAsleep=false, lastInput=null;
  const canFollow = () => state.started && !pinned && !paused && pointer.matches && !reduced.matches;
  const clearHover = () => {clearTimeout(serviceTimer);pointedService=-1;};
  const syncPin = () => {pin.hidden=!(state.started && pointer.matches && !reduced.matches && (target || pinned));};
  function stopFlight() {
    if(flight)cancelAnimationFrame(flight);
    flight=0;target=null;pos=null;host.removeAttribute('data-follow');host.removeAttribute('data-side');
    clearHover();syncPin();
  }
  function queueFlight(){if(!flight && canFollow() && target)flight=requestAnimationFrame(moveAvi);}
  function moveAvi(){
    flight=0;
    if(!canFollow() || !target)return;
    const h=host.offsetHeight,w=host.offsetWidth, gap=46, pad=10;
    const right=target.x+gap+w<=innerWidth-pad || target.x-gap-w<pad && target.x<innerWidth/2;
    const x=Math.max(pad,Math.min(innerWidth-w-pad,right?target.x+gap:target.x-w-gap));
    const y=Math.max(pad,Math.min(innerHeight-h-42,target.y-h+28));
    const first=!pos, initial=host.getBoundingClientRect();
    if(first)pos={x:initial.left,y:initial.top};
    host.dataset.follow=''; host.dataset.side=right?'right':'left';
    const dx=x-pos.x,dy=y-pos.y;
    pos.x+=dx*.24;pos.y+=dy*.24;
    if(Math.abs(dx)+Math.abs(dy)<1){pos.x=x;pos.y=y;}
    host.style.setProperty('--avi-x',pos.x.toFixed(1)+'px');
    host.style.setProperty('--avi-y',pos.y.toFixed(1)+'px');
    if(pos.x!==x || pos.y!==y)queueFlight();
  }
  function follow(e){
    if(e.pointerType!=='mouse' || !canFollow() || e.composedPath().includes(host) || e.composedPath().includes(pinMount))return;
    if(/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || ''))return;
    target={x:e.clientX,y:e.clientY};syncPin();queueFlight();
    if(!lastInput || Math.hypot(e.clientX-lastInput.x,e.clientY-lastInput.y)>=4){
      lastInput={x:e.clientX,y:e.clientY};wakeTip();
    }
    const hovered=e.target.closest?.('#services a[href]');
    const i=hovered ? services.findIndex(row=>new URL(hovered.href,location.href).pathname===row[2]) : -1;
    if(i!==pointedService){clearHover();pointedService=i;if(i>=0)serviceTimer=setTimeout(()=>{if(current==='#services' && canFollow() && service!==i){service=i;renderInline();}},320);}
  }
  pin.addEventListener('click',()=>{
    pinned=!pinned;
    if(pinned){stopFlight();pin.textContent='Follow cursor';pinMount.style.bottom='72px';show(false);wakeTip();}
    else {pin.textContent='Pin Avi';pinMount.style.bottom='';pin.hidden=true;wakeTip();}
  });
  const onPreference = () => {if(!canFollow())stopFlight(); else syncPin(); wakeTip();};
  pointer.addEventListener('change',onPreference);reduced.addEventListener('change',onPreference);
  window.addEventListener('pointermove',follow,{passive:true});
  const action = (labelText, fn, primary = false, href = '') => {
    const el = document.createElement(href ? 'a' : 'button'); el.textContent = labelText;
    if (primary) el.className = 'primary';
    if (href) el.href = href;
    else { el.type = 'button'; el.addEventListener('click', fn); }
    actions.append(el);
  };
  const say = (headline, text, personal = false) => {
    title.textContent = headline;
    body.textContent = personal && state.name ? state.name + ', ' + text[0].toLowerCase() + text.slice(1) : text;
  };

  const notes = new Map();
  function setTipAsleep(value) {
    tipAsleep=value;
    for(const entry of notes.values())entry.node.toggleAttribute('data-dormant',value);
  }
  function wakeTip(){
    clearTimeout(idleTimer);
    if(!state.started || paused)return;
    setTipAsleep(false);
    if(!pointer.matches || pinned)return;
    idleTimer=setTimeout(()=>{
      if([...notes.values()].some(entry=>entry.side.activeElement || entry.node.matches(':hover')))return;
      setTipAsleep(true);
    },4000);
  }
  function addNote(id, section, text) {
    if (!section || notes.has(id)) return;
    const node = document.createElement('alphadevs-avi-note');
    const side = node.attachShadow({ mode:'open' });
    side.innerHTML = `<style>
      :host{display:block;position:static;margin:7px 0 13px;max-width:62ch;font:500 14px/1.5 system-ui,sans-serif}
      :host([hidden]){display:none!important}
      :host{transition:opacity .16s ease}
      :host([data-dormant]){opacity:0;visibility:hidden;pointer-events:none}
      @media(prefers-reduced-motion:reduce){:host{transition:none}}
      aside{display:grid;gap:5px;padding:9px 12px;border-inline-start:3px solid #4389ba;border-radius:0 9px 9px 0;background:#e7f4ff;color:#132c48}
      :host([data-active]) aside{border-inline-start-color:#0075be}
      small{font-size:11px;letter-spacing:.09em;text-transform:uppercase;font-weight:800;color:#246092}
      p{font:inherit;line-height:1.45;margin:0;color:#132c48}
      strong{font-weight:760}.links{display:flex;gap:9px;flex-wrap:wrap}
      .links:empty{display:none}
      button,a{font:650 12px/1.25 system-ui,sans-serif;color:#144874;background:transparent;border:0;padding:4px 0;cursor:pointer;text-decoration:underline;text-underline-offset:2px}
      button:focus-visible,a:focus-visible{outline:2px solid #1267a1;outline-offset:2px}
    </style><aside aria-label="Avi’s section tip" tabindex="-1"><small>Avi’s tip</small><p></p><div class="links"></div></aside>`;
    const heading = section.querySelector('h1,h2');
    if (heading) heading.after(node); else section.prepend(node);
    node.toggleAttribute('data-dormant',tipAsleep);
    node.addEventListener('pointerleave',wakeTip);
    side.addEventListener('focusout',wakeTip);
    const entry={node,side,text};
    notes.set(id,entry);return entry;
  }
  const personalize = text => state.name ? state.name + ', ' + text[0].toLowerCase() + text.slice(1) : text;
  function renderInline() {
    if(!state.started)return;
    if (!notes.size) {
      if (home) homeTips.forEach(([id,_heading,text])=>addNote(id,main.querySelector(id),text));
      else {
        const lead = routeTips[path] || intro;
        addNote('',main,lead[1]);
        for(const [heading,section] of pageTargets) {
          const description=[...section.querySelectorAll('p')].map(p=>p.textContent.trim()).find(t=>t.length>=38 && t.length<=165);
          if(description)addNote('section:'+heading,section,description);
        }
      }
    }
    for(const [id,entry] of notes) {
      entry.node.hidden=paused;
      entry.node.toggleAttribute('data-active',id===current);
      const text=entry.side.querySelector('p'), links=entry.side.querySelector('.links');
      if(id==='#services' && service>=0){
        const [name,explanation,href]=services[service];
        if(entry.index===service)continue;
        entry.index=service;
        const lead=document.createElement('strong'); lead.textContent=name+': ';
        text.replaceChildren(lead,document.createTextNode(explanation));
        const open=document.createElement('a');open.href=href;open.textContent='View service';
        const next=document.createElement('button');next.type='button';next.textContent=service===services.length-1?'Back to overview':'Next service';
        next.addEventListener('click',()=>{service=service===services.length-1?-1:service+1;renderInline();entry.side.querySelector('button')?.focus({preventScroll:true});});
        links.replaceChildren(open,next);
      } else if(entry.index!==-1) {
        entry.index=-1;text.textContent=personalize(entry.text);links.replaceChildren();
        if(id==='#services'){
          const next=document.createElement('button');next.type='button';next.textContent='Explore the services';
          next.addEventListener('click',()=>{service=0;renderInline();entry.side.querySelector('button')?.focus({preventScroll:true});});links.append(next);
        }
      }
    }
  }
  function render() {
    actions.replaceChildren(); label.hidden = panel !== 'name';
    if (panel === 'offer') {
      say('Avi’s guide','Want a quick tour as you explore?');
      action('Explore AlphaDevs with Avi’s guide',()=>{panel='name';sticky=true;render();input.focus();},true);
      return;
    }
    if (panel === 'name') {
      say('What should I call you?','Add your first name or start without one.');
      action('Start exploring',start,true);return;
    }
    say('Avi controls','My tips appear beside the section headings.');
    action('Read this tip',()=>{
      show(false);wakeTip();const entry=notes.get(current)||notes.get('');
      if(entry && !paused){entry.node.scrollIntoView({block:'center'});entry.side.querySelector('aside').focus({preventScroll:true});}
    },true);
    action(paused?'Resume tips':'Pause tips',()=>{
      paused=!paused;if(paused)stopFlight();else{update(false);wakeTip();}renderInline();render();title.focus({preventScroll:true});
    });
    action('Hide Avi',()=>{
      state={hidden:true};save();clearTimeout(idleTimer);stopFlight();host.remove();pinMount.remove();
      for(const {node} of notes.values())node.remove();
      scrollCleanup();const h=main.querySelector('h1');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}
    });
  }
  const homeTargets = home ? homeTips.map(row=>[row[0],main.querySelector(row[0])]).filter(row=>row[1]) : [];
  const pageTargets = !home && !['/crm','/contact'].includes(path) ? [...main.querySelectorAll('section')].map(s=>[s.querySelector('h2')?.textContent.trim(),s]).filter(row=>row[0] && row[0].length<=68) : [];
  const sectionAt = () => {
    const eye = innerHeight * .47;
    for (const [id, element] of home ? homeTargets : pageTargets) {
      const r = element.getBoundingClientRect(); if (r.top <= eye && r.bottom > eye) return home ? id : 'section:' + id;
    }
    return home ? (scrollY < innerHeight*.45 ? '.hero' : current) : '';
  };
  function update(automatic = true) {
    if (!state.started || (paused && automatic)) return;
    const next = sectionAt();
    if (next === current && automatic) return;
    current = next; service = current === '#services' ? 0 : -1; panel = 'tip'; renderInline(); if (!automatic)render();
    if (automatic && seen !== current)seen=current;
  }
  function schedule() { if (!frame) frame=requestAnimationFrame(() => {frame=0; const before=current;update();if(before!==current)wakeTip();}); }
  function scrollCleanup(){window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);if(frame)cancelAnimationFrame(frame);window.removeEventListener('pointermove',follow);pointer.removeEventListener('change',onPreference);reduced.removeEventListener('change',onPreference);}
  function start() { state = {started:true,name:input.value.trim().slice(0,35)};save();sticky=false;update(false);seen=current;show(false);wakeTip();robot.focus({preventScroll:true}); }
  q('.close').addEventListener('click',()=>{sticky=false;show(false);});
  robot.addEventListener('click', () => {
    clearTimeout(closeTimer);
    if (state.started) { if (bubble.hidden) {render();show(true);} else show(false); return; }
    if (sticky) {sticky=false;show(false);return;}
    sticky=true;panel='offer';render();show(true);
  });
  const offer = () => { if(!state.started){clearTimeout(closeTimer);show(true);} };
  host.addEventListener('pointerenter', e => {if(e.pointerType==='mouse')offer();});
  host.addEventListener('pointerleave', () => {if(!sticky && !state.started)closeTimer=setTimeout(()=>show(false),180);});
  root.addEventListener('focusin',()=>{if(panel==='offer')offer();});
  root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget) && !sticky && !state.started)show(false);});
  root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();sticky=false;show(false);robot.focus();}if(e.key==='Enter'&&e.target===input){e.preventDefault();start();}});
  main.addEventListener('focusin', e => {if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))show(false);});
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
  if(state.started){update(false);seen=current;show(false);wakeTip();}else render();
})();
