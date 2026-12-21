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
const callHero=`<section class="crm-top"><div class="pitch">
<small><em></em>AI calling</small>
<h1>Meet your<br><span>AI caller.</span></h1>
<p>Your AI assistant calls customers who request a callback, asks about their booking and sends the details to your team.</p>
<div class="row"><a class="btn" href="#simulation">Try a call ↓</a><a href="crm.html">Open CRM ↗</a></div></div>
<div class="film" data-step="0" role="group" aria-label="A scooter enquiry becomes a pickup request">
<svg class="story" viewBox="0 0 680 425" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
<defs>
<linearGradient id="coat" x2=".8" y2="1"><stop stop-color="#38f3fc"/><stop offset=".6" stop-color="#078bd4"/><stop offset="1" stop-color="#1446aa"/></linearGradient>
<linearGradient id="suit" x2=".8" y2="1"><stop stop-color="#c799ff"/><stop offset=".6" stop-color="#7c53e9"/><stop offset="1" stop-color="#47279c"/></linearGradient>
<linearGradient id="hair" x2=".8" y2="1"><stop stop-color="#393165"/><stop offset="1" stop-color="#110f2f"/></linearGradient>
<linearGradient id="skin" x2=".3" y2="1"><stop stop-color="#ffd5a4"/><stop offset="1" stop-color="#e78960"/></linearGradient>
<linearGradient id="screen" x2=".7" y2="1"><stop stop-color="#203f6d"/><stop offset="1" stop-color="#101635"/></linearGradient>
<linearGradient id="rim"><stop stop-color="#5bf7ff"/><stop offset="1" stop-color="#a282ff"/></linearGradient>
<g id="spark"><path d="M0-10Q1 0 9 0Q0 1 0 10Q-1 0-9 0Q0-1 0-10" fill="#a5fcff"/></g>
<g id="face">
<path fill="#bc674a" d="M-26 2h42v47q-20 12-42-4Z"/>
<path fill="url(#skin)" d="M-50-24Q-46-82 16-69Q51-64 49-17L56 0 49 5Q49 39 24 42Q-17 43-36 19Z"/>
<path d="M-9-20q7-5 16-3m25-1q6-2 11 2" stroke="#352044" stroke-width="5"/>
<g fill="#291834" class="blink"><ellipse cx="2" cy="-8" rx="3.8" ry="5.6"/><ellipse cx="39" cy="-8" rx="3.8" ry="5.6"/></g>
<path d="M23-6l3 9-5 1" stroke="#cb694d" stroke-width="2"/>
<path fill="white" d="M10 14q12 4 24-1-9 18-24 1"/>
<ellipse cx="-10" cy="6" rx="8" ry="4" fill="#f48668"/>
<circle cx="-39" cy="-1" r="12" fill="#f3ac82"/>
</g>
</defs>
<g opacity=".42" stroke="#6d91d8"><circle cx="340" cy="212" r="197" stroke-dasharray="2 9"/><circle cx="340" cy="212" r="169" opacity=".45"/></g>
<path d="M26 387H654" stroke="url(#rim)" stroke-width="2"/>
<g class="stars"><use href="#spark" x="69" y="129"/><use href="#spark" x="584" y="60"/><use href="#spark" x="228" y="51"/><use href="#spark" x="627" y="260"/></g>
<g class="device">
<rect x="232" y="46" width="216" height="339" rx="38" fill="#0b102b" stroke="url(#rim)" stroke-width="3"/>
<rect x="241" y="55" width="198" height="320" rx="31" fill="url(#screen)"/>
<path d="M317 70h46" stroke="#0b102b" stroke-width="10"/>
<g transform="translate(51 28) scale(.82)"><path d="M275 315H405" stroke="#526996" stroke-width="5"/><g fill="#526996"><circle cx="275" cy="315" r="10"/><circle cx="340" cy="315" r="10"/><circle cx="405" cy="315" r="10"/></g><circle class="marker" cx="275" cy="315" r="13" fill="#6cf4ea" stroke="white" stroke-width="3"/></g>
<path d="M314 359h52" stroke="#c1d5fd" stroke-width="4"/>
<g class="frame f0">
<path d="M278 115h124q26 0 26 26v74q0 27-27 27h-90l-41 26 5-27q-23-4-23-26v-74q0-26 26-26" fill="#6cf4ea"/>
<g stroke="#08365b" stroke-width="8"><circle cx="299" cy="202" r="15"/><circle cx="382" cy="202" r="15"/><path d="M286 181h32l11 20h15q21-8 20-35l-5-15h-13m18 15 18 36m-93-33h30"/></g>
<text x="384" y="162" font-family="Arial" font-weight="bold" font-size="34" fill="#08365b">?</text></g>
<g class="frame f1"><g class="ring" stroke="#b3a0ff" stroke-width="4"><circle cx="340" cy="189" r="90"/><circle cx="340" cy="189" r="76"/></g><circle cx="340" cy="189" r="64" fill="#875cf6"/>
<path fill="#fff" d="M300 158q-2 56 68 72q11 0 14-19l-24-13-11 10q-19-10-25-25l10-9-12-25q-20 0-20 9"/>
<path d="M345 167q14 3 17 17m-16-32q26 3 31 31" stroke="#fff" stroke-width="5"/></g>
<g class="frame f2"><rect x="272" y="122" width="136" height="135" rx="20" fill="#effaff"/><path d="M272 162v-20q0-20 20-20h96q20 0 20 20v20" fill="#23cdb0"/><path d="M301 111v24m78-24v24" stroke="white" stroke-width="11"/><path class="tick" d="M307 206l22 21 44-45" stroke="#008871" stroke-width="13"/><use href="#spark" x="410" y="99"/><use href="#spark" x="269" y="275"/></g>
</g>
<path d="M219 249Q290 281 454 251" stroke="#8ceeff" stroke-width="3" stroke-dasharray="4 10" class="trail"/>
<g transform="translate(125 218)">
<path d="M-77 119Q-88 104-71 28Q-66-91 6-88Q58-87 60-34L42 89Z" fill="url(#hair)" stroke="#6e82bd" stroke-width="2"/>
<path d="M-24 41H16L56 65 76 169H-85Q-88 57-24 41" fill="url(#coat)"/>
<use href="#face"/>
<path d="M-54 0Q-80-59-25-79Q52-103 57-38Q16-37-4-61Q-15-30-32-14L-34 32Q-65 20-54 0" fill="url(#hair)"/>
<circle cx="-39" cy="10" r="5" fill="#ffda78"/>
<path d="M-33 42Q-4 75 21 45" stroke="#74ffff" stroke-width="7"/>
<g class="mobile"><g transform="rotate(14 96 65)"><rect x="73" y="23" width="46" height="82" rx="9" fill="#161934" stroke="#73deff" stroke-width="3"/><circle cx="105" cy="35" r="5" fill="#7584ce"/></g>
<path d="M57 107l3-38q6-6 12 3l4 17 28-18q14-6 10 8l-11 29-30 21Z" fill="url(#skin)"/></g>
<path d="M-48 101L1 142 63 113" stroke="url(#coat)" stroke-width="49"/>
<path d="M-50 90L0 120 51 97" stroke="#5ae7fa" stroke-width="3"/>
</g>
<g transform="translate(543 213)">
<defs><linearGradient id="shell" x2=".45" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#c8e6ff"/><stop offset="1" stop-color="#8291e2"/></linearGradient></defs>
<path fill="url(#suit)" stroke="#928aff" stroke-width="3" d="M-67 172l8-83q2-36 57-36h30q46 2 53 56l8 63Z"/>
<path fill="url(#shell)" d="M-43 77q50 16 98-2l-10 66h-81Z"/>
<rect x="-22" y="33" width="48" height="39" rx="12" fill="#162961" stroke="#729cdb" stroke-width="4"/>
<g class="robo">
<path d="M20-79l11-31" stroke="#a0cdff" stroke-width="6"/><circle cx="32" cy="-111" r="9" fill="#4cfaf4" stroke="#3b76cb" stroke-width="3"/>
<rect x="-89" y="-42" width="27" height="62" rx="13" fill="#8771ef"/>
<rect x="-80" y="-82" width="154" height="133" rx="50" fill="url(#shell)" stroke="#b8dcff" stroke-width="3"/>
<rect x="-75" y="-62" width="132" height="90" rx="35" fill="#0a1c44" stroke="#6899dc" stroke-width="4"/>
<g transform="translate(-14 -15)" fill="#58faff"><g class="blink"><rect x="-37" y="-15" width="14" height="29" rx="7"/><rect x="20" y="-15" width="14" height="29" rx="7"/></g></g>
<path class="smile" d="M-27 6q12 11 24 0" stroke="#59faff" stroke-width="4"/>
<path d="M-66-62Q-28-121 48-73Q75-51 75-17" stroke="#8076fc" stroke-width="10"/>
<rect x="58" y="-44" width="32" height="64" rx="15" fill="#4836a4" stroke="#afaaff" stroke-width="5"/>
<path d="M74-26v27" stroke="#73ffff" stroke-width="5"/>
<path d="M76 16q0 26-65 15" stroke="#405294" stroke-width="6"/><rect x="-1" y="24" width="26" height="12" rx="6" fill="#09cce2"/>
</g>
<g transform="rotate(16 81 104)"><rect x="61" y="74" width="43" height="81" rx="20" fill="url(#shell)"/><circle cx="83" cy="102" r="12" fill="#5443bf"/><circle cx="83" cy="102" r="6" fill="#4ffafa"/></g>
<rect x="7" y="146" width="85" height="27" rx="13" fill="url(#shell)"/></g><path d="M395 292h126l29 87H419Z" fill="url(#screen)" stroke="#96adff" stroke-width="3"/><path d="M419 381h163" stroke="#aabfff" stroke-width="10"/>
<g id="laptop-brand"><path d="M451 341h5l5-14 7 22 6-28 6 20h10" stroke="#56f4ff" stroke-width="4"/></g>
</svg>
<div class="timeline"><button aria-pressed="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16q2 0 2 2v10q0 2-2 2H9l-6 4v-4q-1 0-1-2V6q0-2 2-2ZM7 9h10M7 13h6"/></svg>Message</button><button aria-pressed="false"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4q0 15 16 17l2-5-6-3-2 3q-4-2-5-6l3-2-3-6Z"/></svg>Call back</button><button aria-pressed="false"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5"/></svg>Request</button><button id="pause" aria-label="Pause story">Ⅱ</button></div>
<div class="caption">Riya messages the shop about a scooter.</div></div></section>
`
pages.calling=['AI calling','Hear an AI assistant handle a sample rental call.',callHero.replace('#simulation','#sample').replace('Try a call','Hear a call')+'<section id="sample"><small>Voice demo</small><h2>Listen to a sample call</h2><p>Listen to a simulated rental enquiry using your device’s voice. Live calls require a phone provider, customer consent and calendar setup.</p><article><label>Language<select id="lang"><option value="en-IN">English</option><option value="hi-IN">Hindi</option><option value="te-IN">Telugu</option></select></label><p id="script"></p><button id="play">▶ Play sample</button> <button id="stop">Stop</button><output></output></article>'+btn('crm','Explore the CRM')+'</section>']
pages.crm=['CRM demo','Explore call analytics, lead management, contacts and meeting schedules in an interactive AlphaDevs CRM demo.',`<div class="hub"><div class="rail" id="rail"><div class="identity"><span>α</span><div>AlphaDevs CRM<sub>Call operations</sub></div></div><div id="apps" role="navigation" aria-label="CRM sections"></div><a class="user" href="login.html"><span>DU</span>Demo user ↗<sub>Client login</sub></a></div>
<div class="surface"><div class="notice"><button id="drawer" aria-controls="rail" aria-expanded="false">☰ Menu</button><span><b>Demo workspace</b> · Sample data only. Changes reset on reload. No real calls or messages.</span><button id="restart">↻ Reset</button></div>
<div class="headline"><div><h1 id="title"></h1><div id="intro"></div></div><div id="commands"></div></div>
<div id="content"></div><section class="workspace" hidden>
<div class="topline"><div><small><em></em>AlphaDevs CRM · Demo</small><h1>Sales pipeline</h1></div>
<div class="actions"><a href="login.html">Client login ↗</a><button id="reset">↻ Reset</button><button id="add">＋ Add lead</button></div></div>
<div class="stats" aria-label="Pipeline totals"><button aria-pressed="true"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M18 4q6 4 0 8m1 4q3 0 3 5"/></svg><span>All leads<b></b></span></button><button aria-pressed="false"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 4h16q2 0 2 2v10q0 2-2 2H9l-6 4v-4q-1 0-1-2V6q0-2 2-2ZM7 9h10M7 13h6"/></svg><span>New<b></b></span></button><button aria-pressed="false"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 4q0 15 16 17l2-5-6-3-2 3q-4-2-5-6l3-2-3-6Z"/></svg><span>Callback<b></b></span></button><button aria-pressed="false"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5"/></svg><span>Booked<b></b></span></button></div>
<div class="desk"><div class="tools"><div class="mode"><button aria-pressed="true">▥ Board</button><button aria-pressed="false">☰ List</button></div>
<input type="search" placeholder="Search leads" aria-label="Search leads" id="filter"><select id="channel" aria-label="Filter by source"><option value="">All sources</option><option>WhatsApp</option><option>Meta</option><option>Website</option></select></div>
<div id="board"></div><output id="status" role="status"></output></div>
<p class="hint">Open a lead to see its history. Drag a card or use its stage menu to move it. This demo resets on reload.</p>
<dialog id="entry" aria-labelledby="newtitle"><form id="lead"><h2 id="newtitle">Add a sample lead</h2><p>Use fictional details only.</p><label>Name<input name="person" maxlength="45" required pattern=".*\\S.*" autocomplete="off" placeholder="e.g. Aditi"></label><label>Source<select name="source"><option>WhatsApp</option><option>Meta</option><option>Website</option></select></label><div class="actions"><button type="button" class="close">Cancel</button><button>Add lead</button></div></form></dialog>
<dialog id="detail" aria-labelledby="customer"><button class="close" aria-label="Close details">×</button><h2 id="customer"></h2><p id="origin"></p><h3>Activity</h3><ol></ol><label>Move to<select id="change"><option value="0">New</option><option value="1">Callback</option><option value="2">Booked</option></select></label><button id="apply">Done</button></dialog>
</section></div></div><aside><small>Custom CRM</small><h2>Want this for your team?</h2><a class="btn" href="contact.html?service=Custom%20CRM">Discuss your CRM ↗</a> <a class="secondary" href="ai-calling-crm.html">See AI calling →</a></aside>`]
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
const nav='<header><div>'+logo+'<nav>'+link('index','Home')+link('about','About')+link('crm','CRM')+drop('Services',services.map(([t,,items])=>'<div>'+link(slug(t),t)+items.split('|').map((x,i)=>a(slug(t)+'.html#item'+i,x)).join('')+'</div>'))+drop('Solutions',industries.map(([t])=>link(slug(t),t)))+link('showcase','Showcase')+drop('More',['Pricing','Tools','Blog','AI calling','Login'].map((x,i)=>link(i===3?'calling':slug(x),x)))+'</nav>'+btn('contact','Let’s talk')+'<button id="menu" aria-label="Menu" aria-expanded="false">☰</button></div></header>'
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
pages.index=['Web development & AI automation in Hyderabad','Websites, WhatsApp automation and custom CRM for local businesses in Hyderabad.','<div class="opening"><div class="hero" id="hero"><div><small><em></em> Hyderabad, India</small><h1>Turn enquiries<br>into <strong>bookings.</strong></h1>'+p('We build websites, WhatsApp assistants and custom CRMs that help your team reply faster and follow up with every lead.')+btn('book-meeting','Book a free call')+link('crm','▷　Try CRM demo','secondary')+'</div>'+art+'</div>'+'<div class="flow">'+flow.map((x,i)=>'<div><b>0'+(i+1)+'</b> '+x+'</div>').join('')+'</div></div>'+problems+'<section id="services">'+title('Our services','What we build')+serviceGrid+'</section><section>'+title('From enquiry to booking','Who follows up after closing time?')+p('A rider asks about a scooter at 9 pm. Your WhatsApp assistant collects the dates and checks availability. In the morning, your team opens the CRM to find the request and confirm pickup.')+demos+'</section><section id="projects">'+title('Showcase','Selected work')+work+link('showcase','Read or leave a review →')+'</section><section>'+title('Solutions','Built around your business')+industryGrid+'</section><section id="faq">'+title('FAQ','Before we start')+[['Can I keep my existing website?','Yes. We can connect an existing enquiry form to WhatsApp or a CRM after reviewing your setup.'],['Do I need a CRM?','A shared sheet may work for a single owner. A CRM helps when several people handle callbacks.'],['What will it cost?','See our '+link('pricing','pricing guide')+' or request a quote for integrations.']].map(([q,r])=>'<details><summary>'+q+'</summary>'+p(r)+'</details>').join('')+'</section>']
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
const panel="<label>Sample lead<input required maxlength=\"45\" name=\"person\"></label><label>Source<select name=\"source\"><option>WhatsApp</option><option>Meta</option><option>Website</option></select></label><button>Add lead</button></form><label>Filter by name<input id=\"filter\"></label><div id=\"board\" class=\"grid\"></div>"
const preview=`<div class="welcome">
<a class="identity" href="index.html"><img src="images/AlphaDev_logo.png" width="46" height="46" alt=""><div>Alpha<span>Devs</span><small>Customer CRM</small></div></a>
<div class="message"><h2>Every enquiry, every call,<br><span>one shared view.</span></h2><p>Track new leads, plan callbacks and see which customers have booked.</p></div>
<svg class="sound" viewBox="0 0 800 240" aria-hidden="true" fill="none"><defs><linearGradient id="tone"><stop stop-color="#05e0ff"/><stop offset=".52" stop-color="#468dff"/><stop offset="1" stop-color="#b475ff"/></linearGradient></defs>
${Array.from({length:24},(_,i)=>'<path stroke="url(#tone)" stroke-width="1.3" d="M-15 '+(122+i*2)+' C215 '+(255-i*8)+' 235 '+(i*12-120)+' 434 125 S690 '+(325-i*16)+' 818 '+(66+i*4)+'"/>').join('')}</svg>
<div class="copyright">© AlphaDevs · Hyderabad, India</div></div>`
const demoCard=`<div class="demo-invite"><h3>Explore the CRM first</h3><p>Try the dashboard with sample leads. No login required, and no real calls are made.</p><a href="crm.html">Open demo CRM ↗</a></div>
<div class="legal"><a href="index.html">AlphaDevs home</a> · <a href="privacy.html">Privacy &amp; terms</a></div>`
const support='<a class="support" href="https://wa.me/916300003773?text=Hello%20AlphaDevs%2C%20I%20would%20like%20to%20request%20CRM%20access." target="_blank" rel="noopener noreferrer">Request client access ↗</a>'
const credentials=signup=>`<form id="credentials" method="post">
${signup?'<label>Your name<input name="person" autocomplete="name" required maxlength="50" placeholder="Full name"></label><label>Business name<input name="business" autocomplete="organization" required maxlength="75" placeholder="Business or team"></label>':''}
<label>Work email<input type="email" name="email" required maxlength="254" autocomplete="username" placeholder="you@example.com"></label>
<label for="password">Password</label><div class="field"><input id="password" name="password" type="password" autocomplete="${signup?'new-password':'current-password'}" minlength="12" maxlength="128" required placeholder="${signup?'At least 12 characters':'Your password'}"><button type="button" class="reveal" aria-pressed="false">Show</button></div>
<output role="status"></output><button class="primary" type="submit" disabled>${signup?'Create account':'Sign in'}</button></form>`
pages.login=['CRM login','Sign in to your AlphaDevs CRM account.',`<section id="gate">${preview}<div class="sheet">
<h1>Sign in</h1><p>Open your AlphaDevs CRM workspace.</p>
<details id="legacy"><summary><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 12a6 6 0 1 0-3-3l-9 9v4h4v-3h3v-3z"/><circle cx="17" cy="7" r="1"/></svg>Continue with a workspace key</summary>
<form id="access" method="post"><label for="token">Workspace key</label><div class="field"><input id="token" name="token" type="password" required maxlength="128" autocomplete="current-password" placeholder="Paste your access key"><button id="reveal" class="reveal" type="button" aria-pressed="false">Show</button></div>
<output role="status"></output><button type="submit" class="primary" disabled>Log in →</button></form>
${support}</details><div class="divide">or use email</div>
${credentials(false)}
<div class="note">New to AlphaDevs? <a href="register.html">Create an account</a></div>
${demoCard}</div></section>
<section id="private" hidden><div class="bar"><small>AlphaDevs CRM</small><button id="logout" type="button">Sign out</button></div><h1 id="workspace-name">My lead board</h1><p id="owner"></p><output id="status" role="status"></output><div id="panel"><form id="lead">${panel.replace('Sample lead','Lead name')}</div></section>`]

