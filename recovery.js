'use strict'
;(()=>{
 const btn=document.querySelector('#forgotLink'),form=document.querySelector('#recovery'),login=document.querySelector('#credentials')
 const fields=document.querySelector('#resetFields'),out=form.querySelector('output'),submit=form.querySelector('button'),email=form.elements.recoveryEmail
 const toggle=enabled=>{
  fields.hidden=!enabled;email.readOnly=enabled
  for(const i of fields.querySelectorAll('input'))i.disabled=!enabled
  submit.textContent=enabled?'Reset password':'Email a reset code'
 }
 btn.onclick=async()=>{
  form.hidden=!form.hidden;login.hidden=!form.hidden
  btn.textContent=form.hidden?'Forgot password?':'Back to sign in'
  form.reset();toggle(false);email.value=login.elements.email.value;out.textContent=''
  if(form.hidden)return
  submit.disabled=true
  try{
   const {mail}=await window.accountRequest({action:'providers'})
   if(mail)submit.disabled=false
   else out.textContent='Email recovery is not connected on this deployment.'
  }catch{out.textContent='Could not check recovery availability. Try again later.'}
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  const first=fields.hidden
  submit.disabled=true;btn.disabled=true
  try{
   await window.accountRequest(first?{action:'forgot',email:email.value}:{action:'resetPassword',email:email.value,code:form.elements.code.value.trim(),password:form.elements.replacement.value})
   if(first){
    toggle(true);out.textContent='If a password account exists, check your inbox for a 6-digit OTP. It expires in 5 minutes.'
   }else{
    const address=email.value
    btn.disabled=false;btn.click();login.elements.email.value=address;login.elements.password.value=''
    login.querySelector('output').textContent='Password updated. Sign in with your new password.'
   }
  }catch(err){out.textContent=first?err.publicMessage||'Please retry later.':'Check the code and password, or request a new code.'}
  finally{submit.disabled=false;btn.disabled=false}
 }
 window.addEventListener('pagehide',()=>form.reset())
})()
