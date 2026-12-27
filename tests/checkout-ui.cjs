const vm=require('vm'),assert=require('node:assert/strict'),fs=require('node:fs')
const source=fs.readFileSync(require.resolve('../crm-checkout.js'),'utf8')
async function verify(ready){
 const el=()=>({value:'',closest(){return this},focus(){},setAttribute(){},querySelectorAll(){return []}})
 let fields={email:el(),code:el(),person:el(),business:el(),password:el()}
 const button=el(),out=el(),check=el(),form={elements:fields,querySelector(s){if(s==='output')return out;if(s==='[type=submit]')return button;return el()}}
 const calls=[];let opts,failed
 const context={document:{querySelector(s){return s==='#billing'?form:check},getElementById:el},
  window:{addEventListener(){},Razorpay:class{constructor(o){opts=o}on(name,fn){assert.equal(name,'payment.failed');failed=fn}open(){}}},
  fetch:async (url,init)=>{
    const b=JSON.parse(init.body);calls.push(b.action)
    const data={crmPlan:{ready,amount:299900,currency:'INR'},billingCode:{},billingVerify:{ticket:'receipt'},
     billingPayment:{state:'pending'},billingCheck:{state:'new'},billingOrder:{state:'checkout',order_id:'order_one',key:'rzp_test_sample',amount:299900,currency:'INR'}}
    return {ok:true,json:async()=>data[b.action]}
  },AbortSignal}
 const submit=async()=>{form.onsubmit({preventDefault(){}});await new Promise(r=>setImmediate(r))}
 vm.runInNewContext(source,context)
 await new Promise(r=>setImmediate(r))
 if(!ready){assert(button.hidden);assert(out.textContent.includes('unavailable'));await submit();assert.equal(calls.length,1);return}
 fields.email.value='business@example.test';await submit()
 assert(button.textContent.includes('Verify code'))
 fields.code.value='000000';await submit()
 assert(button.textContent.includes('Continue to payment'))
 await submit()
 assert(button.textContent.includes('₹2,999'))
 opts.modal.ondismiss()
 assert(out.textContent.includes('closed'))
 await submit();failed();opts.modal.ondismiss()
 assert(out.textContent.includes('failed'))
 await submit();assert.equal(opts.amount,299900);assert.equal(opts.order_id,'order_one')
 opts.handler({razorpay_payment_id:'pay_demo',razorpay_order_id:'order_one',razorpay_signature:'stub'})
 await new Promise(r=>setImmediate(r))
 assert(button.hidden);assert(!check.hidden);assert(out.textContent.includes('approves'))
}
verify(false).then(()=>verify(true)).then(()=>console.log('PASS unavailable checkout, email verification, Razorpay options, approval wait'))
