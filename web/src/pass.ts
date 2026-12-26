import './pass.css'
import { book, cancel, cross, go, isOpen, lines, nearestCrossing, requestStop, seats, skipWait, waitSeconds, type Game, type Line } from './journey'
import { gap, timetable, waitPoint } from './transit'

export const el = (id: string) => document.getElementById(id)!
const set = (id: string, text: string) => {
  if (el(id).textContent !== text) el(id).textContent = text
}
export function pass(get: () => Game, release: () => void) {
  const dialog = el('planner') as HTMLDialogElement
  const departure = el('departure') as HTMLSelectElement
  let line: Line = 'h2', seat = 0
  const places = seats.map((_,i) => {
    const button = document.createElement('button')
    button.onclick = () => { seat = i; refresh() }
    el('seats').appendChild(button)
    return button
  })
  function refresh() {
    for (const id of ['h2','kmb']) el(id).setAttribute('aria-pressed', String(line === id))
    const route = lines[line]
    const a = route.stops[0], b = route.stops[route.stops.length-1]
    set('origin', a.name); set('originEn', a.en); set('destination', b.name); set('destinationEn', b.en)
    set('ticketLine', route.code+'　單程')
    places.forEach((button,i) => {
      const open = line === 'h2' && i < 2
      button.textContent = (open ? '露天' : '有蓋') + ' · ' + seats[i].label
      button.setAttribute('aria-pressed', String(i === seat))
    })
    const d = gap(get().p,a)
    departure.options[1].text = '步行到站候車　約 ' + Math.ceil(d) + ' 米'
  }
  function show(service?: Line) {
    if (get().phase !== 'foot') return
    release()
    if (service) line = service
    departure.value = service ? 'walk' : 'start'
    refresh()
    dialog.showModal()
  }
  el('dismiss').onclick = () => dialog.close()
  el('tours').onclick = () => show()
  el('start').onclick = () => {
    book(get(), line, 0, lines[line].stops.length-1, seat, departure.value as 'walk'|'start'|'next')
    dialog.close()
  }
  el('h2').onclick = () => { line = 'h2'; refresh() }
  el('kmb').onclick = () => { line = 'kmb'; refresh() }
  el('skip').onclick = () => skipWait(get())
  el('action').onclick = () => {
    const g = get()
    if (g.phase === 'seated') requestStop(g)
    else cancel(g)
  }
  let interact = () => {}
  el('context').onclick = () => interact()
  return {
    dialog, show,
    use() {
      if (!el('context').hidden) interact()
      else if (!el('action').hidden) el('action').click()
    },
    update(g: Game) {
      const { phase, p } = g
      const seated = phase === 'seated'
      el('left').hidden = el('right').hidden = !seated
      el('tours').hidden = phase !== 'foot'
      el('tracker').hidden = phase === 'foot'
      let prompt = '', message = '', action = '', fraction = 0
      const route = lines[g.line]
      const v = timetable(g.clock)[g.line]
      if (phase === 'foot') {
        const nearby = (Object.keys(lines) as Line[]).find(id => gap(p,waitPoint(lines[id].stops[0])) < 4.4)
        if (nearby) {
          prompt = lines[nearby].code + '　' + lines[nearby].stops[0].name + ' 上車'
          interact = () => show(nearby)
        } else if (Math.abs(nearestCrossing(p)-p.x) < 2.6 && p.z > -5) {
          prompt = '過馬路'
          interact = () => cross(g)
        } else if (g.trips && gap(p,route.stops[g.to]) < 10) {
          prompt = '步行回文利大廈'
          interact = () => go(g, {x:4.5,z:-2.8})
        }
      } else if (phase === 'approach' || phase === 'signal') {
        message = phase === 'signal' ? '等候綠燈' : g.board ? '步行往' + route.stops[g.from].name : '步行中'
        action = '取消'
      } else if (phase === 'crossing') message = '過馬路'
      else if (phase === 'queue') {
        const seconds = Math.ceil(waitSeconds(g))
        message = route.stops[g.from].name + (seconds ? '　約 ' + seconds + ' 秒到站' : '　先落後上')
        action = '取消'
      } else if (phase === 'boarding') message = p.y < .55 ? '前門上車' : p.y < 2.46 ? '上樓' : isOpen(g) ? '露天座位' : '前往座位'
      else if (phase === 'leaving') message = route.stops[g.to].name + '　落車'
      else if (seated) {
        const next = route.stops[v.index]
        message = v.parked ? next.name : '下一站　' + next.name
        fraction = (v.index-g.from-(v.parked ? 0 : 1-v.fraction))/(g.to-g.from)
        action = g.bell ? '取消響鐘' : '按鐘'
      }
      set('context',prompt); el('context').hidden = !prompt
      set('code', g.board || ['queue','boarding','seated','leaving'].includes(phase) ? route.code : '步行')
      set('notice',message)
      el('skip').hidden = phase !== 'queue' || waitSeconds(g) < 5
      set('action',action); el('action').hidden = !action
      el('progress').style.width = (90*fraction).toFixed(1) + '%'
    },
  }
}
