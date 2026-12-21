;(()=>{
const one=s=>document.querySelector(s)
const film=one('.film'), pause=one('#pause'), tabs=[...film.querySelectorAll('[aria-pressed]')]
const logo=one('header .brand img')
function brandLaptop(){
 const image=document.createElementNS('http://www.w3.org/2000/svg','image')
 for(const [key,value] of Object.entries({href:logo.src,x:446,y:311,width:50,height:46}))image.setAttribute(key,value)
 one('#laptop-brand').replaceChildren(image)
}
if(logo?.naturalWidth)brandLaptop()
else logo?.addEventListener('load',brandLaptop,{once:true})
const captions=['Riya messages the shop about a scooter.','The AI calls Riya to ask about pickup.','The AI sends Riya’s pickup request to the team.']
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let scene=0,playing=!reduced.matches,timer
function show(i){
 scene=i
 film.dataset.step=i
 tabs.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
 one('.caption').textContent=captions[i]
}
function playback(run){
 clearInterval(timer)
 playing=run
 film.classList.toggle('paused',!run)
 pause.textContent=run?'Ⅱ':'▶'
 pause.setAttribute('aria-label',run?'Pause story':'Play story')
 if(run)timer=setInterval(()=>show((scene+1)%3),4100)
}
pause.onclick=()=>playback(!playing)
tabs.forEach((button,i)=>button.onclick=()=>{playback(false);show(i)})
reduced.addEventListener('change',()=>playback(!reduced.matches))
playback(playing)
})()