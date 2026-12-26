import { loadArt } from './art'
import { view } from './view'
import { spawn, walk } from './walk'

const canvas = document.querySelector('canvas')!
const dialog = document.querySelector('dialog')!
const status = document.querySelector<HTMLElement>('#status')!
const stick = document.querySelector<HTMLElement>('#stick')!
const button = (id: string) => document.getElementById(id)!
const keys = new Set<string>()
let player = spawn()
let time = 0
let lost = false
let drag: { x: number, y: number, id: number } | undefined
let ax = 0, az = 0

function release() {
  keys.clear()
  drag = undefined
  ax = az = 0
  stick.style.display = 'none'
}

async function start() {
  const world = view(canvas, await loadArt())
  const toggle = () => {
    release()
    if (dialog.open) dialog.close()
    else dialog.showModal()
  }
  button('pause').onclick = button('resume').onclick = toggle
  button('zoom').onclick = world.changeZoom
  button('reset').onclick = () => {
    player = spawn()
    time = 0
    toggle()
  }
  dialog.oncancel = e => { e.preventDefault(); toggle() }
  window.addEventListener('blur', release)
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.altKey || e.ctrlKey || dialog.open) return
    if (e.code === 'Escape') {
      e.preventDefault()
      if (!e.repeat) toggle()
      return
    }
    if (!e.repeat && e.code === 'KeyV') world.changeZoom()
    if (!e.repeat && e.code === 'KeyF') world.toggleEffect()
    keys.add(e.code)
  })
  window.addEventListener('keyup', e => keys.delete(e.code))
  canvas.onpointerdown = e => {
    if (drag || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
    Object.assign(stick.style, { display: 'block', left: drag.x + 'px', top: drag.y + 'px' })
    stick.firstElementChild!.removeAttribute('style')
  }
  canvas.onpointermove = e => {
    if (drag?.id !== e.pointerId) return
    ax = e.clientX - drag.x
    az = e.clientY - drag.y
    const k = 27 / Math.max(27, Math.hypot(ax, az))
    stick.querySelector('span')!.style.transform = 'translate(' + ax*k + 'px,' + az*k + 'px)'
  }
  canvas.onlostpointercapture = e => { if (drag?.id === e.pointerId) release() }
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault()
    lost = true
    release()
    status.textContent = '正在恢復畫面…'
    status.hidden = false
  })
  canvas.addEventListener('webglcontextrestored', () => { lost = false; status.hidden = true })
  const down = (...codes: string[]) => Number(codes.some(code => keys.has(code)))
  const inspect = new URLSearchParams(location.search).has('inspect')
  let last = performance.now()
  function frame(now: number) {
    const dt = Math.min(0.08, Math.max(0, (now - last) / 1000))
    last = now
    if (!lost) {
      if (!dialog.open) {
        const dragLength = Math.hypot(ax, az)
        const dx = dragLength > 5 ? ax : down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')
        const dz = dragLength > 5 ? az : down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp')
        walk(player, dx, dz, !!down('ShiftLeft', 'ShiftRight') || dragLength > 46, dt)
        time += dt
      }
      const yaw = world.render(player, time, dialog.open ? 0 : dt, down('KeyE') - down('KeyQ'))
      if (inspect) canvas.dataset.walk = JSON.stringify({ ...player, time, yaw })
    }
    requestAnimationFrame(frame)
  }
  frame(last)
  status.hidden = true
}

start().catch(error => {
  console.error(error)
  status.textContent = '無法載入街景。請檢查圖檔及 WebGL 2 支援後重新整理。'
})
