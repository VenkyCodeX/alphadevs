(() => {
 const one = selector => document.querySelector(selector)
 const all = selector => [...document.querySelectorAll(selector)]
 const formats=all('.formats button'), tones=all('.palettes button')
 const comparison=one('.comparison'), campaign=one('.campaign')
 const player=one('.player'), play=one('.player button'), scrub=one('.player input')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const hints=['Drag the divider to compare the construction lines with the finished logo.','See how the logo and palette carry through to a poster for a Sunday run.','Play or scrub this silent eight-second motion study, from opening title to closing logo.']
 let time=0, frame=0, start=0
 function draw(t){
   time=Math.min(8,Math.max(0,t))
   const ramp=(from,duration)=>Math.max(0,Math.min(1,(time-from)/duration))
   const landscape=one('.landscape'),headline=one('.headline'),event=one('.event'),end=one('.endframe')
   landscape.style.transform='scale('+(1.02+.22*ramp(0,5.8))+')'
   headline.style.transform='translateY('+((1-ramp(0,.7))*60)+'%)'
   headline.style.opacity=ramp(0,.55)
   event.style.opacity=ramp(2,.6)
   end.style.opacity=ramp(5.2,.6)
   end.querySelector('svg').style.transform='translateY('+((1-ramp(5.2,1))*40)+'%)'
   scrub.value=time
   one('.player span').textContent='0:0'+Math.floor(time)+' / 0:08'
 }
 function pause(){
   cancelAnimationFrame(frame)
   frame=0
   play.textContent=time>=8?'Replay':'Play'
 }
 function tick(now){
   draw((now-start)/1000)
   if(time>=8)pause()
   else frame=requestAnimationFrame(tick)
 }
 play.onclick=()=>{
   if(frame)return pause()
   if(time>=8)time=0
   play.textContent='Pause'
   start=performance.now()-time*1000
   frame=requestAnimationFrame(tick)
 }
 scrub.oninput=()=>{draw(Number(scrub.value));pause()}
 function choose(index){
   pause()
   formats.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
   one('#hint').textContent=hints[index]
   const link=one('.format-link')
   link.href='#item'+index
   link.textContent='Explore '+one('#item'+index+' h3').textContent.toLowerCase()+' ↓'
   comparison.hidden=index!==0
   campaign.hidden=index===0
   campaign.classList.toggle('reel',index===2)
   player.hidden=index!==2
   if(index===2){draw(0);pause()}
   else all('.campaign [style]').forEach(el=>el.removeAttribute('style'))
 }
 formats.forEach((btn,i)=>btn.onclick=()=>choose(i))
 tones.forEach((btn,i)=>btn.onclick=()=>{
   tones.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
   one('main').dataset.tone=i
 })
 one('.comparison input').oninput=e=>comparison.style.setProperty('--split',e.target.value+'%')
 one('.replay').onclick=()=>{
   for(const anim of one('.canvas').getAnimations({subtree:true})){
     anim.currentTime=0
     anim.play()
   }
 }
 if(reduced.matches)one('.replay').hidden=true
 reduced.onchange=()=>one('.replay').hidden=reduced.matches
 all('#services button').forEach((btn,i)=>btn.onclick=()=>{
   choose(i)
   formats[i].focus({preventScroll:true})
   one('.bench').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'})
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause()}).observe(player)
})()