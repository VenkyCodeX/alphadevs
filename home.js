(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const hero = document.querySelector('.hero')
  const art = hero.querySelector('.art')
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches) return
    const box = hero.getBoundingClientRect()
    art.style.setProperty('--dx', ((event.clientX - box.left) / box.width - .5) * 16 + 'px')
    art.style.setProperty('--dy', ((event.clientY - box.top) / box.height - .5) * 12 + 'px')
  })
  hero.addEventListener('pointerleave', () => {
    art.style.removeProperty('--dx')
    art.style.removeProperty('--dy')
  })
  for (const tile of document.querySelectorAll('.tile')) {
    tile.addEventListener('pointermove', event => {
      if (reduced.matches) return
      const box = tile.getBoundingClientRect()
      tile.style.setProperty('--x', event.clientX - box.left + 'px')
      tile.style.setProperty('--y', event.clientY - box.top + 'px')
    })
  }
  if ('IntersectionObserver' in window && !reduced.matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const item of entries) {
        if (!item.isIntersecting) continue
        const element = item.target
        reveal.unobserve(element)
        if (item.boundingClientRect.top < 0) continue
        if (element.matches('.tile') && innerWidth > 800) {
          const columns = getComputedStyle(element.parentElement).gridTemplateColumns.split(' ').length
          const index = [...element.parentElement.children].indexOf(element)
          element.style.setProperty('--wait', (index % columns) * 85 + 'ms')
        }
        element.classList.add('arrive')
      }
    }, {rootMargin:'0px 0px -12px 0px'})
    document.querySelectorAll('#problems > div, #problems li, section > h2, .tile, .journey > div, #faq details, aside').forEach(element => reveal.observe(element))
  }

  const messages = document.querySelector('#messages')
  const choices = document.querySelector('#choices')
  const times = [...choices.children]
  const restart = document.createElement('button')
  restart.textContent = 'Try another time'
  restart.onclick = () => {
    messages.querySelectorAll('[data-reply]').forEach(el => el.remove())
    choices.replaceChildren(...times)
    times[0].focus({preventScroll:true})
  }
  for (const choice of times) {
    choice.onclick = () => {
      const time = choice.textContent
      for (const line of [time + ', please.', 'Pickup request saved for Saturday at ' + time + '. Our team will confirm availability on WhatsApp.']) {
        const bubble = document.createElement('p')
        bubble.dataset.reply = ''
        bubble.textContent = line
        messages.append(bubble)
      }
      choices.replaceChildren(restart)
      restart.focus({preventScroll:true})
    }
  }
  choices.hidden = false
})()

// Generate a short assembly cue locally, only on a deliberate replay.
;(() => {
 const art = document.querySelector('.alpha-art')
 const button = art.querySelector('.replay')
 let audio, master
 function sound(){
   const Engine = window.AudioContext || window.webkitAudioContext
   if(!Engine) return
   audio ||= new Engine()
   if(audio.state === 'suspended') audio.resume().catch(()=>{})
   if(master) master.disconnect()
   master=audio.createGain()
   master.gain.value=.32
   master.connect(audio.destination)
   const start=audio.currentTime
   function note(at,hz,end,volume,duration,type='sine'){
     const oscillator=audio.createOscillator(), gain=audio.createGain()
     const t=start+at
     oscillator.type=type
     oscillator.frequency.setValueAtTime(hz,t)
     oscillator.frequency.exponentialRampToValueAtTime(end,t+duration*.75)
     gain.gain.setValueAtTime(0,t)
     gain.gain.linearRampToValueAtTime(volume,t+.018)
     gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
     oscillator.connect(gain).connect(master)
     oscillator.start(t)
     oscillator.stop(t+duration+.01)
   }
   note(0,82,164,.22,3.1)
   ;[330,494,659,740,988,1318,1480].forEach((hz,i)=>note(.28+i*.36,hz,hz*1.004,.13,.34,'triangle'))
   note(2.85,164,55,.42,.55)
   ;[246.94,329.63,493.88,659.25].forEach((hz,i)=>note(2.86+i*.07,hz,hz,.12,2.4))
   ;[659,740,988,1109,1318,1480].forEach((hz,i)=>note(4+i*.17,hz,hz,.055,.52))
 }
 button.addEventListener('click',()=>{
   const svg=art.firstElementChild
   svg.replaceWith(svg.cloneNode(true))
   sound()
 })
})()
