'use strict';
const m = require('mongoose');
const model = (name, definition, options = {}) => m.model(name, new m.Schema(definition, { timestamps: true, ...options }));
const Entry = model('SiteEntry', {
  kind: {type:String, enum:['project','blog','testimonial'], required:true},
  slug: {type:String, unique:true, required:true},
  title: {type:String, required:true},
  category: String, summary: String, body: String, technologies: [String], liveUrl: String,
  coverId: {type:m.Schema.Types.ObjectId, ref:'SiteMedia'},
  state: {type:String, enum:['draft','published','archived'], default:'draft'},
  featured: Boolean, publishedAt: Date, seoTitle: String, seoDescription: String
});
const Media = model('SiteMedia', {title:String, mime:String, bytes:{type:Buffer,select:false}});
const Session = model('SiteSession', {tokenHash:{type:String,unique:true}, expiresAt:{type:Date,index:{expires:0}}});
const Audit = model('SiteAudit', {action:String, resource:String},{});
const Settings = model('SiteSettings', {key:{type:String,unique:true}, email:String, whatsapp:String, instagram:String, linkedin:String, github:String, seoDescription:String});
module.exports={Entry,Media,Session,Audit,Settings};
