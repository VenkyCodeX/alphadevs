'use strict';
window.dataLayer = window.dataLayer || [];
let directAnalytics = null;
const track = (event, data = {}) => {
  if (readConsent() !== 'allow') return;
  if (directAnalytics) directAnalytics('event', event, data);
  else window.dataLayer.push({ event, ...data });
};
const nav = document.querySelector('.ad-nav');
const groups = [...document.querySelectorAll('.ad-group')];
const menu = document.querySelector('.ad-nav-list');
const toggle = document.querySelector('.ad-toggle');
const desktop = window.matchMedia('(min-width:791px) and (hover:hover)');
function show(group, open) {
  group.querySelector('button').setAttribute('aria-expanded', String(open));
  group.querySelector('.ad-menu').hidden = !open;
}
function closeGroups() { groups.forEach(group => show(group, false)); }
function setMobile(open) {
  menu.classList.toggle('ad-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  if (!open) closeGroups();
}
for (const group of groups) {
  const button = group.querySelector('button');
  const panel = group.querySelector('.ad-menu');
  group.addEventListener('pointerenter', () => {
    if (!desktop.matches) return;
    closeGroups();
    show(group, true);
  });
  group.addEventListener('pointerleave', () => {
    if (desktop.matches && !panel.contains(document.activeElement)) show(group, false);
  });
  button.addEventListener('click', () => {
    const wasOpen = !panel.hidden;
    closeGroups();
    show(group, !wasOpen);
  });
  button.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    closeGroups();
    show(group, true);
    panel.querySelector('a')?.focus();
  });
  group.addEventListener('focusout', event => {
    if (event.relatedTarget && !group.contains(event.relatedTarget)) show(group, false);
  });
}
toggle?.addEventListener('click', () => setMobile(!menu.classList.contains('ad-open')));
document.addEventListener('click', event => {
  if (!nav?.contains(event.target)) setMobile(false);
  const link = event.target.closest('a');
  if (!link) return;
  const url = new URL(link.href, location.href);
  if (nav?.contains(link)) setMobile(false);
  if (url.origin === location.origin && url.pathname.startsWith('/services/')) track('service_selection', { page_path: url.pathname, service_id: url.hash.slice(1) });
  if (url.origin === location.origin && url.pathname.startsWith('/solutions/')) track('solution_selection', { page_path: url.pathname });
  if (url.hostname === 'wa.me') track('whatsapp_click', { page_path: location.pathname });
  if (url.origin === location.origin && url.hash === '#contact') track('consultation_click', { page_path: location.pathname });
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const open = groups.find(group => !group.querySelector('.ad-menu').hidden);
  if (open) {
    closeGroups();
    open.querySelector('button').focus();
  } else if (menu?.classList.contains('ad-open')) {
    setMobile(false);
    toggle.focus();
  }
});
document.querySelectorAll('[data-year]').forEach(node => node.textContent = new Date().getFullYear());
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const applyFilter = () => {
  const kind = filterButtons.find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.filter || 'all';
  const cards = [...document.querySelectorAll('#ad-projects [data-kind]')];
  cards.forEach(card => card.hidden = kind !== 'all' && card.dataset.kind !== kind);
  const empty = document.querySelector('#ad-empty-projects');
  if (empty) empty.hidden = cards.some(card => !card.hidden);
};
for (const button of filterButtons) button.addEventListener('click', () => {
  filterButtons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  applyFilter();
});
const form = document.querySelector('#ad-enquiry');
form?.addEventListener('submit', async event => {
  event.preventDefault();
  const status = form.querySelector('[role="status"]');
  const button = form.querySelector('button');
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    const result = await response.json();
    if (!response.ok || !result.success) throw Error('not accepted');
    form.reset();
    status.textContent = 'Enquiry received. Thank you.';
    track('enquiry_success', { page_path: location.pathname });
  } catch {
    status.textContent = 'We couldn’t send your enquiry. Please try again or use WhatsApp or email.';
  } finally { button.disabled = false; }
});

// Original AlphaDevs particle effect.
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Reduce particle count on mobile for performance
  const MOBILE_COUNT = 40;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let W, H, particles;
  const COUNT = window.matchMedia('(max-width: 768px)').matches ? MOBILE_COUNT : 100;
  let mouse = { x: -9999, y: -9999 };

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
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

  function init() { resize(); particles = Array.from({ length: COUNT }, mkParticle); }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const t = Date.now() * 0.001;

    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      p.pulse += 0.02;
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
        particles[i].vx += (dx / dist) * 0.02;
        particles[i].vy += (dy / dist) * 0.02;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(0,212,255,${0.4 * (1 - dist/180)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // dampen velocity
      particles[i].vx *= 0.999;
      particles[i].vy *= 0.999;
    }
    requestAnimationFrame(draw);
  }

  const hero = document.getElementById('hero');
  hero.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  hero.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });
  window.addEventListener('resize', resize);
  init(); draw();
})();


