const services=[
['Web development','Turn visits into enquiries with a fast website or a custom app.','Business websites|E-commerce stores|Custom web applications|Admin dashboards|Booking systems|Website maintenance|Landing pages & event sites|Mobile apps','Show your work and let visitors request a quote.|Organise products, payments and order updates.|Give customers secure accounts and a self-service dashboard.|Manage inventory, orders and team permissions.|Capture dates, check availability and confirm reservations.|Plan updates, backups and regular site checks.|Collect campaign registrations and track their source.|Bring repeat orders and bookings to Android.'],
['AI & automation','Answer questions, check availability and follow up on WhatsApp.','WhatsApp AI chatbot|Booking automation|Lead management|Customer support|Custom workflows|Email follow-ups','Answer common questions and route exceptions to staff.|Collect dates and check a shared calendar before offering a slot.|Assign incoming enquiries and flag overdue callbacks.|Group requests by urgency and track resolution.|Connect your forms, spreadsheets and business apps with n8n.|Send opted-in reminders based on a customer’s last action.'],
['Digital marketing','See which campaigns bring paying customers.','Google Ads|Meta Ads|SEO, AEO & GEO|Social media management|Personal branding','Reach people searching for a service nearby.|Test offers on Instagram and Facebook and track qualified leads.|Structure pages for search engines and AI answers.|Plan posts and review the conversations they start.|Build a consistent voice for your professional profile.'],
['Local growth','Help nearby customers find, review and recommend you.','Google Business Profile|NFC review cards|QR menus|Digital visiting cards','Keep your hours, directions and services current.|Give customers a tap-to-review link.|Change prices and dishes without reprinting menus.|Share contact details, directions and booking links in one tap.'],
['Creative design','Give every customer touchpoint the same visual identity.','Logo design|Poster design|Video editing','Prepare consistent marks for print and screens.|Adapt a campaign for storefronts and social feeds.|Turn footage into short videos with captions.'],
['AI calling & CRM','Connect calls, appointments and customer history in one place.','AI calling|Custom CRM|Campaign reporting|Calendar integration','Plan inbound enquiries and consent-based callback campaigns in Telugu, Hindi or English.|Group leads by stage, assign an owner and save the next action.|Compare sources by cost per booking and revenue.|Offer available times and pass confirmed visits to your team.']]
const industries=[
['Bike & car rentals','Two customers ask for the same bike.','Collect pickup and return times on WhatsApp, check the fleet calendar and send the owner a request to confirm.'],
['Clinics','Reception misses calls during consultations.','Offer open slots, remind patients of their visit and route medical questions to the clinic.'],
['Real estate','Site visit requests get buried in ad responses.','Capture budget and location, match projects and assign the visit to an agent.'],
['Education','Counsellors repeat the same course details.','Share course information, collect intake preferences and schedule a counselling call.'],
['Restaurants','Printed menus go out of date.','Publish a QR menu, mark sold-out dishes and collect catering enquiries.'],
['E-commerce','Buyers keep asking where their package is.','Connect order status to WhatsApp and hand delivery issues to support.'],
['Financial services','Advisors lose track of callback requests.','Record contact consent and a preferred time, then assign a qualified advisor.'],
['Interiors','Early enquiries rarely include a project brief.','Show relevant rooms, ask for floor area and budget, then schedule a design consult.'],
['Local services','Customers struggle to find opening hours.','Keep Maps current, publish service areas and offer a booking link.']]
const projects=['Sri Ganesh Bike Rental','Bike Rental Hub','Gaming Rental Hub','Interior Concepts','Pickle House','Suvarna Events','Taara Villas']
const slugs=['sriganeshbikerental','bikerentalhub','gaminghub','interiorconcepts','picklehouse','suvarnaevents','taara']
const pages={}, slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-')
const a=(url,t,c='')=>'<a class="'+c+'" href="'+url+'">'+t+'</a>', link=(s,t,c)=>a(s+'.html',t,c)
const btn=(s,t)=>link(s,t+' ↗','btn'), p=t=>'<p>'+t+'</p>',title=(k,t)=>'<small>'+k+'</small><h2>'+t+'</h2>',grid=items=>'<div class="grid">'+items.join('')+'</div>',card=(t,d)=>'<article><h3>'+t+'</h3>'+p(d)+'</article>',tile=(u,t,d)=>link(u,'<h3>'+t+' ↗</h3>'+p(d),'tile')
const page=(s,t,d,b)=>pages[s]=[t,d,'<section><small>'+link('index','AlphaDevs')+' / '+t+'</small><h1>'+t+'</h1>'+p(d)+b+'</section>']
const serviceGrid=grid(services.map(([t,d],i)=>link(slug(t),'<i>'+['&lt;/&gt;','✧','↗','◎','✎','◌'][i]+'</i><h3>'+t+' ↗</h3>'+p(d),'tile')))
const industryGrid=grid(industries.map(([t,d])=>tile(slug(t),t,d)))
const work=grid(projects.map((t,i)=>tile('projects/'+slugs[i],t,['Rental booking','Fleet marketplace','Gaming rentals','Interior design','Food retail','Event planning','Real estate'][i])))
const demos=btn('calling','Hear a sample call')+link('crm','Try the CRM →','secondary')
services.forEach(([t,d,items,copy],i)=>page(slug(t),t,d,(i===5?demos:'')+grid(items.split('|').map((x,j)=>'<article id="item'+j+'"><h3>'+x+'</h3>'+p(copy.split('|')[j])+a('contact.html?service='+encodeURIComponent(x),'Request a quote →')+'</article>'))+link('pricing','Explore pricing →')))
industries.forEach(([t,d,b])=>page(slug(t),t,d,title('A practical workflow','How it works')+p(b)+demos+serviceGrid))
page('services','Services','Choose the part of your business you want to improve.',serviceGrid)
page('solutions','Industry solutions','See what happens after a customer reaches out.',industryGrid)
page('showcase','Showcase','Explore our work across Hyderabad and beyond.',work+'<section id="testimonials"><h2>Client reviews</h2><div id="reviews"></div><details><summary>Write a review</summary><form data-api="reviews"><input required name="name" placeholder="Name"><input name="role" required placeholder="Role or business"><label>Stars <select name="rating"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></label><textarea required name="message" placeholder="Your experience"></textarea><button>Submit for review</button><output></output></form></details></section>')
page('pricing','Pricing','Starting prices in INR. Confirm scope, hosting and third-party costs with us before work starts.',grid([['Websites','Starter ₹3,999 · Static ₹7,999 · Business ₹14,999'],['E-commerce','Up to 20 products ₹14,999 · 50 products ₹24,999 · 100 products ₹44,999+'],['Web apps','Basic ₹14,999+ · Professional ₹29,999+ · Advanced ₹59,999+'],['Dashboards','2 modules ₹4,999+ · 5 modules ₹9,999+ · Advanced ₹19,999+'],['Maintenance','₹299+ per update · ₹2,499/year basic · ₹999/month professional · ₹1,999+/month advanced'],['Custom services','Calling, CRM, automation, campaigns and design are quoted by scope and usage.']].map(([t,d])=>card(t,d)))+btn('contact','Get a personal quote'))
page('about','About AlphaDevs','I’m Venkat Makkalwar, founder of AlphaDevs in Hyderabad. I work directly with business owners to build websites and automate the work that follows an enquiry.',grid([card('01 · Discovery','Walk me through one real booking or sale.'),card('02 · Build','Review the design and test a working flow with sample customers.'),card('03 · Launch','Connect your accounts, train your team and agree on ongoing support.')])+btn('showcase','View projects'))
const wa='https://wa.me/916300003773'
page('contact','Talk to AlphaDevs','Request a free 20-minute consultation. We’ll confirm the time with you.',a(wa,'WhatsApp ↗','btn')+a('tel:+916300003773','+91 63000 03773','secondary')+p(a('mailto:alphadevs@alphadevs.in','alphadevs@alphadevs.in'))+'<form data-api="contact"><label>Name<input name="name" required maxlength="90"></label><label>Email<input type="email" name="email" required></label><label>Service or project<input name="subject" maxlength="130" required></label><label>Preferred time in India (optional)<input type="datetime-local" name="slot"></label><label>What would you like to improve?<textarea name="message" required maxlength="2000"></textarea></label><button>Send request ↗</button><output></output></form>')
page('calling','AI calling','Listen to a simulated rental enquiry using your device’s voice. Live calls require a phone provider, customer consent and calendar setup.','<article><label>Language<select id="lang"><option value="en-IN">English</option><option value="hi-IN">Hindi</option><option value="te-IN">Telugu</option></select></label><p id="script"></p><button id="play">▶ Play sample</button> <button id="stop">Stop</button><output></output></article>'+btn('crm','Explore the CRM'))
page('crm','Custom CRM','Interactive demo with sample data. Changes stay in this tab until you reload. Use fictional names only.','<form id="lead"><label>Sample lead<input required maxlength="45" name="person"></label><label>Source<select name="source"><option>WhatsApp</option><option>Meta</option><option>Website</option></select></label><button>Add lead</button></form><label>Filter by name<input id="filter"></label><div id="board" class="grid"></div><button id="reset">Reset demo</button>'+link('login','Client access →','secondary'))
page('login','Client access','Open the private CRM address assigned to your business. If you need access, request it with your registered email.',a('contact.html?service=CRM%20access','Request access ↗','btn')+link('crm','Open public demo →','secondary'))
page('tools','Free tools','Check a page, compare campaigns or plan your next video.',grid([tile('crm','CRM sandbox','Try moving a lead to booked.'),tile('audit','SEO, AEO & GEO check','Check page markup and save a PDF report.'),tile('ads','Ad calculator','Measure campaign costs and returns.'),tile('video','Video starter kit','Get a printable shot list and editing prompts.')]))
page('ads','Ad calculator','Compare Meta and Google campaigns using the same numbers.','<form id="calc">'+['Spend in ₹','Leads','Sales','Revenue in ₹'].map((x,i)=>'<label>'+x+'<input type="number" required min="0" step="any" value="'+[5000,100,10,20000][i]+'"></label>').join('')+'<button>Calculate</button><output></output></form>')
page('audit','Search visibility check','Paste public page HTML. This local check looks for search and answer formatting signals. It cannot predict rankings.','<form id="audit"><label>Page source<textarea required maxlength="2000000"></textarea></label><button>Check page</button><output></output></form><button onclick="print()">Print / Save PDF</button>')
const articles=[
['Video starter kit','Make a 20-second business reel.','Film a common customer problem for three seconds. Show the solution on screen for twelve. End with a five-second booking prompt.','Ask your editor or AI assistant to “Write three opening questions using my customer’s words.” Then “Match each sentence to one shot from my footage.” Finally “Create short captions with a single booking instruction.”','Cut pauses in a mobile editor, add captions and check the video muted before export.'],
['Rental bookings on WhatsApp','Avoid promising the same vehicle twice.','Ask for model, pickup and return time together. Confirm ambiguous dates in local time.','Check overlapping bookings again when the customer accepts. Hold the vehicle while payment is pending and release expired holds.','Send a reference number with pickup directions and a human contact for changes.'],
['Measuring ad results','Compare cost per booking across campaigns.','Save a campaign identifier with every enquiry. Match duplicate phone numbers before counting leads.','Divide total campaign spend by confirmed bookings. ₹3,000 spent for six bookings means ₹500 per booking.','Compare that cost with the margin after delivery and cancellation costs.']]
articles.forEach(([t,d,...body],i)=>page(i?slug(t):'video',t,d,body.map((x,j)=>title('0'+(j+1),['Prepare','Build','Review'][j])+p(x)).join('')+'<button onclick="print()">Print / Save PDF</button>'))
page('blog','Field notes','Practical guides from AlphaDevs.',grid(articles.map(([t,d],i)=>tile(i?slug(t):'video',t,d))))
page('partners','Partners & referrals','Introduce a business or propose a collaboration. Please get permission before sharing someone else’s details. We’ll agree on terms directly.',a('contact.html?service=Partnership','Partner with us ↗','btn')+a('contact.html?service=Referral','Refer a business →','secondary'))
page('compare','Compare workflows','Choose the right level of automation.',grid([card('Website + WhatsApp','For owner-operated shops. Customers start a chat and you confirm each request.'),card('Chatbot + calendar','For repetitive enquiries. Collect details and show open appointment times.'),card('Voice + CRM','For teams handling callbacks. Assign leads and review outcomes by source.')])+demos)
page('privacy','Privacy & terms','Enquiries send your contact information, message and IP address to our server for follow-up. Reviews may be published after moderation. WhatsApp and other external services have their own terms.',title('Your information','Data deletion')+p('Email alphadevs@alphadevs.in from the address used to contact us. Include the request date or review name so we can locate it.')+title('Terms of use','Estimates and demos')+p('Demos illustrate possible workflows. Pricing is indicative. Project deliverables, timelines and third-party fees are confirmed in your proposal.'))
const drop=(t,items)=>'<details class="drop"><summary>'+t+'</summary><div>'+items.join('')+'</div></details>'
const logo=link('index','<img src="images/AlphaDev_logo.png" width="40" height="40" alt="">Alpha<b>Devs</b>','brand')
const nav='<header><div>'+logo+'<nav>'+link('index','Home')+link('about','About')+drop('Services',services.map(([t,,items])=>'<div>'+link(slug(t),t)+items.split('|').map((x,i)=>a(slug(t)+'.html#item'+i,x)).join('')+'</div>'))+drop('Solutions',industries.map(([t])=>link(slug(t),t)))+link('showcase','Showcase')+drop('More',['Pricing','Tools','Blog','AI calling','CRM','Login'].map((x,i)=>link(i===3?'calling':slug(x),x)))+'</nav>'+btn('contact','Let’s talk')+'<button id="menu" aria-label="Menu" aria-expanded="false">☰</button></div></header>'
const foot='<footer>'+logo+p('Hyderabad, India · '+a('tel:+916300003773','+91 63000 03773'))+['About','Services','Solutions','Calling','CRM','Showcase','Pricing','Tools','Blog','Compare','Partners','Login','Contact','Privacy'].map(x=>link(slug(x),x==='Privacy'?'Privacy, terms & deletion':x)).join(' ')+a(wa,'WhatsApp ↗')+'</footer>'
const flow=['Website enquiry','WhatsApp reply','Slot requested','CRM updated']
// Build the alpha from short, independently moving sections of a continuous ribbon.
function alphaArtwork(){
 const curves=[
  [[433,103],[383,173],[324,353],[220,353]],
  [[220,353],[157,353],[113,306],[113,234]],
  [[113,234],[113,166],[160,111],[224,111]],
  [[224,111],[342,111],[347,351],[444,351]]
 ]
 const point=(curve,t)=>{
   const [a,b,c,d]=curve, u=1-t
   const xy=a.map((v,k)=>u**3*v+3*u*u*t*b[k]+3*u*t*t*c[k]+t**3*d[k])
   const [x,y]=a.map((v,k)=>u*u*(b[k]-v)+2*u*t*(c[k]-b[k])+t*t*(d[k]-c[k]))
   return offset=>[xy[0]-offset*y/Math.hypot(x,y),xy[1]+offset*x/Math.hypot(x,y)].map(v=>v.toFixed(1)).join(',')
 }
 let parts=''
 curves.forEach((curve,k)=>{
   const count=[4,3,3,4][k]
   for(let j=0;j<count;j++){
     const i=[0,4,7,10][k]+j
     const samples=Array.from({length:10},(_,n)=>point(curve,(j+.012+.976*n/9)/count))
     const edge=w=>samples.map(p=>p(w))
     const band=(a,b)=>'M'+edge(a).concat(edge(b).reverse()).join(' ')+'Z'
     const angle=i*2.4,travel=72+(i%3)*19
     const vars='--sx:'+Math.round(Math.cos(angle)*travel)+'px;--sy:'+Math.round(Math.sin(angle)*travel)+'px;--turn:'+((i*41)%96-48)+'deg;--delay:'+((i*5)%14*76)+'ms'
     parts+='<g class="piece" style="'+vars+'"><path id="face'+i+'" d="'+band(-26,26)+'" fill="url(#metal)" stroke="#070f2b" stroke-width="2" transform="translate(0 12)"/>'+
       '<use href="#face'+i+'" y="-6" stroke="#7fbfff"/>'+
       '<path d="'+band(-26,26)+'" fill="url(#ribbon)" stroke="#bdefff" stroke-width="1.1"/>'+
       '<path d="'+band(-26,-20)+'" fill="#fff" opacity=".38"/><path d="'+band(18,26)+'" fill="#0e1766" opacity=".36"/>'+
       '<path d="M'+edge(-18).join(' ')+'" stroke="#fff" opacity=".68" fill="none"/>'+
       '<path d="M'+samples[0](-20)+' L'+samples[9](18)+' '+samples[0](18)+'Z" fill="#fff" opacity=".09"/></g>'
   }
 })
 const ticks=Array.from({length:96},(_,i)=>'<path transform="rotate('+i*3.75+' 280 232)" d="M280 25v'+(i%4?4:10)+'"/>').join('')
 const circuit=[0,1,2,3].map(i=>'<g transform="translate('+(i%2?560:0)+' '+(i>1?464:0)+') scale('+(i%2?-1:1)+' '+(i>1?-1:1)+')"><path d="M10 184h48l56-56h37M22 166h29l54-54h35M36 150h10l53-53h33"/><circle cx="10" cy="184" r="3" fill="#4fe5ff"/></g>').join('')
 return `<div class="art alpha-art"><svg viewBox="0 0 560 480" role="img" aria-label="AlphaDevs alpha symbol">
 <defs>
 <linearGradient id="ribbon" gradientUnits="userSpaceOnUse" x1="96" y1="150" x2="445" y2="303">
 <stop stop-color="#65f9ff"/><stop offset=".19" stop-color="#00cafa"/><stop offset=".49" stop-color="#3776ff"/><stop offset=".78" stop-color="#7758ff"/><stop offset="1" stop-color="#bc7dff"/></linearGradient>
 <linearGradient id="metal" gradientUnits="userSpaceOnUse" x1="90" x2="455"><stop stop-color="#0074a7"/><stop offset=".55" stop-color="#092a8e"/><stop offset="1" stop-color="#5526af"/></linearGradient>
 <radialGradient id="aura"><stop stop-color="#244caa" stop-opacity=".48"/><stop offset="1" stop-color="#0e2e7e" stop-opacity="0"/></radialGradient>
 </defs>
 <circle cx="280" cy="232" r="232" fill="url(#aura)"/>
 <g fill="none" stroke="#62ceff" opacity=".35">${circuit}<circle cx="280" cy="232" r="198" opacity=".5"/><g class="ticks">${ticks}</g></g>
 <g class="orbit" fill="none" stroke="url(#ribbon)" stroke-width="2"><circle cx="280" cy="232" r="218" stroke-dasharray="127 93 12 453"/><circle cx="498" cy="232" r="4" fill="#c0fbff"/></g>
 <g class="mark">${parts}</g>
 <circle class="lock" cx="280" cy="232" r="185" fill="none" stroke="#65ecff" stroke-width="2"/>
 </svg><button type="button" class="replay" aria-label="Replay alpha assembly with sound" title="Replay with sound"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4"/></svg>Replay with sound</button></div>`
}
const art=alphaArtwork()
const challenges = [
  ['A message arrives after closing time', 'A rider asks on WhatsApp if a scooter is free tomorrow. Your shop is closed, so the question sits unanswered.'],
  ['The reply comes too late', 'By the time your team calls back in the morning, the rider has already paid a deposit elsewhere.'],
  ['Your team loses track of the enquiry', 'Website forms land in email while WhatsApp chats stay on a phone. Your team can’t see who still needs a reply.'],
  ['You can’t tell which ads bring bookings', 'Your ad report counts clicks. Your booking sheet lists payments. There’s no way to see which campaign brought in a paying customer.']
]
const problems = '<section id="problems" aria-labelledby="problems-title">' +
  '<div><small>The problem</small><h2 id="problems-title">Why enquiries stall <span>before booking</span></h2>' +
  p('Getting someone to message you is only the first step. What happens between that first “Is it available?” and a confirmed booking?') + '</div>' +
  '<ol>' + challenges.map(([heading, detail], i) =>
    '<li><span aria-hidden="true">0' + (i+1) + '</span><div><h3>' + heading + '</h3>' + p(detail) + '</div></li>'
  ).join('') + '</ol></section>'
