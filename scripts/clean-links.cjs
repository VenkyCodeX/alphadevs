// Vercel serves these static files from the build checkout. Keep source
// filenames intact while emitting clean internal URLs, including in JS and XML.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')

function cleanLinks(source) {
  return source.replace(
    /(["'\x60>])((?:https?:\/\/(?:www\.)?alphadevs\.in\/|\/|(?:\.\.?\/)*)(?:[\w-]+\/)*[\w-]+)\.html(?=["'\x60?#<])/gi,
    (_, delimiter, route) => {
      const clean = route.replace(/(^|\/)index$/, '$1')
      return delimiter + (clean || './')
    }
  )
}

function build(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue
    const target = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!['api', 'node_modules', 'scripts', 'tests', 'vendor'].includes(entry.name)) build(target)
    } else if (entry.isFile() && /\.(?:html|js|xml)$/i.test(entry.name)) {
      const original = fs.readFileSync(target, 'utf8')
      const output = cleanLinks(original)
      if (output !== original) fs.writeFileSync(target, output)
    }
  }
}

if (require.main === module) {
  if (!process.env.VERCEL) throw new Error('Run only in a disposable Vercel build checkout')
  build(root)
}
module.exports = {cleanLinks, build}

// One-off Preview build check. Isolated test identities and in-memory records only.
// The live API and all real data stores are deliberately outside this test.
if (require.main === module && process.env.VERCEL_ENV === 'preview' &&
    process.env.VERCEL_GIT_COMMIT_REF === 'feature/sarvam-crm-1221') {
  async function checkOrder() {
    const {randomBytes,createHash} = require('node:crypto')
    const assert = require('node:assert/strict')
    const {signup} = require('../crm-billing.js')
    if (!process.env.RAZORPAY_KEY_ID?.startsWith('rzp_test_') || !process.env.RAZORPAY_KEY_SECRET) {
      console.log('CRM_TEST_MODE_UNAVAILABLE')
      return
    }
    console.log('CRM_TEST_MODE_CONFIRMED')
    const founder = randomBytes(12).toString('hex')
    const email = randomBytes(12).toString('hex')+'@example.invalid'
    const ticket = randomBytes(32).toString('hex')
    const digest = s => createHash('sha256').update(s).digest('hex')
    const sessions = {findOne: async q => q._id===digest(ticket)&&q.address===digest('billing|'+email)?{}:null}
    let row
    const orders = {
      findOne: async q => row?._id===q._id?row:null,
      insertOne: async v => {row=v},
      updateOne: async (q,u) => {
        assert(q.lock===row.lock)
        Object.assign(row,u.$set)
        return {matchedCount:1}
      },
      deleteOne: async () => {row=null}
    }
    const ctx = {
      users:{findOne: async q => q._id?.id===founder?{_id:founder}:null},
      db:{collection: name=>({crm_billing_orders:orders,crm_billing_sessions:sessions})[name]},
      allowed:async()=>true, digest, ObjectId:class {constructor(id){this.id=id}},
      configured:()=>true, passwordHash:async()=>randomBytes(32),
      send:(status,result)=>{assert.equal(status,200);return result}
    }
    const prev=process.env.CRM_FOUNDER_ID
    try {
      process.env.CRM_FOUNDER_ID=founder
      const place = await signup({...ctx,input:{action:'billingOrder',email,ticket,person:'Test',business:'Test CRM',password:randomBytes(20).toString('hex')}})
      assert(place.state==='checkout' && place.amount===299900 && place.currency==='INR' && place.order===row.order)
      console.log('CRM_SANDBOX_ORDER_CREATED_INR_2999')
      const result=await signup({...ctx,input:{action:'billingCheck',email,ticket}})
      assert(result.state==='checkout' && result.order===place.order)
      console.log('CRM_SANDBOX_UNPAID_CHECK_PASSED')
    } finally {
      if(prev===undefined)delete process.env.CRM_FOUNDER_ID
      else process.env.CRM_FOUNDER_ID=prev
    }
  }
  checkOrder().catch(()=>{console.log('CRM_SANDBOX_CHECK_FAILED');process.exitCode=1})
}