const search = document.querySelector('#ad-blog-search');
const category = document.querySelector('#ad-blog-category');
const posts = [...document.querySelectorAll('#ad-blog-results article')];
if (search && category && posts.length) {
  const opts = [...new Set(posts.map(post=>post.dataset.kind).filter(Boolean))].sort();
  opts.forEach(item=>category.add(new Option(item,item)));
  const filter=()=>{
    const text=search.value.trim().toLowerCase();
    posts.forEach(post=>post.hidden=Boolean((text&&!post.textContent.toLowerCase().includes(text))||(category.value&&post.dataset.kind!==category.value)));
    const empty=document.querySelector('#ad-blog-empty');
    empty.textContent='No articles match your search.';
    empty.hidden=posts.some(post=>!post.hidden);
  };
  search.addEventListener('input',filter);
  category.addEventListener('change',filter);
}
const view = document.querySelector('[data-article-kind]');
if (view) track(view.dataset.articleKind === 'blog' ? 'blog_view' : 'project_view', {page_path:location.pathname});
function readConsent() { try { return localStorage.getItem('ad_analytics'); } catch { return null; } }
function writeConsent(value) { try { localStorage.setItem('ad_analytics',value); } catch {} }
function tracking(config) {
  const app = config.tracking || {};
  if (!app.gtm && !app.ga) return;
  // Never send enquiries or identifiable input values to tracking systems.
  function start(){
    if (document.querySelector('script[data-ad-tracker]')) return;
    const script=document.createElement('script');
    script.async=true;script.dataset.adTracker='true';
    if (app.gtm) {
      // GA4 should be configured inside GTM when both IDs are supplied.
      window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
      script.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(app.gtm);
    } else {
      function gtag(){window.dataLayer.push(arguments);}
      directAnalytics=gtag;
      gtag('js',new Date());gtag('config',app.ga);
      script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(app.ga);
    }
    document.head.append(script);
  }
  const consent=document.createElement('section');
  consent.className='ad-consent';consent.setAttribute('aria-label','Analytics preferences');
  const p=document.createElement('p');
  p.textContent='Allow optional analytics to help AlphaDevs improve this site?';
  const state=readConsent();
  function build(){
    consent.replaceChildren(p);
    for(const [value,label] of [['allow','Allow analytics'],['deny','Keep off']]){
      const button=document.createElement('button');button.type='button';button.className='ad-btn';button.textContent=label;
      button.onclick=()=>{
        const previous=readConsent();
        writeConsent(value);consent.hidden=true;
        if(value==='allow') start();
        else if (previous==='allow' && document.querySelector('script[data-ad-tracker]')) location.reload();
      };
      consent.append(button);
    }
  }
  build();consent.hidden=Boolean(state);document.body.append(consent);
  if(state==='allow')start();
  const open=document.createElement('button');open.type='button';open.className='ad-btn';open.textContent='Analytics preferences';
  open.onclick=()=>{consent.hidden=false;consent.querySelector('button').focus();};
  document.querySelector('.ad-copyright')?.append(' ',open);
}
function syncContact(contact) {
  if(!contact) return;
  for(const link of document.querySelectorAll('a[href]')){
    const url=new URL(link.href,location.href);
    if(contact.whatsapp&&url.hostname==='wa.me'&&/^\/\d+$/.test(url.pathname)){
      url.pathname='/'+contact.whatsapp;link.href=url.href;
    }
    if(contact.email&&url.protocol==='mailto:'){
      if(link.textContent.trim()===url.pathname)link.textContent=contact.email;
      link.href='mailto:'+contact.email;
    }
    for(const [label,key] of [['Instagram','instagram'],['LinkedIn','linkedin'],['GitHub','github']]){
      if(link.closest('.ad-footer')&&link.textContent.trim()===label&&contact[key])link.href=contact[key];
    }
  }
  if(contact.linkedin&&!document.querySelector('.ad-footer a[href="'+CSS.escape(contact.linkedin)+'"]')){
    const item=document.createElement('a');item.textContent='LinkedIn';item.href=contact.linkedin;
    document.querySelector('.ad-footer-grid>div:last-child')?.append(item);
  }
}
fetch('/api/site/config',{headers:{Accept:'application/json'}}).then(r=>r.ok?r.json():null).then(config=>{
  if(config){syncContact(config.contact);tracking(config);}
}).catch(()=>{});
