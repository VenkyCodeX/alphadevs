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