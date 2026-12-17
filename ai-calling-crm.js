;(()=>{
const el = id => document.getElementById(id)
const ribbons = el('ribbons')
for (let i=0; i<48; i++) {
  const path = document.createElementNS(ribbons.namespaceURI,'path')
  const t = i/47, y = 240 + 10*Math.sin(t*6.28)
  path.setAttribute('d', 'M5 '+y+' C140 '+(210+90*t)+' 154 '+(660*t-90)+' 300 240 S460 '+(150+180*t)+' 595 '+y)
  path.setAttribute('opacity', .4+.45*Math.cos(t*3.14)**2)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    path.style.transformOrigin='center'
    path.animate([{transform:'scaleY(.63)'},{transform:'scaleY(1.12)'}],{duration:2200,delay:-i*65,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})
  }
  ribbons.append(path)
}

function show(lines,phase,pickup,owner,action,options) {
  el('phase').textContent=phase
  el('pickup').textContent=pickup
  el('owner').textContent=owner
  el('action').textContent=action
  el('dialogue').replaceChildren(...lines.map((line,i)=>{
    const bubble=document.createElement('div')
    bubble.textContent=line
    if(i%2===0) bubble.className='caller'
    return bubble
  }))
  el('choices').replaceChildren(...options.map(([text,fn])=>{
    const button=document.createElement('button')
    button.textContent=text
    button.onclick=()=>{fn();el('choices').firstChild.focus({preventScroll:true})}
    return button
  }))
}
function startCall(){
  show(['Hi, I’m Riya. Can I rent an Activa in Ameerpet tomorrow?', 'Hi Riya, I’m the AI assistant. What time would you like to pick it up?'],
    'New lead','Pending','AI assistant','Ask Riya for her preferred pickup time.',
    [['9 AM',()=>chooseTime('9 AM')],['2 PM',()=>chooseTime('2 PM')],['Call me back',callback]])
}
function chooseTime(time){
  const slot='Tomorrow, '+time
  show([slot+' works for me.', 'Would you like me to send that request to the rental desk? They’ll check availability and confirm with you.'],
    'Time selected',slot,'AI assistant','Get Riya’s approval before sending the request.',
    [['Send request',()=>show(['Yes, please send it.', 'Thanks, Riya. The desk has your request for '+time+' tomorrow. Your booking is pending confirmation.'],
      'Requested',slot,'Rental desk','Check Activa availability and confirm the '+time+' pickup with Riya.',[['Try again',startCall]])],['Change time',startCall]])
}
function callback(){
  show(['I’m unsure about the time. Can someone call me back today?', 'Of course, Riya. I’ll ask the rental desk to call you today.'],
    'Callback','To be decided','Rental desk','Call Riya today to discuss pickup times.',[['Try again',startCall]])
}
el('reset').onclick=startCall
startCall()
})()
