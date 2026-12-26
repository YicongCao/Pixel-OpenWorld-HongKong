import { jordanTrip, returnTrip, portals, nearbyEntrance, stationEntry, stationExit, railMessage } from './transfer'
import { railOptions, chooseRail } from './rail'
import { jordanPath } from './jordanLayout'
import './pass.css'
import { book, cancel, cross, go, isOpen, lines, nearestCrossing, requestStop, seats, seafront, skipWait, waitSeconds, type Game, type Line } from './journey'
import { a1, jTop, linkNearby, marketGate, pier, ports, shore } from './harbourLayout'
import { planWalk, distance } from './network'
import { eastTst, gap, timetable, waitPoint } from './transit'

export const el = (id: string) => document.getElementById(id)!
const set = (id: string, text: string) => {
  if (el(id).textContent !== text) el(id).textContent = text
}
export function pass(get: () => Game, release: () => void) {
  const dialog = el('planner') as HTMLDialogElement
  const departure = el('departure') as HTMLSelectElement
  let line: Line = 'h2', seat = 0, walking = false
  const segment=el('segment') as HTMLSelectElement
  const destination=el('walkTo') as HTMLSelectElement
  const after=el('after') as HTMLSelectElement
  for(const name of ports.keys()) destination.add(new Option(name,name))
  const indices=()=>segment.value.split('-').map(Number)
  function list(selected='') {
    segment.replaceChildren()
    const stops=lines[line].stops
    for(let i=0;i<stops.length-1;i++) for(let j=i+1;j<stops.length;j++) {
      segment.add(new Option(stops[i].name+' → '+stops[j].name,i+'-'+j))
    }
    segment.value=selected || '0-'+(stops.length-1)
    refresh()
  }
  segment.onchange=destination.onchange=()=>refresh()
  const places = seats.map((_,i) => {
    const button = document.createElement('button')
    button.onclick = () => { seat = i; refresh() }
    el('seats').appendChild(button)
    return button
  })
  function refresh() {
    for (const id of ['h2','kmb','onFoot']) el(id).setAttribute('aria-pressed',String((walking?'onFoot':line)===id))
    for(const id of ['seatTitle','seats','departure']) el(id).hidden=walking
    segment.hidden=walking||segment.options.length===1
    destination.hidden=!walking
    if(walking) {
      const path=planWalk(get().p,ports.get(destination.value)!)
      const meters=path.reduce((total,p,i)=>total+distance(i?path[i-1]:get().p,p),0)
      set('origin','目前位置');set('originEn','');set('destination',destination.value);set('destinationEn','')
      set('ticketLine',path.length?'步行　'+Math.ceil(meters)+' 米':'尚未連通')
      el('start').toggleAttribute('disabled',!path.length)
      after.hidden=true
      return
    }
    el('start').removeAttribute('disabled')
    const route = lines[line]
    const [from,to]=indices()
    const a = route.stops[from], b = route.stops[to]
    after.hidden=b!==eastTst
    if(after.hidden) after.value='stop'
    set('origin', a.name); set('originEn', a.en); set('destination', b.name); set('destinationEn', b.en)
    set('ticketLine', route.code+'　單程')
    places.forEach((button,i) => {
      const open = line === 'h2' && i < 2
      button.textContent = (open ? '露天' : '有蓋') + ' · ' + seats[i].label
      button.setAttribute('aria-pressed', String(i === seat))
    })
    const walk=planWalk(get().p,waitPoint(a))
    const available=walk.length>0
    departure.options[1].disabled=!available
    if(!available && departure.value==='walk') departure.value='start'
    const d = walk.reduce((total,p,i)=>total+distance(i?walk[i-1]:get().p,p),0)
    departure.options[1].text = available ? '步行到站候車　約 ' + Math.ceil(d) + ' 米' : '目前所在街區未接通此站'
  }
  function show(service?: Line, index=0) {
    if (get().phase !== 'foot') return
    release()
    walking=false
    if (service) line = service
    departure.value = service ? 'walk' : 'start'
    after.value='stop'
    list(index+'-'+(lines[line].stops.length-1))
    dialog.showModal()
  }
  el('dismiss').onclick = () => dialog.close()
  el('tours').onclick = () => show()
  el('start').onclick = () => {
    const g=get()
    if(walking) go(g,ports.get(destination.value)!,false,destination.value)
    else {
      const [from,to]=indices()
      book(g,line,from,to,seat,departure.value as 'walk'|'start'|'next')
      g.itinerary=after.value==='harbour' ? Object.keys(seafront) :
        after.value==='jordan' ? [...jordanTrip] : after.value==='round' ? [...jordanTrip,...returnTrip] : []
    }
    dialog.close()
  }
  el('h2').onclick = () => { walking=false; line='h2'; list() }
  el('kmb').onclick = () => { walking=false; line='kmb'; list() }
  el('onFoot').onclick=()=>{walking=true;refresh()}
  el('pace').onclick=()=>{const g=get();g.speed=g.speed===1?3:g.speed===3?6:1}
  el('skip').onclick = () => skipWait(get())
  el('action').onclick = () => {
    const g = get()
    if(g.rail) {
      const option=railOptions(g.rail)[0]
      if(g.itinerary.length) g.itinerary=[]
      else if(option) chooseRail(g.rail,option.id)
      else if(g.rail.id==='ETS') {
        stationExit(g,'J')
        g.itinerary=['尖沙咀站','@L']
      }
    } else if (g.phase === 'seated') requestStop(g)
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
      el('portal').hidden=el('other').hidden=true
      if(g.rail) {
        const r=g.rail
        message=railMessage(r)
        if(g.itinerary.length) action='停止接駁'
        else if(r.phase==='hall') {
          action=railOptions(r)[0]?.label ?? '步行往尖沙咀'
          const options=Object.keys(portals).filter(id=>portals[id].station===r.id)
          options.forEach((id,i)=>{
            const btn=el(i?'other':'portal')
            btn.hidden=false
            btn.textContent=id==='L'?'往尖東':id+' 出口'
            btn.onclick=()=>{
              stationExit(g,id)
              if(id==='L')g.itinerary=['行人隧道','@J']
            }
          })
        }
      } else if (phase === 'foot') {
        const link=linkNearby(p)
        const nearby = (Object.keys(lines) as Line[]).flatMap(line=>lines[line].stops.slice(0,-1)
          .map((stop,index)=>({line,stop,index}))).find(q=>gap(p,waitPoint(q.stop))<4.4 && p.y>0)
        const entrance=nearbyEntrance(g)
        if(entrance) {
          prompt='進入'+portals[entrance].name
          interact=()=>stationEntry(g,entrance)
        } else if(gap(p,jordanPath.at(-1)!)<4) {
          prompt='乘港鐵返回廣東道'
          interact=()=>{g.itinerary=[...returnTrip]}
        } else if(link) {
          prompt = p.y<0 ? link===jTop?'上斜道 · J':'升降機 · 海濱' : link.x>245?'升降機 · 地下':'沿斜道落大堂'
          interact = ()=>go(g,link)
        } else if(gap(p,marketGate)<3.6) {
          prompt='經海防道往尖沙咀站 A1'
          interact=()=>go(g,a1,false,'尖沙咀站 A1')
        } else if(gap(p,a1)<4) {
          prompt='步行回廣東道'
          interact=()=>go(g,marketGate,false,'廣東道')
        } else if(p.x>=285 || (p.z>396 && p.x>-125)) {
          prompt=g.bay?'望向岸邊':'望向維港'
          interact=()=>{g.bay=!g.bay}
        } else if(gap(p,shore)<4) {
          prompt='沿海濱往天星碼頭'
          interact=()=>go(g,pier,false,'天星碼頭')
        } else if(gap(p,pier)<5) {
          prompt='步行回廣東道'
          interact=()=>go(g,marketGate,false,'廣東道')
        } else if (nearby) {
          prompt = lines[nearby.line].code + '　' + nearby.stop.name + ' 上車'
          interact = () => show(nearby.line,nearby.index)
        } else if (Math.abs(nearestCrossing(p)-p.x) < 2.6 && p.z > -5) {
          prompt = '過馬路'
          interact = () => cross(g)
        } else if (g.trips && gap(p,route.stops[g.to]) < 10) {
          if(route.stops[g.to]===eastTst) {
            prompt='經尖東站 J 往海濱'
            interact=()=>go(g,shore,false,'海濱')
          } else {
            prompt = '步行回文利大廈'
            interact = () => go(g, {x:4.5,z:-2.8})
          }
        }
      } else if (phase === 'approach' || phase === 'signal') {
        message = phase === 'signal' ? '等候綠燈' : g.board ? '步行往' + route.stops[g.from].name : g.destination?'步行往'+g.destination:'步行中'
        action = '取消'
      } else if (phase === 'crossing') message = '過馬路'
      else if(phase==='ramp') message='尖東站 · J 斜道'
      else if(phase==='lift') message='升降機'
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
      if(g.error) {prompt=g.error;interact=()=>{g.error=''}}
      el('pace').hidden=['boarding','leaving','signal'].includes(phase)
      set('pace',g.speed+'×')
      set('context',prompt); el('context').hidden = !prompt
      set('code', g.rail ? '港鐵' : g.board || ['queue','boarding','seated','leaving'].includes(phase) ? route.code : '步行')
      set('notice',message)
      el('skip').hidden = phase !== 'queue' || waitSeconds(g) < 5
      set('action',action); el('action').hidden = !action
      el('progress').style.width = (90*fraction).toFixed(1) + '%'
    },
  }
}
