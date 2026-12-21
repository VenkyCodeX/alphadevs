'use strict';
const express=require('express');
const mongoose=require('mongoose');
const {readFile}=require('node:fs/promises');
const path=require('node:path');
const {Entry,Media,Settings}=require('../models/SiteContent');
const {slugPattern,safeExternal}=require('../lib/security');
const router=express.Router();
const root=path.join(__dirname,'../..');
const base='https://alphadevs.in';
const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const ready=()=>mongoose.connection.readyState===1;
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const date=value=>value?new Date(value).toISOString().slice(0,10):'';
const route=row=>(row.kind==='blog'?'/blog/':'/showcase/')+row.slug+'/';
const image=row=>row.coverId?'<img src="/media/'+e(row.coverId._id||row.coverId)+'" alt="'+e(row.coverId.title||row.title)+'" width="640" height="400" loading="lazy">':'';
const card=row=>'<article class="ad-card" data-kind="'+e(row.category||'web-development')+'" data-featured="'+Boolean(row.featured)+'">'+image(row)+'<h3>'+e(row.title)+'</h3><p>'+e(row.summary)+'</p><p>'+e(row.category)+' '+e(date(row.publishedAt))+'</p><a href="'+e(route(row))+'">Read '+(row.kind==='blog'?'article':'case study')+'</a></article>';
const paragraphs=text=>String(text??'').split(/\n\s*\n/).filter(Boolean).map(s=>'<p>'+e(s).replace(/\n/g,'<br>')+'</p>').join('');
const published={state:'published'};
const covers=q=>q.populate('coverId','title').lean();
const newer={featured:-1,publishedAt:-1};
const conf=()=>{
  const gtm=process.env.GTM_CONTAINER_ID||'', ga=process.env.GA4_MEASUREMENT_ID||'';
  return {gtm:/^GTM-[A-Z0-9]+$/.test(gtm)?gtm:'',ga:/^G-[A-Z0-9]+$/.test(ga)?ga:''};
};

