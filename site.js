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

// The shelf uses the same 669 by 431 coordinate system and Hermite poses as ShelfMotion.swift.
function attachShelf(figure) {
  const rack=figure.querySelector('.rack'), stage=rack.querySelector('.cabinet')
  const audio=figure.querySelector('audio'), movie=document.querySelector('video')
  const hint=figure.querySelector('.hint'), label=figure.querySelector('.meta')
  const centerButton=figure.querySelector('.face-hit')
  const key=n=>figure.querySelector('[data-key="'+n+'"]')
  const titles=['After Rain','Night Bus','Blue Hour','Sun Dial','海岸通り']
  const colors=['green','purple','blue','red','yellow'], db=[[0,0,3,3,7,5,7,6,9,7,9,7,10,8,9,7,7,4,3,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,2,3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,5,5,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,3,3,3,0,0,0,0,0,0,0,0,0,0,2,1,5,4,6,5,7,6,8,7,7,7,5,4,6,6,5,5,4,4,4,4,4,5,4,5,4,5,6,6,10,10,13,13,12,12,11,11,10,10,8,9,7,8,8,8,10,9,10,10,10,10,10,10,11,10,11,10,11,10,10,8,6,5,3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,5,5,8,8,9,9,14,14,13,13,14,14,14,14,14,14,14,14,13,13,12,12,12,12,11,11,10,10,7,6,4,3,2,1,4,4,4,3,3,2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,5,5,7,7,7,7,9,8,8,8,5,5,10,9,11,11,10,10,9,9,9,8,8,7,7,7,8,8,11,12,11,12,8,10,7,9,7,8,6,7,5,6,6,6,10,9,9,8,8,7,8,7,7,6,6,6,6,6,6,5,5,4,3,2,0,0,0,0,0,0,0,0,2,1,6,5,7,7,8,7,7,6,6,6,5,5,4,2,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,4,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,4,4,5,5,6,6,8,8,11,11,11,11,10,11,10,10,10,10,10,10,9,9,9,9,10,9,9,8,8,7,5,4,2,2,0,0,5,4,4,4,3,3,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,2,2,0,0,0,0,0,0,0,0,0,0,3,3,5,5,6,6,7,7,7,7,7,7,6,6,7,7,6,6,5,4,4,4,4,3,3,3,3,3,3,3,9,9,8,9,6,7,4,4,2,2,0,0,0,0],[0,0,3,3,6,7,9,9,12,10,13,10,14,10,12,8,9,5,6,2,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,3,3,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,5,5,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,3,1,0,0,0,0,0,0,0,0,0,4,3,7,6,9,8,10,8,11,10,10,9,6,6,7,7,6,6,5,5,5,5,6,5,6,5,6,6,7,7,11,11,13,13,12,12,10,10,9,9,8,8,7,7,8,8,11,9,11,10,13,10,13,10,13,10,13,10,13,9,11,8,7,4,4,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,3,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,7,7,9,9,14,15,13,14,14,14,14,14,13,14,13,13,13,12,12,11,12,12,12,11,10,10,7,7,4,3,2,1,4,4,3,3,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,1,5,5,7,6,7,6,8,6,8,6,4,3,7,7,10,10,10,9,10,8,9,8,9,8,9,8,9,8,9,9,8,8,8,7,7,7,7,6,6,6,5,5,7,6,7,6,6,6,8,7,8,7,7,6,6,5,6,5,6,4,4,3,2,1,0,0,0,0,0,0,0,0,1,1,4,4,6,6,7,6,6,6,5,5,5,4,3,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,4,4,4,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,4,4,5,6,7,7,9,9,11,11,11,11,10,10,10,10,10,10,10,10,10,9,11,9,11,10,10,10,9,9,6,6,3,3,1,0,4,4,3,3,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,5,4,7,7,8,8,8,8,9,9,8,8,8,8,7,7,5,5,5,5,5,5,5,4,5,5,6,6,11,11,10,10,8,8,6,5,4,3,1,0,0,0],[0,0,3,3,8,8,10,10,10,10,10,10,6,6,4,3,3,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,3,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,3,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,3,3,4,4,5,4,5,5,4,4,3,3,8,7,8,8,5,5,2,2,0,0,0,0,0,0,2,2,7,8,12,13,14,14,13,13,13,13,13,13,12,12,12,12,11,11,8,8,4,4,1,1,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,4,4,4,4,3,3,3,3,5,4,4,4,3,3,2,2,2,1,1,1,2,1,2,1,2,1,1,0,0,0,0,0,0,0,0,0,2,2,3,3,3,3,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,6,5,3,3,1,1,0,0,0,0,1,0,5,4,4,3,3,2,2,2,1,1,1,0,0,0,2,2,2,2,4,4,6,6,7,7,7,7,7,7,7,8,11,12,11,12,10,10,8,8,7,7,5,5,4,4,5,6,9,9,9,9,8,8,6,6,5,5,4,4,3,3,3,2,2,1,1,0,0,0,0,0,0,0,0,0,1,1,3,3,3,3,3,3,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,5,5,3,3,1,1,0,0,0,0,0,0,4,3,5,4,5,4,3,2,1,1,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,7,7,7,7,6,6,5,5,7,7,8,8,9,9,11,11,13,13,14,14,14,14,14,14,13,13,14,14,12,12,12,11,11,10,8,7,5,5,4,3,2,1,0,0,4,3,3,3,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,5,5,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,2,1,2,1,4,3,9,9,8,8,7,6,5,4,3,3,1,0,0,0],[0,0,4,3,6,7,7,7,7,7,8,7,9,8,9,8,10,9,11,10,10,10,9,8,6,5,3,3,1,0,4,4,3,3,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,5,4,7,7,8,8,8,8,9,9,8,8,8,8,7,7,5,5,5,5,5,5,5,4,5,5,6,6,11,11,11,11,10,9,8,7,7,6,6,5,6,4,8,4,10,4,11,6,13,6,13,6,13,7,13,8,13,8,11,6,8,3,5,1,3,0,0,0,0,0,0,0,4,2,7,5,8,6,9,8,8,7,7,5,3,2,2,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,4,4,4,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,5,5,10,10,11,11,14,13,15,14,15,14,15,14,14,13,14,14,14,13,13,11,12,11,11,10,10,9,7,6,4,3,2,1,5,4,4,3,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,4,4,6,6,8,7,8,7,8,8,7,7,7,7,6,6,5,5,4,4,4,3,4,3,4,3,5,5,10,10,10,10,9,9,8,8,7,7,7,6,6,6,8,6,10,8,12,10,13,11,13,11,13,11,13,12,12,11,10,9,8,6,5,4,2,1,0,0,0,0,0,0,3,3,7,7,8,9,9,9,9,9,7,7,4,4,2,1,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,4,4,4,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,2,1,2,1,2,1,1,1,6,6,10,10,11,11,14,14,15,15,15,15,15,15,14,14,14,14,14,14,13,13,13,12,12,11,10,9,7,6,5,4,3,2,6,6,7,8,9,9,10,10,10,11,7,7,3,4,2,1,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,3,2,4,3,4,3,4,3,3,3,6,5,5,5,4,4,3,3,3,3,2,2,1,2,2,3,9,9,10,10,8,9,7,7,6,6,5,5,4,4,8,8,11,10,11,11,12,11,13,12,13,12,13,12,13,12,11,10,8,7,5,4,3,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,6,5,7,7,10,10,12,12,13,13,13,13,12,12,11,11,11,12,11,11,10,9,6,6,4,3,1,1,4,3,4,3,3,2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,5,5,7,7,7,7,9,8,8,8,5,5,10,9,11,11,10,10,9,9,9,8,8,7,7,7,8,8,11,12,11,12,8,10,7,9,7,8,6,7,5,6,6,6,10,9,9,8,8,7,8,7,7,6,6,6,6,6,6,5,5,4,3,2,0,0,0,0,0,0,0,0,2,1,6,5,7,7,8,7,7,6,6,6,5,5,4,2,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,4,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,4,4,5,5,6,6,8,8,11,11,11,11,10,11,10,10,10,10,10,10,9,9,9,9,10,9,9,8,8,7,5,4,2,2,0,0,5,4,4,4,3,3,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,2,2,0,0,0,0,0,0,0,0,0,0,3,3,5,5,6,6,7,7,7,7,7,7,6,6,7,7,6,6,5,4,4,4,4,3,3,3,3,3,3,3,9,10,9,10,8,8,7,6,6,5,5,4,4,3,6,4,8,5,9,7,10,7,10,8,11,8,11,9,10,8,8,6,6,3,3,1,1,0,0,0,0,0,0,0,3,3,7,6,9,9,9,9,8,8,7,7,3,3,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,3,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,9,9,11,11,14,14,15,15,15,15,15,15,14,14,14,14,13,13,12,11,11,10,10,9,9,8,6,6,4,4,2,1,7,6,8,9,10,11,11,12,11,11,8,9,5,6,4,3,3,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,4,3,1,0,0,0,0,0,0,0,0,0,1,0,2,1,2,2,3,2,3,3,3,3,2,3,5,5,4,4,3,3,2,2,1,1,1,1,0,0,2,3,6,7,7,8,7,8,7,7,6,7,6,6,6,6,5,5,5,5,5,5,5,5,5,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,3,4,3,4,3,4,3,4,3,4,3,4,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,2,3,2,3,2,3,2,3,2,3,2,3,2,3,2,3,2,3,2,3,2,2,2,2,2,2,2,2,2,2,1,2,1,2,0,1,0,0,0,0,0,0]]
  const root='assets/rack/', mod=n=>(n%5+5)%5
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const clamp=n=>Math.min(1,Math.max(n,0)), smooth=n=>clamp(n)**2*(3-2*clamp(n))
  const element=(name,parent=stage,tag='div')=>{
    const node=document.createElement(tag);node.className=name;parent.appendChild(node);return node
  }
  const image=(name,parent=stage)=>{const i=element(name,parent,'img');i.alt='';i.draggable=false;return i}
  const set=(i,name)=>{if(i.dataset.file!==name){i.src=root+name+'.webp?v=138';i.dataset.file=name}}
  const slots=Array.from({length:7},()=>[image('case-front'),image('case-side')])
  const base=element('face'),tray=image('tray',base)
  const lid=element('face'),outer=image('outside',lid),inner=image('inside',lid)
  const hinge=element('hinge'),spool=element('spool'),skin=image('skin',spool)
  const hubs=[.28,.72].map(x=>{
    const hub=element('hub',spool),part=image('cut',hub)
    hub.style.left=x*100+'%';part.style.left=(51.5-x*669)+'px';part.style.top=(51.5-.516*431)+'px'
    return [hub,part]
  })
  set(tray,'tray0')
  const dial=element('dial'),canvas=element('',dial,'canvas'),ctx=canvas.getContext('2d')
  canvas.width=680;canvas.height=240
  const meters=new Image()
  function resize(){stage.style.transform='scale('+rack.clientWidth/669+')'}
  new ResizeObserver(resize).observe(rack);resize()
  let pos=2, target=2, open=1, load=0, drag, tween=0, anim=0, track=-1, active=false
  function surface(img,x0,x1,h0,h1,w){
    const k=h0/h1, y=207-h0/2
    img.style.transform='matrix3d('+[(x1*k-x0)/w,((207-h1/2)*k-y)/w,0,(k-1)/w,0,h0/348,0,0,0,0,1,0,x0,y,0,1].join(',')+')'
  }
  function pose(dist){
    const d=Math.min(3,Math.abs(dist)),j=Math.min(2,Math.floor(d)),t=d-j,u=1-t
    const f=(v,m)=>v[j]+(v[j+1]-v[j])*t*t*(3-2*t)+t*u*(u*m[j]-t*m[j+1])
    const x=f([222.5,427,550,680],[184,160,126,130]),y=f([446.5,569,650,745],[184,96,88,95])
    const near=f([348,306,244,200],[0,-51,-52,-44]),far=f([348,267,211,174],[0,-66,-44,-37])
    const spine=f([0,24,18,13],[0,0,-5,-5])
    return dist<0?[669-y,669-x,near,far,spine]:[x,y,far,near,spine]
  }
  function draw(){
    const k=Math.round(pos),n=mod(k),turn=smooth(open/.34),pitch=smooth((open-.34)/.39),lift=smooth((open-.69)/.31)
    slots.forEach(([front,side],i)=>{
      const slot=k+i-3,d=slot-pos,abs=Math.abs(d),idx=mod(slot)
      let alpha=smooth((2.9-abs)/.8)*(1-.68*turn)*(1-load)
      if(i===3&&open>0)alpha=0
      front.style.opacity=side.style.opacity=String(alpha)
      if(!alpha)return
      const [a,b,h,g,w]=pose(d),dx=(d<0?-52:52)*turn
      set(front,'front'+idx);set(side,'spine'+idx)
      front.style.zIndex=side.style.zIndex=String(Math.round(6-2*abs))
      front.style.filter='brightness('+(1-.07*abs)+')'
      surface(front,a+dx,b+dx,h,g,224)
      if(w<.2)side.style.opacity='0'
      else if(d<0)surface(side,a+dx-w,a+dx+1,h-6,h,38)
      else surface(side,b+dx-1,b+dx+w,g,g-6,38)
    })
    const y=207+92*turn-24*Math.sin(Math.PI*turn), roll=90*(1-turn), tilt=turn*51, angle=tilt+80*pitch
    // Keep the middle of the jacket on its shelf while the hinge rotates into place.
    const angleZ=roll*Math.PI/180
    const axis='translate('+(112*Math.sin(angleZ))+'px,'+(y-299+112*(1-Math.cos(angleZ)))+'px) rotate('+roll+'deg) perspective('+(2600-1720*turn)+'px) '
    set(inner,'inner'+n);set(outer,'front'+n)
    base.style.transform=axis+'rotateX('+tilt+'deg)'
    lid.style.transform=axis+'rotateX('+(angle>=90?angle-180:angle)+'deg) translateY('+(angle>=90?'-100%':'0')+')'
    outer.hidden=angle>=90;inner.hidden=angle<90
    outer.style.display=angle>=90?'none':'block';inner.style.display=angle>=90?'block':'none'
    hinge.style.transform='translate(160.5px,'+(y-113)+'px)'
    base.style.zIndex='10';lid.style.zIndex='12';hinge.style.zIndex='13'
    for(const layer of [base,lid,hinge])layer.style.opacity=open>0?1-load:0
    hinge.style.opacity=pitch*(1-load)
    set(skin,'tape'+n);for(const [,part] of hubs)set(part,'tape'+n)
    spool.style.zIndex=lift>.12?'15':'11'
    spool.style.opacity=String(smooth((pitch-.16)/.33))
    spool.style.transform='translateY('+(50.5-13*lift-104*load)+'px) rotate('+(-15*lift*(1-load)**2)+'deg) perspective(1150px) rotateX('+(35*(1-lift)+16*(1-load))+'deg) scale('+(0.485+lift*.048+load*.095)+')'
    dial.style.transform='translateY('+(175*(1-load))+'px)'
    dial.style.opacity=load
  }
  function describe(){
    let n=mod(target)
    label.textContent=load>.5?titles[n]+'  /  12 S':'COVER FLOW'
    hint.textContent=load>.5?(audio.paused?'继续试听 · 原创配乐':'正在试听 · 原创配乐'):(open>.5?'左右滑动，点磁带试听':'左右滑动，点封面开盒')
    const action=(audio.paused?'播放':'暂停')+'试听 '+titles[n]
    centerButton.setAttribute('aria-label',open<.5?'打开 '+titles[n]:action)
    key('play').setAttribute('aria-label',action)
    key('eject').setAttribute('aria-label',load>.5?'退出试听':open>.5?'收起磁带':'打开磁带盒')
  }
  function animate(ms,step,done){
    const id=++tween,start=performance.now()
    function frame(now){
      if(tween!==id)return
      const q=reduce.matches||!ms?1:clamp((now-start)/ms)
      step(q);draw()
      if(q<1)requestAnimationFrame(frame)
      else {if(done)done();describe()}
    }
    frame(start)
  }
  function move(to,show=true){
    stop();target=to
    const from=pos,a=open,b=load
    const wait=(a||b) ? .30 : 0
    animate(show?1060:370,t=>{
      load=b*(1-smooth(t/.23))
      const f=clamp((t-wait)/(show ? .30 : 1-wait))
      pos=from+(to-from)*(1-(1-f)**3)
      open=a*(1-smooth(t/.27))+(show?clamp((t-.60)/.40):0)
    })
  }
  function stop(){audio.pause();if(audio.readyState)audio.currentTime=0;figure.classList.remove('running');cancelAnimationFrame(anim);hubs.forEach(([h])=>h.style.transform='none')}
  function levels(){
    const time=audio.currentTime,n=mod(target)
    if(!reduce.matches)hubs.forEach(([h],i)=>h.style.transform='rotate('+(-time*(i?2.93:2.42))+'rad)')
    if(meters.naturalWidth)for(let i=0;i<2;i++){
      const value=db[n][Math.min(359,Math.floor(time*30))*2+i]
      ctx.drawImage(meters,value%4*680+i*340,Math.floor(value/4)*240,340,240,i*340,0,340,240)
    }
    if(!audio.paused)anim=requestAnimationFrame(levels)
  }
  function play(){
    if(!active)return
    if(!audio.paused){audio.pause();return}
    const n=mod(target)
    if(track!==n){track=n;audio.src=root+colors[n]+'.m4a'}
    if(!meters.src)meters.src=root+'meters.webp'
    const from=pos,old=open,seat=load
    animate(seat===1?0:old===1?470:950,t=>{
      pos=from+(target-from)*smooth(t/.28)
      open=old+(1-old)*clamp(t/.61)
      load=seat+(1-seat)*smooth(old===1?t:(t-.61)/.39)
    })
    movie.pause()
    audio.play().catch(e=>{if(e.name!=='AbortError')hint.textContent='请再点一次播放'})
  }
  audio.onplaying=()=>{figure.classList.add('running');describe();cancelAnimationFrame(anim);levels()}
  audio.onpause=()=>{figure.classList.remove('running');cancelAnimationFrame(anim);describe()}
  audio.onended=()=>{hint.textContent='再听一次 · 原创配乐'}
  movie.addEventListener('play',()=>audio.pause())
  document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause()})
  window.addEventListener('pagehide',()=>audio.pause())
  function flip(){
    const a=open,b=load,end=b>.1||a<.5?1:0
    stop();target=Math.round(pos);pos=target
    animate(b?450:end?1040:760,t=>{load=b*(1-smooth(t));open=a+(end-a)*t})
  }
  const jump=d=>move(target+d)
  key('prev').onclick=()=>jump(-1);key('next').onclick=()=>jump(1)
  key('play').onclick=play;key('eject').onclick=flip
  centerButton.onclick=e=>{if(e.detail===0)open<.5?flip():play()}
  rack.onpointerdown=e=>{
    if(!active||!e.isPrimary||e.button!==0)return
    drag={x:e.clientX,y:e.clientY,at:pos,start:e.timeStamp,lastX:e.clientX,last:e.timeStamp,v:0}
    rack.setPointerCapture(e.pointerId)
  }
  rack.onpointermove=e=>{
    if(!drag||!e.isPrimary)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moving){
      if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag=null;return}
      if(Math.abs(dx)<6)return
      ++tween;drag.moving=true;drag.a=open;drag.b=load;stop()
    }
    const d=dx/(rack.clientWidth*.31)
    const dt=e.timeStamp-drag.last
    if(dt>0)drag.v=(e.clientX-drag.lastX)/dt
    drag.last=e.timeStamp;drag.lastX=e.clientX
    open=drag.a*(1-smooth(Math.abs(d)/.39))
    load=drag.b*(1-smooth(Math.abs(d)/.22))
    pos=drag.at-d;draw()
  }
  rack.onpointerup=e=>{
    if(!drag||!e.isPrimary)return
    const g=drag;drag=null
    if(g.moving){
      const v=e.timeStamp-g.last>100?0:g.v
      const drift=Math.max(-1.2,Math.min(1.2,v*300/rack.clientWidth))
      move(Math.round(pos-drift),false);return
    }
    const x=(e.clientX-rack.getBoundingClientRect().left)/rack.clientWidth
    const margin=load>.5 ? .17 : open>.5 ? .22 : .33
    if(x<margin||x>1-margin)jump(x<.5?-1:1)
    else if(open<.5)flip()
    else play()
  }
  rack.onpointercancel=()=>{if(drag?.moving)move(Math.round(pos),false);drag=null}
  figure.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(e.key==='ArrowLeft'?-1:1)}
    if(e.key==='Escape'&&(open||load))flip()
  }
  draw();describe()
  const ready=()=>{
    active=true
    figure.classList.add('ready')
    // Keep the remaining jackets and tapes decoded for the first quick swipe.
    const cache=[]
    figure._rackArt=cache
    for(let j=0;j<5;j++)for(const prefix of ['front','spine','inner','tape']){
      const i=new Image();i.fetchPriority='low';set(i,prefix+j);cache.push(i)
      i.decode().catch(()=>{})
    }
  }
  Promise.all([...stage.querySelectorAll('img[src]')].map(i=>i.decode())).then(ready,ready)
}
const shelf=document.querySelector('.shelf')
if(shelf){
  if('IntersectionObserver' in window){
    const nearby=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){
        nearby.disconnect()
        attachShelf(shelf)
      }
    },{rootMargin:'720px'})
    nearby.observe(shelf)
  }else attachShelf(shelf)
}

