;(()=>{
 const q=s=>document.querySelector(s)
 const error=publicMessage=>Object.assign(new Error('Workspace unavailable'),{publicMessage})
 const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
 const decode=text=>Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),ch=>ch.charCodeAt(0))
 async function trial(raw,update){
   const id='alphadevs:trial:'+encode(await crypto.subtle.digest('SHA-256',raw))
   const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
   const stored=localStorage.getItem(id)
   let board
   if(stored){
     const {iv,body}=JSON.parse(stored)
     const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(iv)},key,decode(body))
     board=JSON.parse(new TextDecoder().decode(data))
   }
   if(!update)return board
   const value=update(board)
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const body=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(value)))
   if(localStorage.getItem(id)!==stored)throw error('Workspace changed. Please log in again.')
   localStorage.setItem(id,JSON.stringify({iv:encode(iv),body:encode(body)}))
   return value
 }

 const form=q('#credentials'),signup=Boolean(form.elements.business)
 const submit=form.querySelector('[type=submit]'),out=form.querySelector('output')
 const request=window.accountRequest=async data=>{
   const res=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json','X-AlphaDevs':'crm'},body:JSON.stringify(data),signal:AbortSignal.timeout(25000),redirect:'error'})
   if(!res.ok&&data.action.startsWith('google'))throw error(({404:'Create an account with Google first.',409:'This email already has a workspace. Use your original sign-in method.',429:'Please wait 15 minutes before trying again.'})[res.status]||'Google sign-in failed. Please try again.')
   if(!res.ok)throw error(({400:'Check your details. Use a password of 12 to 128 characters.',401:'Email or password is incorrect.',409:'Unable to register this email. If you already have an account, log in.',429:'Too many attempts. Please wait 15 minutes and try again.'})[res.status]||'Account service unavailable. Please retry shortly.')
   return res.json()
 }
 const failure=err=>out.textContent=err.publicMessage||'Could not reach the server. Please try again.'
 function show(button,visible){
   button.previousElementSibling.type=visible?'text':'password'
   button.textContent=visible?'Hide':'Show'
   button.setAttribute('aria-pressed',String(visible))
 }
 document.querySelectorAll('.reveal').forEach(btn=>btn.onclick=()=>show(btn,btn.previousElementSibling.type==='password'))
 function hide(){document.querySelectorAll('.reveal').forEach(btn=>show(btn,false))}
 window.addEventListener('pagehide',()=>{form.reset();hide();out.textContent=''})
 window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
 async function restore(){
   await request({action:'load'})
   let invite=''
   try{invite=sessionStorage.getItem('alphadevs:team-invite')||''}catch{}
   location.replace(/^[A-Za-z0-9_-]{43}$/.test(invite)?'team-invite.html':'workspace.html')
 }
 form.onsubmit=async event=>{
   event.preventDefault()
   submit.disabled=true
   hide()
   out.textContent=signup?'Creating account…':'Signing in…'
   try{
     await request({...Object.fromEntries(new FormData(form)),action:signup?'register':'login'})
     form.reset()
     if(signup)location.replace('login.html#created')
     else{await restore();out.textContent=''}
   }catch(err){failure(err)}
   finally{submit.disabled=false}
 }
 async function googleAccess(){
   const {google:client_id,staging,available}=await request({action:'providers'})
   if(staging){
     const status=document.createElement('p')
     status.setAttribute('role','status')
     status.style.cssText='border-left:3px solid #3bd3ff;padding:8px 12px;background:#14334f;color:#e6f5ff;border-radius:6px;font-size:14px'
     status.textContent=available?'Test workspace · Use fictional details and a unique test password. Changes persist separately from production.':'Test database offline · Use the sample workspace for now.'
     form.before(status)
   }
   if(!client_id)return
   const script=document.createElement('script')
   script.src='https://accounts.google.com/gsi/client'
   script.onload=()=>{
     const target=document.createElement('div')
     target.className='google-access'
     ;(q('#legacy')||form).before(target)
     const identity=window.google.accounts.id
     identity.initialize({client_id,callback:async({credential})=>{
       submit.disabled=true
       out.textContent='Verifying your Google account…'
       try{
         await request({action:signup?'googleRegister':'google',credential})
         form.reset()
         location.replace('login.html')
       }catch(err){failure(err);submit.disabled=false}
     }})
     identity.renderButton(target,{theme:'filled_black',text:'continue_with',size:'large',width:Math.min(400,target.clientWidth)})
   }
   document.head.append(script)
 }
 googleAccess().catch(()=>{})
 if(signup){submit.disabled=false;return}
 const reveal=q('#reveal')
 window.openLeadBoard=async({key,rows,revision})=>{
   hide()
   if(typeof key==='object')return request({action:'save',workspaceId:key.workspaceId,rows,revision})
   if(key.startsWith('trial_')){
     if(/^trial_[A-Za-z0-9_-]{43}$/.test(key)&&encode(decode(key.slice(6)))===key.slice(6)){
       const data=await trial(decode(key.slice(6)),rows?old=>{
         if(!old||old.revision!==revision)throw error('Please sign in again.')
         return {...old,rows,revision:revision+1}
       }:null)
       if(data)return data
     }
     throw error('Trial not found. Use the original key, browser and web address.')
   }
   if(key.length<32)throw error('Please paste your complete access key.')
   const res=await fetch('/api/workspace',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,rows,revision}),signal:AbortSignal.timeout(15000),redirect:'error'})
   if(res.status===503)throw error('Client login isn’t connected on this deployment. Use email login for new accounts.')
   if(!res.ok)throw error('Unable to open workspace. Check your key or contact AlphaDevs.')
   const result=await res.json()
   if(!result.success)throw error('Unable to open workspace.')
   return result.data
 }
 restore().catch(err=>{
   if(location.hash==='#created')out.textContent='Account created. Log in to continue. Please allow cookies for this site.'
   else if(err.publicMessage!=='Email or password is incorrect.')failure(err)
 }).finally(()=>{submit.disabled=false;q('#access [type=submit]').disabled=false})
})()