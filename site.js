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
  const set=(i,name)=>{if(i.dataset.file!==name){i.src=root+name+'.webp';i.dataset.file=name}}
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
