;(()=>{
 const buttons = [...document.querySelectorAll('.switch button')]
 const scenes = [...document.querySelectorAll('.exchange')]
 const heading=document.querySelector('#example h2')
 const original=heading?.textContent
 const alternate=["A rider needs the scooter for longer.","A patient needs a clinician’s advice.","A buyer wants a weekend visit.","A student needs help choosing a course.","A large catering request comes in.","A delivered parcel is missing.","A customer opts out of calls.","A homeowner requests a site visit.","A customer asks for a home visit."]
 buttons.forEach((button,index)=>button.onclick=()=>{
   heading.textContent=index ? alternate[document.querySelector(".sector").dataset.industry] : original
   buttons.forEach((option,i)=>option.setAttribute('aria-pressed',String(i===index)))
   scenes.forEach((scene,i)=>scene.hidden=i!==index)
 })
 if(buttons.length){
   scenes[1].hidden=true
   document.querySelector('.switch').classList.add('ready')
 }
})()