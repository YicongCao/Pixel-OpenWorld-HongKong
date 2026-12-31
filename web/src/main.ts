import {clockPanel} from './clockPanel'
import { sharedHighway } from './resortDriveLayout'
import { cutCover } from './flyoverSection'
import { tunnelAmount } from './crossHarbourLayout'
import {clockFace,hours,periods,period,setHour} from './day'
import {services,afterRun,nightService} from './transit'
import { decode, encode, slot } from './save'
import { loadArt } from './art'
import { view } from './view'
import { ports } from './harbourLayout'
import {launchGame,playStep,startCruise,stopCruise} from './autoPlay'
import { go, isOpen, onboard } from './journey'
import { ambience } from './ambience'
import { el as button, pass } from './pass'

const canvas = document.querySelector('canvas')!
const dialog = document.querySelector<HTMLDialogElement>('#pauseSheet')!
const status = document.querySelector<HTMLElement>('#status')!
const stick = document.querySelector<HTMLElement>('#stick')!
const keys = new Set<string>()
const query = new URLSearchParams(location.search)
const startAutomatic=query.get('autoplay')!=='0'&&!query.has('walk')
let game = launchGame(startAutomatic,query.get('scene'))
// Optional street previews create a fresh game at a public kerb and use
// ordinary walking controls. Never overwrite or auto-load the save slot.
const preview = query.get('walk')
if(preview==='mkk'||preview==='mkk-return'){
  const back=preview==='mkk-return'
  Object.assign(game.p,ports.get(back?'沙田站 A3':'旺角東站 B 外')!)
  setHour(game,back?9.2:17.45)
  game.itinerary=back?['@SHT-A3','>MKK','^MKK-B','弼街','花園街排檔']:
    ['@MKK-B','>SHT','^SHT-A3','新城市廣場','沙田公園','城門河畔','瀝源橋']
}
if(preview==='ssp'||preview==='ssp-return'||preview==='taiwai'||preview==='taiwai-return'){
  const back=preview.endsWith('-return'),river=preview.startsWith('taiwai')
  const ends=river?['沙田公園','大圍站 A 外']:['太子站 B2 外','深水埗站 C2 外']
  const [from,to]=back?ends.reverse():ends
  Object.assign(game.p,ports.get(from)!)
  setHour(game,river?(back?7.4:16.6):(back?18.1:10.25))
  go(game,ports.get(to)!,false,to)
}
if (preview === 'airlake' || preview === 'airlake-return') {
  const lake = preview === 'airlake-return'
  Object.assign(game.p, ports.get(lake ? '迪欣湖巴士站' : 'T1 抵港大堂')!)
  setHour(game, lake ? 17.85 : 14)
  game.itinerary = lake ? ['迪欣路林蔭徑','迪欣湖'] : ['T1 接機大堂 B','機場巴士總站']
}
if (preview === 'beach' || preview === 'beach-return') {
  const back=preview==='beach-return'
  const to=back?'淺水灣海灘 · 往海洋公園站':'麗海堤岸路'
  const start: {x:number,z:number,y?:number}=ports.get(back?'麗海堤岸路':'淺水灣海灘 · 往赤柱站')!
  Object.assign(game.p,start,{y:start.y??.22})
  setHour(game,back?17.8:16.55)
  go(game,ports.get(to)!,false,to)
}
if (preview === 'river' || preview === 'river-return') {
  const back = preview === 'river-return'
  const to = back ? '城門河畔' : '大涌橋路河畔'
  Object.assign(game.p, ports.get(back ? '大涌橋路河畔' : '城門河畔')!)
  game.day = 1
  setHour(game, back ? 18 : 16)
  go(game, ports.get(to)!, false, to)
}
if (preview === 'prince' || preview === 'prince-return') {
  const back=preview==='prince-return'
  Object.assign(game.p,ports.get(back?'太子站 B2 外':'旺角站 E2')!)
  const to=back?'旺角站 E2':'太子站 B2 外'
  setHour(game,back?18.7:7.15)
  go(game,ports.get(to)!,false,to)
}
if (preview === 'chater' || preview === 'chater-return') {
  const back=preview==='chater-return'
  Object.assign(game.p,ports.get(back?'金鐘站 A':'中環站 A')!)
  const to=back?'中環7號碼頭':'金鐘站 A'
  game.day=back?2:6
  setHour(game,back?17.8:12.23)
  go(game,ports.get(to)!,false,to)
}
if (preview === 'expo' || preview === 'expo-return') {
  const back = preview === 'expo-return'
  const from = ports.get(back ? '金鐘站 A' : '會展港灣道入口')!
  const to = back ? '會展港灣道入口' : '金鐘海濱'
  Object.assign(game.p, from, {y:back?.22:6.6})
  setHour(game, back ? 18.1 : 12.2)
  go(game, ports.get(to)!, false, to)
}
if (preview === 'lockhart' || preview === 'lockhart-return') {
  const back = preview === 'lockhart-return'
  const from = ports.get(back ? '菲林明道' : '波斯富街')!
  const to = back ? '波斯富街' : '菲林明道'
  Object.assign(game.p, from)
  setHour(game, back ? 18.1 : 12.2)
  go(game, ports.get(to)!, false, to)
}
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
  const ticket = pass(() => game, release)
  const sound = ambience()
  let muted = false
  const enable = () => sound.enable().catch(() => { button('sound').textContent = '環境聲無法啟動' })
  window.addEventListener('pointerdown', enable, { once:true })
  window.addEventListener('keydown', enable, { once:true })
  function dayLabels() {
    button('dusk').textContent=periods[period(game.hour)]+' '+clockFace(game.hour)
    button('date').textContent=['星期一','星期二','星期三','星期四','星期五','星期六','星期日'][game.day%7]
    button('rain').textContent=game.rain?'有雨':'天晴'
    button('rain').setAttribute('aria-pressed',String(game.rain))
  }
  button('date').onclick=()=>{game.day++;dayLabels()}
  button('rain').onclick=()=>{
    game.rain=!game.rain
    game.weatherSince=0
    game.recovering=!game.rain
    dayLabels()
  }
  button('dusk').onclick=()=>{
    setHour(game,hours[(period(game.hour)+1)%hours.length])
    dayLabels()
  }
  button('sound').onclick = () => {
    muted = !muted
    sound.mute(muted)
    button('sound').textContent = '環境聲　' + (muted ? '關' : '開')
    button('sound').setAttribute('aria-pressed', String(!muted))
  }
  for (const [id,key] of [['left','KeyQ'],['right','KeyE']]) {
    button(id).onpointerdown = e => {
      button(id).setPointerCapture(e.pointerId)
      keys.add(key)
    }
    button(id).onlostpointercapture = () => keys.delete(key)
  }
  // A private embedded preview can deny access even to the storage getter.
  // Keep only the last explicit save in memory and tell the player its lifetime.
  let sessionSave:string|undefined
  const remember = (write:boolean) => {
    try {
      if(write){
        const data=encode(game)
        try {
          localStorage.setItem(slot,data)
          sessionSave=undefined
        } catch {
          sessionSave=data
        }
        button('memory').textContent=sessionSave?'行程已暫存，刷新或關閉頁面後失效':'行程已儲存在此瀏覽器'
      }else{
        const data=sessionSave??localStorage.getItem(slot)
        if(!data)throw new Error('未有存檔')
        game=decode(data)
        dayLabels()
        button('memory').textContent=sessionSave?'已讀取暫存行程':'已讀取行程'
      }
    } catch (e) {
      button('memory').textContent=e instanceof Error && !(e instanceof DOMException) ? e.message : '此瀏覽器無法使用本機存檔'
    }
  }
  const dial=clockPanel(()=>game,release,()=>button('rain').click())
  button('save').onclick=()=>remember(true)
  button('load').onclick=()=>remember(false)
  const toggle = () => {
    button('memory').textContent=''
    release()
    if (dialog.open) dialog.close()
    else {dayLabels();dialog.showModal()}
  }
  button('pause').onclick = button('resume').onclick = toggle
  button('zoom').onclick = world.changeZoom
  const toggleCruise=()=>{
    if(game.autoPlay)stopCruise(game)
    else startCruise(game)
  }
  button('autoPlay').onclick=toggleCruise
  const focus=button('tilt')
  function changeEffect(on:boolean){
    focus.textContent='移軸景深　'+(on?'開':'關')
    focus.setAttribute('aria-pressed',String(on))
  }
  focus.onclick=()=>changeEffect(world.toggleTilt())
  button('reset').onclick = () => {
    game = launchGame(startAutomatic)
    dayLabels()
    toggle()
  }
  dialog.oncancel = e => { e.preventDefault(); toggle() }
  window.addEventListener('blur', release)
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.altKey || e.ctrlKey || dialog.open || ticket.dialog.open) return
    if (dial.key(e))return
    if (e.code === 'Escape') {
      e.preventDefault()
      if (!e.repeat) toggle()
      return
    }
    if (!e.repeat && e.code === 'KeyB') {
      if(game.autoPlay&&['approach','queue','signal','foot'].includes(game.phase))stopCruise(game)
      ticket.show()
      return
    }
    if (!e.repeat && e.code === 'KeyP') {toggleCruise();return}
    if (e.code === 'Space') {
      e.preventDefault()
      if (!e.repeat) ticket.use()
      return
    }
    if (!e.repeat && e.code === 'KeyV') world.changeZoom()
    if (!e.repeat && e.code === 'KeyF') changeEffect(world.toggleEffect())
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
  const inspect = query.has('inspect')
  let last = performance.now()
  function frame(now: number) {
    const dt = Math.min(0.08, Math.max(0, (now - last) / 1000))
    last = now
    if (!lost) {
      const paused = dialog.open || ticket.dialog.open
      if (!paused) {
        const dragLength = Math.hypot(ax, az)
        const dx = dragLength > 5 ? ax : down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')
        const dz = dragLength > 5 ? az : down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp')
        const span=dt*game.speed
        const steps=Math.max(1,Math.ceil(span/.05))
        for(let n=0;n<steps;n++) playStep(game, span/steps, dx, dz, !!down('ShiftLeft', 'ShiftRight') || dragLength > 46)
      }
      const p = game.rail?.p ?? game.p
      const glance = down('KeyE') - down('KeyQ')
      const stats = world.render(game, paused ? 0 : dt, glance || (game.phase === 'seated' ? Math.max(-1, Math.min(1,ax/60)) : 0))
      ticket.update(game)
      dial.update()
      const tunnel=onboard(game)&&(game.line==='h2'||game.line==='h2k')?tunnelAmount(p.x,p.z):
        onboard(game)&&game.line==='a21'?cutCover(stats.a21.s??0):0
      const highway=game.rail?undefined:sharedHighway(p,game.line,game.phase==='seated'?stats[game.line].s:undefined)
      sound.update({ ...stats,marketSeconds:game.market.day===game.day?game.market.seconds:0,highway, clock:game.clock, hour:game.hour, day:game.day, rain:game.rain, tunnel, wet:game.rainAmount, dt, time: game.time, listener: p, paused, rail:game.rail,
        seat: !onboard(game) ? 'street' : p.y-stats[game.line].y < 2 || stats.lens === 'lower' ? 'lower' : isOpen(game) ? 'open' : 'upper',
        walking: p.moving, distance: p.distance, buses: services.map(line=>{
          const v=stats[line]
          const off=afterRun(v)||line==='h2k'&&!nightService(game.hour)&&!(game.line===line&&onboard(game))
          return off?{...v,x:100000,z:100000,speed:0,doors:0}:v
        }), ring: game.bell })
      if (inspect) canvas.dataset.walk = JSON.stringify({ ...stats, tunnel, goods: stats.phase, ...game, ...p })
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
