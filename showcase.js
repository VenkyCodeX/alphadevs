;(()=>{
 const slides=[...document.querySelectorAll('.feature')]
 const controls=document.querySelectorAll('.controls button')
 if(!slides.length){
   document.querySelector('nav a[href="../showcase.html"]')?.setAttribute('aria-current','true')
   return
 }
 let active=0
 function step(delta){
   slides[active].hidden=true
   active=(active+delta+slides.length)%slides.length
   slides[active].hidden=false
   document.getElementById('count').textContent=String(active+1).padStart(2,'0')+' / 07'
 }
 controls[0].onclick=()=>step(-1)
 controls[1].onclick=()=>step(1)
 const filters=document.querySelectorAll('.filters button')
 filters.forEach((button,index)=>button.onclick=()=>{
   filters.forEach(other=>other.setAttribute('aria-pressed',String(button===other)))
   document.querySelectorAll('.piece').forEach(card=>card.hidden=index!==0&&card.dataset.group!==button.textContent)
 })
})()