from pathlib import Path
from html import escape as eh
import json, subprocess
from urllib.parse import quote
R=Path(__file__).resolve().parent.parent
catalog=json.loads(subprocess.check_output(['node','-p','JSON.stringify(require("./site/catalog.cjs"))'],cwd=R))
services,industries=catalog.values()
lookup={item[1]:(category[1],item) for category in services for item in category[3]}
BASE='https://alphadevs.in'
LOGO='/images/AlphaDev_logo.png'
EMAIL='alphadevs@alphadevs.in'
WA='https://wa.me/916300003773'
contact=lambda what: WA+'?text='+quote('Hi AlphaDevs, I would like to discuss '+what+'.')
a=lambda uri,label,attr='':f'<a href="{eh(uri)}" {attr}>{eh(label)}</a>'
service=lambda slug:'/services/'+slug+'/'
solution=lambda slug:'/solutions/'+slug+'/'
links=[('/','Home'),('/about/','About'),('/services/','Services'),('/solutions/','Solutions'),('/showcase/','Showcase'),('/blog/','Blog')]
def nav(route):
    def group(name,body,iswide=False):
        current=' aria-current="true"' if route.startswith('/'+name.lower()+'/') else ''
        return f'<li class="ad-group{" ad-wide" if iswide else ""}"><button type="button" aria-expanded="false" aria-controls="{name}-choices"{current}>{name} <span aria-hidden="true">⌄</span></button><div class="ad-menu" id="{name}-choices" hidden>{body}</div></li>'
    menu=''.join('<div>'+a(service(sl),n,'class="ad-category"')+'<ul>'+''.join('<li>'+a(service(sl)+'#'+item[1],item[0])+'</li>' for item in items)+'</ul></div>' for n,sl,d,items in services)
    choices='<ul>'+''.join('<li>'+a(solution(sl),n)+'</li>' for n,sl,d,items in industries)+'</ul>'
    li=lambda uri,n:'<li>'+a(uri,n,'aria-current="page"' if uri==route or (uri!="/" and route.startswith(uri)) else '')+'</li>'
    items=li(*links[0])+li(*links[1])+group('Services',menu,True)+group('Solutions',choices)+li(*links[4])+li(*links[5])
    return f'<header class="ad-top"><nav class="ad-shell ad-nav" aria-label="Main"><a class="ad-brand" href="/"><img src="{LOGO}" width="42" height="42" alt=""><span>Alpha<span>Devs</span></span></a><button class="ad-toggle" aria-expanded="false" aria-controls="main-menu">Menu</button><ul id="main-menu" class="ad-nav-list">{items}</ul></nav></header>'
def footer():
    footlinks=''.join(a(u,n) for u,n in links)
    legal=''.join(a('/'+u+'/',n) for u,n in [('privacy','Privacy Policy'),('terms','Terms of Service'),('refunds','Refund and Cancellation Policy')])
    social=a('https://www.instagram.com/alphadevs.in/','Instagram')+a('https://github.com/AlphaDevsIN','GitHub')+a(WA,'WhatsApp')+a('mailto:'+EMAIL,EMAIL)
    return f'<footer class="ad-footer"><div class="ad-shell ad-footer-grid"><div><a class="ad-brand" href="/"><img src="{LOGO}" width="42" height="42" alt=""><span>Alpha<span>Devs</span></span></a><p>Web development, automation and digital marketing for businesses.</p><p>MSME registered · Hyderabad, India</p></div><div><h2>Explore</h2>{footlinks}</div><div><h2>Legal</h2>{legal}</div><div><h2>Connect</h2>{social}</div></div><div class="ad-shell ad-copyright">© <span data-year>2026</span> AlphaDevs</div></footer>{a(contact("a project"),"Chat on WhatsApp","class=\"ad-float\"")}'
def hero(label,title,desc,extra=''):
    return f'<div class="ad-hero"><p class="ad-kicker">{eh(label)}</p><h1>{title}</h1><p class="ad-lead">{eh(desc)}</p>{extra}</div>'
def section(title,body,tag=''):
    return f'<section class="ad-section">{f"<p class=ad-kicker>{eh(tag)}</p>" if tag else ""}<h2>{eh(title)}</h2>{body}</section>'
