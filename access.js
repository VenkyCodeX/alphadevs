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
 if(q('#signup')){
   const form=q('#signup'),btn=form.querySelector('button'),field=q('#generated')
   form.onsubmit=async e=>{
     e.preventDefault()
     const person=form.elements.person.value.trim(),business=form.elements.business.value.trim()
     if(!person||!business){form.querySelector('output').textContent='Please enter both names.';return}
     btn.disabled=true
     try{
       const raw=crypto.getRandomValues(new Uint8Array(32))
       await trial(raw,()=>({person,business,rows:[],revision:0}))
       field.value='trial_'+encode(raw)
       form.reset()
       q('#create').hidden=true;q('#ready').hidden=false;field.focus()
     }catch{form.querySelector('output').textContent='Trial storage is unavailable. Allow site storage and use HTTPS.'}
     finally{btn.disabled=false}
   }
   btn.disabled=false
   q('#copy').onclick=async()=>{
     field.select()
     try{await navigator.clipboard.writeText(field.value);q('#ready output').textContent='Copied. Keep it somewhere private.'}
     catch{q('#ready output').textContent='Key selected. Copy it manually.'}
   }
   window.addEventListener('pagehide',()=>{field.value='';q('#create').hidden=false;q('#ready').hidden=true;q('#ready output').textContent=''})
   return
 }
 const token=q('#token'),reveal=q('#reveal')
 function show(visible){
   token.type=visible?'text':'password'
   reveal.textContent=visible?'Hide':'Show'
   reveal.setAttribute('aria-pressed',String(visible))
 }
 reveal.onclick=()=>show(token.type==='password')
 window.openLeadBoard=async({key,rows,revision})=>{
   show(false)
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
   if(res.status===503)throw error('Client login isn’t connected on this deployment. You can still use a browser trial.')
   if(!res.ok)throw error('Unable to open workspace. Check your key or contact AlphaDevs.')
   const result=await res.json()
   if(!result.success)throw error('Unable to open workspace.')
   return result.data
 }
 q('#access [type=submit]').disabled=false
})()