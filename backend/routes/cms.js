'use strict';
const express = require('express');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const { Entry, Media, Session, Audit, Settings } = require('../models/SiteContent');
const Contact = require('../models/Contact');
const Review = require('../models/Review');
const { hashToken, sessionToken, verifyPassword, cookieToken, fromWebsite, safeText, slugPattern, safeExternal } = require('../lib/security');

const router = express.Router();
const SESSION_MS = 8 * 60 * 60 * 1000;
const cookies = () => ({ httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' || process.env.VERCEL === '1', path: '/' });
const wrap = handler => (req,res,next) => Promise.resolve(handler(req,res,next)).catch(next);
const fail = (res,status,message) => res.status(status).json({ success:false, message });
const dbReady = () => mongoose.connection.readyState === 1;
const writeLimit = rateLimit({windowMs:60000,limit:60,standardHeaders:true,legacyHeaders:false});
const loginLimit = rateLimit({windowMs:15*60000,limit:10,standardHeaders:true,legacyHeaders:false});
const audit = (action,resource) => Audit.create({action,resource}).catch(() => console.warn('CMS audit entry could not be saved'));
const sameOrigin = (req,res,next) => fromWebsite(req) ? next() : fail(res,403,'Request origin not allowed.');
const decodeTitle = value => { try { return decodeURIComponent(value || ''); } catch { return ''; } };
const isId = value => typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value);
router.use((req,res,next) => { res.set('Cache-Control','no-store'); res.set('X-Robots-Tag','noindex, nofollow'); next(); });

router.post('/login', loginLimit, sameOrigin, wrap(async (req,res) => {
  if (!process.env.ADMIN_PASSWORD_HASH || !dbReady()) return fail(res,503,'Admin sign-in is not configured.');
  if (!await verifyPassword(req.body?.password, process.env.ADMIN_PASSWORD_HASH)) {
    await audit('login_denied','admin');
    return fail(res,401,'Invalid password.');
  }
  const existing = cookieToken(req);
  if (existing) await Session.deleteOne({tokenHash:hashToken(existing)});
  const token = sessionToken();
  await Session.create({tokenHash:hashToken(token),expiresAt:new Date(Date.now()+SESSION_MS)});
  await audit('login','admin');
  res.cookie('ad_session',token,{...cookies(),maxAge:SESSION_MS}).json({success:true});
}));
const authorized = wrap(async (req,res,next) => {
  const token = cookieToken(req);
  if (!token || !process.env.ADMIN_PASSWORD_HASH) return fail(res,401,'Sign in first.');
  if (!dbReady()) return fail(res,503,'Database unavailable.');
  const session = await Session.findOne({tokenHash:hashToken(token),expiresAt:{$gt:new Date()}});
  if (!session) return fail(res,401,'Sign in first.');
  req.adSession = session;
  next();
});
router.use(authorized);
router.use((req,res,next) => ['GET','HEAD'].includes(req.method) ? next() : sameOrigin(req,res,next));
router.use(writeLimit);
router.get('/session', (req,res) => res.json({success:true}));
router.post('/logout',wrap(async (req,res) => {
  await req.adSession.deleteOne();
  await audit('logout','admin');
  res.clearCookie('ad_session',cookies()).json({success:true});
}));
router.get('/overview',wrap(async (req,res)=>{
  const [projects,blogs,enquiries,activity]=await Promise.all([
    Entry.countDocuments({kind:'project',state:'published'}), Entry.countDocuments({kind:'blog',state:'published'}),
    Contact.countDocuments(), Audit.find().sort({createdAt:-1}).limit(15).lean()
  ]);
  res.json({projects,blogs,enquiries,activity});
}));
router.get('/entries',wrap(async (req,res)=>res.json(await Entry.find().sort({updatedAt:-1}).limit(200).lean())));
function entry(body) {
  const kind=safeText(body.kind,20), slug=safeText(body.slug,100), title=safeText(body.title,150);
  const state=safeText(body.state,20) || 'draft';
  if (!['project','blog','testimonial'].includes(kind) || !slugPattern.test(slug) || !title ||
      !['draft','published','archived'].includes(state) || (state==='published' && body.confirmPublish!==true)) return null;
  const fields={
    kind,slug,title,state,category:safeText(body.category,70),summary:safeText(body.summary,400),
    body:safeText(body.body,24000),seoTitle:safeText(body.seoTitle,65),seoDescription:safeText(body.seoDescription,165),
    technologies:safeText(body.technologies,350).split(',').map(s=>s.trim()).filter(Boolean).slice(0,20),
    liveUrl:safeExternal(body.liveUrl),coverId:isId(body.coverId)?body.coverId:null,featured:body.featured===true
  };
  if (state==='published' && (!fields.summary || !fields.body)) return null;
  return fields;
}
const saveEntry = wrap(async (req,res) => {
  const data=entry(req.body || {});
  if (!data) return fail(res,400,'Check the content fields and confirm publication if requested.');
  if (req.params.id && !isId(req.params.id)) return fail(res,400,'Invalid record ID.');
  if (data.coverId && !await Media.exists({_id:data.coverId})) return fail(res,400,'Choose an image from the media library.');
  const existing = req.params.id ? await Entry.findById(req.params.id) : null;
  if (req.params.id && !existing) return fail(res,404,'Record not found.');
  if (data.state==='published') data.publishedAt=existing?.publishedAt || new Date();
  try {
    const saved=existing ? await Object.assign(existing,data).save() : await Entry.create(data);
    await audit('entry_'+data.state,data.kind+':'+data.slug);
    res.status(existing?200:201).json(saved);
  } catch (error) {
    if (error.code===11000) return fail(res,409,'This slug is already in use.');
    throw error;
  }
});
router.post('/entries',saveEntry);
router.patch('/entries/:id',saveEntry);
router.get('/enquiries',wrap(async (req,res)=>res.json(await Contact.find().select('-ip').sort({createdAt:-1}).limit(100).lean())));
router.get('/reviews',wrap(async (req,res)=>res.json(await Review.find().sort({createdAt:-1}).limit(100).lean())));
router.patch('/reviews/:id/toggle',wrap(async (req,res)=>{
  if (!isId(req.params.id)) return fail(res,400,'Invalid review ID.');
  const review=await Review.findById(req.params.id);
  if (!review) return fail(res,404,'Review not found.');
  review.approved=!review.approved;
  await review.save();
  await audit('review_visibility',String(review._id));
  res.json({success:true,approved:review.approved});
}));
router.get('/media',wrap(async(req,res)=>res.json(await Media.find().sort({createdAt:-1}).limit(200).select('_id title mime createdAt').lean())));
router.post('/media',express.raw({type:['image/png','image/jpeg','image/webp'],limit:'1000kb'}),wrap(async(req,res)=>{
  const b=req.body, mime=req.get('content-type');
  if (!Buffer.isBuffer(b)||b.length<16) return fail(res,400,'Upload a PNG, JPEG or WebP image under 1 MB.');
  const valid=mime==='image/png'&&b.subarray(0,8).toString('hex')==='89504e470d0a1a0a' ||
    mime==='image/jpeg'&&b.subarray(0,3).toString('hex')==='ffd8ff' ||
    mime==='image/webp'&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP';
  if (!valid) return fail(res,400,'Image content does not match its file type.');
  const saved=await Media.create({mime,bytes:b,title:safeText(decodeTitle(req.get('x-image-title')),120)||'Image'});
  await audit('media_upload',String(saved._id));
  res.status(201).json({_id:saved._id,title:saved.title,mime:saved.mime});
}));
router.delete('/media/:id',wrap(async(req,res)=>{
  if (!isId(req.params.id)) return fail(res,400,'Invalid image ID.');
  if (req.body?.confirm!==true) return fail(res,400,'Confirm removal.');
  if (await Entry.exists({coverId:req.params.id})) return fail(res,409,'Detach the image from its content first.');
  const deleted=await Media.deleteOne({_id:req.params.id});
  if (!deleted.deletedCount) return fail(res,404,'Image not found.');
  await audit('media_delete',req.params.id);
  res.json({success:true});
}));
router.get('/settings',wrap(async(req,res)=>res.json(await Settings.findOne({key:'public'}).lean() || {})));
router.patch('/settings',wrap(async(req,res)=>{
  const b=req.body||{}, email=safeText(b.email,254), whatsapp=safeText(b.whatsapp,16);
  if ((email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || (whatsapp&&!/^\d{8,15}$/.test(whatsapp))) return fail(res,400,'Check email and WhatsApp number.');
  const data={email,whatsapp,instagram:safeExternal(b.instagram),linkedin:safeExternal(b.linkedin),github:safeExternal(b.github),seoDescription:safeText(b.seoDescription,165)};
  await Settings.updateOne({key:'public'},{$set:data},{upsert:true});
  await audit('settings_update','public');
  res.json({success:true});
}));
module.exports=router;