def cta(topic='a project',label='Let’s talk about your project'):
    return f'<section class="ad-cta"><h2>{eh(label)}</h2><p>Tell us what you want to improve. We can help you choose a sensible first step.</p>{a("/#contact","Start a Project","class=\"ad-btn ad-primary\"")} {a(contact(topic),"Talk to an Expert","class=\"ad-btn\"")}</section>'
def card(title,desc,url=None):
    return f'<article class="ad-card"><h3>{eh(title)}</h3><p>{eh(desc)}</p>{a(url,"Explore "+title) if url else ""}</article>'
def cards(cs):
    return '<div class="ad-grid">'+''.join(cs)+'</div>'
def faq(rows):
    return section('Frequently asked questions',''.join(f'<details class="ad-faq"><summary>{eh(q)}</summary><p>{eh(ans)}</p></details>' for q,ans in rows))
routes=[]
def page(route,title,desc,body,private=False,file=None):
    here=BASE+route
    meta=f'<meta name="description" content="{eh(desc)}"><link rel="canonical" href="{eh(here)}"><meta property="og:type" content="website"><meta property="og:title" content="{eh(title)}"><meta property="og:description" content="{eh(desc)}"><meta property="og:url" content="{eh(here)}"><meta property="og:image" content="{BASE+LOGO}">'
    structured={'@context':'https://schema.org','@type':'Organization','name':'AlphaDevs','url':BASE,'logo':BASE+LOGO,'email':EMAIL} if route=='/' else {'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Home','item':BASE+'/'},{'@type':'ListItem','position':2,'name':title,'item':here}]}
    if route.startswith('/services/') and route!='/services/':
        structured=[structured,{'@context':'https://schema.org','@type':'Service','name':title,'description':desc,'url':here,'provider':{'@type':'Organization','name':'AlphaDevs','url':BASE}}]
    if not private: meta+='<script type="application/ld+json">'+json.dumps(structured).replace('<','\\u003c')+'</script>'
    if private: meta+='<meta name="robots" content="noindex, nofollow">'
    content=f'''<!doctype html>
<html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{eh(title)} | AlphaDevs</title>{meta}<link rel="icon" href="{LOGO}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/site/redesign.css"><script src="/site/redesign.js" defer></script></head>
<body class="ad-redesign"><a class="ad-skip" href="#main-content">Skip to content</a>{nav(route)}<main id="main-content">{body}</main>{footer()}</body></html>
'''
    path=R/(file or ((route.strip('/')+'/') if route.strip('/') else '')+'index.html')
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(content,encoding='utf-8')
    if not private: routes.append(route)
