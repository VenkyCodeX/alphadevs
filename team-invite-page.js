;(()=>{
 const get=id=>document.getElementById(id)
 const key='alphadevs:team-invite', format=/^[A-Za-z0-9_-]{43}$/
 const status=get('status'),login=get('login'),accept=get('accept'),verify=get('verify')
 let token='', own='', working=false
 function setStatus(text){status.textContent=text}
 function clear(){try{sessionStorage.removeItem(key)}catch{};token=''}
 try{
  const fragment=location.hash.slice(1)
  if(location.hash)history.replaceState(null,'',location.pathname)
  if(fragment){
   if(!format.test(fragment))clear()
   else sessionStorage.setItem(key,fragment)
  }
  token=sessionStorage.getItem(key)||''
 }catch{}
 async function request(data){
  const response=await fetch('/api/account',{method:'POST',cache:'no-store',redirect:'error',
   headers:{'Content-Type':'application/json','X-AlphaDevs':'crm'},body:JSON.stringify(data),
   signal:AbortSignal.timeout(20000)})
  return {status:response.status,data:await response.json().catch(()=>({}))}
 }
 async function operation(button,run){
  if(working)return
  working=button.disabled=true
  try{await run()}catch{setStatus('The CRM could not be reached. Please try again.')}
  finally{working=button.disabled=false}
 }
 function signedOut(){
  own='';accept.hidden=verify.hidden=true;login.hidden=false
  setStatus('Sign in with the invited email address. If you are new, create a CRM account first.')
 }
 async function join(){
  const response=await request({action:'teamInviteAccept',token})
  const id=response.data.workspaceId
  if(response.status===200&&typeof id==='string'&&/^[a-f0-9]{24}$/.test(id)){
   clear();location.replace('workspace.html?team='+encodeURIComponent(id));return
  }
  if(response.status===401){signedOut();return}
  if(response.status===403&&response.data.code==='VERIFY_INVITE_EMAIL'){
   verify.hidden=false
   setStatus('Verify the email address first. Use the code sent when you signed up, or request a new code.')
   return
  }
  if(response.status===404){setStatus('This invitation is no longer available to this account. Check the email you signed in with, or ask the owner for a fresh link.');return}
  if(response.status===429){setStatus('Too many attempts. Wait 15 minutes before trying again.');return}
  if(response.data.code==='ALREADY_MEMBER_OR_FULL'){setStatus('You may already have access, or the workspace is full. Open CRM to check, or ask the workspace owner.');return}
  setStatus('The invitation could not be accepted. Please retry or ask the workspace owner.')
 }
 get('cancel').onclick=()=>{clear();location.replace('workspace.html')}
 get('join').onclick=()=>operation(get('join'),join)
 get('signout').onclick=()=>operation(get('signout'),async()=>{
  const response=await request({action:'logout'})
  if(response.status!==200){setStatus('Could not sign out. Try again.');return}
  signedOut()
 })
 get('sendcode').onclick=()=>operation(get('sendcode'),async()=>{
  const r=await request({action:'sendCode',workspaceId:own})
  setStatus(r.status===200?'Verification code sent. Check your work inbox.':r.status===429?'Too many code requests. Wait 15 minutes.':'Could not send a verification code. Try accepting again if your email is already verified.')
 })
 verify.onsubmit=e=>{
  e.preventDefault()
  operation(verify.querySelector('[type=submit]'),async()=>{
   const r=await request({action:'confirmCode',workspaceId:own,code:get('code').value.trim()})
   get('code').value=''
   if(r.status===200){verify.hidden=true;await join();return}
   setStatus(r.status===429?'Too many attempts. Try again later.':'The verification code was invalid or expired.')
  })
 }
 if(!format.test(token)){clear();setStatus('Open the invitation link that your workspace owner sent.');return}
 operation(get('join'),async()=>{
  const r=await request({action:'load'})
  if(r.status===401){signedOut();return}
  if(r.status!==200||!(/^[a-f0-9]{24}$/.test(r.data.workspaceId||''))){setStatus('Could not open the CRM session. Please retry shortly.');return}
  own=r.data.workspaceId;accept.hidden=false
  setStatus('Your CRM session is ready. Accept the invitation to join the shared workspace.')
 })
})()