pages.register=['Create a CRM account','Create your own private lead board for your business.',`<section id="gate">${preview}<div class="sheet">
<h1>Create your account.</h1><p>Set up a private lead board for your business.</p>
${credentials(true)}
<div class="note">Already registered? <a href="login.html">Log in</a></div>
<div class="fine">Preview · Use sample leads only. Email verification and password recovery aren’t available yet.</div>${demoCard}</div></section>`]

pages['ai-automation'][2]=`<section class="autohero">
<div class="intro">
<small><em></em>AI &amp; automation</small>
<h1>Your business,<br><span>on call 24/7.</span></h1>
<p>Answer WhatsApp messages, check availability and collect booking requests while your team is away.</p>
<div class="actions"><a class="btn" href="book-meeting.html?service=AI%20%26%20automation">Book a free call ↗</a><a href="#options">Explore services ↓</a></div>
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
pages['web-development'][2]=`<div class="studio">
<div class="lead"><small><em></em> Web development</small><h1>From code to<br><span>customers.</span></h1>
<p>We build websites and apps that help people find your business, book a service or place an order.</p>
<div class="web-links"><a class="btn" href="book-meeting.html?service=Web%20development">Book a free call ↗</a><a href="showcase.html">See our work →</a></div>
<a class="scroll-link" href="#item0">↓ &nbsp; Explore all eight services</a></div>
<div class="stage" aria-label="Interactive design previews" role="group">
<div class="hardware" aria-hidden="true"><div class="laptop"><div class="display">
<svg class="mock current" viewBox="0 0 800 480" font-family="Arial,sans-serif"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#285793"/><stop offset=".44" stop-color="#85cfef"/><stop offset=".66" stop-color="#ffcc96"/><stop offset="1" stop-color="#326197"/></linearGradient><linearGradient id="shade"><stop stop-color="#06162e" stop-opacity=".85"/><stop offset=".9" stop-color="#10253d" stop-opacity="0"/></linearGradient><linearGradient id="water" x2=".15" y2="1"><stop stop-color="#f2c4a0"/><stop offset=".36" stop-color="#60aac4"/><stop offset="1" stop-color="#123865"/></linearGradient></defs>
<path fill="url(#sky)" d="M0 0H800V480H0Z"/><circle cx="557" cy="182" r="76" fill="#fff3cf" opacity=".22"/><circle cx="557" cy="182" r="57" fill="#fff7d9"/>
<path fill="#6b8eae" d="M0 248L168 90L275 185L331 154L403 206L475 144L517 193L534 188L586 243L720 113L800 190V365H0Z"/>
<path fill="#e5f5ff" d="M412 198L475 144L517 193L491 180L480 184L473 164L464 185L449 179Z"/>
<path fill="#355678" d="M245 335L382 209L472 263L542 235L574 249L618 182L629 181L690 88L728 142L750 136L800 197V370Z"/>
<path fill="#bbd9e9" d="M573 249L618 182L629 181L690 88L728 142L750 136L800 197L745 150L718 170L691 112L673 178L664 164L639 209L630 195Z"/>
<path fill="#1d3e60" d="M690 113L714 167L677 229L698 161ZM800 188L750 155L716 213L725 238L595 320H800Z"/>
<path fill="url(#water)" d="M0 313H800V480H0Z"/>
<path stroke="#fce6bf" opacity=".48" d="M510 315h20"/><path stroke="#fce6bf" opacity=".48" d="M545 319h39"/><path stroke="#fce6bf" opacity=".48" d="M500 323h58"/><path stroke="#fce6bf" opacity=".48" d="M478 327h77"/><path stroke="#fce6bf" opacity=".48" d="M529 331h96"/><path stroke="#fce6bf" opacity=".48" d="M536 335h35"/><path stroke="#fce6bf" opacity=".48" d="M483 339h54"/><path stroke="#fce6bf" opacity=".48" d="M492 343h73"/><path stroke="#fce6bf" opacity=".48" d="M542 347h92"/><path stroke="#fce6bf" opacity=".48" d="M519 351h31"/><path stroke="#fce6bf" opacity=".48" d="M475 355h50"/><path stroke="#fce6bf" opacity=".48" d="M511 359h69"/><path stroke="#fce6bf" opacity=".48" d="M544 363h88"/><path stroke="#fce6bf" opacity=".48" d="M499 367h27"/><path stroke="#fce6bf" opacity=".48" d="M479 371h46"/><path stroke="#fce6bf" opacity=".48" d="M530 375h65"/><path stroke="#fce6bf" opacity=".48" d="M535 379h84"/><path stroke="#fce6bf" opacity=".48" d="M482 383h23"/><path stroke="#fce6bf" opacity=".48" d="M493 387h42"/><path stroke="#fce6bf" opacity=".48" d="M543 391h61"/><path stroke="#fce6bf" opacity=".48" d="M518 395h80"/><path stroke="#fce6bf" opacity=".48" d="M475 399h99"/><path stroke="#fce6bf" opacity=".48" d="M512 403h38"/><path stroke="#fce6bf" opacity=".48" d="M544 407h57"/><path stroke="#fce6bf" opacity=".48" d="M498 411h76"/><path stroke="#fce6bf" opacity=".48" d="M479 415h95"/><path stroke="#fce6bf" opacity=".48" d="M531 419h34"/><path stroke="#fce6bf" opacity=".48" d="M534 423h53"/><path stroke="#fce6bf" opacity=".48" d="M482 427h72"/><path stroke="#fce6bf" opacity=".48" d="M494 431h91"/><path stroke="#fce6bf" opacity=".48" d="M543 435h30"/><path stroke="#fce6bf" opacity=".48" d="M516 439h49"/><path stroke="#fce6bf" opacity=".48" d="M475 443h68"/><path stroke="#fce6bf" opacity=".48" d="M514 447h87"/><path stroke="#fce6bf" opacity=".48" d="M544 451h26"/><path stroke="#fce6bf" opacity=".48" d="M496 455h45"/>
<path d="M0 280L270 228L507 318L0 407ZM800 221L600 315L800 344ZM800 385L605 420L465 480H800Z" fill="#09293f"/>
<path fill="#09293f" d="M615 312l5 -12 6 12Z"/><path fill="#09293f" d="M619 309l5 -29 6 29Z"/><path fill="#09293f" d="M624 307l5 -46 6 46Z"/><path fill="#09293f" d="M628 305l5 -21 6 21Z"/><path fill="#09293f" d="M633 303l5 -38 6 38Z"/><path fill="#09293f" d="M638 301l5 -13 6 13Z"/><path fill="#09293f" d="M642 299l5 -30 6 30Z"/><path fill="#09293f" d="M647 297l5 -47 6 47Z"/><path fill="#09293f" d="M651 295l5 -22 6 22Z"/><path fill="#09293f" d="M656 293l5 -39 6 39Z"/><path fill="#09293f" d="M661 291l5 -14 6 14Z"/><path fill="#09293f" d="M665 289l5 -31 6 31Z"/><path fill="#09293f" d="M670 287l5 -48 6 48Z"/><path fill="#09293f" d="M674 285l5 -23 6 23Z"/><path fill="#09293f" d="M679 283l5 -40 6 40Z"/><path fill="#09293f" d="M684 280l5 -15 6 15Z"/><path fill="#09293f" d="M688 278l5 -32 6 32Z"/><path fill="#09293f" d="M693 276l5 -49 6 49Z"/><path fill="#09293f" d="M697 274l5 -24 6 24Z"/><path fill="#09293f" d="M702 272l5 -41 6 41Z"/><path fill="#09293f" d="M707 270l5 -16 6 16Z"/><path fill="#09293f" d="M711 268l5 -33 6 33Z"/><path fill="#09293f" d="M716 266l5 -50 6 50Z"/><path fill="#09293f" d="M720 264l5 -25 6 25Z"/><path fill="#09293f" d="M725 262l5 -42 6 42Z"/><path fill="#09293f" d="M730 260l5 -17 6 17Z"/><path fill="#09293f" d="M734 258l5 -34 6 34Z"/><path fill="#09293f" d="M739 256l5 -51 6 51Z"/><path fill="#09293f" d="M743 254l5 -26 6 26Z"/><path fill="#09293f" d="M748 251l5 -43 6 43Z"/><path fill="#09293f" d="M753 249l5 -18 6 18Z"/><path fill="#09293f" d="M757 247l5 -35 6 35Z"/><path fill="#09293f" d="M762 245l5 -52 6 52Z"/><path fill="#09293f" d="M766 243l5 -27 6 27Z"/><path fill="#09293f" d="M771 241l5 -44 6 44Z"/><path fill="#09293f" d="M776 239l5 -19 6 19Z"/><path fill="#09293f" d="M780 237l5 -36 6 36Z"/><path fill="#09293f" d="M785 235l5 -53 6 53Z"/><path fill="#09293f" d="M789 233l5 -28 6 28Z"/><path fill="#09293f" d="M794 231l5 -45 6 45Z"/><path fill="#09293f" d="M799 229l5 -20 6 20Z"/><path fill="#09293f" d="M803 227l5 -37 6 37Z"/><path fill="#09293f" d="M808 225l5 -12 6 12Z"/>
<path fill="url(#shade)" d="M0 0H800V480H0Z"/>
<g fill="white"><path d="M42 47L56 22L70 47H63L56 35L49 47Z"/><text x="79" y="43" font-weight="bold" letter-spacing="3" font-size="19">ROAM</text><text x="506" y="43" font-size="16">Trips　　　 About　　　 Contact ↗</text>
<text x="43" y="156" font-size="14" letter-spacing="4">HIMALAYAN TREKS</text>
<text x="40" y="231" font-size="77" letter-spacing="-3" font-family="Georgia,serif">Beyond the</text><text x="40" y="306" font-size="77" letter-spacing="-3" font-family="Georgia,serif">ordinary.</text>
<rect x="42" y="346" width="171" height="46" rx="23"/><text x="63" y="375" fill="#0a273a" font-size="17" font-weight="bold">Explore trips　↗</text>
<text x="665" y="447" font-size="16">01　─　04</text></g></svg>
<svg class="mock" viewBox="0 0 800 480" font-family="Arial,sans-serif"><rect x="0" y="0" width="800" height="480" rx="0" fill="#f6f3ec"/><text x="34" y="53" font-size="32" font-weight="800" fill="#112039">FORMA.</text><text x="515" y="49" font-size="17" font-weight="500" fill="#122339">Shop       Collections       Bag (1)</text><text x="34" y="130" font-size="42" font-weight="700" fill="#112039">The lighting edit</text><g transform="translate(34 162)"><rect x="0" y="0" width="232" height="225" rx="12" fill="#e1ddd3"/><ellipse cx="116" cy="196" rx="62" ry="7" fill="#0001"/><path d="M116 84V185M83 189H149" stroke="#383639" stroke-width="10"/><path d="M38 102A78 70 0 0 1 194 102Z" fill="#be4a28"/><text x="0" y="261" font-size="22" font-weight="700" fill="#112039">Dome</text><text x="147" y="261" font-size="18" font-weight="500" fill="#122339">₹2,199</text></g><g transform="translate(284 162)"><rect x="0" y="0" width="232" height="225" rx="12" fill="#cedbd5"/><ellipse cx="116" cy="196" rx="62" ry="7" fill="#0001"/><path d="M116 84V185M83 189H149" stroke="#383639" stroke-width="10"/><path d="M68 62Q116 -2 164 62V116H68Z" fill="#213f38"/><text x="0" y="261" font-size="22" font-weight="700" fill="#112039">Arc</text><text x="147" y="261" font-size="18" font-weight="500" fill="#122339">₹3,499</text></g><g transform="translate(534 162)"><rect x="0" y="0" width="232" height="225" rx="12" fill="#ddd0bf"/><ellipse cx="116" cy="196" rx="62" ry="7" fill="#0001"/><path d="M116 84V185M83 189H149" stroke="#383639" stroke-width="10"/><path d="M44 117L102 29H130L188 117Z" fill="#f9f4dd"/><text x="0" y="261" font-size="22" font-weight="700" fill="#112039">Cone</text><text x="147" y="261" font-size="18" font-weight="500" fill="#122339">₹2,799</text></g></svg>
<svg class="mock" viewBox="0 0 800 480" font-family="Arial,sans-serif"><rect x="0" y="0" width="800" height="480" rx="0" fill="#f2f5ff"/><rect x="0" y="0" width="188" height="480" rx="0" fill="#1a2040"/><text x="20" y="51" font-size="21" font-weight="700" fill="#fff">◆  Workspace</text><rect x="12" y="92" width="162" height="45" rx="12" fill="#414d9e"/><text x="26" y="122" font-size="19" font-weight="500" fill="#fff">My projects</text><text x="26" y="187" font-size="19" font-weight="500" fill="#fff">Files</text><text x="26" y="252" font-size="19" font-weight="500" fill="#fff">Messages</text><text x="26" y="317" font-size="19" font-weight="500" fill="#fff">Settings</text><text x="224" y="63" font-size="33" font-weight="700" fill="#112039">Website redesign</text><text x="224" y="107" font-size="20" font-weight="500" fill="#57667f">Your project is in review</text><rect x="224" y="140" width="535" height="12" rx="12" fill="#dae0ed"/><rect x="224" y="140" width="365" height="12" rx="12" fill="#5555ff"/><rect x="224" y="185" width="535" height="54" rx="12" fill="#fff"/><text x="244" y="220" font-size="20" font-weight="600" fill="#112039">Project brief</text><text x="610" y="220" font-size="18" font-weight="500" fill="#087e68">Approved</text><rect x="224" y="251" width="535" height="54" rx="12" fill="#fff"/><text x="244" y="286" font-size="20" font-weight="600" fill="#112039">Homepage design</text><text x="610" y="286" font-size="18" font-weight="500" fill="#087e68">Approved</text><rect x="224" y="317" width="535" height="54" rx="12" fill="#fff"/><text x="244" y="352" font-size="20" font-weight="600" fill="#112039">Mobile layout</text><text x="610" y="352" font-size="18" font-weight="500" fill="#5a48be">Review →</text><rect x="224" y="383" width="535" height="54" rx="12" fill="#fff"/><text x="244" y="418" font-size="20" font-weight="600" fill="#112039">Launch</text><text x="610" y="418" font-size="18" font-weight="500" fill="#5a48be">Upcoming</text></svg>
<svg class="mock" viewBox="0 0 800 480" font-family="Arial,sans-serif"><rect x="0" y="0" width="800" height="480" rx="0" fill="#0c172c"/><text x="36" y="56" font-size="30" font-weight="700" fill="#fff">Store overview</text><text x="628" y="54" font-size="18" font-weight="500" fill="#60eaff">Last 7 days</text><rect x="34" y="92" width="233" height="102" rx="12" fill="#1a2947"/><text x="53" y="124" font-size="17" font-weight="500" fill="#a7badd">Orders</text><text x="53" y="169" font-size="32" font-weight="700" fill="#fff">128</text><rect x="284" y="92" width="233" height="102" rx="12" fill="#1a2947"/><text x="303" y="124" font-size="17" font-weight="500" fill="#a7badd">Sales</text><text x="303" y="169" font-size="32" font-weight="700" fill="#fff">₹84,210</text><rect x="534" y="92" width="233" height="102" rx="12" fill="#1a2947"/><text x="553" y="124" font-size="17" font-weight="500" fill="#a7badd">To dispatch</text><text x="553" y="169" font-size="32" font-weight="700" fill="#fff">14</text><text x="36" y="250" font-size="22" font-weight="600" fill="#fff">Daily orders</text><rect x="45" y="352.2" width="78" height="70.80000000000001" rx="7" fill="#6366eb"/><text x="65" y="454" font-size="16" font-weight="500" fill="#fff">Mon</text><rect x="149" y="328.6" width="78" height="94.4" rx="7" fill="#6366eb"/><text x="169" y="454" font-size="16" font-weight="500" fill="#fff">Tue</text><rect x="253" y="334.5" width="78" height="88.5" rx="7" fill="#6366eb"/><text x="273" y="454" font-size="16" font-weight="500" fill="#fff">Wed</text><rect x="357" y="293.2" width="78" height="129.8" rx="7" fill="#6366eb"/><text x="377" y="454" font-size="16" font-weight="500" fill="#fff">Thu</text><rect x="461" y="310.9" width="78" height="112.10000000000001" rx="7" fill="#6366eb"/><text x="481" y="454" font-size="16" font-weight="500" fill="#fff">Fri</text><rect x="565" y="316.8" width="78" height="106.2" rx="7" fill="#6366eb"/><text x="585" y="454" font-size="16" font-weight="500" fill="#fff">Sat</text><rect x="669" y="269.6" width="78" height="153.4" rx="7" fill="#60eaff"/><text x="689" y="454" font-size="16" font-weight="500" fill="#fff">Sun</text></svg>
<svg class="mock" viewBox="0 0 800 480" font-family="Arial,sans-serif"><rect x="0" y="0" width="800" height="480" rx="0" fill="#f3f7ff"/><text x="35" y="55" font-size="32" font-weight="700" fill="#112039">Schedule a visit</text><rect x="35" y="89" width="425" height="358" rx="12" fill="#fff"/><text x="64" y="132" font-size="23" font-weight="700" fill="#112039">April 2026</text><text x="63" y="183" font-size="18" font-weight="500" fill="#57667f">S</text><text x="118" y="183" font-size="18" font-weight="500" fill="#57667f">M</text><text x="173" y="183" font-size="18" font-weight="500" fill="#57667f">T</text><text x="228" y="183" font-size="18" font-weight="500" fill="#57667f">W</text><text x="283" y="183" font-size="18" font-weight="500" fill="#57667f">T</text><text x="338" y="183" font-size="18" font-weight="500" fill="#57667f">F</text><text x="393" y="183" font-size="18" font-weight="500" fill="#57667f">S</text><text x="63" y="237" font-size="18" font-weight="500" fill="#57667f"></text><text x="118" y="237" font-size="18" font-weight="500" fill="#57667f"></text><text x="173" y="237" font-size="18" font-weight="500" fill="#57667f"></text><text x="228" y="237" font-size="18" font-weight="500" fill="#57667f">1</text><text x="283" y="237" font-size="18" font-weight="500" fill="#57667f">2</text><text x="338" y="237" font-size="18" font-weight="500" fill="#57667f">3</text><text x="393" y="237" font-size="18" font-weight="500" fill="#57667f">4</text><text x="63" y="291" font-size="18" font-weight="500" fill="#57667f">5</text><text x="118" y="291" font-size="18" font-weight="500" fill="#57667f">6</text><text x="173" y="291" font-size="18" font-weight="500" fill="#57667f">7</text><rect x="217" y="262" width="44" height="42" rx="12" fill="#444bda"/><text x="228" y="291" font-size="18" font-weight="500" fill="#fff">8</text><text x="283" y="291" font-size="18" font-weight="500" fill="#57667f">9</text><text x="338" y="291" font-size="18" font-weight="500" fill="#57667f">10</text><text x="393" y="291" font-size="18" font-weight="500" fill="#57667f">11</text><text x="63" y="345" font-size="18" font-weight="500" fill="#57667f">12</text><text x="118" y="345" font-size="18" font-weight="500" fill="#57667f">13</text><text x="173" y="345" font-size="18" font-weight="500" fill="#57667f">14</text><text x="228" y="345" font-size="18" font-weight="500" fill="#57667f">15</text><text x="283" y="345" font-size="18" font-weight="500" fill="#57667f">16</text><text x="338" y="345" font-size="18" font-weight="500" fill="#57667f">17</text><text x="393" y="345" font-size="18" font-weight="500" fill="#57667f">18</text><text x="63" y="399" font-size="18" font-weight="500" fill="#57667f">19</text><text x="118" y="399" font-size="18" font-weight="500" fill="#57667f">20</text><text x="173" y="399" font-size="18" font-weight="500" fill="#57667f">21</text><text x="228" y="399" font-size="18" font-weight="500" fill="#57667f">22</text><text x="283" y="399" font-size="18" font-weight="500" fill="#57667f">23</text><text x="338" y="399" font-size="18" font-weight="500" fill="#57667f">24</text><text x="393" y="399" font-size="18" font-weight="500" fill="#57667f">25</text><text x="500" y="127" font-size="24" font-weight="700" fill="#112039">Wed, 8 April</text><rect x="500" y="157" width="263" height="55" rx="12" fill="#fff"/><text x="526" y="191" font-size="21" font-weight="600" fill="#112039">10:00 am</text><rect x="500" y="229" width="263" height="55" rx="12" fill="#d9e0ff"/><text x="526" y="263" font-size="21" font-weight="600" fill="#112039">11:30 am</text><rect x="500" y="301" width="263" height="55" rx="12" fill="#fff"/><text x="526" y="335" font-size="21" font-weight="600" fill="#112039">3:00 pm</text><rect x="500" y="373" width="263" height="55" rx="12" fill="#464ddc"/><text x="526" y="407" font-size="21" font-weight="600" fill="#fff">Request visit ↗</text></svg>
<svg class="mock" viewBox="0 0 800 480" font-family="Arial,sans-serif"><rect x="0" y="0" width="800" height="480" rx="0" fill="#0d1d2b"/><text x="40" y="60" font-size="32" font-weight="600" fill="#fff">Website health</text><circle cx="200" cy="256" r="123" fill="#102a35" stroke="#40e2b2" stroke-width="10"/><path stroke="#40e2b2" stroke-width="17" fill="none" d="M145 250L185 287L260 210"/><rect x="375" y="119" width="385" height="61" rx="12" fill="#192f3e"/><text x="396" y="157" font-size="20" font-weight="500" fill="#fff">HTTPS certificate</text><text x="686" y="157" font-size="20" font-weight="500" fill="#50e6bc">Pass</text><rect x="375" y="195" width="385" height="61" rx="12" fill="#192f3e"/><text x="396" y="233" font-size="20" font-weight="500" fill="#fff">Daily backup</text><text x="686" y="233" font-size="20" font-weight="500" fill="#50e6bc">Pass</text><rect x="375" y="271" width="385" height="61" rx="12" fill="#192f3e"/><text x="396" y="309" font-size="20" font-weight="500" fill="#fff">Contact form</text><text x="686" y="309" font-size="20" font-weight="500" fill="#50e6bc">Pass</text><rect x="375" y="347" width="385" height="61" rx="12" fill="#192f3e"/><text x="396" y="385" font-size="20" font-weight="500" fill="#fff">Mobile pages</text><text x="686" y="385" font-size="20" font-weight="500" fill="#50e6bc">Pass</text></svg>
<svg class="mock" viewBox="0 0 800 480" font-family="Arial,sans-serif"><rect x="0" y="0" width="800" height="480" rx="0" fill="#23123b"/><ellipse cx="548" cy="237" rx="84" ry="205" stroke="hsl(275,92%,72%)" stroke-width="4" fill="none" transform="rotate(0 632 240)"/><ellipse cx="554" cy="237" rx="87" ry="205" stroke="hsl(278,92%,72%)" stroke-width="4" fill="none" transform="rotate(6 632 240)"/><ellipse cx="560" cy="237" rx="90" ry="205" stroke="hsl(281,92%,72%)" stroke-width="4" fill="none" transform="rotate(12 632 240)"/><ellipse cx="566" cy="237" rx="93" ry="205" stroke="hsl(284,92%,72%)" stroke-width="4" fill="none" transform="rotate(18 632 240)"/><ellipse cx="572" cy="237" rx="96" ry="205" stroke="hsl(287,92%,72%)" stroke-width="4" fill="none" transform="rotate(24 632 240)"/><ellipse cx="578" cy="237" rx="99" ry="205" stroke="hsl(290,92%,72%)" stroke-width="4" fill="none" transform="rotate(30 632 240)"/><ellipse cx="584" cy="237" rx="102" ry="205" stroke="hsl(293,92%,72%)" stroke-width="4" fill="none" transform="rotate(36 632 240)"/><ellipse cx="590" cy="237" rx="105" ry="205" stroke="hsl(296,92%,72%)" stroke-width="4" fill="none" transform="rotate(42 632 240)"/><ellipse cx="596" cy="237" rx="108" ry="205" stroke="hsl(299,92%,72%)" stroke-width="4" fill="none" transform="rotate(48 632 240)"/><ellipse cx="602" cy="237" rx="111" ry="205" stroke="hsl(302,92%,72%)" stroke-width="4" fill="none" transform="rotate(54 632 240)"/><ellipse cx="608" cy="237" rx="114" ry="205" stroke="hsl(305,92%,72%)" stroke-width="4" fill="none" transform="rotate(60 632 240)"/><ellipse cx="614" cy="237" rx="117" ry="205" stroke="hsl(308,92%,72%)" stroke-width="4" fill="none" transform="rotate(66 632 240)"/><ellipse cx="620" cy="237" rx="120" ry="205" stroke="hsl(311,92%,72%)" stroke-width="4" fill="none" transform="rotate(72 632 240)"/><ellipse cx="626" cy="237" rx="123" ry="205" stroke="hsl(314,92%,72%)" stroke-width="4" fill="none" transform="rotate(78 632 240)"/><ellipse cx="632" cy="237" rx="126" ry="205" stroke="hsl(317,92%,72%)" stroke-width="4" fill="none" transform="rotate(84 632 240)"/><ellipse cx="638" cy="237" rx="129" ry="205" stroke="hsl(320,92%,72%)" stroke-width="4" fill="none" transform="rotate(90 632 240)"/><ellipse cx="644" cy="237" rx="132" ry="205" stroke="hsl(323,92%,72%)" stroke-width="4" fill="none" transform="rotate(96 632 240)"/><ellipse cx="650" cy="237" rx="135" ry="205" stroke="hsl(326,92%,72%)" stroke-width="4" fill="none" transform="rotate(102 632 240)"/><ellipse cx="656" cy="237" rx="138" ry="205" stroke="hsl(329,92%,72%)" stroke-width="4" fill="none" transform="rotate(108 632 240)"/><ellipse cx="662" cy="237" rx="141" ry="205" stroke="hsl(332,92%,72%)" stroke-width="4" fill="none" transform="rotate(114 632 240)"/><ellipse cx="668" cy="237" rx="144" ry="205" stroke="hsl(335,92%,72%)" stroke-width="4" fill="none" transform="rotate(120 632 240)"/><ellipse cx="674" cy="237" rx="147" ry="205" stroke="hsl(338,92%,72%)" stroke-width="4" fill="none" transform="rotate(126 632 240)"/><ellipse cx="680" cy="237" rx="150" ry="205" stroke="hsl(341,92%,72%)" stroke-width="4" fill="none" transform="rotate(132 632 240)"/><ellipse cx="686" cy="237" rx="153" ry="205" stroke="hsl(344,92%,72%)" stroke-width="4" fill="none" transform="rotate(138 632 240)"/><ellipse cx="692" cy="237" rx="156" ry="205" stroke="hsl(347,92%,72%)" stroke-width="4" fill="none" transform="rotate(144 632 240)"/><text x="37" y="62" font-size="20" font-weight="600" fill="#ffaae1">HYDERABAD  /  18 SEP</text><text x="30" y="216" font-size="92" font-weight="800" fill="#fff">Design</text><text x="30" y="306" font-size="92" font-weight="800" fill="#fff">Week.</text><rect x="40" y="359" width="205" height="57" rx="30" fill="#ffc2f3"/><text x="66" y="396" font-size="20" font-weight="700" fill="#112039">Reserve a seat ↗</text></svg>
<svg class="mock" viewBox="0 0 260 500" font-family="Arial,sans-serif"><rect x="0" y="0" width="260" height="500" rx="0" fill="#f3f7ff"/><text x="20" y="68" font-size="27" font-weight="700" fill="#112039">My trips</text><rect x="17" y="92" width="226" height="187" rx="18" fill="#0e4961"/><text x="32" y="125" font-size="12" font-weight="700" fill="#60eaff">NEXT PICKUP</text><text x="32" y="166" font-size="24" font-weight="700" fill="#fff">Activa 6G</text><text x="32" y="197" font-size="15" font-weight="500" fill="#fff">Ameerpet · 9 am</text><rect x="30" y="219" width="190" height="40" rx="12" fill="#91f4e4"/><text x="50" y="244" font-size="15" font-weight="600" fill="#112039">Booking details →</text><text x="19" y="322" font-size="18" font-weight="700" fill="#112039">Recent rentals</text><text x="19" y="361" font-size="16" font-weight="500" fill="#57667f">Access 125       ₹650</text><rect x="18" y="408" width="224" height="54" rx="26" fill="#112039"/><text x="57" y="441" font-size="17" font-weight="700" fill="#fff">Book again  ↗</text></svg>
<div class="source"><div>● &nbsp;● &nbsp;●　 &nbsp; index.html</div><pre>&lt;main&gt;
  &lt;header&gt;<b>ROAM</b>&lt;/header&gt;
  &lt;section&gt;
    &lt;h1&gt;<b>Beyond the ordinary.</b>&lt;/h1&gt;
    &lt;button&gt;<b>Explore trips</b>&lt;/button&gt;
  &lt;/section&gt;