s_cards=lambda:cards(card(n,d,service(sl)) for n,sl,d,l in services)
i_cards=lambda:cards(card(n,d,solution(sl)) for n,sl,d,l in industries)
stack='<ul class="ad-stack">'+''.join('<li>'+n+'</li>' for n in ['HTML','CSS','JavaScript','React','Node.js','Express.js','MongoDB','Python','n8n','GitHub'])+'</ul>'
buttons='<div class="ad-actions">'+a('#contact','Start a Project','class="ad-btn ad-primary"')+a(contact('a consultation'),'Talk to an Expert','class="ad-btn"')+'</div>'
background='<div class="hero-bg" aria-hidden="true"><div class="hero-aurora"><div class="aurora-1"></div><div class="aurora-2"></div><div class="aurora-3"></div></div><canvas id="particles-canvas"></canvas><div class="hero-grid"></div></div>'
marquee='<section class="ad-tech-section"><h2>Tools we build with</h2><div class="ad-marquee">'+stack+stack.replace('<ul class="ad-stack">','<ul class="ad-stack" aria-hidden="true">')+'</div></section>'
nodes='<div class="ad-node-vis" aria-hidden="true"><div class="ad-orbit"></div><div class="ad-orbit ad-orbit-inner"></div><div class="ad-node-core"><img src="'+LOGO+'" alt="" width="92" height="92"></div>'+''.join(f'<span class="ad-node ad-node-{p}">{n}</span>' for p,n in enumerate(['Web Development','AI & Automation','Digital Marketing','Local Growth']))+'</div>'
high='<ul class="ad-highlights">'+''.join(f'<li><strong>{k}</strong><span>{n}</span></li>' for k,n in [('24','Digital services'),('6','Service categories'),('AI','Powered solutions'),('MSME','Registered business')])+'</ul>'
form='''<form id="ad-enquiry" class="ad-form" method="post" action="/api/contact">
<label>Full name<input name="name" autocomplete="name" maxlength="100" required></label><label>Business name<input name="business" autocomplete="organization" maxlength="150"></label>
<label>Email address<input type="email" name="email" autocomplete="email" maxlength="254" required></label><label>Phone number <small>(optional)</small><input type="tel" name="phone" autocomplete="tel" maxlength="24"></label>
<label>Business category<select name="industry"><option value="">Select a category</option>'''+''.join('<option>'+eh(n)+'</option>' for n,sl,d,l in industries)+'''<option>Other</option></select></label>
<label>Interested service<select name="subject"><option>General enquiry</option>'''+''.join('<option>'+eh(n)+'</option>' for n,sl,d,l in services)+'''</select></label>
<label class="ad-full">What would you like to improve?<textarea name="message" rows="5" maxlength="2000" required></textarea></label>
<label class="ad-full ad-check"><input type="checkbox" name="consent" required> I agree that AlphaDevs may contact me about this enquiry.</label>
<div class="ad-honeypot" aria-hidden="true"><label>Leave blank<input name="website" tabindex="-1" autocomplete="off"></label></div>
<div class="ad-full"><button class="ad-btn ad-primary" type="submit">Send enquiry</button><p class="ad-form-status" role="status"></p></div></form>'''
enquire=f'<section id="contact" class="ad-section ad-contact"><div><p class="ad-kicker">Get in touch</p><h2>Start a project</h2><p>Tell us what you need. For a quick conversation, WhatsApp or email us directly.</p><p>{a(WA,"WhatsApp AlphaDevs")} · {a("mailto:"+EMAIL,EMAIL)}</p></div>{form}</section>'
page('/', 'Web development, automation and digital marketing','AlphaDevs builds websites, intelligent automation and digital marketing solutions for businesses.',f'<section class="ad-home-hero" id="hero">{background}<div class="ad-shell ad-hero-layout">{hero("Your digital growth partner","We Build Digital Solutions.<br><span>We Automate Business Growth.</span>","From powerful websites and intelligent automation to digital marketing, AlphaDevs helps businesses work smarter, save time and grow faster.",buttons)}{nodes}</div></section><div class="ad-shell">{high}{section("What we can build for you",s_cards(),"Our services")}{section("Solutions for your industry",i_cards(),"Business challenges")}<!--AD_TESTIMONIALS-->{enquire}</div>{marquee}')
about=hero('About AlphaDevs','Building Technology.<br><span>Empowering Businesses.</span>','We help businesses transform, automate and grow through software, automation and digital strategy.')
about+=section('Mission and vision',cards([card('Our mission','Make modern technology, intelligent automation and digital solutions accessible to businesses of all sizes.'),card('Our vision','Become a trusted technology partner for businesses worldwide through practical digital transformation.')]))
about+=section('Why choose AlphaDevs?',cards(card(n,d) for n,d in [('Affordable Solutions','Start with the features you need.'),('AI-Driven Innovation','Use automation where it saves time.'),('Custom Development','Build around your team’s process.'),('Security and Reliability','Plan for data access, testing and ongoing operation.'),('Dedicated Support','Get a clear handover and support options.'),('Growth-Focused Approach','Agree on the result the project should help you reach.')]))
about+=section('Our core values','<p>Innovation, transparency, customer satisfaction, quality, reliability and continuous improvement.</p>')
process=['Discovery and Consultation','Strategy and Planning','Design and Development','Testing and Quality Assurance','Launch and Deployment','Support and Maintenance']
steps='<ol class="ad-process">'+''.join(f'<li>{eh(n)}</li>' for n in process)+'</ol>'
page('/about/','About','Learn about the AlphaDevs team’s mission, approach and development process.','<div class="ad-shell">'+about+section('How we work',steps)+section('Tools we build with',stack)+cta()+'</div>')
page('/services/','Services','Explore six AlphaDevs digital service categories.','<div class="ad-shell">'+hero('Our services','Find the right service','Choose what you want to build, improve or automate.')+s_cards()+cta()+'</div>')
page('/solutions/','Solutions','Explore website and automation solutions for seven business sectors.','<div class="ad-shell">'+hero('Solutions by industry','Start with the problem','Explore common challenges and see where AlphaDevs can help.')+i_cards()+cta()+'</div>')
for name,slug,desc,items in services:
    contents='<div class="ad-grid">'+''.join(f'<article class="ad-card" id="{key}"><p class="ad-kicker">{eh(name)}</p><h2>{eh(n)}</h2><p>{eh(copy)}</p><ul>'+''.join('<li>'+eh(t)+'</li>' for t in features.split('; '))+'</ul>'+a('/#contact','Enquire about '+n)+'</article>' for n,key,copy,features in items)+'</div>'
    body=hero('AlphaDevs Services',eh(name),desc)+contents+section('How we work',steps)+faq([('Can you work with what we already use?','We review your current tools first and reuse what makes sense.'),('How do I get a quote?','Tell us what you need. We’ll clarify the scope before proposing a quotation.')])+cta(name.lower())
    page(service(slug),name,desc,'<div class="ad-shell">'+body+'</div>')
