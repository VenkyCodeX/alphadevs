'use strict';
const router=require('express').Router();
const mongoose=require('mongoose');
const Contact=require('../models/Contact');
const transporter=require('../config/mailer');
const {contactLimiter}=require('../middleware/rateLimiter');
const {safeText}=require('../lib/security');
router.post('/',contactLimiter,async(req,res)=>{
  const raw=req.body||{};
  const name=safeText(raw.name,100),email=safeText(raw.email,254),subject=safeText(raw.subject,100)||'General enquiry',
    message=safeText(raw.message,2000),business=safeText(raw.business,150),phone=safeText(raw.phone,24),industry=safeText(raw.industry,100);
  if(!name||!message||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||raw.consent!=='on'||raw.website||
      (phone&&!/^[+\d\s().-]{7,24}$/.test(phone))) return res.status(400).json({success:false,message:'Check your details and consent.'});
  if(mongoose.connection.readyState!==1)return res.status(503).json({success:false,message:'Enquiry storage is unavailable. Please contact us directly.'});
  try{
    const saved=await Contact.create({name,email,subject,message,business,phone,industry,consentedAt:new Date()});
    if(process.env.SMTP_USER&&process.env.SMTP_PASS&&process.env.CONTACT_RECEIVER) {
      await transporter.sendMail({from:'"AlphaDevs" <'+process.env.SMTP_USER+'>',to:process.env.CONTACT_RECEIVER,
        subject:'New AlphaDevs enquiry',text:'An enquiry is available in your private dashboard. Reference: '+String(saved._id)})
        .catch(()=>console.warn('An enquiry notification could not be sent'));
    }
    res.status(201).json({success:true,message:'Enquiry received.'});
  }catch(error){
    console.error('Could not store enquiry:',error.name);
    res.status(500).json({success:false,message:'Enquiry could not be saved.'});
  }
});
module.exports=router;
