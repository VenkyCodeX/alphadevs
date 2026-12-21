'use strict';
const {randomUUID}=require('node:crypto');
const TAB='Enquiries!A:H';
const scope='https://www.googleapis.com/auth/spreadsheets';
const clips=(v,max)=>typeof v==='string'&&v.length<=max?v.trim():'';
function checkedSlot(value,now){
 if(value===undefined||value==='')return '';
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))return null;
 const parsed=Date.parse(value+':00+05:30');
 if(!Number.isFinite(parsed)||parsed<=now||parsed>now+90*86400000||new Date(parsed+330*60000).toISOString().slice(0,16)!==value)return null;
 return value;
}
function contactHandler({append,clock=Date.now,uuid=randomUUID}){
 const limits=new Map();
 return async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  const send=(s,extra={})=>res.status(s).json({success:s===201,...extra});
  if(req.method!=='POST'){res.setHeader('Allow','POST');return send(405)}
  if(!req.headers.host||req.headers.origin!=='https://'+req.headers.host)return send(403)
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(415)
  const b=req.body;
  if(!b||typeof b!=='object'||Array.isArray(b)||Buffer.byteLength(JSON.stringify(b))>8000)return send(400)
  if(b.organization_website)return send(400)
  const name=clips(b.name,90),email=clips(b.email,254),subject=clips(b.subject,130),message=clips(b.message,2000);
  const now=clock(),slot=checkedSlot(b.slot,now);
  if(!name||!email||!subject||!message||slot===null||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return send(400)
  const ip=(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0];
  for(const [i,limit] of limits)if(limit.expires<=now)limits.delete(i)
  if(limits.size>=1500&&!limits.has(ip))return send(429)
  const limit=limits.get(ip)||{count:0,expires:now+15*60000};
  if(limit.count>=6)return send(429)
  limit.count++;limits.set(ip,limit)
  const id=uuid(),row=[new Date(now).toISOString(),id,name,email,subject,slot,message,'New'];
  try{await append(row);return send(201,{data:{id}})}
  catch{return send(503)}
 };
}
let google;
async function append(row){
 const spreadsheetId=process.env.CONTACT_SHEET_ID;
 const encoded=process.env.CONTACT_GOOGLE_SERVICE_ACCOUNT_JSON;
 if(!/^[A-Za-z0-9_-]{20,100}$/.test(spreadsheetId||'')||!encoded)throw new Error('unavailable');
 if(!google){
  const key=JSON.parse(encoded);
  if(key.type!=='service_account'||typeof key.client_email!=='string'||typeof key.private_key!=='string')throw new Error('unavailable')
  const {JWT}=require('google-auth-library');
  google=new JWT({email:key.client_email,key:key.private_key,scopes:[scope]});
 }
 const url='https://sheets.googleapis.com/v4/spreadsheets/'+spreadsheetId+'/values/'+encodeURIComponent(TAB)+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS';
 const result=await google.request({method:'POST',url,data:{values:[row]},timeout:10000,retry:false});
 if(result.data?.updates?.updatedRows!==1)throw new Error('not confirmed');
}
module.exports=contactHandler({append});
module.exports.contactHandler=contactHandler;