for name,slug,desc,pairs in industries:
    rows=[]
    for issue,key in pairs:
        cat,item=lookup[key]
        rows.append(f'<article class="ad-card"><p class="ad-kicker">Common challenge</p><h3>{eh(issue)}</h3><p>{eh(item[2])}</p>{a(service(cat)+"#"+key,item[0])}</article>')
    extra='<p>Automation here is for scheduling and general administrative information. It does not provide diagnoses or clinical advice. Do not send patient records through a general enquiry form.</p>' if slug=='hospitals-clinics' else ''
    if slug=='bike-car-rentals': extra+='<p>'+a('/projects/sriganeshbikerental.html','See the Sri Ganesh Bike Rentals case study')+'</p>'
    body=hero('Business solutions',eh(name),desc)+section('How AlphaDevs can help',cards(rows)+extra)+faq([('Do we need to replace all our existing tools?','No. We start with the bottleneck and look for ways to use what already works.'),('What should we bring to a consultation?','Share what takes the most time today and what a better process would look like.')])+cta(name.lower(),'Talk through your workflow')
    page(solution(slug),name,desc,'<div class="ad-shell">'+body+'</div>')
projects=[
('Sri Ganesh Bike Rental','sriganeshbikerental','sriganeshlogo.png','Rental website and a clearer path from browsing bikes to booking.'),
('Gaming Rental Hub','gaminghub','gaminghub.jpeg','Showcase for a gaming gear rental business.'),
('Pickle House','picklehouse','pickleHouseLogo.png','Website for a food manufacturing and pickle business.'),
('Suvarna Events','suvarnaevents','SuvarnaLogo.png','Website showcasing event planning services.'),
('Taara','taara','TaaraLogo.png','Website presenting a villa development.'),
('Interior Concepts','interiorconcepts',None,'Portfolio website for interior design work.'),
('Bike Rental Hub','bikerentalhub','bikeRH.jpeg','A bike rental project featured in the existing catalogue.')
]
project_details={
 'sriganeshbikerental':('The business needed a clearer way to present its bikes and answer reservation enquiries.','We built a fleet showcase with contact and booking paths, including direct WhatsApp.','HTML, CSS and JavaScript','https://www.sriganeshbikerental.in/'),
 'gaminghub':('Customers needed a way to learn about rental equipment online.','The website organizes the rental offering and presents a way to get in touch.',None,None),
 'picklehouse':('The business needed a place to introduce its products online.','The website brings the product catalogue and brand story together.',None,None),
 'suvarnaevents':('Prospective clients needed to understand the types of events the business supports.','The website presents event services and a path to send an enquiry.',None,None),
 'taara':('Prospective buyers needed information about the development in one place.','The website presents the villa development and its enquiry options.',None,None),
 'interiorconcepts':('The studio needed a place to present its work.','The portfolio groups interior projects so potential clients can browse them.',None,None),
 'bikerentalhub':('A rental offering needed a customer-facing website.','The project explores ways to present rental options and collect enquiries.',None,None),
}
for n,sl,img,d in projects:
    issue,built,tech,live=project_details[sl]
    extra='<p>'+a(live,'Visit live site')+'</p>' if live else ''
    if tech: extra+=section('Technology','<p>'+eh(tech)+'</p>')
    visual=f'<img class="ad-case-logo" src="/images/{img}" alt="{eh(n)} logo" width="96" height="96">' if img else ''
    page('/projects/'+sl+'.html',n,d,'<div class="ad-shell" data-article-kind="project">'+hero('Case study',eh(n),d)+visual+section('The challenge','<p>'+eh(issue)+'</p>')+section('What AlphaDevs built','<p>'+eh(built)+'</p>')+extra+cta()+'</div>',file='projects/'+sl+'.html')
