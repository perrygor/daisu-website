const list = (s) => [...document.querySelectorAll(s)]
const stage = document.querySelector('.stage')
if (stage) {
  const modes = list('[data-mode]')
  function setMode(n) {
    stage.dataset.active = n
    modes.forEach((el,i) => el.setAttribute('aria-pressed',i === n))
    list('.unit').forEach((el,i) => el.setAttribute('aria-hidden',i !== n))
  }
  modes.forEach((button,i) => {
    button.onclick = () => setMode(i)
    button.onkeydown = (event) => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return
      const n = (i + (event.key === 'ArrowRight' ? 1 : 2)) % 3
      modes[n].focus()
      setMode(n)
    }
  })
  let start
  stage.onpointerdown = e => { start = e.clientX; stage.setPointerCapture(e.pointerId) }
  stage.onpointercancel = () => {start=undefined}
  stage.onpointerup = e => {
    const delta = e.clientX - start
    if (Math.abs(delta)>42) setMode((Number(stage.dataset.active)+(delta<0 ? 1 : 2))%3)
    start=undefined
  }
  const swatches = list('[data-tint]')
  swatches.forEach((button,n) => button.onclick = () => {
    document.querySelector('.tint').dataset.color = button.dataset.tint
    swatches.forEach((element,i) => element.setAttribute('aria-pressed',i === n))
    list('.tapes img').forEach((el,i) => el.setAttribute('aria-hidden',i!==n))
  })
  const dialog = document.querySelector('dialog')
  const movie = dialog.querySelector('video')
  document.querySelector('.play').onclick = e => {
    if (!dialog.showModal) return
    e.preventDefault()
    dialog.showModal()
    if (!movie.src) movie.src = e.currentTarget.href
    movie.currentTime=0
    movie.play().catch(()=>{})
  }
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.onclick = e => { if(e.target === dialog) dialog.close() }
  dialog.onclose = () => movie.pause()
}