&lt;/main&gt;</pre></div>
</div></div><div class="base"></div></div>
<div class="preview-controls" hidden><button aria-label="Previous service" type="button">←</button><div><span>01 / 08 · Demo</span><div>Business websites</div></div><button aria-label="Next service" type="button">→</button></div>
</div>
<section class="services" aria-label="Web development services"><article id="item0"><small>01 / 08</small><h2>Business websites</h2><p>Show what you offer, where you work and how to reach you. Give visitors a way to request a quote from the page they’re reading.</p><a class="" href="contact.html?service=Business%20websites">Request a quote →</a></article>
<article id="item1"><small>02 / 08</small><h2>E-commerce stores</h2><p>Let shoppers compare products, check stock and pay online. Manage orders and dispatch from one place.</p><a class="" href="contact.html?service=E-commerce%20stores">Request a quote →</a></article>
<article id="item2"><small>03 / 08</small><h2>Custom web applications</h2><p>Give each customer a private workspace to review files, approve work and track progress without searching through messages.</p><a class="" href="contact.html?service=Custom%20web%20applications">Request a quote →</a></article>
<article id="item3"><small>04 / 08</small><h2>Admin dashboards</h2><p>Bring sales, inventory and pending orders into one view. Set permissions so each team member can manage their part.</p><a class="" href="contact.html?service=Admin%20dashboards">Request a quote →</a></article>
<article id="item4"><small>05 / 08</small><h2>Booking systems</h2><p>Show available dates, collect details and send a confirmation once the booking is approved.</p><a class="" href="contact.html?service=Booking%20systems">Request a quote →</a></article>
<article id="item5"><small>06 / 08</small><h2>Website maintenance</h2><p>Check forms and mobile layouts, keep software up to date and schedule backups. Choose support based on how often your site changes.</p><a class="" href="contact.html?service=Website%20maintenance">Request a quote →</a></article>
<article id="item6"><small>07 / 08</small><h2>Landing pages & event sites</h2><p>Give a campaign or event its own page. Collect registrations, send details and see which channels brought visitors.</p><a class="" href="contact.html?service=Landing%20pages%20%26%20event%20sites">Request a quote →</a></article>
<article id="item7"><small>08 / 08</small><h2>Mobile apps</h2><p>Make repeat bookings easier on Android. Customers can look up past orders, check pickup details and book again.</p><a class="" href="contact.html?service=Mobile%20apps">Request a quote →</a></article></section>
</div>
<section class="road"><small>How we work</small><h2>From first sketch to launch</h2>
<div><div><h3>01 &nbsp; Plan</h3><p>Choose the most important action for your visitors. We map the pages and agree on scope and cost.</p></div>
<div><h3>02 &nbsp; Preview</h3><p>Try the design on your phone and laptop. Test a booking, an enquiry or an order with sample data.</p></div>
<div><h3>03 &nbsp; Launch</h3><p>We connect your domain, check forms and hand over access. You decide how much ongoing support you need.</p></div></div></section>
<section class="questions"><h2>Before you start</h2>
<details><summary>Can we keep our existing website address?</summary><p>Yes. We can connect your domain to the new site and plan redirects for pages that move.</p></details>
<details><summary>Which type of website do I need?</summary><p>For enquiries, start with a business website. If customers need to pay, choose dates or sign in, we can add a store, booking system or customer portal.</p></details>
<details><summary>What will it cost?</summary><p>We quote for the features you need and explain hosting, domain and maintenance costs separately. <a href="pricing.html">See starting prices →</a></p></details></section>`
pages['digital-marketing'][2]=`<section class="growth">
<div><small><em></em>Digital marketing</small>
<h1>Turn clicks into<br><span>customers.</span></h1>
<p>From the first search to the final booking, we help you see which ads and content bring customers to your business.</p>
<div class="links"><a class="btn" href="#simulator">Try the budget simulator ↓</a><a href="#channels">See services →</a></div></div>
<div class="analytics" aria-hidden="true">
<svg class="routes" viewBox="0 0 600 480"><ellipse cx="300" cy="240" rx="278" ry="179" transform="rotate(-14 300 240)" fill="none" stroke="#65baff66" stroke-dasharray="4 7"/><path d="M50 100L179 223L522 58M52 398L309 274L542 368" stroke="#74dcff" stroke-dasharray="6 14" class="stream" fill="none"/></svg>
<div class="board">
<div class="bar"><span>Campaign overview</span><span>30-day demo</span></div>
<div class="totals"><div>Reach<span data-value="50000">50,000</span></div><div>Clicks<span data-value="1000">1,000</span></div><div>Enquiries<span data-value="50">50</span></div></div>
<svg viewBox="0 0 480 174" class="chart">
<defs><linearGradient id="line"><stop stop-color="#976aff"/><stop offset="1" stop-color="#29efff"/></linearGradient><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#25dfff" stop-opacity=".48"/><stop offset="1" stop-color="#7852ff" stop-opacity="0"/></linearGradient></defs>
<path d="M0 28H480M0 67H480M0 106H480M0 145H480" stroke="#a5caff33" stroke-dasharray="3 5"/>
<rect x="5" y="134" width="14" height="28" rx="4" fill="#7966ff" opacity=".32" style="--delay:0ms"/><rect x="29" y="122" width="14" height="40" rx="4" fill="#7966ff" opacity=".32" style="--delay:45ms"/><rect x="53" y="133" width="14" height="29" rx="4" fill="#7966ff" opacity=".32" style="--delay:90ms"/><rect x="77" y="111" width="14" height="51" rx="4" fill="#7966ff" opacity=".32" style="--delay:135ms"/><rect x="101" y="97" width="14" height="65" rx="4" fill="#7966ff" opacity=".32" style="--delay:180ms"/><rect x="125" y="123" width="14" height="39" rx="4" fill="#7966ff" opacity=".32" style="--delay:225ms"/><rect x="149" y="101" width="14" height="61" rx="4" fill="#7966ff" opacity=".32" style="--delay:270ms"/><rect x="173" y="90" width="14" height="72" rx="4" fill="#7966ff" opacity=".32" style="--delay:315ms"/><rect x="197" y="112" width="14" height="50" rx="4" fill="#7966ff" opacity=".32" style="--delay:360ms"/><rect x="221" y="75" width="14" height="87" rx="4" fill="#7966ff" opacity=".32" style="--delay:405ms"/><rect x="245" y="88" width="14" height="74" rx="4" fill="#7966ff" opacity=".32" style="--delay:450ms"/><rect x="269" y="108" width="14" height="54" rx="4" fill="#7966ff" opacity=".32" style="--delay:495ms"/><rect x="293" y="68" width="14" height="94" rx="4" fill="#7966ff" opacity=".32" style="--delay:540ms"/><rect x="317" y="89" width="14" height="73" rx="4" fill="#7966ff" opacity=".32" style="--delay:585ms"/><rect x="341" y="58" width="14" height="104" rx="4" fill="#7966ff" opacity=".32" style="--delay:630ms"/><rect x="365" y="69" width="14" height="93" rx="4" fill="#7966ff" opacity=".32" style="--delay:675ms"/><rect x="389" y="39" width="14" height="123" rx="4" fill="#7966ff" opacity=".32" style="--delay:720ms"/><rect x="413" y="53" width="14" height="109" rx="4" fill="#7966ff" opacity=".32" style="--delay:765ms"/><rect x="437" y="25" width="14" height="137" rx="4" fill="#7966ff" opacity=".32" style="--delay:810ms"/><rect x="461" y="13" width="14" height="149" rx="4" fill="#7966ff" opacity=".32" style="--delay:855ms"/>
<path id="curve" d="M3 136C32 140 36 99 68 113S110 73 148 94S204 48 240 77S294 29 336 50S381 22 410 30S445 15 470 10"/>
<path fill="url(#wash)" d="M3 136C32 140 36 99 68 113S110 73 148 94S204 48 240 77S294 29 336 50S381 22 410 30S445 15 470 10V165H3Z"/>
<circle cx="470" cy="10" r="7" fill="#8cffff"/></svg>
<div class="ticks">Day 1<span>Day 15</span>Day 30</div></div>
<div class="network google">G</div><div class="network insta"><span></span></div><div class="network fb">f</div><div class="network yt"><span></span></div></div></section>
<section id="simulator" class="paper">
<small>Advertising budget simulator</small><h2>What could your budget do?</h2>
<p>Explore a sample month. These are illustrative scenarios, not industry benchmarks or guaranteed results.</p>
<div class="calculator">
<div><label for="sector">Business type</label><select id="sector"><option value="0">Bike & car rentals</option><option value="1">Restaurants</option><option value="2">Clinics</option><option value="3">Real estate</option><option value="4">Education</option><option value="5">E-commerce</option><option value="6">Other local services</option></select>
<label for="budget">Monthly ad spend (₹)</label><input id="budget" type="number" min="0" step="1" max="10000000" value="15000" inputmode="numeric">
<input id="slider" aria-label="Adjust budget up to ₹1,00,000" type="range" min="0" max="100000" step="100" value="15000">
<div class="ticks">₹0<span>₹1,00,000</span></div></div>
<div class="results"><div class="bar">Monthly simulation <span id="spend">₹15,000</span></div>
<div role="status" aria-atomic="true" id="figures"><div>People reached<strong>50,000</strong><div class="meter"><span></span></div></div><div>Ad clicks<strong>1,000</strong><div class="meter"><span></span></div></div><div>Potential enquiries<strong>50</strong><div class="meter"><span></span></div></div></div>
<div id="rates">₹150 per 1,000 impressions · 2 views per person · 1% click rate · 5% enquiry rate</div></div>
</div>
<details><summary>How are these numbers calculated?</summary><p>We divide ad spend by the example cost per thousand impressions and multiply by 1,000. Reach is impressions divided by average views per person. Clicks are impressions multiplied by the click rate. Enquiries are clicks multiplied by the enquiry rate. We round the results to whole numbers.</p><p>Each business type uses fictional rates for comparison. Real results depend on your location, audience, offer and campaign. Ad spend excludes taxes and agency fees.</p></details></section>
<section id="channels"><small>Digital marketing services</small><h2>How customers find you</h2>
<div class="tour"><div class="previews" role="group" aria-label="Marketing examples">
<div class="demo-window" aria-hidden="true"><div class="example visible"><div class="searchbar">⌕　bike rental in Ameerpet</div><div class="listing"><b>Sponsored</b>　 ·　 City Rides<br><span>Scooters for rent in Ameerpet</span>Compare daily rates and request a pickup time on WhatsApp.</div><div class="listing ghost">Local listings<div></div><div></div></div></div><div class="example"><div class="social"><div class="post"><div>Instagram · Sponsored</div><div class="poster">Weekend<br>rides.<span>↗</span></div><div>Send message　→</div></div><div class="post"><div>Facebook · Sponsored</div><div class="poster">Explore<br>Hyderabad.<span>↗</span></div><div>Check availability　→</div></div></div></div><div class="example"><div class="searchbar">⌕　What do I need to rent a bike?</div><div class="ranking"><div>Local rental guides</div><div>Bike hire directory</div><div>City Rides · Documents for pickup</div></div><div class="ranknote">Illustrative ranking change</div></div><div class="example"><div class="bar">Content calendar <span>This week</span></div><div class="calendar"><div>Mon<span>1</span>●</div><div>Tue<span>2</span></div><div>Wed<span>3</span>●</div><div>Thu<span>4</span></div><div>Fri<span>5</span>●</div><div>Sat<span>6</span></div><div>Sun<span>7</span></div></div><div class="schedule">Mon　Reel · Choosing a scooter</div><div class="schedule">Wed　Story · Ask us about pickup</div><div class="schedule">Fri　　 Post · Weekend routes</div></div><div class="example"><div class="profile"><div class="cover"></div><div class="avatar">AK</div><div class="bio">Asha Kumar <span>Founder · City Rides</span></div><div class="profile-detail">I help visitors explore Hyderabad on two wheels.</div><div class="audience">Audience growth<span style="height:2.4cqw"></span><span style="height:3.2cqw"></span><span style="height:2.8cqw"></span><span style="height:4.4cqw"></span><span style="height:5.2cqw"></span><span style="height:6.6cqw"></span><span style="height:7.6cqw"></span><span style="height:8.4cqw"></span><span style="height:9.6cqw"></span></div></div></div></div>
<div class="navigation"><button type="button" aria-label="Previous service">←</button><span>01 / 05 · Sample</span><button type="button" aria-label="Next service">→</button></div>
</div>
<div class="channels-list"><article id="item0"><small>01 / 05</small><h3>Google Ads</h3><p>Reach someone who is already looking for a service nearby. We match searches to an offer and track calls, enquiries and bookings.</p><a class="" href="contact.html?service=Google%20Ads">Request a quote →</a></article><article id="item1"><small>02 / 05</small><h3>Meta Ads</h3><p>Test different offers on Instagram and Facebook. Compare the conversations each ad starts and which ones lead to sales.</p><a class="" href="contact.html?service=Meta%20Ads">Request a quote →</a></article><article id="item2"><small>03 / 05</small><h3>SEO, AEO & GEO</h3><p>Answer the questions customers ask before buying. We organise service pages, FAQs and business details for search engines and AI tools.</p><a class="" href="contact.html?service=SEO%2C%20AEO%20%26%20GEO">Request a quote →</a></article><article id="item3"><small>04 / 05</small><h3>Social media management</h3><p>Plan posts around your customers’ questions. Review saves, messages and enquiries to decide what to publish next.</p><a class="" href="contact.html?service=Social%20media%20management">Request a quote →</a></article><article id="item4"><small>05 / 05</small><h3>Personal branding</h3><p>Turn your experience into a clear profile and a regular series of posts. Track which topics lead to useful conversations.</p><a class="" href="contact.html?service=Personal%20branding">Request a quote →</a></article></div></div></section>
<section class="measurement"><small>Campaign reporting</small><h2>Did the enquiry turn into a sale?</h2><p>Connect campaign sources to your CRM so your team can compare spend, qualified leads and completed bookings. Try the calculator with your own sales figures.</p><div class="links"><a class="btn" href="ads.html">Calculate ad returns ↗</a><a href="pricing.html">Explore pricing →</a></div></section>`
pages['local-growth'][2]=`<section class="near">
<div><small><em></em>Local growth</small><h1>Get found<br><span>close to home.</span></h1>
<p>Help nearby customers find your shop, explore your menu, leave a review or save your number.</p>
<div class="actions"><a class="btn" href="book-meeting.html?service=Local%20growth">Book a free call ↗</a><a href="#tools">Try the demos ↓</a></div></div>
<div class="map-demo">
<div class="city" role="group" aria-label="Choose a sample business"><svg viewBox="0 0 600 450" aria-hidden="true"></svg>
<button type="button" class="pin" aria-label="City Rides, Google Business Profile" aria-pressed="true"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21Q4 13 4 9a8 8 0 1 1 16 0Q20 13 12 21ZM9 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0"/></svg></button><button type="button" class="pin" aria-label="Studio Nine, NFC review cards" aria-pressed="false"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1Z"/></svg></button><button type="button" class="pin" aria-label="Café Grove, QR menus" aria-pressed="false"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3v6q0 4 6 0V3M7 3v18M19 21V3q-6 3-4 11h4"/></svg></button><button type="button" class="pin" aria-label="Northline Interiors, Digital visiting cards" aria-pressed="false"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18v16H3ZM6 15q3-5 6 0M7 9a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 9h3m-3 4h3"/></svg></button></div>
<div class="hint">Choose a pin to explore a sample business</div>
<a href="#item0" class="map-note"><div aria-live="polite"><b>City Rides</b><span>Find a nearby bike rental and check its hours.</span></div><i aria-hidden="true">↗</i></a></div></section>
<section class="paper" id="tools">
<small>Interactive examples</small><h2>Try it as a customer</h2>
<div class="examples">
<div class="choices"><article id="item0"><h3><button type="button" aria-expanded="true" aria-controls="details0"><span>01</span>Google Business Profile</button></h3><div id="details0"><p>Keep your address, phone number, photos and opening hours up to date so a nearby customer can plan a visit.</p><a class="" href="contact.html?service=Google%20Business%20Profile">Request a quote →</a></div></article><article id="item1"><h3><button type="button" aria-expanded="false" aria-controls="details1"><span>02</span>NFC review cards</button></h3><div id="details1"><p>A tap at the counter opens your review link. Customers can leave honest feedback without searching for your listing.</p><a class="" href="contact.html?service=NFC%20review%20cards">Request a quote →</a></div></article><article id="item2"><h3><button type="button" aria-expanded="false" aria-controls="details2"><span>03</span>QR menus</button></h3><div id="details2"><p>Put a QR code on each table. Update dishes, prices and availability online without replacing the printed code.</p><a class="" href="contact.html?service=QR%20menus">Request a quote →</a></div></article><article id="item3"><h3><button type="button" aria-expanded="false" aria-controls="details3"><span>04</span>Digital visiting cards</button></h3><div id="details3"><p>Share a mobile page with your contact details, project links and directions. Customers can save your details in one tap.</p><a class="" href="contact.html?service=Digital%20visiting%20cards">Request a quote →</a></div></article></div>
<div class="phone-panel">
<div class="phone"><div class="notch"></div><div class="demo-tag">Interactive demo</div>
<div class="screen"><div class="artwork route"><svg viewBox="0 0 260 118" aria-hidden="true"><path d="M-10 80L270 42M20 -10L56 130M113 -10L130 130M182 130L255 -10M90 2L245 106M170 0L20 120" fill="none" stroke="#f1ffff" stroke-width="10"/><path class="directions" d="M44 92L40 73L122 61L168 55L204 79" fill="none" stroke="#1254d4" stroke-width="5"/><circle cx="44" cy="92" r="6" fill="#3057d8"/><path d="M204 80Q174 52 204 45Q234 52 204 80" fill="#ed476c"/><circle cx="204" cy="58" r="5" fill="white"/></svg></div>
<h3>City Rides</h3><p>Bike rentals · Ameerpet<br>Daily, 8 am – 9 pm</p><button id="route" aria-pressed="false">Show directions ↗</button><p class="reply" aria-live="polite"></p></div>
<div class="screen" hidden><button type="button" class="artwork nfc" id="tap"><span>Studio Nine</span>Tap to review )))</button><h3>Studio Nine</h3><p>Hair salon · Jubilee Hills</p><div id="review" hidden>How was your visit?<div class="stars"><button type="button" aria-label="1 star rating" aria-pressed="false">★</button><button type="button" aria-label="2 star rating" aria-pressed="false">★</button><button type="button" aria-label="3 star rating" aria-pressed="false">★</button><button type="button" aria-label="4 star rating" aria-pressed="false">★</button><button type="button" aria-label="5 star rating" aria-pressed="false">★</button></div></div><p class="reply" aria-live="polite">Try the card above. No review will be posted.</p></div>
<div class="screen" hidden><h3>Café Grove</h3><p>Table 04 · Sample menu</p>
<div class="filters"><button aria-pressed="true">Food</button><button aria-pressed="false">Drinks</button></div>
<ul id="dishes"></ul><p class="reply">Preview of the menu a guest sees after scanning.</p></div>
<div class="screen" hidden><div class="artwork design">N</div><h3>Northline Interiors</h3><p>Design studio · Hyderabad<br>hello@northline.example</p><a download="Northline-demo.vcf" href="data:text/vcard;charset=utf-8,BEGIN%3AVCARD%0D%0AVERSION%3A3.0%0D%0AFN%3ANorthline%20Interiors%20%28Demo%29%0D%0AN%3ANorthline%20Interiors%20%28Demo%29%3B%3B%3B%3B%0D%0AEMAIL%3Ahello%40northline.example%0D%0AEND%3AVCARD%0D%0A" class="btn">Save sample contact ↓</a><p class="reply">Downloads a sample contact file to your device.</p></div>
</div></div></div></section>
<section class="launch"><small>Getting started</small><h2>From your counter to their phone</h2><div>
<div><h3>01　Choose a goal</h3><p>Start with the action your customers ask about most, like finding your entrance or seeing the menu.</p></div>
<div><h3>02　Test the experience</h3><p>We set up your listing, card or menu. Try it on a phone before anything goes live or goes to print.</p></div>
<div><h3>03　Keep it current</h3><p>We show you how to update hours, offers and contact details as your business changes.</p></div></div>
<a href="pricing.html">Explore pricing →</a></section>`
pages['creative-design'][2]=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="feather" x1=".1" y1=".1" x2="1" y2=".92"><stop stop-color="var(--light)"/><stop offset="1" stop-color="var(--bluewing)"/></linearGradient>
<linearGradient id="breast" x1=".8" y1="0" x2=".12" y2="1"><stop stop-color="var(--light)"/><stop offset=".55" stop-color="var(--violet)"/><stop offset="1" stop-color="var(--accent)"/></linearGradient>
<g id="bird"><path d="M22 14L193 83L241 158L114 109Z" fill="url(#feather)"/><path d="M22 14L114 109L180 180L86 122Z" fill="var(--bluewing)"/><path d="M86 122L180 180L116 168Z" fill="var(--deep)"/><path d="M114 109L241 158L180 180Z" fill="var(--violet)"/><path d="M180 180L254 115L290 113L234 200L148 245Z" fill="url(#breast)"/><path d="M148 245L180 180L110 209L40 292Z" fill="var(--deep)"/><path d="M110 209L148 245L40 292Z" fill="url(#feather)"/><path d="M254 115L272 90L304 91L326 106L290 113Z" fill="var(--light)"/><path d="M326 106L386 82L314 102Z" fill="var(--light)"/><path d="M234 200L290 113L281 155Z" fill="var(--bluewing)"/><circle cx="294" cy="99" r="3.5" fill="#11213e"/></g>
<g id="pencil" fill="none" stroke="currentColor"><circle cx="193" cy="165" r="107"/><circle cx="284" cy="113" r="28"/><path d="M0 5L397 162M0 304L338 70M26 315L313 85M0 32L229 226M180 5V300M0 180H400" opacity=".5" stroke-dasharray="5 4"/><path stroke-width="1.7" d="M22 14L193 83L241 158L114 109ZM22 14L114 109L180 180L86 122ZM86 122L180 180L116 168ZM114 109L241 158L180 180ZM180 180L254 115L290 113L234 200L148 245ZM148 245L180 180L110 209L40 292ZM110 209L148 245L40 292ZM254 115L272 90L304 91L326 106L290 113ZM326 106L386 82L314 102ZM234 200L290 113L281 155Z"/></g>
</defs></svg><section class="creative"><div>
<small><em></em>Creative design</small>
<h1>Make your<br>brand <span>fly.</span></h1>
<p>From a first sketch to a launch reel, we design logos, posters and videos that customers can recognise anywhere.</p>
<div class="actions"><a class="btn" href="#studio">Try the design studio ↓</a><a href="#services">Our services →</a></div></div>
<div class="artboard"><div class="canvas">
<div class="tools"><span>●　●　●</span> Logo study / 01 <span>100%</span></div>
<svg viewBox="0 0 510 367" role="img" aria-label="An origami hummingbird takes shape from a line sketch">
<g transform="translate(56 29)">
<g class="draft"><use href="#pencil"/></g>
<g class="finish"><use href="#bird"/></g>
<path d="M22 14L193 83L241 158L180 180L40 292L110 209L180 180L86 122Z" class="trace" fill="none" stroke="#66edff" stroke-width="2" pathLength="1"/>
<g class="bounds" stroke="#7edfff"><rect x="20" y="11" width="367" height="283" fill="none" stroke-dasharray="4 5" opacity=".6"/><rect x="16" y="7" width="8" height="8" fill="#123259"/><rect x="383" y="7" width="8" height="8" fill="#123259"/><rect x="16" y="290" width="8" height="8" fill="#123259"/><rect x="383" y="290" width="8" height="8" fill="#123259"/></g>
<g class="pointer"><path d="M0 0L12 39L18 24L34 19Z" fill="#61edff" stroke="#0a162d" stroke-width="2"/></g></g></svg>
</div>
<div class="swatch" aria-hidden="true"><span style="background:var(--light)"></span><span style="background:var(--bluewing)"></span><span style="background:var(--deep)"></span><span style="background:var(--violet)"></span><span style="background:var(--accent)"></span></div>
<button class="replay" type="button" aria-label="Replay the logo drawing">↻ Replay</button></div></section>
<section id="studio"><small>Interactive design studio</small><h2>One brand, three formats.</h2>
<div class="bench"><div class="settings">
<p>Meet Luma, a fictional running club. Pick a palette and see how the same identity carries through a logo, a poster and a short reel.</p>
<div class="formats" role="group" aria-label="Choose a format"><button type="button" aria-pressed="true">Logo</button><button type="button" aria-pressed="false">Poster</button><button type="button" aria-pressed="false">Reel</button></div>
<div class="field">Colour palette</div><div class="palettes" role="group" aria-label="Choose a colour palette"><button type="button" aria-pressed="true"><span style="background:linear-gradient(115deg,#46ecff 33%,#6056ff 33% 66%,#ef69ff 66%)"></span>Aurora</button><button type="button" aria-pressed="false"><span style="background:linear-gradient(115deg,#ffe381 33%,#d34428 33% 66%,#ff989d 66%)"></span>Sunset</button><button type="button" aria-pressed="false"><span style="background:linear-gradient(115deg,#bfff69 33%,#118e85 33% 66%,#52e1b4 66%)"></span>Lagoon</button></div>
<p id="hint">Drag the divider to compare the construction lines with the finished logo.</p>
<a href="#item0" class="format-link">Explore logo design ↓</a></div>
<div class="studio-right">
<div class="comparison">
<svg viewBox="0 0 510 398" aria-hidden="true"><g transform="translate(56 26)"><use href="#bird"/></g></svg>
<svg viewBox="0 0 510 398" class="sketch" aria-hidden="true"><g transform="translate(56 26)"><use href="#pencil"/></g></svg>
<div class="wordmark">LUMA <span>RUN CLUB</span></div><div class="divider">↔</div>
<input type="range" min="0" max="100" value="40" aria-label="Compare sketch on left with finished logo on right"></div>
<div class="campaign" hidden><div class="print"><svg class="landscape" viewBox="0 0 360 450" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--deep)"/><stop offset=".42" stop-color="var(--violet)"/><stop offset=".76" stop-color="var(--accent)"/></linearGradient></defs>
<rect width="360" height="450" fill="url(#sky)"/><circle cx="252" cy="241" r="75" fill="#fff4c8"/>
<path d="M0 261L88 195L132 237L154 225L216 265L290 229L360 241V450H0Z" fill="var(--deep)" opacity=".68"/>
<path d="M0 227Q140 296 210 289T360 235V450H0Z" fill="#121534" opacity=".64"/>
<path d="M0 282Q108 250 212 297T360 276V450H0Z" fill="#0a1026"/>
<path d="M213 287Q28 316 165 344T218 450H358Q380 369 207 344T213 287" fill="var(--light)"/>
<path d="M215 287Q81 314 194 341T284 450" stroke="#121532" stroke-dasharray="6 7" fill="none" stroke-width="2"/></svg>
<div class="mast"><svg viewBox="0 0 400 310" aria-hidden="true"><use href="#bird"/></svg>LUMA RUN CLUB</div>
<div class="headline">CHASE<br>THE DAWN.</div>
<div class="event">5K　/　HYDERABAD<br>SUNDAY　06:00 AM</div>
<div class="endframe"><svg viewBox="0 0 400 310" aria-hidden="true"><use href="#bird"/></svg>RUN WITH US.<span>LUMA RUN CLUB</span></div>
</div><div class="player" hidden><button type="button">Play</button><input type="range" aria-label="Reel position in seconds" min="0" max="8" step=".05" value="0"><span>0:00 / 0:08</span></div></div>
</div></div></section>
<section id="services"><small>Our services</small><h2>What we design</h2>
<div class="grid"><article id="item0"><small>01</small><h3>Logo design</h3><p>A primary logo, a compact mark and colour variations for your storefront, website and social profiles.</p><button type="button">Preview logo ↑</button><a class="" href="contact.html?service=Logo%20design">Request a quote →</a></article><article id="item1"><small>02</small><h3>Poster design</h3><p>Launch posters and promotional graphics sized for print, social feeds and stories, with one clear call to action.</p><button type="button">Preview poster ↑</button><a class="" href="contact.html?service=Poster%20design">Request a quote →</a></article><article id="item2"><small>03</small><h3>Video editing</h3><p>Short edits from your footage with clean cuts, readable captions and a branded closing frame.</p><button type="button">Preview reel ↑</button><a class="" href="contact.html?service=Video%20editing">Request a quote →</a></article></div></section>
<section class="process"><small>How we work</small><h2>From brief to final files</h2>
<ol><li><h3>Share the brief</h3><p>Tell us who you want to reach, what they should remember and where the design will appear.</p></li><li><h3>Review a direction</h3><p>Compare colours, typography and layout in context. For video, review a rough cut before the final edit.</p></li><li><h3>Get the right formats</h3><p>We prepare agreed sizes and file types for your print supplier, website or social channels.</p></li></ol></section>`
pages['ai-calling-crm'][2]=callHero+`<section id="simulation">
<small>Interactive demo</small><h2>Be the caller.</h2>
<p>Imagine you’re renting a scooter in Ameerpet. Choose your replies and watch the lead record update. This text demo makes no calls or real bookings.</p>
<div class="console">
<div class="phone"><div class="bar"><span><em></em>Rental desk · AI</span><button id="reset">↻ Restart</button></div>
<div id="dialogue" aria-live="polite"></div><div id="choices"></div></div>
<div class="record"><div class="bar">CRM preview<span id="phase"></span></div>
<h3>Riya Sharma</h3><div class="source">Google Ads · Inbound call</div>
<dl><dt>Vehicle</dt><dd>Activa</dd><dt>Pickup</dt><dd id="pickup">Pending</dd><dt>Assigned to</dt><dd id="owner">AI assistant</dd></dl>
<div class="task" aria-live="polite"><small>Next action</small><div id="action"></div></div></div></div>
</section>
<section class="capabilities"><small>Our services</small><h2>From first ring to follow-up.</h2><div class="grid"><article id="item0"><h3>AI calling</h3><p>Answer incoming calls in Telugu, Hindi or English and call back customers who have opted in.</p><a class="" href="contact.html?service=AI%20calling">Request a quote →</a></article><article id="item1"><h3>Custom CRM</h3><p>Group leads by stage, assign an owner and save the next action.</p><a class="" href="contact.html?service=Custom%20CRM">Request a quote →</a></article><article id="item2"><h3>Campaign reporting</h3><p>Compare sources by cost per booking and revenue.</p><a class="" href="contact.html?service=Campaign%20reporting">Request a quote →</a></article><article id="item3"><h3>Calendar integration</h3><p>Offer available times and pass confirmed visits to your team.</p><a class="" href="contact.html?service=Calendar%20integration">Request a quote →</a></article></div><a class="" href="pricing.html">Explore pricing →</a> <a href="calling.html">Explore AI calling ↗</a></section>`
const scenarios=[
 [
  "One bike.",
  "Two requests.",
  "Fleet calendar",
  "Pickup request",
  "Same bike, same time",
  "Can I get an Activa from 9 AM to 6 PM on Friday?",
  "Friday’s Activa is booked until noon. Would a 12:30 pickup work, or should I check another scooter?",
  "Show the overlap on the fleet calendar. Recheck the slot before the owner confirms.",
  "Late return",
  "Can I keep the scooter until 8 PM?",
  "There’s another pickup at 7 PM. I’ll ask the desk about an alternative.",
  "Flag the extension for the rental desk and keep the next rider’s reservation intact.",
  [
   0,
   1,
   5
  ],
  "M14 57l8-21q2-5 8-5h40q6 0 8 5l8 21M12 55h76q5 0 5 7v14H7V62q0-7 5-7ZM15 76v7h12v-7m46 0v7h12v-7M17 65h9m48 0h9M40 67h20M7 47l8 5m70 0 8-5"
 ],
 [
  "Keep the desk",
  "within reach.",
  "Clinic calendar",
  "Visit requested",
  "Missed call",
  "Can I visit after work tomorrow?",
  "The calendar shows 6 PM and 6:30 PM. Which time should I request for you?",
  "Send the selected time to reception for confirmation, then schedule a reminder.",
  "Clinical question",
  "Should I change my medication before the visit?",
  "A clinician needs to answer that. Please contact the clinic directly for medical guidance.",
  "Route the question to clinic staff. Keep the assistant focused on scheduling.",
  [
   5,
   1,
   0
  ],
  "M21 84V22q0-6 6-6h46q6 0 6 6v62M9 84h82M42 84V66h16v18M44 27h12v10h10v12H56v10H44V49H34V37h10Z"
 ],
 [
  "Turn ad leads",
  "into site visits.",
  "Project shortlist",
  "Agent assigned",
  "New enquiry",
  "I need a 2 BHK near Miyapur under ₹80 lakh.",
  "I’ll check the listings against your budget. Would you prefer a ready home or one under construction?",
  "Save the ad source and preferences, then assign an agent to verify matching units.",
  "Weekend visit",
  "Can we see the flat on Sunday morning?",
  "Would 10 AM work? I’ll ask the site team to confirm access and share the map pin.",
  "Request a slot, assign a host and send directions after confirmation.",
  [
   2,
   5,
   0
  ],
  "M9 84h82M16 84V36L54 15v69M54 33l30 12v39M28 42h12M28 54h12M28 66h12M65 54h8m-8 12h8"
 ],
 [
  "Guide the next",
  "admission.",
  "Course catalogue",
  "Call requested",
  "Batch enquiry",
  "Do you have a weekend Python batch?",
  "We have a Saturday course in the catalogue. Would you like the syllabus or the next intake date?",
  "Share the current course details and record the student’s preferred batch.",
  "Counselling",
  "Can someone help me choose between two courses?",
  "Which courses are you considering, and when would you like a counsellor to call?",
  "Assign a counsellor with the shortlist and preferred callback time.",
  [
   0,
   1,
   5
  ],
  "M6 39 50 18l44 21-44 21ZM22 48v22q28 21 56 0V48M91 41v25l-4 9h8l-4-9"
 ],
 [
  "One QR code.",
  "A fresh menu.",
  "QR menu",
  "Kitchen update",
  "Sold-out dish",
  "Is the paneer biryani still available?",
  "It’s sold out for lunch. The kitchen still has veg pulao and mushroom biryani.",
  "Mark the dish unavailable on the shared menu so every table sees the change.",
  "Catering",
  "Can you cater lunch for 40 people on Friday?",
  "What’s the delivery area, serving time and preferred menu? I’ll send the details to our events team.",
  "Create a catering enquiry with the headcount and assign someone to prepare a quote.",
  [
   3,
   0,
   1
  ],
  "M7 71h86l-7 8H14ZM14 64a36 36 0 0 1 72 0ZM45 27v-6q5-7 10 0v6M27 52q4-10 15-12"
 ],
 [
  "Give every order",
  "a clear status.",
  "Order tracking",
  "Support ready",
  "Tracking",
  "Where’s order #1042?",
  "Your verified order left the warehouse this morning. The courier estimates delivery on Friday.",
  "After verifying the buyer, show the latest courier update with a tracking link.",
  "Delivery issue",
  "My order says delivered, but I haven’t received it.",
  "I’ll open a delivery issue and send the reference to your registered contact.",
  "Attach the last carrier scan to a ticket and assign a support agent.",
  [
   0,
   1,
   5
  ],
  "M14 33 50 15l36 18v40L50 91 14 73ZM14 33l36 18 36-18M50 51v40M32 24l36 18v15"
 ],
 [
  "A callback on",
  "their terms.",
  "Consent log",
  "Advisor assigned",
  "Preferred time",
  "Can an advisor call me after 5 PM?",
  "Would you like a callback today between 5 and 6 PM about your enquiry?",
  "Record explicit confirmation, topic and time before assigning an advisor.",
  "Opt out",
  "Please stop calling me.",
  "Understood. I’ll mark your preference and cancel the pending callback.",
  "Cancel the task and suppress future campaign calls for this contact.",
  [
   5,
   1,
   0
  ],
  "M50 12 84 25v23q0 24-34 41Q16 72 16 48V25ZM34 49l11 11 22-23"
 ],
 [
  "Start with a",
  "better brief.",
  "Room portfolio",
  "Brief captured",
  "First estimate",
  "What would it cost to redesign my kitchen?",
  "Could you share the room dimensions, your budget range and a style you like?",
  "Collect dimensions and material preferences for a designer to review before quoting.",
  "Design visit",
  "Can I show you the flat this weekend?",
  "Which neighbourhood is it in, and would Saturday or Sunday suit you better?",
  "Check the service area and ask a designer to confirm the visit.",
  [
   0,
   4,
   5
  ],
  "M21 54V33q0-8 9-8h40q9 0 9 8v21M29 59h42v-7a9 9 0 1 1 18 0v22H11V52a9 9 0 1 1 18 0ZM50 26v33M19 74v7m62-7v7"
 ],
 [
  "Be the business",
  "they can find.",
  "Local search",
  "Service area",
  "Opening hours",
  "Are you open on Sunday?",
  "Our Sunday hours are 10 AM to 2 PM. Would you like directions or a booking link?",
  "Publish current hours on Maps and the website, including holiday exceptions.",
  "Home visit",
  "Do you service AC units in Kondapur?",
  "Kondapur is in our service area. Which day works for you, and how many units need servicing?",
  "Match the area to a technician and request a time before confirming.",
  [
   3,
   0,
   1
  ],
  "M50 87Q17 55 19 39a31 31 0 1 1 62 0Q81 57 50 87ZM63 39a13 13 0 1 1-26 0 13 13 0 1 1 26 0M15 86h13m44 0h13"
 ]
]
const symbol=(i)=>'<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.5"><path d="'+scenarios[i][13]+'"/></svg>'
const directory=()=>'<div class="directory">'+industries.map(([t,d],i)=>link(slug(t),symbol(i)+'<h3>'+t+' ↗</h3>'+p(d),'industry-link')).join('')+'</div>'
pages.solutions[2]='<section class="catalog"><small><em></em>Industry solutions</small><h1>What does your <span>business need?</span></h1><p>Choose your industry to see two customer conversations and the work your team can automate.</p>'+directory()+'</section>'
industries.forEach(([t,d,b],i)=>{
 const data=scenarios[i], [line,accent,label,status]=data
 const scene=(offset)=>'<div class="exchange"><div><small>Customer</small>'+data[offset+1]+'</div><div><small>Assistant</small>'+data[offset+2]+'</div><div><small>Team action</small>'+data[offset+3]+'</div></div>'
 pages[slug(t)]=[t+' solutions',d+' '+b,
 '<section class="sector" data-industry="'+i+'"><div><small><em></em>'+t+'</small><h1>'+line+'<br><span>'+accent+'</span></h1>'+p(b)+'<div class="jump"><a class="btn" href="#example">See how it works ↓</a>'+link('solutions','All industries →')+'</div></div>'+
 '<div class="orbit" aria-hidden="true"><div class="dial"></div><div class="seal">'+symbol(i)+'</div><div class="tag"><em></em>'+label+'</div><div class="tag"><b>✓</b> '+status+'</div></div></section>'+
 '<section id="example"><div>'+title('Example workflow',d)+'<p>Choose a situation to see the sample reply and what happens behind the scenes.</p><div class="switch"><button aria-pressed="true">'+data[4]+'</button><button aria-pressed="false">'+data[8]+'</button></div></div><div aria-live="polite">'+scene(4)+scene(8)+'</div></section>'+
 '<section class="fit">'+title('For '+t,'How AlphaDevs can help')+'<div class="directory">'+data[12].map(j=>{const [name,desc]=services[j];return link(slug(name),'<h3>'+name+' ↗</h3>'+p(desc),'industry-link')}).join('')+'</div><div class="jump">'+link('calling','Hear a sample call →')+link('crm','Try the CRM →')+link('solutions','Explore all industries →')+'</div></section>']
})
const portfolio=[
 [
  "Rentals",
  "A scooter booking starts on WhatsApp.",
  "Riders in Ameerpet need to compare models and prices before making the trip to the rental desk.",
  "We put the fleet, rates and a direct WhatsApp booking option together on a mobile-friendly website.",
  "Browse the fleet|Compare bike photos and rates on a phone.",
  "Choose a ride|Pick a model and the dates for the rental.",
  "Request a booking|Send the request to the rental desk on WhatsApp.",
  "https://sriganeshbikerental.in",
  "Fleet catalogue · WhatsApp"
 ],
 [
  "Rentals",
  "Several rental shops, one place to search.",
  "Comparing bikes across Hyderabad used to mean contacting each vendor separately.",
  "Bike Rental Hub brings vendor listings into a shared catalogue with location search and online booking.",
  "Search nearby|Start with a pickup location.",
  "Compare options|Browse models across different vendors.",
  "Book a bike|Send the selected bike and rental details to the vendor.",
  "https://bikerentalhub.co.in",
  "Marketplace · Location search"
 ],
 [
  "Rentals",
  "A console for the weekend.",
  "A gaming setup is a big purchase for someone who only wants it for a few days.",
  "The rental catalogue groups consoles, controllers and accessories so visitors can build a setup for their plans.",
  "Pick a console|Browse the available gaming systems.",
  "Find the extras|Check the accessories for the chosen setup.",
  "Choose dates|Request the equipment for the rental period.",
  "https://gamingrentalhub.com",
  "Product catalogue · Booking"
 ],
 [
  "Design & property",
  "A room-by-room portfolio for Gauri Interiors.",
  "A homeowner deciding on a designer needs to see relevant rooms and understand the services on offer.",
  "The planned site pairs project galleries with service descriptions and a consultation enquiry form.",
  "Explore rooms|Browse examples of completed interiors.",
  "Review services|Identify the design work that fits the space.",
  "Start a brief|Send project details to the design team.",
  "https://gauri-interior.vercel.app/",
  "Portfolio · In development"
 ],
 [
  "Food & events",
  "A digital shelf for homemade pickles.",
  "Customers ordering through messages had to ask which varieties were available before choosing a jar.",
  "We organised the range into a storefront where customers can browse the products and start a direct order.",
  "Explore the range|Browse the pickles and condiments.",
  "Compare jars|Check the product details before choosing.",
  "Place an order|Move from the selected product to a direct order.",
  "https://picklehouse.vercel.app/",
  "Storefront · Direct orders"
 ],
 [
  "Food & events",
  "From wedding inspiration to an enquiry.",
  "A couple planning a wedding and a team organising a corporate function need very different examples.",
  "We brought event categories, galleries and contact options together so visitors can find relevant work before getting in touch.",
  "Choose an event|Find weddings, corporate events or celebrations.",
  "Look through the gallery|See examples of past events.",
  "Enquire|Discuss a date and requirements with the planners.",
  "https://suvarnaevents.vercel.app/",
  "Event gallery · Enquiries"
 ],
 [
  "Design & property",
  "A quieter way to explore a property.",
  "Visitors need room to study the property before deciding whether to enquire, especially on smaller screens.",
  "This design study uses a simple layout, large visuals and a short path from browsing to contact.",
  "First impression|See the property at a glance.",
  "Explore details|Move through the visual presentation on mobile.",
  "Get in touch|Find the enquiry option when ready.",
  "https://taara-five.vercel.app/",
  "Real estate · Design study"
 ]
]
const artFor=i=>'<img width="640" height="360" alt="" src="projects/'+slugs[i]+'.svg">'
const study=i=>'projects/'+slugs[i]
const slides=portfolio.map(([group,headline],i)=>'<a class="feature" href="'+study(i)+'.html" '+(i?'hidden':'')+'>'+artFor(i)+'<div><span>'+projects[i]+'</span> ↗</div></a>').join('')
const categories=['All projects',...new Set(portfolio.map(row=>row[0]))]
const gallery=portfolio.map(([group,headline],i)=>'<a class="piece" data-group="'+group+'" href="'+study(i)+'.html"><div>'+artFor(i)+'</div><small>'+portfolio[i][8]+'</small><h3>'+projects[i]+' ↗</h3>'+p(headline)+'</a>').join('')
const reviews=pages.showcase[2].match(/<section id="testimonials".*?<\/section>/)[0]
pages.showcase[2]='<section class="exhibit"><div><small><em></em>Showcase</small><h1>Our work, <br><span>up close.</span></h1><p>From renting a scooter in Ameerpet to planning a wedding, explore how we design around the decisions customers make.</p><a href="#gallery" class="btn">Browse all seven projects ↓</a></div>'+
 '<div class="slider"><div aria-live="polite">'+slides+'</div><div class="controls"><button aria-label="Previous project">←</button><span id="count">01 / 07</span><button aria-label="Next project">→</button></div></div></section>'+
 '<section id="gallery"><small>Project archive</small><h2>Explore our projects</h2><div class="filters" role="group" aria-label="Filter projects">'+categories.map((name,i)=>'<button aria-pressed="'+(!i)+'">'+name+'</button>').join('')+'</div><div class="pieces" aria-live="polite">'+gallery+'</div></section>'+reviews
