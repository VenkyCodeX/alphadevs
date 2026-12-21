'use strict';
require('dotenv').config();
const express=require('express');
const cors=require('cors');
const helmet=require('helmet');
const path=require('node:path');
const mongoose=require('mongoose');
const connectDB=require('./config/db');
const app=express();
const root=path.join(__dirname,'..');
const onVercel=process.env.VERCEL==='1';
const production=process.env.NODE_ENV==='production'||onVercel;
const origin=process.env.SITE_ORIGIN || (production?'https://alphadevs.in':'http://localhost:5000');
if (process.env.TRUST_PROXY_HOPS) app.set('trust proxy',Number(process.env.TRUST_PROXY_HOPS));
if (process.env.MONGO_URI && !onVercel) connectDB();
app.disable('x-powered-by');
app.use(helmet({contentSecurityPolicy:false,crossOriginEmbedderPolicy:false,strictTransportSecurity:production}));
app.use(cors({origin:[origin,process.env.FRONTEND_URL,process.env.FRONTEND_URL_PROD].filter(Boolean),methods:['GET','POST','PATCH','DELETE'],credentials:true}));
if (onVercel) app.use((req,res,next)=>{
  if (process.env.VERCEL_ENV==='preview') res.set('X-Robots-Tag','noindex, nofollow');
  if (/^\/(?:api(?:\/|$)|blog(?:\/|$)|showcase(?:\/|$)|media(?:\/|$)|sitemap\.xml$|$)/.test(req.path)) {
    return connectDB.connectOnRequest().then(()=>next(),next);
  }
  next();
});
app.use(express.json({limit:'40kb'}));
app.use(express.urlencoded({extended:false,limit:'12kb'}));
app.get('/api/health',(req,res)=>res.set('Cache-Control','no-store').json({status:'ok',project:'AlphaDevs',db:mongoose.connection.readyState===1?'connected':'disconnected'}));
app.use('/api/contact',require('./routes/contact'));
app.use('/api/reviews',require('./routes/reviews'));
app.use('/api/cms',require('./routes/cms'));
app.use('/api/admin',(req,res)=>res.status(410).json({success:false,message:'Use the new admin dashboard.'}));
app.get('/business-website.html',(req,res)=>res.redirect(301,'/services/web-development/#business-websites'));
app.get('/admin.html',(req,res)=>res.redirect(301,'/admin/'));
app.get(['/admin','/admin/'],(req,res)=>{
  res.set({'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"});
  res.sendFile(path.join(root,'admin/index.html'));
});
app.use(require('./routes/public-site'));
if (onVercel) {
  // HTML stays in the Function so private and dynamic routes are not shadowed by CDN files.
  app.get(/^\/(about|services|solutions|showcase|blog|privacy|terms|refunds|projects)(?:\/([a-z0-9-]+))?\/?$/, (req,res,next)=>{
    const [,section,slug]=req.path.match(/^\/([a-z-]+)(?:\/([a-z0-9-]+))?\/?$/);
    const file=path.join(root,section,slug||'','index.html');
    res.sendFile(file,e=>{if(e){if(e.status===404)next();else next(e);}});
  });
  app.get(/^\/projects\/[a-z0-9-]+\.html$/, (req,res,next)=>{
    res.sendFile(path.join(root,req.path),e=>{if(e){if(e.status===404)next();else next(e);}});
  });
} else {
  for (const dir of ['about','services','solutions','showcase','blog','privacy','terms','refunds','images','projects']) {
    app.use('/'+dir,express.static(path.join(root,dir),{dotfiles:'deny'}));
  }
}
for (const file of ['index.html','style.css','robots.txt','sitemap.xml','script.js','reviews.js','site/redesign.css','site/redesign.js','site/admin.js']) {
  app.get('/'+file,(req,res)=>res.sendFile(path.join(root,file)));
}
app.get('/',(req,res)=>res.sendFile(path.join(root,'index.html')));
app.use('/api',(req,res)=>res.status(404).json({success:false,message:'Endpoint not found.'}));
app.use((req,res)=>res.status(404).sendFile(path.join(root,'404.html')));
app.use((err,req,res,next)=>{
  if(res.headersSent)return next(err);
  const status=err.status===413?413:err.status===400?400:500;
  if(status===500)console.error('Request failed:',err.name);
  res.status(status).json({success:false,message:status===413?'Upload is too large.':status===400?'Invalid request.':'Something went wrong.'});
});
if(require.main===module)app.listen(process.env.PORT||5000,()=>console.log('AlphaDevs server listening'));
module.exports=app;
