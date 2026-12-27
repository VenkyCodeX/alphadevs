'use strict'
;(()=>{
 const form=document.querySelector('#billing'),fields=form.elements
 const button=form.querySelector('[type=submit]'),check=document.querySelector('#check')
 const output=form.querySelector('output'),email=fields.email
 let phase='email',ticket='',busy=false,checkout
 function step(name,label,message=''){
  phase=name
  output.textContent=message
  button.textContent=label
  button.hidden=!label
  check.hidden=!['pay','processing','review'].includes(phase)
  email.readOnly=phase!=='email'
  for(const [id,enabled] of [['verify',phase==='code'],['details',phase==='new']]){
   const container=document.getElementById(id)
   container.hidden=!enabled
   for(const input of container.querySelectorAll('input'))input.disabled=!enabled
  }
  if(phase!=='new')fields.password.value=''
  if(phase!=='code')fields.code.value=''
 }
 async function request(action,values={}){
  const res=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json','X-AlphaDevs':'crm'},
   body:JSON.stringify({action,email:email.value.trim(),ticket,...values}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000)})
  if(!res.ok){
   const error=await res.json().catch(()=>({}))
   if(error?.code==='PAYMENT_SERVICE'||res.status===500)throw Error('Razorpay is unavailable. If debited, check payment status before retrying.')
   if(action==='billingPayment'&&res.status===400)throw Error('Payment verification failed. Check payment status before retrying.')
   if(res.status===401&&phase!=='code'){
    ticket='';step('email','Verify email to continue')
   }
   throw Error(({400:'Check your details. If you paid, check payment status before trying again.',
    401:phase==='code'?'Check the code. For a new code, refresh this page.':'Verify your email again to resume checkout.',
    409:'Checkout has changed. Check payment status before paying again.',
    429:'Too many attempts. Please wait 15 minutes.'})[res.status]||'Unable to confirm your request. If you paid, check status before trying again.')
  }
  return res.json()
 }
 const format=until=>new Date(until).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST'
 function show(result){
  switch(result.state){
   case 'new':return step('new','Continue to payment','Email verified. Set up your business login.')
   case 'existing':return step('done','','You already have a CRM account. Sign in below to use it.')
   case 'pending':return step('review','','Payment verified. Your first month starts once AlphaDevs approves your business. We’ll email you.')
   case 'active':return step('done','','Access is active until '+format(result.until)+'. Renewal opens 7 days before expiry.')
   case 'renew':return step('renew','Continue to renewal','Current period ends '+format(result.until)+'. Renew for one month.')
   case 'checkout':
    checkout=result
    return step('pay','Pay ₹2,999 with Razorpay',result.renewal?'One month of access. No automatic debit.':'Payment is followed by approval. You will receive an email once your CRM is active.')
   case 'processing':return step('processing','','Waiting for Razorpay to confirm payment. Check status before attempting another payment.')
   default:throw Error('Unable to read the payment status.')
  }
 }
 async function run(action){
  if(busy)return
  busy=true;button.disabled=check.disabled=true
  try{await action()}catch(e){output.textContent=e.message||'Please try again.'}
  finally{busy=false;button.disabled=check.disabled=false}
 }
 function loadRazorpay(){
  if(window.Razorpay)return Promise.resolve()
  return new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='https://checkout.razorpay.com/v1/checkout.js'
   script.onload=resolve
   script.onerror=()=>reject(Error('Could not open Razorpay. Please retry.'))
   document.head.append(script)
  })
 }
 async function pay(){
  await loadRazorpay()
  const {amount,currency,key,order_id:order}=checkout
  let failed=false
  if(!order||amount!==299900||currency!=='INR')throw Error('Plan details changed. Refresh to continue.')
  const gateway=new window.Razorpay({key,amount,currency,order_id:order,name:'AlphaDevs',
   description:'Business CRM · 1 month',prefill:{email:email.value.trim()},theme:{color:'#3252cc'},
   handler:payment=>{
    if(phase!=='pay')return
    step('processing','','Verifying payment…')
    run(async()=>show(await request('billingPayment',{payment})))
   },modal:{ondismiss:()=>{if(!failed&&phase==='pay')output.textContent='Checkout closed. If money was debited, check payment status.'}}})
  gateway.on('payment.failed',()=>{
   if(phase!=='pay')return
   failed=true
   output.textContent='Payment failed. Retry in Razorpay or close it and check payment status before trying again.'
  })
  gateway.open()
 }
 check.onclick=()=>run(async()=>show(await request('billingCheck')))
 form.querySelector('.reveal').onclick=event=>{
  const visible=fields.password.type==='password'
  fields.password.type=visible?'text':'password'
  event.currentTarget.textContent=visible?'Hide':'Show'
  event.currentTarget.setAttribute('aria-pressed',String(visible))
 }
 form.onsubmit=event=>{
  event.preventDefault()
  run(async()=>{
   if(phase==='email'){
    await request('billingCode')
    step('code','Verify code','Enter the code sent to your email. It expires in 10 minutes.')
    fields.code.focus()
   }else if(phase==='code'){
    ticket=(await request('billingVerify',{code:fields.code.value})).ticket
    step('processing','','Checking your account…')
    show(await request('billingCheck'))
   }else if(phase==='new'||phase==='renew'){
    const values=phase==='new'?{person:fields.person.value,business:fields.business.value,password:fields.password.value}:{}
    show(await request('billingOrder',values))
    if(phase==='pay')await pay()
   }else if(phase==='pay')await pay()
  })
 }
 window.addEventListener('pagehide',()=>{ticket='';form.reset()})
 window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
 run(async()=>{
  try{
   const plan=await request('crmPlan')
   if(!plan.ready||plan.amount!==299900||plan.currency!=='INR')throw Error()
   step('email','Verify email to continue')
  }catch{
   step('offline','','Online checkout is currently unavailable. Contact AlphaDevs for setup or renewal.')
   email.closest('label').hidden=true
  }
 })
})()