pages['book-meeting']=['Book a free meeting','Choose a time for a free 20-minute discovery call with AlphaDevs.',`<section id="meet">
<div class="intro"><small>AlphaDevs · Discovery call</small><h1>Let’s talk about<br><strong>your business.</strong></h1><p>Tell us what’s slowing you down. We’ll map out one practical next step together.</p>
<div class="facts"><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>20 minutes · Free</span><span><svg viewBox="0 0 24 24"><rect x="2" y="5" width="14" height="14" rx="3"/><path d="M16 10l6-4v12l-6-4"/></svg><b id="mode">Online meeting</b></span><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>India time (IST · UTC+5:30)</span></div>
<a href="https://wa.me/916300003773" target="_blank" rel="noopener">Prefer WhatsApp? Chat with us ↗</a></div>
<div class="planner"><div id="picker"><small>01 / 02　 Choose a time</small><h2>Pick a date</h2>
<div id="schedule" hidden><div class="month"><h3 id="month"></h3><button id="prev" aria-label="Previous month">‹</button><button id="next" aria-label="Next month">›</button></div>
<div id="dates"></div><div class="slothead"><h3 id="day"></h3><span>IST</span></div><div id="times"></div></div>
<p id="status" role="status">Checking available times…</p><button id="retry" hidden>Try again</button></div>
<form id="info" hidden method="post"><small>02 / 02　 Your details</small><h2>Who’s joining?</h2><button type="button" id="back"></button>
<label>What can we help with?<select name="service" required></select></label>
<div class="pair"><label>Your name<input required name="person" maxlength="60" autocomplete="name"></label><label>Business name<input required name="business" maxlength="80" autocomplete="organization"></label></div>
<label>Email<input type="email" required name="email" maxlength="150" autocomplete="email"></label>
<label>Phone with country code<input type="tel" name="phone" required maxlength="20" placeholder="+91 98765 43210" autocomplete="tel" pattern="[+]?[0-9 ]{8,19}"></label>
<label id="opt" hidden><input type="checkbox" name="wa"> Send meeting updates on WhatsApp</label>
<p>AlphaDevs will store these details to arrange your meeting. <a href="privacy.html" target="_blank">Privacy policy ↗</a></p><output role="status"></output><button type="submit">Request meeting →</button></form>
<div id="result" hidden tabindex="-1"><small>AlphaDevs · 20 minutes</small><h2></h2><h3></h3><p></p><a id="calendar" hidden>Save to calendar ↓</a><a class="btn" href="index.html">Back to home →</a></div></div></section>`]
const files={}
for(const [s,[t,d,b]] of Object.entries(pages))files[s+'.html']='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+t+' | AlphaDevs</title><meta name="description" content="'+d+'"><link rel="canonical" href="https://alphadevs.in/'+(s==='index'?'':s+'.html')+'"><link rel="icon" type="image/png" sizes="192x192" href="favicon.png"><link rel="apple-touch-icon" href="favicon.png"><link rel="stylesheet" href="agency.css"><script defer src="agency.js"></script>'+(s==='book-meeting'?'<link rel="stylesheet" href="meeting.css"><script defer src="meeting.js"></script>':'')+(['calling','ai-calling-crm'].includes(s)?'<link rel="stylesheet" href="caller.css"><script defer src="caller.js"></script>':'')+(['login','register'].includes(s)?'<link rel="stylesheet" href="access.css"><script defer src="access.js"></script>':'')+(s==='crm'?'<link rel="stylesheet" href="crm.css"><script defer src="crm.js"></script><script defer src="workspace.js"></script>':s==='showcase'?'<link rel="stylesheet" href="showcase.css"><script defer src="showcase.js"></script>':s==='solutions'||industries.some(([name])=>slug(name)===s)?'<link rel="stylesheet" href="industries.css"><script defer src="industries.js"></script>':s==='ai-calling-crm'?'<link rel="stylesheet" href="ai-calling-crm.css"><script defer src="ai-calling-crm.js"></script>':s==='creative-design'?'<link rel="stylesheet" href="creative-design.css"><script defer src="creative-design.js"></script>':s==='local-growth'?'<link rel="stylesheet" href="local-growth.css"><script defer src="local-growth.js"></script>':s==='digital-marketing'?'<link rel="stylesheet" href="digital-marketing.css"><script defer src="digital-marketing.js"></script>':s==='web-development'?'<link rel="stylesheet" href="web-development.css"><script defer src="web-development.js"></script>':s==='ai-automation'?'<link rel="stylesheet" href="ai-automation.css"><script defer src="ai-automation.js"></script>':s==='about'?'<link rel="stylesheet" href="about.css"><script defer src="about.js"></script>':s==='index'?'<link rel="stylesheet" href="home.css"><script defer src="home.js"></script>':'')+'</head><body>'+nav+'<main>'+b+(['login','register','crm','book-meeting'].includes(s)?'':'<aside>'+title('Get in touch','What would you like to build?')+btn('contact','Discuss your project')+'</aside>')+'</main>'+foot+'</body></html>'

