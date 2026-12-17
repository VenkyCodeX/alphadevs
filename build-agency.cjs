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
pages.about=['About AlphaDevs','Meet Venkat Makkalwar and see how AlphaDevs builds websites, WhatsApp assistants and booking systems for local businesses in Hyderabad.',`<section class="origin">
 <div><small><em></em> About AlphaDevs</small>
 <h1>Built in<br><span>Hyderabad.</span></h1>
 <p>We build websites, WhatsApp assistants and booking systems for local businesses. You work directly with the founder, from the first call to launch.</p>
 <div class="actions"><a class="btn" href="showcase.html">Explore our work ↗</a><a href="#story">Our story ↓</a></div></div>
 <div class="planet" aria-hidden="true"><canvas width="600" height="560"></canvas><div class="city">Hyderabad</div></div>
 </section>
 <section class="story paper" id="story">
 <div><small>Our story</small><h2>What happens after someone clicks “Book”?</h2></div>
 <div><p>That’s the question behind AlphaDevs. A website can bring a rider to a rental shop. But when they ask about a bike at nine at night, who checks the dates? Who follows up in the morning?</p>
 <p>I’m Venkat Makkalwar. When we start a project, I ask you to walk me through a real customer enquiry. Together we decide which steps software can handle and where your team should step in.</p>
 <div class="signature"><span>VM</span><div>Venkat Makkalwar<br><span>Founder, AlphaDevs</span></div></div></div>
 </section>
 <section class="purpose"><small>Our direction</small><h2>What guides our work</h2>
 <div class="pair">
 <div><svg viewBox="0 0 200 160" aria-hidden="true"><g transform="translate(100 80) rotate(-28)"><ellipse cx="-35" rx="24" ry="62" opacity="0.24"/><ellipse cx="-28" rx="25.7" ry="62" opacity="0.315"/><ellipse cx="-21" rx="27.4" ry="62" opacity="0.39"/><ellipse cx="-14" rx="29.1" ry="62" opacity="0.46499999999999997"/><ellipse cx="-7" rx="30.8" ry="62" opacity="0.54"/><ellipse cx="0" rx="32.5" ry="62" opacity="0.615"/><ellipse cx="7" rx="34.2" ry="62" opacity="0.69"/><ellipse cx="14" rx="35.9" ry="62" opacity="0.765"/><ellipse cx="21" rx="37.6" ry="62" opacity="0.84"/><ellipse cx="28" rx="39.3" ry="62" opacity="0.9149999999999999"/><path d="M-94 0H90m-12-12 12 12-12 12"/></g></svg><small>01 &nbsp; Mission</small><h3>Make follow-up easier.</h3><p>Give each enquiry a clear next step, whether that’s a quick reply, a call or a confirmed booking.</p></div>
 <div><svg viewBox="0 0 200 160" aria-hidden="true"><g transform="translate(100 80)"><ellipse transform="rotate(0)" rx="75" ry="31" opacity=".68"/><ellipse transform="rotate(15)" rx="75" ry="31" opacity=".68"/><ellipse transform="rotate(30)" rx="75" ry="31" opacity=".68"/><ellipse transform="rotate(45)" rx="75" ry="31" opacity=".68"/><ellipse transform="rotate(60)" rx="75" ry="31" opacity=".68"/><ellipse transform="rotate(75)" rx="75" ry="31" opacity=".68"/><ellipse transform="rotate(90)" rx="75" ry="31" opacity=".68"/><ellipse transform="rotate(105)" rx="75" ry="31" opacity=".68"/><ellipse transform="rotate(120)" rx="75" ry="31" opacity=".68"/><ellipse transform="rotate(135)" rx="75" ry="31" opacity=".68"/><ellipse transform="rotate(150)" rx="75" ry="31" opacity=".68"/><ellipse transform="rotate(165)" rx="75" ry="31" opacity=".68"/><circle r="10" fill="currentColor"/></g></svg><small>02 &nbsp; Vision</small><h3>Keep local service personal.</h3><p>Help small teams serve more customers while keeping the owner in control of important decisions.</p></div></div></section>
 <section class="journey"><div><small>Our journey</small><h2>From a website to a booking workflow</h2><p>See how our work grew around one familiar question at a Hyderabad rental shop.</p><a href="projects/sriganeshbikerental.html">Sri Ganesh Bike Rental case study ↗</a></div>
 <ol><li><small>Websites</small><h3>“Which bikes do you have?”</h3><p>A mobile fleet catalogue lets riders browse the bikes before contacting the shop.</p></li><li><small>WhatsApp</small><h3>“Can I get one this weekend?”</h3><p>The rider can start a conversation from the site. A WhatsApp assistant can collect pickup and return dates.</p></li><li><small>Booking management</small><h3>“Is my booking confirmed?”</h3><p>A shared booking record helps staff check availability, confirm the request and follow up with the rider.</p></li></ol></section>
 <section class="process paper"><small>How we work</small><h2>From first call to launch</h2>
 <ol><li><span>01</span><h3>Discovery</h3><p>Show us one real enquiry. We map the steps, agree on scope and give you a quote.</p></li><li><span>02</span><h3>Build & test</h3><p>Try a working version with sample customers. We refine the details with your feedback.</p></li><li><span>03</span><h3>Launch & support</h3><p>We connect your accounts, walk your team through the system and agree on ongoing support.</p></li></ol></section>
 <section class="why"><small>Why AlphaDevs</small><h2>What you can expect</h2>
 <div><h3>Direct access to the founder</h3><p>Speak to the person responsible for your project when you have a question or need a change.</p></div>
 <div><h3>A chance to try it first</h3><p>Test the booking flow yourself before customers use it. <a href="crm.html">Try the CRM demo →</a></p></div>
 <div><h3>Clear costs</h3><p>We explain the build fee, hosting and third-party charges before work starts. <a href="pricing.html">See starting prices →</a></p></div></section>`]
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
const brandInk=`<linearGradient id="alphaInk" x1=".25" y1="1" x2=".64" y2=".03"><stop stop-color="#00a6ef"/><stop offset=".46" stop-color="#0064de"/><stop offset="1" stop-color="#a000d5"/></linearGradient>
 <linearGradient id="tailInk" x2="0" y2="1"><stop stop-color="#343edd"/><stop offset="1" stop-color="#0076df"/></linearGradient>`
