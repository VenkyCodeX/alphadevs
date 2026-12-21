const express = require('express')
const crypto = require('node:crypto')
const mongoose = require('mongoose')
const {rateLimit} = require('express-rate-limit')
const Workspace = mongoose.model('Workspace', new mongoose.Schema({
  tenant: {type:String, required:true, unique:true},
  rows: {type:Array, default:[]},
  revision: {type:Number, default:0}
}))
const router = express.Router()
router.post('/', rateLimit({windowMs:60000,limit:40}), async (req,res,next)=>{
  res.set('Cache-Control','no-store')
  try {
    const {key,rows,revision} = req.body
    if(typeof key!=='string'||key.length<32||key.length>128)return res.sendStatus(401)
    const hash=crypto.createHash('sha256').update(key).digest('hex')
    const config=JSON.parse(process.env.CRM_KEY_HASHES || '{}')
    const tenant=config[hash]
    if(typeof tenant!=='string'||!tenant)return res.sendStatus(401)
    let doc
    if(rows===undefined){
      doc=await Workspace.findOneAndUpdate({tenant},{$setOnInsert:{tenant,rows:[],revision:0}},{upsert:true,new:true})
    }else{
      if(!Number.isSafeInteger(revision)||!Array.isArray(rows)||rows.length>50||
        !rows.every(r=>Array.isArray(r)&&r.length===3&&typeof r[0]==='string'&&r[0].trim()&&r[0].length<=45&&
          ['WhatsApp','Website','Meta'].includes(r[1])&&[0,1,2].includes(r[2])))return res.sendStatus(400)
      doc=await Workspace.findOneAndUpdate({tenant,revision},{$set:{rows},$inc:{revision:1}},{new:true})
      if(!doc)return res.sendStatus(409)
    }
    res.json({success:true,data:{rows:doc.rows,revision:doc.revision}})
  }catch(err){next(err)}
})
module.exports=router