pages.index=['Web development & AI automation in Hyderabad','Websites, WhatsApp automation and custom CRM for local businesses in Hyderabad.','<div class="opening"><div class="hero" id="hero"><div><small><em></em> Hyderabad, India</small><h1>Turn enquiries<br>into <strong>bookings.</strong></h1>'+p('We build websites, WhatsApp assistants and custom CRMs that help your team reply faster and follow up with every lead.')+btn('contact','Book a free call')+link('crm','▷　Try CRM demo','secondary')+'</div>'+art+'</div>'+'<div class="flow">'+flow.map((x,i)=>'<div><b>0'+(i+1)+'</b> '+x+'</div>').join('')+'</div></div>'+problems+'<section id="services">'+title('Our services','What we build')+serviceGrid+'</section><section>'+title('From enquiry to booking','Who follows up after closing time?')+p('A rider asks about a scooter at 9 pm. Your WhatsApp assistant collects the dates and checks availability. In the morning, your team opens the CRM to find the request and confirm pickup.')+demos+'</section><section id="projects">'+title('Showcase','Selected work')+work+link('showcase','Read or leave a review →')+'</section><section>'+title('Solutions','Built around your business')+industryGrid+'</section><section id="faq">'+title('FAQ','Before we start')+[['Can I keep my existing website?','Yes. We can connect an existing enquiry form to WhatsApp or a CRM after reviewing your setup.'],['Do I need a CRM?','A shared sheet may work for a single owner. A CRM helps when several people handle callbacks.'],['What will it cost?','See our '+link('pricing','pricing guide')+' or request a quote for integrations.']].map(([q,r])=>'<details><summary>'+q+'</summary>'+p(r)+'</details>').join('')+'</section>']
// Home-only graphics and interactive example
const glyph=(d)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
const paths=[
'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M2 9h20M6 6.5h.1M9 6.5h.1M9 12l-3 2.5L9 17m6-5 3 2.5-3 2.5',
'M12 3Q12 12 3 12Q12 12 12 21Q12 12 21 12Q12 12 12 3M19 2v5m-2.5-2.5h5M5 17v5m-2.5-2.5h5',
'M3 3v18h18M6 14l5-6 4 3 6-7M16 4h5v5M8 18v-2m5 2v-5m5 5v-6',
'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
'M3 3l14 4 2 9-3 3-9-2zM3 3l8 8M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M14 21l7-7',
'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4']
const go=glyph('M5 19 19 5M6 5h13v13')
const renderCard=(url,t,d,index)=>link(url,'<div class="cap">'+(index===undefined?'':('<i>'+glyph(paths[index])+'</i>'))+'<span>'+go+'</span></div><h3>'+t+'</h3>'+p(d),'tile')
const featured=grid(services.map(([t,d],i)=>renderCard(slug(t),t,d,i)))
const sample='<section class="journey"><div>'+title('Interactive example','A booking after hours')+p('It’s 9 pm. A rider wants a scooter for Saturday. Follow the enquiry from the first message to your team’s dashboard.')+demos+'</div><div class="chat"><div class="chathead">'+glyph(paths[1])+' Rental assistant <small>Demo</small></div><div id="messages" aria-live="polite"><p>Hi! Can I get a scooter on Saturday?</p><p>What time would you like to pick it up?</p></div><div id="choices" hidden><button>9 am</button><button>2 pm</button><button>6 pm</button></div><noscript>Choose a time in the CRM demo or contact us for a walkthrough.</noscript></div></section>'
let home=pages.index[2]
home=home.replace(serviceGrid,featured).replace(/<section><small>From enquiry[\s\S]*?<\/section>/,sample)
  .replace('▷　Try CRM demo',glyph('M7 4v16l13-8z')+'Try CRM demo')
  .replace('Hyderabad, India','Digital agency · Hyderabad')
  .replace('What we build</h2>','What we build</h2>'+link('services','Explore all services →','all'))
  .replace('class="flow"','class="flow" aria-label="Booking steps"')
  .replace('id="projects"','id="projects" class="portfolio"')
  .replace('<section><small>Solutions','<section class="industries"><small>Solutions')
