(() => {
 const map=document.querySelector('.city')
 const pins=[...map.querySelectorAll('button')]
 const names=['City Rides','Studio Nine','Café Grove','Northline Interiors']
 const lines=['Find a nearby bike rental and check its hours.','Tap a card to review a salon visit.','Open a café menu from the table.','Save a designer’s details after a meeting.']
 const lots=[[0,2,44],[1,0,86],[3,1,37],[2,3,42]]
 const point=(a,b,z=0)=>[300+(a-b)*70,125+(a+b)*36-z]
 const poly=(points,fill,stroke='#609efe55')=>'<polygon points="'+points.join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".9"/>'
 const path=(points,stroke,width=1,extra='')=>'<polyline points="'+points.join(' ')+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" '+extra+'/>'
 const plot=(x,y,w,d,h,fill)=>poly([point(x,y,h),point(x+w,y,h),point(x+w,y+d,h),point(x,y+d,h)],fill)
 const block=(x,y,w,d,h,base=0,roof='#356ab3',front='#1a447b',side='#10254e')=>
  poly([point(x,y+d,h),point(x+w,y+d,h),point(x+w,y+d,base),point(x,y+d,base)],front)+
  poly([point(x+w,y,h),point(x+w,y+d,h),point(x+w,y+d,base),point(x+w,y,base)],side)+plot(x,y,w,d,h,roof)
 function tower(x,y,w,h,i){
   let out=block(x,y,w,w,h,0,i%2?'#4770b4':'#4755a4')
   const hue=['#25e2ff','#93a4ff','#ffbc83','#b992ff'][i%4]
   for(let z=9;z<h-4;z+=10){
     for(let j=0;j<3;j++){
       const a=(j+.14)*w/3,b=(j+.78)*w/3
       out+=path([point(x+a,y+w,z),point(x+b,y+w,z)],(j+z+i)%4?hue:'#203662',3.6)
       out+=path([point(x+w,y+a,z),point(x+w,y+b,z)],(j+z+i)%3?'#38629f':hue,3.2)
     }
   }
   return out+block(x+w*.24,y+w*.24,w*.45,w*.45,h+6,h)
 }
 function tree(x,y){
   const [a,b]=point(x,y)
   return '<g transform="translate('+a+' '+b+')"><path d="M0 0v-14" stroke="#427aaa" stroke-width="3"/><ellipse cy="-15" rx="6" ry="11" fill="#137486"/><path d="M0-26Q-10-16 0-5" fill="#25b5bd"/></g>'
 }
 let art=block(0,0,4,4,0,-17,'#0c2042','#163568','#141f55')
 art+=path([point(0,4,-10),point(4,4,-10),point(4,0,-10)],'#428aff',2)
 for(let i=1;i<4;i++)for(const swap of [true,false]){
   const road=swap?[point(i,0),point(i,4)]:[point(0,i),point(4,i)]
   art+=path(road,'#6493d0',1,'stroke-dasharray="5 5"')
   art+=path(road,swap?'#75faff':'#ad96ff',3,'class="traffic" style="animation-delay:-'+(i+(swap?1.4:0))+'s"')
 }
 const heights=[60,86,54,30,38,123,80,37,44,66,48,28,23,32,42,31]
 for(let sum=0;sum<=6;sum++)for(let i=0;i<4;i++){
   const j=sum-i
   if(j<0||j>3)continue
   const k=lots.findIndex(([a,b])=>a===i&&b===j)
   const h=heights[j*4+i]
   art+=block(i+.095,j+.095,.81,.81,3,0,'#213c64')
   if(k>=0)art+='<g class="site">'+plot(i+.1,j+.1,.8,.8,4,'#0adffc55')
   if(i===3&&j===3||i===0&&j===1){
     art+=plot(i+.14,j+.14,.72,.72,4,'#105665')+tree(i+.3,j+.35)+tree(i+.62,j+.32)+tree(i+.49,j+.69)
   }else{
     art+=tower(i+.21,j+.19,.55,h,i+2*j)
     if(k>=0)art+=path([point(i+.21,j+.74,h),point(i+.76,j+.74,h),point(i+.76,j+.19,h)],'#69efff',3)
     if(h>90)art+=path([point(i+.48,j+.46,h+5),point(i+.48,j+.46,h+30)],'#89efff',2)
     art+=tree(i+.82,j+.81)
   }
   if(k>=0)art+='</g>'
 }
 map.querySelector('svg').innerHTML=art
 const link=document.querySelector('.map-note')
 function select(i){
   pins.forEach((pin,j)=>pin.setAttribute('aria-pressed',String(i===j)))
   link.href='#item'+i
   link.querySelector('b').textContent=names[i]
   link.querySelector('span').textContent=lines[i]
 }
 pins.forEach((pin,i)=>{
   const [x,y,h]=lots[i]
   const [a,b]=point(x+.5,y+.5,h+10)
   pin.style.left=a/6+'%'
   pin.style.top=b/4.5+'%'
   pin.onclick=()=>select(i)
 })
 select(0)

 const tools=document.querySelector('.examples')
 const panel=tools.querySelector('.phone-panel')
 const cards=[...tools.querySelectorAll('article')]
 const screens=[...tools.querySelectorAll('.screen')]
 const mobile=matchMedia('(max-width:800px)')
 let active=0
 function choose(i,scroll){
   active=i
   select(i)
   cards.forEach((card,j)=>{
     card.querySelector('button').setAttribute('aria-expanded',String(i===j))
     card.querySelector('h3+div').hidden=i!==j
     screens[j].hidden=i!==j
   })
   if(mobile.matches)cards[i].after(panel)
   else tools.append(panel)
   if(scroll){
     const target=mobile.matches?cards[i]:tools
     target.scrollIntoView({block:'start'})
   }
 }
 function follow(){
   const index=cards.findIndex(card=>'#'+card.id===location.hash)
   if(index!==-1)choose(index,true)
 }
 cards.forEach((card,i)=>card.querySelector('button').onclick=()=>{
   history.replaceState(null,'','#'+card.id)
   choose(i,mobile.matches)
 })
 link.onclick=event=>{
   event.preventDefault()
   if(location.hash!==link.hash)history.pushState(null,'',link.hash)
   follow()
 }
 choose(0,false)
 follow()
 window.addEventListener('hashchange',follow)
 window.addEventListener('load',()=>requestAnimationFrame(follow),{once:true})
 mobile.addEventListener('change',()=>choose(active,false))
 const route=document.querySelector('#route')
 route.onclick=()=>{
   const on=screens[0].classList.toggle('show-route')
   route.setAttribute('aria-pressed',String(on))
   route.textContent=on?'Reset map':'Show directions ↗'
   screens[0].querySelector('.reply').textContent=on?'Sample walk · 350 m from the metro exit.':''
 }
 const review=document.querySelector('#review')
 const stars=[...review.querySelectorAll('button')]
 const reply=screens[1].querySelector('.reply')
 document.querySelector('#tap').onclick=()=>{
   review.hidden=false
   reply.textContent='Sample only. No rating is sent.'
   stars.forEach(el=>{el.classList.remove('gold');el.setAttribute('aria-pressed','false')})
 }
 stars.forEach((button,i)=>button.onclick=()=>{
   stars.forEach((el,j)=>{el.classList.toggle('gold',j<=i);el.setAttribute('aria-pressed',String(j===i))})
   reply.textContent='You selected '+(i+1)+' out of 5. Nothing was posted.'
 })
 const menus=[[['Pesto toast',180],['Paneer wrap',220],['Masala fries',120],['Brownie',95]],[['Filter coffee',70],['Masala chai',50],['Mango lassi',120],['Fresh lime soda',90]]]
 const filters=[...document.querySelectorAll('.filters button')]
 function menuFor(i){
   filters.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
   document.querySelector('#dishes').innerHTML=menus[i].map(([dish,price])=>'<li>'+dish+'<span>₹'+price+'</span></li>').join('')
 }
 filters.forEach((el,i)=>el.onclick=()=>menuFor(i))
 menuFor(0)
})()