// Fictional catalog for the website. The excerpts come from the DAISU score.
function attachNotes(root){
  const tracks=[
    {id:2,title:'Blue Hour',artist:'NAGI',color:'blue',album:'COASTAL RADIO',date:'2024.07.12',length:'04:39',genre:'CITY POP',label:'Coastline',order:'02 / 03',
     headline:'海浪声来自一盘旧磁带',story:'海边起了大风，录音机里只剩呼呼的风声。凪翻出小时候在海边录的一盘磁带，才找到这首歌的开头。',
     cue:'旧磁带上，第一朵浪花打过来之前，还有人小声喊了一句「快跑」。'},
    {id:0,title:'After Rain',artist:'MORI',color:'green',album:'WINDOW SEAT',date:'2023.05.20',length:'03:54',genre:'SOFT POP',label:'Green Room',order:'02 / 03',
     headline:'鼓手一直在等雨停',story:'屋檐的雨水一滴滴敲着铁皮。鼓手听了一会儿，收起鼓棒，换了两把钢刷。等大家录完这首歌，窗外早就放晴了。',
     cue:'试着用指尖跟着节拍敲一敲桌面，再换成手掌。'},
    {id:1,title:'Night Bus',artist:'LOOP',color:'purple',album:'LAST STOP',date:'2022.11.04',length:'04:06',genre:'SYNTH POP',label:'Loop Line',order:'02 / 03',
     headline:'这首歌刚好坐两站',story:'从排练室回家只有两站路。每晚坐上末班车，键盘手就戴上耳机改小样。定稿那晚，尾音刚落，车门开了。',
     cue:'把耳机里最靠后的那层声音想成车窗外一盏盏掠过的路灯。'},
    {id:3,title:'Sun Dial',artist:'MIO',color:'red',album:'SLOW SUNDAY',date:'2025.08.03',length:'03:38',genre:'DISCO POP',label:'Day Off',order:'02 / 03',
     headline:'每天只能录十分钟',story:'下午四点，阳光穿过百叶窗落在琴键上。MIO 只在这时写旋律。光移到地板上，她就合上琴盖。',
     cue:'找一找节拍之间的空隙。留出一点空白，下一拍就更有弹性。'},
    {id:4,title:'海岸通り',artist:'SORA',color:'yellow',album:'SEA SIDE',date:'2021.06.16',length:'03:14',genre:'CITY POP',label:'Harbor Sound',order:'02 / 03',
     headline:'差一点就叫停车场',story:'第一次排练在海边的停车场。压片前一晚，贝斯手翻出当天的停车票。票头印着四个字，海岸通り。',
     cue:'第二遍，把注意力放到低音上。试试只跟着它点头。'}
  ]
  // A three-track EP and a later single per artist, with their own jackets and excerpts.
  const extra=[
    ['Green Tea','02:43','茶凉之前','歌手怕录音时喝茶伤嗓子，总把杯子推到琴边。那天杯底留了个水印，刚好把谱上的休止符圈了起来。','乐手给那个空拍取了个名字，叫「喝一口」。'],
    ['Exit B','03:44','走错的出口','走错出口那晚，两个人多绕了整整一圈。回到排练室，贝斯手把原本只弹一遍的前奏又弹了一遍。','第二遍开头，留意一下低音的落点。'],
    ['Low Tide','03:21','潮退了两次','第一次去录潮水，沙滩上全是脚步声。第二次去，凪把话筒放低，发现脚步声正好可以数拍子。','海边的脚印，也有自己的速度。'],
    ['Slow Jam','03:07','小样放错了带速','朋友寄来的磁带忘了写转速。MIO 慢慢听完一面，才发现那首舒展的慢歌原本是首舞曲。','试试隔一拍点一次头，音乐会突然慢下来。'],
    ['砂浜','03:45','鞋子里的沙子','鼓手从海边回来，鞋里带了两把沙。他把沙子倒进空胶卷筒，顺手做了录音室里最小的乐器。','听听节拍边缘，那一点细碎的响声。'],
    ['Glass','03:50','三只玻璃杯','录音室里只剩三只一样的杯子。加一点水，倒一点水，MORI 用一根筷子敲出了三个不同的音。','第一只杯子装的水最多，声音也最低。'],
    ['Neon','02:58','招牌少亮了一笔','窗外的霓虹招牌接触不良。键盘手对着它即兴弹了一段，灯灭的地方，左手也跟着停了。','找找乐句里突然空出来的位置。'],
    ['Salt Air','03:24','藏在琴里的贝壳','吉他里一直有东西在响。录完最后一遍，凪把琴倒过来，掉出一枚指甲盖大小的贝壳。','他们给贝壳也留了一个打击乐署名。'],
    ['Peach','03:28','冰箱门上的便签','第一段旋律写在一张购物清单背面。翻过来只剩一个没划掉的词，桃子，于是歌名也有了。','不妨跟着旋律哼两声，再回头听低音。'],
    ['手紙','02:44','寄给未来的自己','SORA 把写到一半的谱子装进信封。隔年搬家拆开，终于想好信的下一句，和歌的下一段。','前半段和后半段，隔了整整一个夏天。'],
    ['Lilac','03:13','开花的那天','窗台上的花开了，MORI 把麦克风从琴房搬到了阳台。楼下有人骑车经过，按了两下车铃。','车铃响过的地方，后来交给了钢琴。'],
    ['Signal','03:48','红灯还有几秒','等红灯时听见一辆车的转向灯。绿灯亮起，键盘手还在打拍子，一路把节奏带回了家。','试着从拍子的后半拍开始数。'],
    ['Daybreak','04:20','天亮时的第一班船','码头的第一班船每天五点开。凪连去了三天，只为等一次汽笛和对岸的回声同时落在录音里。','一个声音走远的时候，另一个才刚回来。'],
    ['Mirage','03:28','多出来的一双手','录完钢琴，MIO 把同一段用高八度又弹了一次。两轨错开一点，听起来像两个人坐在琴凳上。','留意高音和低音之间一问一答的感觉。'],
    ['風向き','03:16','屋顶上的风向标','风向标转一圈，轴承就轻轻响一下。SORA 在屋顶等了一下午，录下了一段忽快忽慢的节拍。','试着想象一阵风从左边吹到右边。']
  ]
  for(const t of tracks)t.cover=t.id
  const originals=tracks.slice()
  extra.forEach(([title,length,headline,story,cue],k)=>{
    const id=5+k,base=originals.find(t=>t.id===id%5),single=id>=15
    tracks.push({...base,id,cover:single?id:base.id,title,length,headline,story,cue,
      date:single?'2026.0'+(id%5+1)+'.16':base.date,album:single?title+' - Single':base.album,
      order:single?'01 / 01':id<10?'01 / 03':'03 / 03'})
  })
  const indexFor=id=>tracks.findIndex(t=>t.id===id)
  const master=[0,1,2,3,4]
  let queue=master,origin=0,comingFrom='story'
  const choices=['相似曲风','歌手新作','收录专辑']
  function catalog(i,type){
    const t=tracks[i],artist=t.id%5
    if(type===1)return [indexFor(artist+15)]
    if(type===2)return t.id>=15?[i]:[artist+5,artist,artist+10].map(indexFor)
    // Rank different artists in the demo pool by shared genre and musical neighbors.
    const near={'CITY POP':['SOFT POP','DISCO POP'],'SOFT POP':['CITY POP'],'DISCO POP':['SYNTH POP','CITY POP'],'SYNTH POP':['DISCO POP','CITY POP']}
    const genres=[t.genre,...near[t.genre]]
    const candidates=tracks.map((song,j)=>({j,score:genres.indexOf(song.genre),song})).filter(({song,score})=>song.artist!==t.artist&&score>=0)
    candidates.sort((a,b)=>a.score-b.score)
    const seen=new Set()
    return candidates.filter(({song})=>{
      if(seen.has(song.artist))return false
      seen.add(song.artist);return true
    }).map(c=>c.j)
  }
  const q=s=>root.querySelector(s), pages=q('.b-pages'),tape=q('.b-tape'),audio=q('audio')
  const shelf=document.querySelector('.shelf audio'),film=document.querySelector('video')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const path='assets/notes/',art=(name,alt='')=>'<img src="'+path+name+'.webp" alt="'+alt+'" draggable="false">'
  const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
  const arrow=svg('M3 12h18M14 5l7 7-7 7'),back=svg('M21 12H3m7-7-7 7 7 7')
  const phones=svg('M3 15v-3a9 9 0 0 1 18 0v3M3 14h4v7H5l-2-2zm18 0h-4v7h2l2-2z')
  const disc=svg('M12 2a10 10 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0M8 6l-2 2m10 10 2-2')
  const btn=(cmd,text,cls='',title='')=>'<button type="button" data-cmd="'+cmd+'" class="'+cls+'" '+(title?'aria-label="'+title+'"':'')+'>'+text+'</button>'
  const num=n=>String(n).padStart(2,'0')
  const wrap=d=>queue[(queue.indexOf(page)+d+queue.length)%queue.length]
  let page=0,side='story',loaded=0,source=-1,frame=0,gesture=null,turn=null,settling=false
  const history=tracks.map(()=>({times:0,last:null}))
  let counted=false
  function state(i){
    if(source!==i||audio.ended)return '试听'
    if(!audio.paused)return '暂停'
    return audio.currentTime>0?'继续':'试听'
  }
  const control=i=>svg(state(i)==='暂停'?'M5 4h5v16H5zm9 0h5v16h-5z':'M5 3l15 9-15 9z')+state(i)
  function content(i,mode){
    const t=tracks[i],img=art('cover'+t.cover),meta='<div class="b-by">'+t.artist+'<br>'+t.album+'</div>'
    if(mode==='story')return '<div class="b-jacket">'+img+'<div><strong>'+num(queue.indexOf(i)+1)+'</strong><small> / '+num(queue.length)+'</small>'+meta+'</div></div>'+
       '<h3 class="b-title">'+t.title+'</h3><div class="b-sub">'+btn('listen',control(i),'b-listen')+'<span>12 s</span></div>'+
       '<h4>'+t.headline+'</h4><p>'+t.story+'</p><div class="b-cue">'+phones+'<span>'+t.cue+'</span></div>'
    if(mode==='shop'){
      const desc=['挑一盘风格相近的磁带','听听 '+t.artist+' 的新作',t.album+' · '+catalog(i,2).length+' 首']
      return '<div class="b-shop-heading"><h4 class="b-shop-title">唱片店推荐</h4><div class="b-by">'+[t.title,t.artist].filter(Boolean).join(' / ')+'</div></div><div class="b-choices">'+
        choices.map((title,k)=>btn('pick'+k,'<i>'+num(k+1)+'</i>'+art(k===2?'record'+t.cover:'pick'+k)+'<span><b>'+title+'</b><small>'+desc[k]+'</small></span>'+arrow,'b-pick')).join('')+'</div>'
    }
    const h=history[i],fact=(label,value)=>'<div class="b-fact"><span>'+label+'</span><b class="'+(/[一-龥]/.test(value)?'han':'')+'">'+value+'</b></div>'
    return '<div class="b-jacket">'+img+'<div><h3 class="b-title">'+t.title+'</h3><div class="b-by">'+t.artist+' / '+t.album+'</div></div></div>'+
      '<div class="b-stat"><b>'+h.times+'</b>次<small>本页累计试听</small></div>'+
      fact('上次试听',h.last?h.last.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}):'还没听过')+
      '<h4>唱片资料<span>'+t.genre+'</span></h4>'+fact('发行日期',t.date)+fact('曲长',t.length)+fact('唱片公司',t.label)+fact('专辑曲序',t.order)
  }
  function leaf(i,mode){
    const t=tracks[i],node=document.createElement('article')
    node.className='b-note'
    node.dataset.index=i
    const heading=mode==='story'?'LINER NOTES <small>· '+t.date.slice(0,4)+'</small>':mode==='shop'?'STAFF PICKS':'LISTENING LOG'
    const nav=queue.length>1?'<nav aria-label="翻页">'+btn('prev',back,'','上一首故事')+btn('next',arrow,'','下一首故事')+'</nav>':''
    const link=mode==='shop'?'<small>DEMO</small>':btn('shop',disc+' 唱片店推荐')
    const returning=mode==='shop'?comingFrom:mode==='facts'?'story':'facts'
    node.innerHTML='<header class="b-top"><span>'+heading+'</span>'+nav+'</header>'+
     '<div class="b-body b-'+mode+'">'+content(i,mode)+'</div><div class="b-bottom">'+link+
     btn(returning,returning==='facts'?'唱片资料 '+arrow:back+' 回到故事')+'</div>'
    if(/[一-龥]/.test(t.title))node.classList.add('b-cjk')
    return node
  }
  function drawTape(i){
    loaded=i
    for(const img of tape.querySelectorAll('img'))img.src=(tracks[i].id<5?'assets/rack/':path)+'tape'+tracks[i].id+'.webp?v=138'
    spin()
  }
  function spin(){
    cancelAnimationFrame(frame)
    const time=source===loaded?audio.currentTime:0
    if(!motion.matches)tape.querySelectorAll('.b-core').forEach((el,i)=>el.style.transform='rotate('+(-time*(i?2.93:2.42))+'rad)')
    if(!audio.paused&&!motion.matches)frame=requestAnimationFrame(spin)
  }
  function controls(){
    for(const el of pages.querySelectorAll('.b-listen'))el.innerHTML=control(+el.closest('article').dataset.index)
    tape.setAttribute('aria-label',(loaded===page?state(loaded):'回到')+' '+tracks[loaded].title)
  }
  function refresh(){
    if(source===page&&side==='facts'&&!turn)pages.querySelector('.b-body').innerHTML=content(page,side)
    controls();spin()
  }
  function listen(){
    if(page===source&&!audio.paused){audio.pause();return}
    if(source!==page){
      source=page;counted=false
      const t=tracks[page];audio.src=(t.id<5?'assets/rack/'+t.color:path+'part'+t.id)+'.m4a'
    }
    if(loaded!==page)drawTape(page)
    shelf.pause();film.pause()
    audio.play().catch(e=>{
      if(e.name!=='AbortError'){
        const el=pages.querySelector('.b-listen');if(el)el.textContent='重试试听'
        q('.b-sr').textContent='暂时无法试听，请重试'
      }
    })
  }
  audio.onplaying=()=>{
    if(!counted){
      const h=history[source];h.times++;h.last=new Date();counted=true
    }
    refresh()
  }
  audio.onpause=refresh
  audio.onended=()=>{counted=false;refresh()}
  for(const media of [shelf,film])media.addEventListener('play',()=>audio.pause())
  document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause()})
  window.addEventListener('pagehide',()=>audio.pause())
  function announce(){
    const t=tracks[page]
    q('.b-sr').textContent=num(queue.indexOf(page)+1)+' / '+num(queue.length)+' '+t.title+'，'+(side==='shop'?'唱片店推荐':side==='facts'?'唱片资料':t.headline)
  }
  function begin(next,mode,dir){
    closeRack()
    const old=pages.firstElementChild,fresh=leaf(next,mode)
    fresh.inert=true;pages.append(fresh)
    const moving=dir>0?old:fresh
    moving.style.zIndex=2
    turn={next,mode,dir,old,fresh,moving,focus:pages.contains(document.activeElement)?document.activeElement.dataset.cmd:null}
    bend(0)
  }
  function bend(delta){
    turn.delta=delta
    const angle=turn.dir>0?delta:1-delta,el=turn.moving
    if(motion.matches){el.style.opacity=angle<.5?1:0;return}
    const depth=4*angle*(1-angle)
    el.style.transform='perspective(2800px) rotateY('+(-90*angle)+'deg)'
    el.style.setProperty('--curl',depth)
    el.style.setProperty('--edge',(9*depth)+'px 0 12px rgba(0,0,0,'+(.29*depth)+')')
  }
  function finish(commit){
    const t=turn
    if(commit){
      t.old.remove();page=t.next;side=t.mode;t.fresh.inert=false
      if(source<0||audio.ended)drawTape(page)
      announce()
    }else t.fresh.remove()
    turn=null;settling=false
    refresh()
    if(commit&&t.focus){
      const cmd=['prev','next'].includes(t.focus)?t.focus:'listen'
      ;(pages.querySelector('[data-cmd="'+cmd+'"]')||pages).focus({preventScroll:true})
    }
  }
  function settle(commit){
    settling=true
    const from=turn.delta,to=commit?1:0,start=performance.now(),ms=360*Math.sqrt(Math.abs(to-from))
    function step(now){
      const x=ms&&!motion.matches?Math.min(1,Math.max(0,(now-start)/ms)):1
      bend(from+(to-from)*x*x*(3-2*x))
      if(x<1)requestAnimationFrame(step)
      else finish(commit)
    }
    step(start)
  }
  function go(i,mode,dir){
    if(turn||gesture)return
    if(i===page&&mode!==side){
      const flipping=mode!=='shop'&&side!=='shop'
      if(mode==='shop')comingFrom=side
      const from=side
      const focus=pages.contains(document.activeElement)
      closeRack()
      const display=()=>{
        side=mode;pages.replaceChildren(leaf(i,mode));announce()
        if(focus)(pages.querySelector('[data-cmd="'+(from==='shop'?'shop':mode==='shop'?'pick0':from)+'"]')||pages).focus({preventScroll:true})
      }
      if(motion.matches||!flipping||!pages.animate){
        display()
        if(!motion.matches&&pages.animate)pages.querySelector('.b-body').animate([{opacity:.3},{opacity:1}],180)
      }else{
        turn={};settling=true
        const swing=(deg,ms,direction)=>pages.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+deg+'deg)'}],{duration:ms,easing:'ease-in',direction})
        const d=mode==='facts'?-90:90
        swing(d,130,'normal').onfinish=()=>{
          display()
          swing(-d,160,'reverse').onfinish=()=>{turn=null;settling=false}
        }
      }
      return
    }
    begin(i,mode,dir);settle(true)
  }
  function move(d){if(queue.length>1)go(wrap(d),'story',d)}
  pages.addEventListener('click',e=>{
    const cmd=e.target.closest('button')?.dataset.cmd
    if(!cmd||turn)return
    if(cmd==='next'||cmd==='prev')move(cmd==='next'?1:-1)
    else if(cmd==='listen')listen()
    else if(cmd.startsWith('pick'))showRack(+cmd.slice(4))
    else go(page,cmd,cmd==='story'?-1:1)
  })
  tape.onclick=()=>{if(!turn)loaded===page?listen():go(loaded,'story',1)}
  pages.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
    if(e.key==='Escape'&&side!=='story')go(page,side==='shop'?comingFrom:'story',-1)
  })
  pages.onpointerdown=e=>{
    if(queue.length>1&&!turn&&e.isPrimary&&e.button===0)gesture={x:e.clientX,y:e.clientY,id:e.pointerId,start:e.timeStamp}
  }
  pages.onpointermove=e=>{
    if(!gesture||gesture.id!==e.pointerId||settling)return
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
    if(!turn){
      if(Math.abs(dy)>7&&Math.abs(dy)>Math.abs(dx)){gesture=null;return}
      if(Math.abs(dx)<7)return
      const d=dx<0?1:-1
      pages.setPointerCapture(e.pointerId)
      begin(wrap(d),'story',d)
    }
    bend(Math.max(0,Math.min(1,-dx*turn.dir/pages.clientWidth)))
  }
  function release(e){
    if(gesture?.id!==e.pointerId)return
    const dt=e.timeStamp-gesture.start;gesture=null
    if(turn&&!settling)settle(e.type==='pointerup'&&(turn.delta>.28||(turn.delta>.085&&dt<290)))
  }
  window.addEventListener('pointerup',release)
  window.addEventListener('pointercancel',release)
  pages.onlostpointercapture=e=>{if(e.target===pages)release(e)}
  const tray=q('.b-tray'),shop=document.createElement('div')
  shop.className='b-browser';shop.hidden=true;tray.append(shop)
  let selection=[],cursor=0,dragStart,shopType=-1
  const current=()=>selection[cursor]
  function closeRack(focus=false){
    if(shop.hidden)return
    shop.hidden=true;shop.replaceChildren();tape.hidden=false;dragStart=null
    if(focus)pages.querySelector('[data-cmd="pick'+shopType+'"]')?.focus({preventScroll:true})
  }
  function showRack(type){
    shopType=type;selection=catalog(page,type)
    cursor=type===2?selection.indexOf(page):0
    shop.hidden=false;tape.hidden=true
    shop.innerHTML='<div class="b-shop-head"><span>'+choices[type]+'</span>'+btn('close',svg('M5 5l14 14M19 5L5 19'),'','返回唱片店推荐')+'</div>'+
      '<div class="b-browse">'+selection.map((idx,n)=>{
        const t=tracks[idx]
        const src=(t.id<5?'assets/rack/':path)+'front'+t.id+'.webp?v=138'
        return btn('case'+n,'<img src="'+src+'" draggable="false" alt="">','b-case-hit','选择 '+t.title)
      }).join('')+'</div>'+
      '<div class="b-choose">'+btn('left',back,'','上一盘')+'<div aria-live="polite"></div>'+btn('right',arrow,'','下一盘')+'</div>'+
      btn('load','装入试听','b-load')
    rotateCases(0)
    if(!motion.matches&&shop.animate)shop.animate([{opacity:0},{opacity:1}],180)
    if(matchMedia('(max-width:716px)').matches&&tray.getBoundingClientRect().top<0)
      tray.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})
    shop.querySelector('[data-cmd=load]').focus({preventScroll:true})
  }
  function rotateCases(delta){
    cursor=Math.max(0,Math.min(selection.length-1,cursor+delta))
    shop.querySelectorAll('.b-case-hit').forEach((item,j)=>{
      const offset=j-cursor
      item.style.transform='translateX('+(offset*78)+'%) rotateY('+(-Math.sign(offset)*51)+'deg) scale('+(offset ? .85 : 1)+')'
      item.style.opacity=Math.abs(offset)>1?'0':offset?'.63':'1'
      item.style.zIndex=4-Math.abs(offset)
      item.disabled=Math.abs(offset)>1
      item.setAttribute('aria-pressed',offset===0)
    })
    const t=tracks[current()]
    shop.querySelector('.b-choose div').innerHTML='<b class="'+(/[一-龥]/.test(t.title)?'han':'')+'">'+t.title+'</b><small>'+t.artist+' · '+num(cursor+1)+' / '+num(selection.length)+'</small>'
    shop.querySelector('[data-cmd=left]').disabled=cursor===0
    shop.querySelector('[data-cmd=right]').disabled=cursor===selection.length-1
  }
  function choose(){
    if(turn)return
    const i=current()
    if(queue===master)origin=page
    queue=selection
    closeRack()
    page=i;side='story';pages.replaceChildren(leaf(i,'story'))
    q('.b-reset').hidden=false
    if(source!==i||audio.paused)listen()
    refresh();announce();pages.querySelector('.b-listen').focus({preventScroll:true})
  }
  q('.b-reset').onclick=()=>{
    if(turn||gesture)return
    closeRack();queue=master;q('.b-reset').hidden=true
    audio.pause();source=-1;counted=false
    go(origin,'story',-1)
  }
  shop.onclick=e=>{
    const cmd=e.target.closest('button')?.dataset.cmd
    if(!cmd)return
    if(cmd==='close')closeRack(true)
    else if(cmd==='load'||cmd==='case'+cursor)choose()
    else if(cmd==='left'||cmd==='right')rotateCases(cmd==='left'?-1:1)
    else if(cmd.startsWith('case'))rotateCases(+cmd.slice(4)-cursor)
  }
  shop.onkeydown=e=>{
    if(e.key==='Escape')closeRack(true)
    else if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();rotateCases(e.key==='ArrowRight'?1:-1)
    }
  }
  shop.onpointerdown=e=>{
    if(e.isPrimary&&e.button===0&&e.target.closest('.b-browse'))dragStart=e.clientX
  }
  window.addEventListener('pointerup',()=>{dragStart=null})
  shop.onpointermove=e=>{
    if(dragStart!==null&&dragStart!==undefined&&Math.abs(e.clientX-dragStart)>8)shop.setPointerCapture(e.pointerId)
  }
  shop.onpointerup=e=>{
    if(dragStart!=null&&Math.abs(e.clientX-dragStart)>25)rotateCases(e.clientX<dragStart?1:-1)
    dragStart=null
  }
  shop.onpointercancel=()=>dragStart=null
  pages.append(leaf(0,'story'))
  drawTape(0);controls()
  root.querySelector('.spread').hidden=true
  q('.b-case').hidden=false;q('figcaption').hidden=false
}
const booklet=document.querySelector('.book-demo')
if(booklet)attachNotes(booklet)