require('node:fs').mkdirSync('projects',{recursive:true})
portfolio.forEach(([group,headline,challenge,solution,...rest],i)=>{
 const next=(i+1)%portfolio.length
 const visit=rest[3],category=rest[4]
 const body='<section class="exhibit case"><div><small>'+link('showcase','← Showcase')+' / '+category+'</small><h1>'+projects[i]+'</h1>'+p(headline)+'<a class="btn" href="'+visit+'" target="_blank" rel="noopener noreferrer">'+(i===3||i===6?'View preview':'Visit website')+' ↗</a></div>'+artFor(i)+'</section>'+
 '<section class="brief"><div>'+title('The challenge','What visitors need')+p(challenge)+'</div><div>'+title('Our approach',i===3?'The design plan':'What we built')+p(solution)+'</div></section>'+
 '<section class="pathway">'+title(group,i===3?'The planned experience':'The customer journey')+'<div class="steps">'+rest.slice(0,3).map((item,j)=>{const [label,detail]=item.split('|');return '<article><small>0'+(j+1)+'</small><h3>'+label+'</h3>'+p(detail)+'</article>'}).join('')+'</div></section>'+
 '<aside>'+title('Next project',link(study(next),projects[next]+' →'))+btn('contact','Discuss your project')+'</aside>'
 files[study(i)+'.html']=files['showcase.html'].replace(/<main>[\s\S]*?<\/main>/,'<main>'+body+'</main>').replace(/<title>.*?<\/title>/,'<title>'+projects[i]+' | AlphaDevs</title>').replace(/<meta name="description"[^>]*>/,'<meta name="description" content="'+headline+'">').replace('https://alphadevs.in/showcase.html','https://alphadevs.in/'+study(i)+'.html').replace(/(href|src)="(?!https?:|tel:|mailto:|#)/g,'$1="../')
})
// Single source of canonical URLs for navigation, search and sharing.
const origin='https://www.alphadevs.in'
const primary=name=>origin+'/'+(name==='index.html'?'':name.replace(/\.html$/,''))
const skipSearch=new Set(['login.html','register.html'])
const serviceCopy={
 'web-development':['Website Development in Hyderabad','Build a business website, online store or booking system with AlphaDevs in Hyderabad. Explore custom web apps, admin dashboards and maintenance.'],
 'ai-automation':['WhatsApp Chatbots & AI Automation in Hyderabad','Automate WhatsApp replies, booking requests and lead follow-ups. See how AlphaDevs connects your website, customer messages and CRM.'],
 'digital-marketing':['Digital Marketing Agency in Hyderabad','Explore Google Ads, Meta Ads, SEO and social media management from AlphaDevs. Track which campaigns bring enquiries and bookings.'],
 'local-growth':['Local SEO & Google Business Profile in Hyderabad','Help customers find you on Google Maps with a Google Business Profile, NFC review cards, QR menus and digital visiting cards from AlphaDevs.'],
 'creative-design':['Logo Design & Video Editing in Hyderabad','Explore logo design, promotional posters and video editing for your business. See how AlphaDevs takes your brand from sketch to launch.'],
 'ai-calling-crm':['AI Calling Agents & Custom CRM in Hyderabad','See how an AI calling agent handles callbacks, records customer details and sends appointment requests to your team in a custom CRM.']
}
const searchCopy={...serviceCopy,
 index:['Web Development & AI Automation in Hyderabad','AlphaDevs builds websites, WhatsApp chatbots and custom CRMs for Hyderabad businesses. Explore our projects, try the CRM demo or book a free call.'],
 services:['Web, AI Automation & Marketing Services in Hyderabad','Compare website development, WhatsApp automation, AI calling, custom CRM, digital marketing, local SEO and design services from AlphaDevs.'],
 solutions:['Business Automation Solutions by Industry'],
 'bike-car-rentals':['Bike & Car Rental Booking Automation'],
 clinics:['Clinic Appointment Booking & Reminders'],
 'real-estate':['Real Estate Lead Management & Site Visits'],
 education:['Student Enquiry & Admission Automation'],
 restaurants:['Restaurant QR Menus & Catering Enquiries'],
 'e-commerce':['E-commerce Order Tracking on WhatsApp'],
 'financial-services':['Callback Management for Financial Advisors'],
 interiors:['Lead Management for Interior Designers'],
 'local-services':['Google Maps & Online Booking for Local Services'],
 crm:['Interactive CRM Demo for Small Businesses','Try the AlphaDevs CRM dashboard with sample data. Explore calls, leads and appointments without creating an account or placing a real call.'],
 calling:['AI Calling Demo – Listen to a Sample Call'],
 showcase:['Website Portfolio & Client Projects'],
 blog:['Guides to Booking Automation & Digital Marketing'],
 about:['About AlphaDevs – Hyderabad Digital Agency'],
 contact:['Contact AlphaDevs in Hyderabad'],
 'book-meeting':['Book a Free 20-Minute Discovery Call'],
 pricing:['Website Development & Automation Pricing']
}
const escapeMeta=s=>s.replace(/&(?!(?:amp|quot|#39);)/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')
const agency={'@type':'Organization','@id':origin+'/#agency',name:'AlphaDevs',url:origin+'/',logo:origin+'/favicon.png',telephone:'+916300003773',address:{'@type':'PostalAddress',addressLocality:'Hyderabad',addressRegion:'Telangana',addressCountry:'IN'}}
const sitemap=[]
for(const name of Object.keys(files).filter(n=>n.endsWith('.html'))){
 const key=name.slice(0,-5),url=primary(name),copy=searchCopy[key]
 let html=files[name].replace(/href="(?:\.\.\/)?index\.html"/g,'href="/"').replace(/((?:href|src|action)=")((?!https?:|\/\/|mailto:|tel:)[^"?#]+)\.html(?=[?#"])/g,'$1$2')
 const title=copy?copy[0]+' | AlphaDevs':html.match(/<title>(.*?)<\/title>/)[1]
 const description=copy?.[1]||html.match(/name="description" content="([^"]*)"/)[1]
 const tags=['<title>'+escapeMeta(title)+'</title>','<meta name="description" content="'+escapeMeta(description)+'">','<link rel="canonical" href="'+url+'">']
 if(skipSearch.has(name))tags.push('<meta name="robots" content="noindex,follow">')
 else {
  sitemap.push('<url><loc>'+url+'</loc></url>')
  for(const [prop,value] of Object.entries({'og:type':'website','og:site_name':'AlphaDevs','og:title':title,'og:description':description,'og:url':url,'og:image':agency.logo,'og:image:alt':'AlphaDevs'}))tags.push('<meta property="'+prop+'" content="'+escapeMeta(value)+'">')
  tags.push('<meta name="twitter:card" content="summary">')
  const graph=[]
  if(key==='index')graph.push(agency,{'@type':'WebSite',name:'AlphaDevs',url,publisher:{'@id':agency['@id']}})
  if(serviceCopy[key])graph.push({'@type':'Service',name:title.split(' | ')[0],description,url,provider:agency,areaServed:{'@type':'City',name:'Hyderabad'}})
  if(graph.length)tags.push('<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph})+'</script>')
 }
 files[name]=html.replace(/<title>.*?<\/title><meta name="description"[^>]+><link rel="canonical"[^>]+>/,tags.join(''))
}
files['sitemap.xml']='<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+sitemap.join('')+'</urlset>'
files['robots.txt']='User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n'
for(const [name,html] of Object.entries(files))require('node:fs').writeFileSync(name,html)