const brandParts=[
  ['M364 289C333 238 252 238 218 295C181 358 229 435 296 429.5Q344 426 368 375L372 382L391 348L387 341L431 257H396L371 302L368 296L349.5 328L354 337L337 370C309 421 237.5 399 237.5 343C237.5 279 318 258 346.5 321Z','url(#alphaInk)',-34,18],
  ['M369 239L438.5 209.5L453.5 283L431 257H396L403 243Z','#0824ee',32,-34],
  ['M394 355L375.5 389Q391 430 432.5 426.5V395Q413 395 406 380Z','url(#tailInk)',33,22],
  ['M434 395C455 396 455 426 434 426Z','#d69cff',44,21],
  ['M436 400C449 401 449 420 436 420Z','#080919',44,21],
  ['M437 393L456 385.5L452 405Q448 395 437 393Z','#0051b7',44,21]
 ]
const chestMark=brandParts.map(([d,color])=>`<path d="${d}" fill="${color}"/>`).join('')
function alphaArtwork(){
 // Coordinates follow the original 677 x 680 AlphaDevs artwork.
 const parts=brandParts
 const icons=['M-10-7H10V7H-10ZM-5-3L-8 0L-5 3M5-3L8 0L5 3','M0-10Q0 0 10 0Q0 0 0 10Q0 0-10 0Q0 0 0-10ZM7-10V-4M4-7H10','M-9 8V-8M-9 8H10M-5 3L0-3L4 0L10-8M5-8H10V-3','M0 10Q-8 1-8-2A8 8 0 1 1 8-2Q8 1 0 10ZM-3-2A3 3 0 1 0 3-2A3 3 0 1 0-3-2','M-9-9L5-5L9 4L4 9L-5 5ZM-9-9L0 0M-1 1A2 2 0 1 0 3 1A2 2 0 1 0-1 1','M-9-2V2M-5-6V6M0-10V10M5-6V6M9-2V2']
 const tracks=Array.from({length:4},(_,i)=>`<g transform="translate(280 232) scale(${i%2?-1:1} ${i<2?1:-1})">
 <path d="M-269 65h56l58 58h85M-251 80h35l56 56h100M-232 95h12l54 54h98M-266 24h58l32 32h60M-248 9h47l32 32h55"/>
 <path class="signal" pathLength="100" d="M-70 123h-85l-58-58h-56"/>
 <circle cx="-269" cy="65" r="3" fill="#63ebff"/><circle cx="-232" cy="95" r="2"/></g>`).join('')
 const glyphs=icons.map((d,i)=>`<g transform="rotate(${i*60+25}) translate(207 0)">
 <g class="upright"><g transform="rotate(${-i*60-25})"><g class="badge" style="--lag:${4+i*.17}s">
 <circle r="20" fill="#071831" stroke="currentColor"/><circle r="17" fill="none" stroke="currentColor" opacity=".22"/>
 <path d="${d}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g></g></g></g>`).join('')
 const body=parts.map(([d,color,x,y],i)=>`<g class="fragment" style="--x:${x}px;--y:${y}px;--lag:${i*.09}s">
 <defs><path id="seg${i}" d="${d}"/></defs>
 <g class="metal">
 ${i<3?Array.from({length:7},(_,j)=>`<use href="#seg${i}" transform="translate(0 ${(7-j)*.86})" fill="url(#edge)" stroke="${j===0?'#548add':'#101b55'}" stroke-width=".6"/>`).join(''):''}
 <path d="${d}" fill="${color}"/>
 ${i<3?`<path d="${d}" fill="url(#polish)" stroke="url(#rim)" stroke-width=".85"/><path d="${d}" stroke="#d6ffff" stroke-width=".8" stroke-dasharray="9 240" fill="none" class="glint"/>`:''}
 </g><path class="wire" pathLength="100" d="${d}" fill="none" stroke="#87faff" stroke-width="1.3"/></g>`).join('')
 return `<div class="art alpha-art"><svg viewBox="0 0 560 480" role="img" aria-label="AlphaDevs rising arrow logo">
 <defs>
 ${brandInk}
 <linearGradient id="edge"><stop stop-color="#003059"/><stop offset=".18" stop-color="#13c6ff"/><stop offset=".4" stop-color="#05267a"/><stop offset=".72" stop-color="#301586"/><stop offset="1" stop-color="#6042ff"/></linearGradient>
 <linearGradient id="rim" x2=".7" y2="1"><stop stop-color="white"/><stop offset=".42" stop-color="#60efff"/><stop offset=".6" stop-color="#808fff"/><stop offset="1" stop-color="#bd99ff"/></linearGradient>
 <linearGradient id="polish" x2=".65" y2="1"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/><stop offset=".52" stop-color="#fff" stop-opacity=".17"/><stop offset=".525" stop-color="#011c87" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <radialGradient id="core"><stop stop-color="#007aff" stop-opacity=".3"/><stop offset="1" stop-color="#1634a0" stop-opacity="0"/></radialGradient></defs>
 <circle cx="280" cy="232" r="230" fill="url(#core)"/>
 <g class="board" stroke="#459bff" stroke-width=".85" fill="none">${tracks}</g>
 <g transform="translate(280 232)">
 <g class="satellites"><circle r="207" fill="none" stroke="#85eaff" stroke-opacity=".33" stroke-width=".8"/>
 <circle r="216" fill="none" stroke="#88cbff" stroke-opacity=".4" stroke-dasharray="1 9"/>${glyphs}</g>
 <g class="lens"><g transform="scale(1.16) translate(-330.5 -320)">${body}</g></g>
 <circle class="pulse" r="160" stroke="#7bfaff" stroke-width="1.4" fill="none"/></g>
 </svg></div>`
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
const sample='<section class="stack" aria-labelledby="stack-title"><small>Technology stack</small><h2 id="stack-title">Behind a booking</h2><div class="stack-list" role="group" aria-label="Choose a technology"><button type="button" aria-pressed="true" aria-controls="stack-copy" style="--ink:#58dfff" data-example="A customer picks Saturday on your website. The calendar updates available times without reloading the page."><svg viewBox="-25 -25 50 50" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" aria-hidden="true"><ellipse rx="21" ry="8" transform="rotate(0)"/><ellipse rx="21" ry="8" transform="rotate(60)"/><ellipse rx="21" ry="8" transform="rotate(120)"/><circle r="3" fill="currentColor"/></svg>React</button><button type="button" aria-pressed="false" aria-controls="stack-copy" style="--ink:#8bdb67" data-example="When the customer requests a time, your server checks availability again before accepting the booking."><svg viewBox="-25 -25 50 50" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" aria-hidden="true"><path d="M0-21L18-11V11L0 21L-18 11V-11Z"/><path d="M-8 10V-9L8 9V-10" stroke-width="3"/></svg>Node.js</button><button type="button" aria-pressed="false" aria-controls="stack-copy" style="--ink:#44df92" data-example="Your team can look up the customer, pickup time and booking status together when someone calls to make a change."><svg viewBox="-25 -25 50 50" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" aria-hidden="true"><path fill="currentColor" stroke="none" d="M0-23C3-15 13-11 10 5Q8 14 1 18L1 22H-1V18Q-11 11-10-1C-9-12-3-15 0-23"/><path d="M0-12V18" stroke="#064e39" stroke-width="1.3"/></svg>MongoDB</button><button type="button" aria-pressed="false" aria-controls="stack-copy" style="--ink:#ff7390" data-example="A new booking can trigger a staff alert, update a Google Sheet and schedule a reminder for pickup day."><svg viewBox="-25 -25 50 50" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" aria-hidden="true"><g stroke-width="2.8"><circle cx="-19" r="4"/><circle cx="-5" r="4"/><circle cx="7" cy="-10" r="4"/><circle cx="7" cy="10" r="4"/><circle cx="19" cy="-10" r="4"/><path d="M-15 0H-9M-1 0Q2 0 3-10M-1 0Q2 0 3 10M11-10H15"/></g></svg>n8n</button><button type="button" aria-pressed="false" aria-controls="stack-copy" style="--ink:#56e69c" data-example="Customers who opt in can receive their confirmation, pickup location and reminder in the same conversation."><svg viewBox="-25 -25 50 50" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" aria-hidden="true"><path d="M-16 10A19 19 0 1 1-9 16L-20 19Z"/><path fill="currentColor" stroke="none" d="M-10-9Q-8-13-6-10L-3-4L-6-1Q-4 4 2 6L5 2L11 5Q12 11 5 11Q-6 10-11-4Q-12-7-10-9"/></svg>WhatsApp</button><button type="button" aria-pressed="false" aria-controls="stack-copy" style="--ink:#e8eafa" data-example="You can try a new booking form on a preview link before it goes live on your website."><svg viewBox="-25 -25 50 50" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" aria-hidden="true"><path stroke="none" fill="currentColor" d="M0-18L21 17H-21Z"/></svg>Vercel</button></div><div id="stack-copy" aria-live="polite" aria-atomic="true"><b>React</b><p>A customer picks Saturday on your website. The calendar updates available times without reloading the page.</p></div></section><section class="journey"><div>'+title('Interactive example','A booking after hours')+p('It’s 9 pm. A rider wants a scooter for Saturday. Follow the enquiry from the first message to your team’s dashboard.')+demos+'</div><div class="chat"><div class="chathead">'+glyph(paths[1])+' Rental assistant <small>Demo</small></div><div id="messages" aria-live="polite"><p>Hi! Can I get a scooter on Saturday?</p><p>What time would you like to pick it up?</p></div><div id="choices" hidden><button>9 am</button><button>2 pm</button><button>6 pm</button></div><noscript>Choose a time in the CRM demo or contact us for a walkthrough.</noscript></div></section>'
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
pages['ai-automation'][2]=`<section class="autohero">
<div class="intro">
<small><em></em>AI &amp; automation</small>
<h1>Your business,<br><span>on call 24/7.</span></h1>
<p>Answer WhatsApp messages, check availability and collect booking requests while your team is away.</p>
<div class="actions"><a class="btn" href="contact.html?service=AI%20%26%20automation">Book a free call ↗</a><a href="#options">Explore services ↓</a></div>
</div>
<div class="assistant" role="group" aria-label="Interactive automation example">
<div class="types" role="group" aria-label="Choose a business example"><button type="button" aria-pressed="true">Bike rental</button><button type="button" aria-pressed="false">Clinic</button><button type="button" aria-pressed="false">Restaurant</button></div>
<svg viewBox="0 0 560 334" class="bot" aria-hidden="true">
<defs>
 ${brandInk}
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
 <g transform="translate(280 244) scale(.161) translate(-330.5 -320)">${chestMark}</g>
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
</g></g></svg>
<div class="explain">
<div class="status"><b>01 / 04 · Enquiry</b><span>Demo · 11:42 pm</span></div>
<p id="narration">A rider asks on WhatsApp, “Can I get a scooter tomorrow from 9 am to 6 pm?”</p>
<div class="controls"><button type="button" id="playback" aria-label="Pause demo">Ⅱ</button><button type="button" class="step" aria-label="Step 1, Enquiry" aria-pressed="true"></button><button type="button" class="step" aria-label="Step 2, Reply" aria-pressed="false"></button><button type="button" class="step" aria-label="Step 3, Availability" aria-pressed="false"></button><button type="button" class="step" aria-label="Step 4, Handoff" aria-pressed="false"></button><button type="button" id="advance" aria-label="Next step">→</button></div>
</div></div></section>
<dialog id="welcome" aria-labelledby="ask">
 <form method="dialog" autocomplete="off">
  <label id="ask" for="visitor">Hi! What should I call you?</label>
  <p>I’ll show you how each service works for your business.</p>
  <input id="visitor" placeholder="Your first name" maxlength="28" autocomplete="off" autofocus>
  <div><button type="button" id="skip">Skip</button><button type="submit">Start tour →</button></div>
 </form>
 <svg viewBox="150 0 260 304" aria-hidden="true"><use href="#alpha-guide"/></svg>
</dialog>
<svg class="flying" viewBox="152 0 256 304" aria-hidden="true" style="visibility:hidden"><use href="#alpha-guide"/></svg>
<section id="options"><small>Automation services</small><h2>What would you like to automate?</h2>
<div class="tour">
<div class="guide" hidden>
 <div class="landing" aria-hidden="true"></div>
 <div class="speech"><div><b></b><span></span></div><p></p></div>
</div>
<div class="grid"><article id="item0" data-tip="I can answer “What’s the deposit?” from your rate sheet, even at midnight."><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4H21V17H10L4 21V17H3ZM8 9H16M8 12H12"/></svg><h3>WhatsApp AI chatbot</h3><p>Answer common questions and route exceptions to staff.</p><a class="" href="contact.html?service=WhatsApp%20AI%20chatbot">Request a quote →</a></article><article id="item1" data-tip="I check the requested dates and offer open times before asking your team to confirm."><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5H21V21H3ZM3 10H21M7 3V7M17 3V7M9 15L11 17L16 13"/></svg><h3>Booking automation</h3><p>Collect dates and check a shared calendar before offering a slot.</p><a class="" href="contact.html?service=Booking%20automation">Request a quote →</a></article><article id="item2" data-tip="I save the caller’s details and flag the enquiry if nobody calls back."><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21V18Q3 13 10 13T17 18V21M10 3A4 4 0 1 0 10 11A4 4 0 1 0 10 3M20 7V13M17 10H23"/></svg><h3>Lead management</h3><p>Assign incoming enquiries and flag overdue callbacks.</p><a class="" href="contact.html?service=Lead%20management">Request a quote →</a></article><article id="item3" data-tip="I send a breakdown report straight to your team and keep routine questions in chat."><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 15V11A9 9 0 0 1 21 11V17Q21 21 13 21M3 11H7V17H3ZM21 11H17V17H21"/></svg><h3>Customer support</h3><p>Group requests by urgency and track resolution.</p><a class="" href="contact.html?service=Customer%20support">Request a quote →</a></article><article id="item4" data-tip="I can turn one form submission into a spreadsheet entry and a staff alert."><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3H9V10H2ZM15 14H22V21H15ZM9 6H18V14M15 18H6V10"/></svg><h3>Custom workflows</h3><p>Connect your forms, spreadsheets and business apps with n8n.</p><a class="" href="contact.html?service=Custom%20workflows">Request a quote →</a></article><article id="item5" data-tip="With permission, I send a pickup reminder and stop it if the booking is cancelled."><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5H22V19H2ZM2 5L12 13L22 5"/></svg><h3>Email follow-ups</h3><p>Send opted-in reminders based on a customer’s last action.</p><a class="" href="contact.html?service=Email%20follow-ups">Request a quote →</a></article>
<div class="tour-end"><h3>Ready to plan your automation?</h3><div><a href="pricing.html">Explore pricing →</a><a href="#item0">Replay tour ↑</a></div></div>
</div></div></section>
<section class="handoff"><div><small>Human oversight</small><h2>You decide what runs automatically.</h2></div>
<div><h3>What the assistant handles</h3><p>It answers from your approved information, checks your connected calendar and records each request in your CRM or spreadsheet.</p>
<h3>When your team steps in</h3><p>If a price changes, a slot is uncertain or someone asks for a person, the assistant can flag the conversation for staff. A pending request stays pending until someone approves it.</p></div></section>
<section class="answers"><h2>Before you connect</h2>
<details><summary>Can I keep using my current tools?</summary><p>We check how your website, WhatsApp account and booking tools exchange information. If you manage bookings in Google Sheets, we can start there.</p></details>
<details><summary>How do we avoid incorrect confirmations?</summary><p>We test unavailable dates, incomplete messages and overlapping requests before launch. You can require staff approval for every booking.</p></details>
<details><summary>What does 24/7 cover?</summary><p>Automated replies and connected workflows can run after hours with always-on hosting and working integrations. Staff callbacks follow your business hours. We discuss hosting and messaging fees before setup.</p></details></section>`
const files={}
for(const [s,[t,d,b]] of Object.entries(pages))files[s+'.html']='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+t+' | AlphaDevs</title><meta name="description" content="'+d+'"><link rel="canonical" href="https://alphadevs.in/'+(s==='index'?'':s+'.html')+'"><link rel="icon" href="images/AlphaDev_logo.png"><link rel="stylesheet" href="agency.css"><script defer src="agency.js"></script>'+(s==='ai-automation'?'<link rel="stylesheet" href="ai-automation.css"><script defer src="ai-automation.js"></script>':s==='about'?'<link rel="stylesheet" href="about.css"><script defer src="about.js"></script>':s==='index'?'<link rel="stylesheet" href="home.css"><script defer src="home.js"></script>':'')+'</head><body>'+nav+'<main>'+b+'<aside>'+title('Get in touch','What would you like to build?')+btn('contact','Discuss your project')+'</aside></main>'+foot+'</body></html>'
files['sitemap.xml']='<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...Object.keys(files),...slugs.map(x=>'projects/'+x+'.html')].map(x=>'<url><loc>https://alphadevs.in/'+(x==='index.html'?'':x)+'</loc></url>').join('')+'</urlset>'
for(const [name,html] of Object.entries(files))require('node:fs').writeFileSync(name,html)