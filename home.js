(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const hero = document.querySelector('.hero')
  const header = document.querySelector('header')
  const contactLink = header.querySelector('.btn')
  if(contactLink?.textContent.endsWith('↗')){
   const arrow = document.createElement('span')
   arrow.setAttribute('aria-hidden','true')
   arrow.textContent = '↗'
   contactLink.replaceChildren(contactLink.textContent.slice(0,-1).trim(),arrow)
  }
  function updateHeader(){
    header.classList.toggle('docked', hero.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom)
  }
  updateHeader()
  window.addEventListener('scroll', updateHeader, {passive:true})
  window.addEventListener('resize', updateHeader)
  window.addEventListener('pageshow', updateHeader)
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

;(() => {
 const panel = document.querySelector('#stack-copy')
 const options = document.querySelectorAll('.stack-list button')
 for (const option of options) option.addEventListener('click', () => {
   for (const button of options) button.setAttribute('aria-pressed', String(button === option))
   panel.querySelector('b').textContent = option.textContent
   panel.querySelector('p').textContent = option.dataset.example
   panel.style.setProperty('--ink', option.style.getPropertyValue('--ink'))
 })
})()
