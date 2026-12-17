(() => {
 const stage=document.querySelector('.stage')
 const studio=document.querySelector('.studio')
 const cards=[...document.querySelectorAll('.services article')]
 const screens=[...stage.querySelectorAll('.mock')]
 const controls=stage.querySelector('.preview-controls')
 const small=matchMedia('(max-width:800px),(max-height:580px)')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 controls.hidden=false
 let current=-1, pending=0
 function update(){
   pending=0
   const box=stage.getBoundingClientRect()
   const line=small.matches?box.bottom+Math.max(45,(innerHeight-box.bottom)*.38):innerHeight*.5
   const bounds=cards.map(card=>card.getBoundingClientRect())
   const index=bounds.findIndex((r,i)=>i===bounds.length-1||(r.bottom+bounds[i+1].top)/2>line)
   if(index>0 || bounds[0].top<innerHeight*.48)stage.classList.add('browsing')
   if(current===index)return
   current=index
   cards.forEach((card,i)=>{
     card.classList.toggle('selected',i===index)
     screens[i].classList.toggle('current',i===index)
   })
   stage.classList.toggle('phone',index===7)
   controls.querySelector('span').textContent='0'+(index+1)+' / 08 · Demo'
   controls.querySelector('span + div').textContent=cards[index].querySelector('h2').textContent
 }
 function schedule(){if(!pending)pending=requestAnimationFrame(update)}
 function measure(){
   studio.style.setProperty('--stage-height',stage.offsetHeight+'px')
   schedule()
 }
 controls.querySelectorAll('button').forEach((button,i)=>button.addEventListener('click',()=>{
   const next=(current+(i?1:-1)+cards.length)%cards.length
   cards[next].scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
 }))
 measure()
 update()
 new ResizeObserver(measure).observe(stage)
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',measure)
 window.addEventListener('pageshow',measure)
})()