pages.index[2]=home
const panel=pages.crm[2].split('<form id="lead">')[1].split('<button id="reset">')[0]
pages.login[1]='Open your private lead board with the access key issued by AlphaDevs.'
pages.login[2]='<section><h1>Client login</h1>'+p(pages.login[1])+'<form id="access"><label>Access key<input name="token" type="password" required autocomplete="off"></label><button>Sign in</button><output></output></form><div id="private" hidden><button id="logout">Sign out</button><output id="status"></output><div id="panel"><form id="lead">'+panel+'</div></div>'+a('contact.html?service=CRM%20access','Request access →')+link('crm','Try demo','secondary')+'</section>'
pages.crm[2]=pages.crm[2].replace('<form','<output id="status"></output><form')
const files={}
for(const [s,[t,d,b]] of Object.entries(pages))files[s+'.html']='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+t+' | AlphaDevs</title><meta name="description" content="'+d+'"><link rel="canonical" href="https://alphadevs.in/'+(s==='index'?'':s+'.html')+'"><link rel="icon" href="images/AlphaDev_logo.png"><link rel="stylesheet" href="agency.css"><script defer src="agency.js"></script>'+(s==='index'?'<link rel="stylesheet" href="home.css"><script defer src="home.js"></script>':'')+'</head><body>'+nav+'<main>'+b+'<aside>'+title('Get in touch','What would you like to build?')+btn('contact','Discuss your project')+'</aside></main>'+foot+'</body></html>'
files['sitemap.xml']='<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...Object.keys(files),...slugs.map(x=>'projects/'+x+'.html')].map(x=>'<url><loc>https://alphadevs.in/'+(x==='index.html'?'':x)+'</loc></url>').join('')+'</urlset>'
for(const [name,html] of Object.entries(files))require('node:fs').writeFileSync(name,html)