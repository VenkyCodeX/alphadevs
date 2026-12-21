(() => {
 const get = id => document.getElementById(id)
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')
 const format = new Intl.NumberFormat('en-IN',{maximumFractionDigits:0})
 const totals = document.querySelectorAll('.totals span')
 if(!reduced.matches){
   const start=performance.now()
   function count(t){
     const fraction=Math.min(1,Math.max(0,(t-start)/1800))
     for(const el of totals)el.textContent=format.format(Number(el.dataset.value)*(1-(1-fraction)**3))
     if(fraction<1)requestAnimationFrame(count)
   }
   requestAnimationFrame(count)
 }
 // Fictional demonstration presets: CPM in INR, frequency, CTR %, enquiry %.
 const presets=[[150,2,1,5],[120,2.5,1.4,4],[200,2,1.2,6],[300,3,1,3],[180,2,1.5,4],[140,2.5,1.6,3],[160,2,1.1,5]]
 const budget=get('budget'),slider=get('slider'),industry=get('sector')
 function calculate(){
   const spend=budget.valueAsNumber
   const valid=Number.isFinite(spend)&&budget.validity.valid
   budget.setAttribute('aria-invalid',String(!valid))
   slider.value=valid?Math.min(spend,100000):0
   const [cpm,freq,ctr,rate]=presets[industry.selectedIndex]
   const impressions=spend*1000/cpm
   const clicks=impressions*ctr/100
   const estimates=[impressions/freq,clicks,clicks*rate/100]
   get('spend').textContent=valid?'₹'+format.format(spend):'—'
   get('rates').textContent=valid?'₹'+cpm+' per 1,000 impressions · '+format.format(impressions)+' impressions':'Enter a whole number from ₹0 to ₹1,00,00,000.'
   document.querySelectorAll('#figures strong').forEach((el,i)=>{
     el.textContent=valid?format.format(estimates[i]):'—'
     el.nextElementSibling.textContent=[freq+' views per person',ctr+'% of impressions',rate+'% of clicks'][i]
   })
 }
 budget.oninput=industry.onchange=calculate
 slider.oninput=()=>{budget.value=slider.value;calculate()}
 calculate()
 const preview=document.querySelector('.previews')
 const cards=[...document.querySelectorAll('.channels-list article')]
 const screens=document.querySelectorAll('.example')
 const compact=matchMedia('(max-width:800px),(max-height:560px)')
 let active=-1,raf=0
 function update(){
   raf=0
   const bottom=preview.getBoundingClientRect().bottom
   const cursor=compact.matches?bottom+Math.max(45,(innerHeight-bottom)*.37):innerHeight*.5
   const rects=cards.map(el=>el.getBoundingClientRect())
   const next=rects.findIndex((r,i)=>i===cards.length-1||(r.bottom+rects[i+1].top)/2>cursor)
   if(active===next)return
   active=next
   cards.forEach((el,i)=>{
     el.classList.toggle('selected',i===active)
     screens[i].classList.toggle('visible',i===active)
   })
   preview.querySelector('.navigation span').textContent='0'+(active+1)+' / 05 · Sample'
 }
 function queue(){if(!raf)raf=requestAnimationFrame(update)}
 function measure(){
   preview.parentElement.style.setProperty('--preview-height',preview.offsetHeight+'px')
   queue()
 }
 preview.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{
   cards[(active+(i?1:-1)+cards.length)%cards.length].scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
 })
 measure()
 update()
 new ResizeObserver(measure).observe(preview)
 window.addEventListener('resize',measure)
 window.addEventListener('scroll',queue,{passive:true})
 window.addEventListener('pageshow',measure)
})()