router.get('/api/site/config',wrap(async(req,res)=>{
  const settings=ready()?await Settings.findOne({key:'public'}).select('email whatsapp instagram linkedin github -_id').lean():null;
  res.json({tracking:conf(),contact:settings});
}));
router.get('/media/:id',wrap(async(req,res)=>{
  if (!ready()||!/^[0-9a-f]{24}$/i.test(req.params.id)) return res.sendStatus(404);
  const exists=await Entry.exists({...published,coverId:req.params.id});
  if (!exists) return res.sendStatus(404);
  const media=await Media.findById(req.params.id).select('+bytes').lean();
  if (!media||!['image/jpeg','image/png','image/webp'].includes(media.mime)) return res.sendStatus(404);
  res.set('Content-Type',media.mime).set('Cache-Control','public, max-age=60').send(Buffer.isBuffer(media.bytes)?media.bytes:Buffer.from(media.bytes.buffer));
}));
router.get('/',wrap(async(req,res,next)=>{
  if (!ready()) return next();
  let html=await readFile(path.join(root,'index.html'),'utf8');
  const [settings,testimonials]=await Promise.all([Settings.findOne({key:'public'}).lean(),Entry.find({...published,kind:'testimonial'}).sort(newer).limit(6).lean()]);
  if (settings?.seoDescription) html=html.replace(/(<meta name="description" content=")[^"]+"/,(_,prefix)=>prefix+e(settings.seoDescription)+'"');
  if (testimonials.length) html=html.replace('<!--AD_TESTIMONIALS-->',()=>'<section class="ad-section"><h2>Client testimonials</h2><div class="ad-grid">'+testimonials.map(t=>'<figure class="ad-card"><blockquote>'+e(t.body)+'</blockquote><figcaption>'+e(t.title)+'</figcaption></figure>').join('')+'</div></section>');
  res.type('html').send(html);
}));
router.get(['/blog','/showcase'],wrap(async(req,res,next)=>{
  if (!ready()) return next();
  const blog=req.path.startsWith('/blog');
  const rows=await covers(Entry.find({...published,kind:blog?'blog':'project'}).sort(newer).limit(100));
  if (!rows.length) return next();
  let html=await readFile(path.join(root,blog?'blog/index.html':'showcase/index.html'),'utf8');
  html=html.replace(blog?'<!--AD_BLOG_ROWS-->':'<!--AD_PROJECT_ROWS-->',()=>rows.map(card).join(''));
  if (blog) html=html.replace('id="ad-blog-empty"','id="ad-blog-empty" hidden');
  res.type('html').send(html);
}));
router.get(['/blog/:slug','/showcase/:slug'],wrap(async(req,res,next)=>{
  if (!ready()||!slugPattern.test(req.params.slug)) return next();
  const kind=req.path.startsWith('/blog/')?'blog':'project';
  const row=await covers(Entry.findOne({...published,kind,slug:req.params.slug}));
  if (!row) return next();
  const same=await covers(Entry.find({...published,kind,category:row.category,slug:{$ne:row.slug}}).sort(newer).limit(3));
  let html=await readFile(path.join(root,kind==='blog'?'blog/index.html':'showcase/index.html'),'utf8');
  const url=base+route(row), description=e(row.seoDescription||row.summary), title=e(row.seoTitle||row.title);
  html=html.replace(/<title>[^<]+<\/title>/,()=>'<title>'+title+' | AlphaDevs</title>')
    .replace(/(<meta name="description" content=")[^"]+"/,(_,p)=>p+description+'"')
    .replace(/(<meta property="og:description" content=")[^"]+"/,(_,p)=>p+description+'"')
    .replace(/(<meta property="og:title" content=")[^"]+"/,(_,p)=>p+title+'"')
    .replace(/(<meta property="og:url" content=")[^"]+"/,(_,p)=>p+url+'"')
    .replace(/(<link rel="canonical" href=")[^"]+"/,(_,p)=>p+url+'"');
  const live=safeExternal(row.liveUrl);
  const minutes=Math.max(1,Math.ceil((row.body||'').trim().split(/\s+/).length/220));
  const details='<article class="ad-section" data-article-kind="'+kind+'"><p class="ad-kicker">'+e(row.category||kind)+'</p><h1>'+e(row.title)+'</h1><p class="ad-lead">'+e(row.summary)+'</p><p>AlphaDevs Team · '+date(row.publishedAt)+(kind==='blog'?' · '+minutes+' min read':'')+'</p>'+image(row)+paragraphs(row.body)+(row.technologies?.length?'<p>Technologies: '+e(row.technologies.join(', '))+'</p>':'')+(live?'<p><a href="'+e(live)+'" rel="noopener noreferrer">View live project</a></p>':'')+'<p><a href="https://wa.me/?text='+encodeURIComponent(url)+'">Share on WhatsApp</a></p></article>';
  html=html.replace(/<main id="main-content">[\s\S]*<\/main>/,()=>'<main id="main-content" class="ad-shell">'+details+(same.length?'<section class="ad-section"><h2>Related '+(kind==='blog'?'articles':'projects')+'</h2><div class="ad-grid">'+same.map(card).join('')+'</div></section>':'')+'</main>');
  res.type('html').send(html);
}));
router.get('/sitemap.xml',wrap(async(req,res,next)=>{
  if(!ready())return next();
  const source=await readFile(path.join(root,'sitemap.xml'),'utf8');
  const records=await Entry.find({...published,kind:{$in:['project','blog']}}).select('kind slug updatedAt').limit(1000).lean();
  const urls=records.map(row=>'<url><loc>'+base+route(row)+'</loc><lastmod>'+date(row.updatedAt)+'</lastmod></url>').join('');
  res.type('application/xml').send(source.replace('</urlset>',urls+'</urlset>'));
}));
module.exports=router;