project_cards=''.join(f'<article class="ad-card" data-kind="web-development">'+(f'<img src="/images/{img}" alt="{eh(n)} logo" width="96" height="96" loading="lazy">' if img else '')+f'<h3>{eh(n)}</h3><p>{eh(d)}</p>{a("/projects/"+sl+".html","Read case study")}</article>' for n,sl,img,d in projects)
filters='<div class="ad-filters" aria-label="Filter projects">'+''.join(f'<button type="button" data-filter="{v}" aria-pressed="{str(v=="all").lower()}">{n}</button>' for v,n in [('all','All Projects'),('web-development','Web Development'),('automation','AI & Automation'),('creative','Creative Designs')])+'</div>'
page('/showcase/','Showcase','Explore projects previously featured by AlphaDevs.','<div class="ad-shell">'+hero('Our work','Ideas Turned Into Reality.<br><span>Technology That Makes a Difference.</span>','Explore websites and business tools from AlphaDevs.')+filters+'<div id="ad-projects" class="ad-grid">'+project_cards+'<!--AD_PROJECT_ROWS--></div><p id="ad-empty-projects" hidden>No published projects in this category yet.</p>'+section("Automation demos",'<p>Public demos are not available yet. Contact us to discuss a WhatsApp, booking, lead management or support workflow for your business.</p>')+cta()+'</div>')
page('/blog/','Blog','Practical insights from AlphaDevs about digital growth and automation.','<div class="ad-shell">'+hero('Insights','Insights. Innovation.<br><span>Technology.</span>','Ideas in web development, automation and digital growth.')+'<div class="ad-filters"><label for="ad-blog-search">Search articles</label><input id="ad-blog-search" type="search"><label for="ad-blog-category">Category</label><select id="ad-blog-category"><option value="">All categories</option></select></div><div id="ad-blog-results" class="ad-grid"><!--AD_BLOG_ROWS--></div><p id="ad-blog-empty">No reviewed articles are published yet.</p>'+cta()+'</div>')
for slug,title,copy in [
('privacy','Privacy Policy','Proposed scope: contact information you choose to submit, use of that information to respond to enquiries, and choices for contacting AlphaDevs. Analytics and retention details must be verified before publication.'),
('terms','Terms of Service','Proposed scope: use of the website and project terms agreed separately in a written quotation or contract. The commercial terms have not been finalized on this page.'),
('refunds','Refund and Cancellation Policy','Proposed scope: cancellations and refunds are governed by the terms agreed for each project. No standard refund eligibility or timeline is asserted here.')]:
    page('/'+slug+'/',title,'Draft for owner review.','<div class="ad-shell">'+hero('Owner review draft',title,copy)+f'<p>{a("mailto:"+EMAIL,EMAIL)}</p></div>',True)
page('/404.html','Page not found','This AlphaDevs page was not found.','<div class="ad-shell">'+hero('404','Page not found','The page may have moved. You can return home or browse our services.')+a('/','Back to AlphaDevs')+'</div>',True,'404.html')
(R/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+BASE+x+'</loc></url>\n' for x in routes)+'</urlset>\n')
(R/'robots.txt').write_text('User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /backend/\nSitemap: https://alphadevs.in/sitemap.xml\n')
