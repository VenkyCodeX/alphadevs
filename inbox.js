'use strict'
let chosen='',queueMode='Priority',inboxTerm='',lastDay,checking=false
const drafts=new Map()
function priority(l){
 if(!open(l))return 3
 if(l.due)return l.due<day()?0:l.due===day()?1:3
 return l.stage==='New'?2:3
}
const signals=['Overdue','Today','New lead','All']
function initInbox(){
 lastDay=day()
 if(demo)state.history=[
  {leadId:'s0',channel:'Call',note:'Asked about a booking page for the clinic. Follow up with a quote.',by:'Arjun Shah',at:new Date(Date.now()-86400000).toISOString()},
  {leadId:'s1',channel:'WhatsApp',note:'Interested in rental reminders. Requested a short demo.',by:'Maya Iyer',at:new Date(Date.now()-3600000).toISOString()}
 ]
 q('#notice').onclick=()=>{teamRoom.client();queueMode='Priority';chosen=inboxTerm='';go('Inbox')}
 teamRoom.init()
 async function check(){
  if(checking||document.hidden||busy)return
  checking=true
  try{
   if(!demo){
    const pulse=await api({action:'pulse',workspaceId:state.workspaceId})
    if(pulse.role!==state.role){location.reload();return}
    if(pulse.revision!==state.revision&&!busy){
     if(document.querySelector('dialog[open]')||drafts.size){
      toast('Workspace updated. Copy any unsaved edits before reloading.');return
     }
     const before=new Set(state.leads.map(l=>l.id)),rev=state.revision
     const latest=await api({action:'dashboard',workspaceId:state.workspaceId})
     if(rev!==state.revision||busy||drafts.size||document.querySelector('dialog[open]'))return
     state=latest;configureOps();render()
     if(state.leads.some(l=>!before.has(l.id)&&!l.archived))toast('New lead available. Check your Inbox.')
    }
   }
   if(lastDay!==day()){
    lastDay=day();render()
    if(state.leads.some(l=>!l.archived&&priority(l)<2))toast('You have follow-ups due. Open Inbox to review.')
   }
  }catch{toast('Could not refresh alerts. Retrying in a minute.')}
  finally{checking=false}
 }
 setInterval(check,60000)
 document.addEventListener('visibilitychange',check)
}
function inboxView(){
 const live=state.leads.filter(l=>!l.archived),counts=[0,0,0,0]
 for(const l of live)counts[priority(l)]++
 const total=live.length-counts[3],notice=q('#notice'),box=q('#inbox')
 teamRoom.count(total)
 notice.hidden=view!=='Overview'||!total
 notice.textContent=counts[0]+' overdue  ·  '+counts[1]+' due today  ·  '+counts[2]+' new without a follow-up     →   Open Inbox'
 box.hidden=view!=='Inbox'
 if(box.hidden){box.replaceChildren();return false}
 for(const id of ['ops','charts','list','stats','sales','add'])q('#'+id).hidden=true
 const switcher=teamRoom.tabs()
 if(state.role===developerRole||teamRoom.active()){
  q('#subtitle').textContent='Private group for this workspace · Only your team can see these messages.'
  teamRoom.show(box,switcher)
  return true
 }
 q('#subtitle').textContent='Follow-ups and conversations · In-app alerts refresh every minute while open · IST'
 const left=el('section'),right=el('section'),list=el('div','','threads'),tabs=el('div','','channels')
 const search=el('input');search.type='search';search.placeholder='Search contacts…';search.value=inboxTerm;search.setAttribute('aria-label','Search conversations')
 left.append(tabs,search,list);box.replaceChildren(switcher,left,right)
 const sorted=live.sort((a,b)=>priority(a)-priority(b)||a.due.localeCompare(b.due)||b.updated.localeCompare(a.updated))
 function draw(){
  list.replaceChildren();right.replaceChildren()
  for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.mode===queueMode))
  const rows=sorted.filter(l=>(queueMode==='All'||priority(l)<3)&&[l.name,l.business,l.phone,l.service].join(' ').toLowerCase().includes(inboxTerm.trim().toLowerCase()))
  if(!rows.length){
   list.append(el('p',inboxTerm?'No matching leads.':'Your queue is clear.'))
   right.append(el('h2','Conversation history'),el('p','Choose All to browse active contacts or add a contact in Leads.'))
   return
  }
  const lead=rows.find(l=>l.id===chosen)||rows[0];chosen=lead.id
  for(const l of rows){
   const btn=buttonFor('',()=>{chosen=l.id;draw()})
   const n=priority(l)
   btn.append(person(l),color(el('small',n===3?l.stage:signals[n],'signal'),[5,1,0,2][n]))
   btn.setAttribute('aria-pressed',String(l===lead));list.append(btn)
  }
  conversation(right,lead)
 }
 for(const mode of ['Priority','All']){
  const b=buttonFor(mode+' · '+(mode==='All'?live.length:total),()=>{queueMode=mode;chosen='';draw()})
  b.dataset.mode=mode;tabs.append(b)
 }
 search.oninput=()=>{inboxTerm=search.value;draw()}
 draw()
 list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 return true
}
function whatsappNumber(value){
 const digits=value.replace(/\D/g,'')
 if(!value.startsWith('+')&&/^[6-9]\d{9}$/.test(digits))return '91'+digits
 return /^[1-9]\d{7,14}$/.test(digits)&&(value.startsWith('+')||/^91[6-9]\d{9}$/.test(digits))?digits:''
}
function conversation(target,l){
 const head=el('div','','heading'),key=state.actor+'-'+l.id
 head.append(person(l),buttonFor('Lead details',()=>edit(l)))
 target.append(head,el('p',[l.phone,l.service,l.stage,open(l)&&l.due?'Follow up '+date(l.due):''].filter(Boolean).join(' · ')))
 if(state.role!=='Viewer'){
  const editor=el('form'),channel=el('select'),msg=el('textarea'),when=el('input'),label=el('label','Next follow-up'),actions=el('div','','channels'),submit=el('button','Save log','primary'),error=el('output')
  const draft=drafts.get(key)
  options(channel,['WhatsApp','Call','Email','Note']);channel.value=draft?.channel||'WhatsApp';channel.setAttribute('aria-label','Contact channel')
  msg.placeholder='Write a message or record what happened…';msg.required=true;msg.maxLength=800;msg.value=draft?.note||'';msg.setAttribute('aria-label','Conversation note')
  when.type='date';when.value=draft?.due??l.due;label.append(when);label.hidden=!open(l)
  function remember(){drafts.set(key,{channel:channel.value,note:msg.value,due:when.value})}
  const wa=buttonFor(demo?'Preview WhatsApp':'Open WhatsApp',()=>{
   if(!msg.value.trim()){msg.focus();return}
   if(demo){error.textContent='Demo preview · '+l.name+' — '+msg.value;return}
   const phone=whatsappNumber(l.phone)
   if(!phone){error.textContent='Add a mobile number in Lead details. Include + and country code outside India.';return}
   window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(msg.value.trim()),'_blank','noopener,noreferrer')
   error.textContent='Send in WhatsApp. Save the log here after confirming the conversation.'
  })
  wa.className='wa'
  const template=buttonFor('Insert greeting',()=>{
   if(msg.value.trim())return
   msg.value='Hi '+l.name.split(/\s+/)[0]+', this is '+state.person+' from '+state.business+'. I’m following up on your '+(l.service?l.service+' ':'')+'enquiry. Is this a good time to talk?'
   remember();update();msg.focus()
  })
  function update(){wa.hidden=template.hidden=channel.value!=='WhatsApp';template.disabled=!!msg.value.trim();error.textContent=''}
  editor.oninput=()=>{remember();update()}
  const reset=buttonFor('Discard draft',()=>{drafts.delete(key);target.replaceChildren();conversation(target,l)})
  actions.append(wa,template,reset,submit)
  const fields=el('div','','channels');fields.append(channel,label)
  editor.append(fields,msg,actions,el('small','Save log records a manual entry. It never sends a message.'),error)
  target.append(editor);update()
  editor.onsubmit=async e=>{
   e.preventDefault()
   if(busy||!msg.value.trim()||state.role==='Viewer')return
   busy=true;q('#app').inert=true
   try{
    const data={leadId:l.id,channel:channel.value,note:msg.value.trim(),due:when.value}
    let item
    if(demo){
     item={...data,at:new Date().toISOString(),by:state.person}
     l.updated=item.at;l.due=data.due
    }else{
     const saved=await api({action:'contact',...data,workspaceId:state.workspaceId,revision:state.revision})
     state.revision=saved.revision;Object.assign(l,saved.lead);item=saved.item
    }
    state.history.push(item);drafts.delete(key)
    if(priority(l)===3)queueMode='All'
    render();toast('Conversation logged')
   }catch(err){error.textContent=err.message}
   finally{busy=false;q('#app').inert=false}
  }
 }
 const items=state.history.filter(x=>x.leadId===l.id).reverse()
 target.append(el('h2','History · '+items.length))
 if(!items.length)target.append(el('p','No conversations logged yet.'))
 for(const item of items){
  const line=el('article')
  line.append(el('strong',item.channel+' · '+(item.direction==='inbound'?'Client':item.by)),el('small',new Date(item.at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST'),el('div',item.note))
  target.append(line)
 }
}

function openInboxForLead(id){
 const lead=state?.leads?.find(l=>l.id===id)
 if(!lead)return
 teamRoom.client();chosen=id;queueMode='All';inboxTerm=''
 go('Inbox')
}

const teamRoom=(()=>{
 let channel='team',clientCount=0,unread=0,mentioned=false,room,feed,people,replyBox,composer,field,
     pinBox,status,older,jump,sendButton,attached,fileInput,mentionSelect,reply,file,nonce,chatButton,
     first=0,last=0,seen=0,loading=false,pending=false,posting=false,acknowledging=false,
     membersKey='',pinId=0,badgePending=false,scope='',demoPin=null,uploads=new Map(),sample=[],
     version,revision=0,deleting=false
 const active=()=>view==='Inbox'&&(channel==='team'||state.role===developerRole)
 const brief=m=>m.by+' · '+(m.text||m.file.name).slice(0,110)
 const amount=n=>n>99?'99+':String(n)
 function count(total=clientCount){
  clientCount=total
  const alert=q('#alerts')
  alert.hidden=!(unread+total)
  alert.textContent=(mentioned?'@ ':'')+amount(unread+total)
  alert.title=unread+' unread team messages · '+total+' lead alerts'
  if(chatButton)chatButton.textContent='Team Chat'+(unread?' · '+(mentioned?'@ ':'')+amount(unread):'')
 }
 function tabs(){
  const row=el('div','','roomTabs')
  const client=buttonFor('Client Inbox'+(clientCount?' · '+clientCount:''),()=>{channel='client';render()})
  chatButton=buttonFor('Team Chat',()=>{channel='team';render()})
  chatButton.setAttribute('aria-pressed',String(active()))
  client.setAttribute('aria-pressed',String(!active()))
  row.append(chatButton);if(state.role!==developerRole)row.append(client);count()
  return row
 }
 async function call(op,extra={}){
  const res=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json','X-AlphaDevs':'crm'},
   body:JSON.stringify({action:'teamChat',workspaceId:state.workspaceId,actor:state.actor,op,...extra}),
   cache:'no-store',signal:AbortSignal.timeout(25000),redirect:'error'})
  if(res.status===401)location.replace('login.html')
  if(res.status===403){
   room?.replaceChildren(el('p','Your workspace access has changed. Reload to continue.'))
   unread=0;mentioned=false;count()
  }
  if(!res.ok)throw Error(({400:'Check your message or attachment.',403:'Workspace access changed.',
   404:'This message is no longer available.',413:'File too large. Share a link instead.',415:'Use a valid photo, MP4, WebM, PDF or text file.',
   429:'Sending limit reached. Please try again later.'})[res.status]||'Could not sync Team Chat. Please retry.')
  return res.json()
 }
 function init(){
  if(demo)return
  function refresh(){
   if(document.hidden){if(room)checkAccess();return}
   if(active())sync()
   else badges()
  }
  document.addEventListener('visibilitychange',refresh)
  setInterval(()=>{if(!document.hidden&&active())sync()},4000)
  setInterval(()=>{if(!document.hidden&&!active())badges()},30000)
  refresh()
 }
 function checkAccess(){
  // Do not flash stale pins, quoted text or messages when re-opening a tab.
  revision++
  room.classList.add('roomChecking')
  status.textContent='Refreshing messages…'
 }
 async function badges(){
  if(badgePending||demo)return
  badgePending=true
  try{
   const result=await call('badge')
   if(active())return
   if(result.unread>unread)toast(result.mention?'You were mentioned in Team Chat.':'New team message · Open Inbox')
   unread=result.unread;mentioned=result.mention;count()
  }catch{/* Retry on the next visible refresh. */}
  finally{badgePending=false}
 }
 function roster(list){
  people.textContent=state.business+' · '+list.length+' '+(list.length===1?'member':'members')
  const key=JSON.stringify(list)
  if(key===membersKey)return
  membersKey=key
  mentionSelect.replaceChildren(new Option('@ Mention',''))
  for(const m of list)if(m.id!==state.actor)mentionSelect.add(new Option(m.name+' · '+m.role,m.name))
  mentionSelect.disabled=mentionSelect.options.length===1
 }
 function nearEnd(){return feed.scrollHeight-feed.scrollTop-feed.clientHeight<60}
 function bottom(){
  feed.scrollTop=feed.scrollHeight
  jump.hidden=true
  acknowledge()
 }
 async function acknowledge(){
  if(!active()||document.hidden||acknowledging||!last||seen>=last||!nearEnd())return
  acknowledging=true
  const seq=last
  try{
   if(!demo)await call('read',{seq})
   seen=Math.max(seen,seq)
   if(seq===last){unread=0;mentioned=false;count()}
  }catch{/* Retried when the conversation is visible again. */}
  finally{acknowledging=false}
 }
 function updateReply(m){
  reply=m;nonce=null;replyBox.hidden=!m;replyBox.replaceChildren()
  if(m){replyBox.append(el('span','Replying to '+brief(m)),buttonFor('Cancel',()=>updateReply(null)));field.focus()}
 }
 async function pin(m){
  const current=revision
  try{
   if(!demo)await call('pin',{seq:m?.seq||0})
   else demoPin=m
   if(current===revision)drawPin(m)
   if(!demo)sync()
  }catch(e){toast(e.message)}
 }
 function drawSample(){
  const visible=sample.filter(m=>state.role==='Owner'||!m.visibility)
  const ids=new Set(visible.map(m=>m.seq))
  feed.replaceChildren(...visible.map(m=>message({...m,reply:ids.has(m.reply?.seq)?m.reply:null})))
  if(!visible.length)empty()
  drawPin(demoPin)
 }
 async function removeMessage(m){
  const owner=state.role==='Owner'
  if(deleting||(!owner&&m.actor!==state.actor))return
  if(!confirm(owner?'Delete this message and any attachment for everyone, including you? This cannot be undone.':
   'Delete your message from the team chat? Only the workspace owner will still see it and any attachment.'))return
  deleting=true
  try{
   if(!demo)await call('delete',{seq:m.seq})
   revision++
   if(reply?.seq===m.seq)updateReply(null)
   if(pinId===m.seq)drawPin(null)
   if(demo){
    if(owner){
     sample=sample.filter(item=>item.seq!==m.seq)
     uploads.delete(m.seq)
    }else sample.find(item=>item.seq===m.seq).visibility='owner'
    if(demoPin?.seq===m.seq)demoPin=null
    drawSample()
   }else{
    // Drop local copies before refreshing, including quoted text in other rows.
    feed.replaceChildren();first=last=0;older.hidden=jump.hidden=true
    sync()
   }
   toast(owner?'Deleted for everyone.':'Deleted from team chat. The owner can still see it.')
  }catch(e){toast(e.message);if(!demo)sync()}
  finally{deleting=false}
 }
 function drawPin(m){
  pinId=m?.seq||0;pinBox.hidden=!m;pinBox.replaceChildren()
  if(!m)return
  const label=el('div')
  label.append(el('strong','Pinned · '+m.by),el('div',m.text||m.file.name))
  if(m.file)label.append(buttonFor('Download '+m.file.name,()=>download(m)))
  pinBox.append(label)
  if(state.role==='Owner')pinBox.append(buttonFor('Unpin',()=>pin(null)))
 }
 async function download(m){
  try{
   const data=demo?uploads.get(m.seq):(await call('file',{seq:m.seq})).data
   const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   const link=el('a')
   link.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}))
   link.download=m.file.name;link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }catch{toast('Could not download this file. Check your access and try again.')}
 }
 function message(m){
  const mine=m.actor===state.actor,tagged=m.mentions?.includes(state.actor)
  const bubble=el('div','','roomBubble'+(mine?' mine':'')+(tagged?' tagged':''))
  const meta=el('div','','roomMeta')
  const when=new Date(m.at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})
  meta.append(el('strong',mine?'You':m.by),el('span',m.role),el('time',when))
  bubble.append(meta)
  if(m.visibility==='owner')bubble.append(el('strong','Deleted by sender · Only you can see this','roomTag'))
  if(tagged)bubble.append(el('strong','Mentioned you','roomTag'))
  if(m.reply)bubble.append(el('blockquote',m.reply.by+' · '+m.reply.text))
  if(m.text){
   const body=el('div','','roomText')
   for(const part of m.text.split(/(https:\/\/[^\s]+)/g)){
    if(!part.startsWith('https://')){body.append(part);continue}
    const link=el('a',part);link.href=part;link.target='_blank';link.rel='noopener noreferrer';body.append(link)
   }
   bubble.append(body)
  }
  if(m.file)bubble.append(buttonFor('↓ '+m.file.name+' · '+Math.ceil(m.file.size/1024)+' KB',()=>download(m)))
  const actions=el('div','','roomActions')
  if(!m.visibility){
   actions.append(buttonFor('Reply',()=>updateReply(m)))
   if(state.role==='Owner')actions.append(buttonFor('Pin',()=>pin(m)))
  }
  if(state.role==='Owner'||mine){
   const remove=buttonFor(state.role==='Owner'?'Delete for everyone':'Delete',()=>removeMessage(m))
   remove.className='roomDelete'
   actions.append(remove)
  }
  bubble.append(actions)
  return bubble
 }
 async function sync(history=false){
  if(demo||!active()||!feed||document.hidden)return
  if(loading){if(!history)pending=true;return}
  loading=true;older.disabled=true
  const thread=feed,current=revision
  try{
   const result=await call('list',{version,...(history?{before:first}:{after:last})})
   if(current!==revision||thread!==feed||!active()||document.hidden)return
   version=result.version
   if(result.reset){
    revision++
    history=false;first=last=0;unread=0;mentioned=false
    feed.replaceChildren();drawPin(null);jump.hidden=true;count()
    if(reply)updateReply(null)
   }
   const initial=!last
   roster(result.members)
   if(pinId!==(result.pin?.seq||0))drawPin(result.pin)
   seen=Math.max(seen,result.seen)
   const atEnd=nearEnd(),oldHeight=feed.scrollHeight
   if(history||initial)older.hidden=!result.more
   if(result.items.length){
    feed.querySelector('.roomEmpty')?.remove()
    const rows=result.items.map(message)
    if(history){
     feed.prepend(...rows);first=result.items[0].seq
     feed.scrollTop+=feed.scrollHeight-oldHeight
    }else{
     feed.append(...rows)
     first||=result.items[0].seq;last=result.items.at(-1).seq
     if(atEnd||initial||result.items.at(-1).actor===state.actor)bottom()
     else{
      jump.hidden=false
      unread+=result.items.filter(m=>m.actor!==state.actor&&m.seq>seen).length
      mentioned||=result.items.some(m=>m.mentions.includes(state.actor)&&m.seq>seen)
      count()
     }
     if(!initial&&result.more)pending=true
    }
   }else if(!last)empty()
   if(!history&&nearEnd()&&last){
    if(seen>=last){unread=0;mentioned=false;count()}
    else acknowledge()
   }
   room.classList.remove('roomChecking')
   status.textContent='Updates every 4s · IST'
  }catch{status.textContent='Connection interrupted · Retrying…'}
  finally{
   loading=false;older.disabled=false
   if(pending){pending=false;sync()}
  }
 }
 function empty(){
  const intro=el('div','','roomEmpty')
  intro.append(el('strong','Start the team conversation'),el('p','Share an update, ask a question or mention a teammate.'))
  feed.replaceChildren(intro)
 }
 function selectFile(value){
  file=value;nonce=null;attached.replaceChildren();attached.hidden=!file
  fileInput.value=''
  if(file)attached.append(el('span',file.name),buttonFor('Remove',()=>selectFile(null)))
 }
 async function submit(event){
  event.preventDefault()
  const text=field.value.trim()
  if(posting||(!text&&!file))return
  posting=true;composer.inert=true;sendButton.textContent='Sending…'
  nonce||=crypto.randomUUID()
  try{
   let upload
   if(file){
    const data=await new Promise((resolve,reject)=>{
     const reader=new FileReader()
     reader.onload=()=>resolve(reader.result.split(',')[1])
     reader.onerror=()=>reject(Error('Could not read this file.'))
     reader.readAsDataURL(file)
    })
    upload={data,name:file.name}
   }
   if(demo){
    const item={seq:++last,actor:state.actor,by:state.person,role:state.role,at:new Date(),text,
     reply:reply?{seq:reply.seq,by:reply.by,text:reply.text||reply.file.name}:null}
    if(upload){item.file={name:file.name,size:file.size};uploads.set(item.seq,upload.data)}
    sample.push(item)
    feed.querySelector('.roomEmpty')?.remove();feed.append(message(item));bottom()
   }else await call('post',{text,file:upload,nonce,reply:reply?.seq||0})
   field.value='';selectFile(null);updateReply(null)
   if(!demo)sync()
  }catch(e){toast(e.message||'Message not sent. Retry with your draft.')}
  finally{posting=false;composer.inert=false;sendButton.textContent='Send';if(active())field.focus()}
 }
 function build(){
  room=el('section','','teamRoom')
  const head=el('div','','roomHead')
  people=el('h2',state.business);status=el('small',demo?'Sample chat':'Connecting…')
  head.append(people,status)
  pinBox=el('div','','roomPin');pinBox.hidden=true
  older=buttonFor('Load earlier messages',()=>sync(true));older.hidden=true
  feed=el('div','','roomFeed');feed.setAttribute('role','log');feed.setAttribute('aria-label','Team messages')
  feed.tabIndex=0
  feed.onscroll=()=>{if(nearEnd()){jump.hidden=true;acknowledge()}}
  jump=buttonFor('New messages ↓',bottom);jump.hidden=true
  composer=el('form');replyBox=el('div','','roomContext');replyBox.hidden=true
  attached=el('div','','roomContext');attached.hidden=true
  field=el('textarea');field.rows=2;field.maxLength=3000
  field.placeholder='Message your team…';field.setAttribute('aria-label','Message your team')
  field.oninput=()=>{nonce=null}
  field.onkeydown=e=>{
   if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){
    e.preventDefault();composer.requestSubmit()
   }
  }
  const tools=el('div','','roomTools')
  mentionSelect=el('select');mentionSelect.setAttribute('aria-label','Mention teammate')
  mentionSelect.append(new Option('@ Mention',''))
  mentionSelect.onchange=()=>{
   if(!mentionSelect.value)return
   field.setRangeText('@'+mentionSelect.value+' ',field.selectionStart,field.selectionEnd,'end')
   mentionSelect.value='';nonce=null;field.focus()
  }
  fileInput=el('input');fileInput.type='file';fileInput.hidden=true
  fileInput.accept='.jpg,.jpeg,.png,.webp,.mp4,.webm,.pdf,.txt'
  fileInput.onchange=()=>{
   const f=fileInput.files[0]
   if(!f)return
   if(!f.size||f.size>3145728||f.name.length>120||!/\.(jpe?g|png|webp|mp4|webm|pdf|txt)$/i.test(f.name)){
    selectFile(null);toast('Use a photo, MP4, WebM, PDF or TXT up to 3 MB. Share a link for larger files.');return
   }
   selectFile(f)
  }
  sendButton=el('button','Send','primary');sendButton.type='submit'
  tools.append(buttonFor('Attach file',()=>fileInput.click()),fileInput,mentionSelect,sendButton)
  composer.append(replyBox,attached,field,tools,el('small','Photos, MP4, WebM, PDF or TXT · 3 MB max. Share a link for larger files.'))
  composer.onsubmit=submit
  room.append(head,pinBox,older,feed,jump,composer)
  if(demo){
   roster([{id:rootDemo.actor,name:rootDemo.person,role:'Owner'},...rootDemo.team])
   drawSample()
  }
 }
 function show(box,switcher){
  if(!room||scope!==state.actor){
   scope=state.actor;membersKey='';file=reply=nonce=null
   build()
  }
  if(room.parentNode===box)box.firstChild.replaceWith(switcher)
  else{
   if(!demo)checkAccess()
   box.replaceChildren(switcher,room);feed.scrollTop=feed.scrollHeight
  }
  sync()
 }
 return {init,tabs,active,show,count,client:()=>{channel='client'}}
})()
