(() => {
 const panel = document.querySelector('.assistant')
 const types = [...panel.querySelectorAll('.types button')]
 const steps = [...panel.querySelectorAll('.step')]
 const nodes = [...panel.querySelectorAll('.node')]
 const play = panel.querySelector('#playback')
 const note = panel.querySelector('#narration')
 const motion = matchMedia('(prefers-reduced-motion: reduce)')
 const scripts = [
   [note.textContent,
    'I ask which model they prefer. They choose an Activa, so I have the bike and the rental times.',
    'I check the fleet calendar. An Activa looks free, so I send the rider a tentative slot.',
    'I save the request and alert the owner. The rider knows the booking still needs approval.'],
   ['A patient messages the clinic after closing. “Do you have a dentist available on Friday?”',
    'I ask whether morning or afternoon works better. They choose the afternoon.',
    'I check the appointment calendar and offer 3 pm. The patient asks me to reserve it.',
    'I send the request to reception for confirmation. Medical questions go to the clinic team.'],
   ['A guest asks, “Can I book a table for Saturday night?” The restaurant has closed for the day.',
    'I ask for the time and party size. They need a table for six at 8 pm.',
    'I check the reservation list. Only 8:30 pm is open, so I ask if that works.',
    'The guest accepts. I send the request to the host and let the guest know confirmation is pending.']
 ]
 const labels = ['Enquiry','Reply','Availability','Handoff']
 let type=0, step=0, paused=motion.matches, visible=false, timer
 function schedule(){
   clearTimeout(timer)
   if(!paused && visible && !document.hidden) timer=setTimeout(()=>show((step+1)%4),5700)
 }
 function show(index){
   step=index
   steps.forEach((el,i)=>{
     el.setAttribute('aria-pressed',String(i===step))
     nodes[i].classList.toggle('lit',i===step)
   })
   panel.querySelector('.status b').textContent='0'+(step+1)+' / 04 · '+labels[step]
   panel.querySelector('.status span').textContent='Demo · 11:'+(42+step)+' pm'
   note.textContent=scripts[type][step]
   if(!paused&&!motion.matches)note.animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:320})
   schedule()
 }
 function pause(value){
   paused=value
   panel.classList.toggle('paused',paused)
   play.textContent=paused?'▶':'Ⅱ'
   play.setAttribute('aria-label',paused?'Play demo':'Pause demo')
   note.setAttribute('aria-live',paused?'polite':'off')
   schedule()
 }
 types.forEach((button,i)=>button.onclick=()=>{
   type=i
   types.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
   show(0)
 })
 steps.forEach((button,i)=>button.onclick=()=>{pause(true);show(i)})
 panel.querySelector('#advance').onclick=()=>{pause(true);show((step+1)%4)}
 play.onclick=()=>pause(!paused)
 motion.addEventListener('change',()=>pause(motion.matches))
 pause(paused)
 document.addEventListener('visibilitychange',schedule)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(panel)
})()
;(() => {
 const tour=document.querySelector('.tour')
 const guide=tour.querySelector('.guide')
 const landing=guide.querySelector('.landing')
 const bubble=guide.querySelector('.speech')
 const cards=[...tour.querySelectorAll('article')]
 const plane=document.querySelector('.flying')
 const origin=document.querySelector('.bot')
 const pilot=origin.querySelector('.pilot')
 const compact=matchMedia('(max-width:800px),(max-height:565px)')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const header=document.querySelector('header')
 let active=-1, frame=0
 const welcome=document.querySelector('#welcome')
 const input=document.querySelector('#visitor')
 let visitor=''
 // Ask once on a fresh visit. Keep anchor links and restored scroll positions intact.
 let asked=!!location.hash || scrollY>0
 function ask(){
   if(asked||location.hash||document.querySelector('nav.open,header details[open]'))return false
   asked=true
   welcome.showModal()
   return true
 }
 if(!asked){
   const trigger=new AbortController()
   const signal=trigger.signal
   welcome.addEventListener('close',()=>trigger.abort(),{once:true})
   document.querySelector('.actions a[href="#options"]').addEventListener('click',event=>{
     if(!event.ctrlKey&&!event.metaKey&&ask())event.preventDefault()
   },{signal})
   window.addEventListener('keydown',event=>{
     if(event.target!==document.body||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return
     if(['PageDown','ArrowDown',' ','End'].includes(event.key)&&ask())event.preventDefault()
   },{signal})
   let touchY=0
   window.addEventListener('touchstart',event=>{touchY=event.touches[0].clientY},{passive:true,signal})
   window.addEventListener('touchmove',event=>{
     if(event.touches.length===1&&touchY-event.touches[0].clientY>5&&ask()&&event.cancelable)event.preventDefault()
   },{passive:false,signal})
   window.addEventListener('wheel',event=>{
     if(event.deltaY>0&&!event.ctrlKey&&ask())event.preventDefault()
   },{passive:false,signal})
   window.addEventListener('scroll',()=>{
     if(scrollY>0&&ask())window.scrollTo({top:0,behavior:'instant'})
   },{signal})
 }
 welcome.querySelector('form').addEventListener('submit',()=>{
   visitor=input.value.trim().replace(/\s+/g,' ')
 })
 welcome.querySelector('#skip').onclick=()=>welcome.close()
 welcome.addEventListener('close',()=>{
   input.value=''
   const current=active
   active=-1
   explain(current)
   document.querySelector('#options').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
 })
 guide.hidden=false
 tour.classList.add('guided')
 function explain(index){
   if(active===index)return
   active=index
   cards.forEach((card,i)=>card.classList.toggle('active',i===index))
   if(index===cards.length){
     bubble.querySelector('b').textContent='✓'
     bubble.querySelector('span').textContent='Bye-bye'+(visitor?', '+visitor:'')+'!'
     bubble.querySelector('p').textContent='Scroll back up anytime and I’ll walk you through the services again.'
     return
   }
   const card=cards[index]
   bubble.querySelector('b').textContent='0'+(index+1)+' / 06'
   bubble.querySelector('span').textContent=card.querySelector('h3').textContent
   const tip=card.dataset.tip
   bubble.querySelector('p').textContent=visitor ? visitor+', '+(tip.startsWith('With')?'with'+tip.slice(4):tip) : tip
   if(!reduced.matches){
     bubble.querySelector('p').animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240})
   }
 }
 function position(){
   frame=0
   const small=compact.matches
   const base=origin.getBoundingClientRect()
   const end=landing.getBoundingClientRect()
   const box=guide.getBoundingClientRect()
   const head=header.getBoundingClientRect().bottom
   const cursor=small?head+box.height+Math.min(110,(innerHeight-head-box.height)*.44):innerHeight*.5
   const rects=cards.map(el=>el.getBoundingClientRect())
   const index=rects.findIndex((r,i)=>i===rects.length-1||(r.bottom+rects[i+1].top)/2>cursor)
   const finishLine=small?Math.min(head+285,Math.max(head+135,innerHeight*.43)):cursor-8
   const finished=rects[rects.length-1].bottom<finishLine
   explain(finished?cards.length:index)
   const x0=base.left+base.width/2,y0=base.top+base.width*152/560
   const x1=end.left+end.width/2,y1=end.top+end.height/2
   const start=Math.min(innerHeight*.36,base.height*.66+head)
   const travel=Math.max(150,y1-y0-innerHeight*(small ? .42 : .32))
   let t=Math.min(1,Math.max(0,(start-y0)/travel))
   if(reduced.matches)t=1
   pilot.style.opacity=t>0&&!reduced.matches?'0':'1'
   plane.style.visibility=t===0||y1+end.height<0||t===1&&end.top>innerHeight?'hidden':'visible'
   plane.classList.toggle('teaching',t>.83&&!finished)
   plane.classList.toggle('farewell',finished)
   if(!t)return
   // Curve toward the empty left margin first, then settle over the speech bubble.
   const ease=1-Math.pow(1-t,3)
   const arc=Math.sin(Math.PI*t)
   const scale=(base.width/560*(1-ease)+end.width/256*ease)*(1-.22*arc)
   const drift=small||reduced.matches?0:Math.sin((cursor-rects[0].top)/92)*18
   const x=x0+(x1-x0+drift)*ease-(small?Math.min(48,x1*.6)*arc:0)
   const y=y0+(y1-y0)*t
   const tilt=-arc*16+drift*.17*ease
   const target=rects[index]
   const dy=target.top+target.height*.38-y-71*scale
   const dx=target.left-x-55*scale
   const angle=small?68:Math.max(-26,Math.min(40,Math.atan2(dy,dx)*180/Math.PI-tilt))
   plane.style.setProperty('--aim',angle.toFixed(1)+'deg')
   plane.style.setProperty('--eye-y',(small?10:angle*.28).toFixed(1)+'px')
   plane.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+tilt+'deg) scale('+scale+') translate(-128px,-152px)'
 }
 function queue(){if(!frame)frame=requestAnimationFrame(position)}
 window.addEventListener('scroll',queue,{passive:true})
 window.addEventListener('resize',queue)
 window.addEventListener('pageshow',queue)
 reduced.addEventListener('change',queue)
 new ResizeObserver(()=>{
   tour.style.setProperty('--guide-height',guide.offsetHeight+'px')
   queue()
 }).observe(guide)
 position()
})()
