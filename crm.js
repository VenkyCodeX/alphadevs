;(()=>{
const one=s=>document.querySelector(s)
const film=one('.film'), pause=one('#pause'), tabs=[...film.querySelectorAll('[aria-pressed]')]
const captions=['Riya messages the shop about a scooter.','The team calls Riya to check the pickup time.','Riya’s scooter is booked for 9 AM.']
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
const form=one('#lead'),toggle=one('#open'),filter=one('#filter'),status=one('#status')
const labels=['New message','Call back','Booked']
const samples=()=>[['Riya','WhatsApp',0],['Arjun','Website',1],['Maya','Meta',2]]
let rows=samples()
function node(tag,text,style){
 const item=document.createElement(tag)
 item.textContent=text
 if(style)item.className=style
 return item
}
function draw(moved){
 const visible=rows.filter(row=>row[0].toLowerCase().includes(filter.value.trim().toLowerCase()))
 status.textContent=moved?moved[0]+' · '+labels[moved[2]]:visible.length+(visible.length===1?' customer':' customers')
 let target
 document.querySelectorAll('.lane').forEach((lane,i)=>{
   const list=lane.querySelector('.list'),items=visible.filter(row=>row[2]===i)
   lane.querySelector('h3 span').textContent=items.length
   list.replaceChildren()
   for(const row of items){
     const [name,source]=row
     const card=node('article','','ticket'),person=node('div','','person'),info=node('div',name)
     info.append(node('span',source))
     person.append(node('i',Array.from(name)[0].toUpperCase()),info)
     const bar=node('div','','controls')
     function move(to){row[2]=to;draw(row)}
     if(i<2){
       const advance=node('button',i===0?'Call back →':'Mark booked ✓')
       advance.onclick=()=>move(i+1)
       bar.append(advance)
     }else bar.append(node('span','✓ Booked','done'))
     const more=node('span','⋯','more')
     more.setAttribute('aria-hidden','true')
     const select=node('select','')
     select.setAttribute('aria-label','Change stage for '+name)
     labels.forEach((label,j)=>select.add(new Option(label,j,false,j===i)))
     select.onchange=()=>move(Number(select.value))
     bar.append(more,select)
     card.append(person,bar)
     list.append(card)
     if(moved===row)target=card
   }
 })
 if(target){
   target.classList.add('moved')
   target.querySelector('button,select').focus({preventScroll:true})
   target.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})
 }
}
function open(value){
 form.hidden=!value
 toggle.setAttribute('aria-expanded',String(value))
 toggle.textContent=value?'Cancel':'＋ Add lead'
 if(value)form.elements.person.focus()
}
toggle.onclick=()=>open(form.hidden)
form.onsubmit=e=>{
 e.preventDefault()
 const name=form.elements.person.value.trim()
 if(!name||rows.length>=50){status.textContent='Enter a sample name. The limit is 50 customers.';return}
 const row=[name,form.elements.source.value,0]
 rows.unshift(row)
 filter.value=''
 form.reset()
 open(false)
 draw(row)
}
filter.oninput=()=>draw()
one('#reset').onclick=()=>{rows=samples();filter.value='';form.reset();open(false);draw()}
draw()
})()