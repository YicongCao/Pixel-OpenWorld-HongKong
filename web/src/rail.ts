import type { spawn } from './walk.ts'

// This short playable section uses its own metric scene, separate from street
// coordinates. Times are staging, not a timetable or an Octopus transaction.
export const stations = {
  TST: { x: 0, name: '尖沙咀', en: 'Tsim Sha Tsui' },
  JOR: { x: -120, name: '佐敦', en: 'Jordan' },
  YMT: { x: -240, name: '油麻地', en: 'Yau Ma Tei' },
  MOK: { x: -360, name: '旺角', en: 'Mong Kok' },
  ETS: { x: 120, name: '尖東', en: 'East Tsim Sha Tsui' },
  AUS: { x: 240, name: '柯士甸', en: 'Austin' },
}
type Id = keyof typeof stations
export const railLines = {
  TWL: { name:'荃灣綫', en:'Tsuen Wan Line', color:'#d62238', stops:['TST','JOR','YMT','MOK'],
    forward:{platform:1,toward:'荃灣',en:'Tsuen Wan'}, reverse:{platform:2,toward:'中環',en:'Central'} },
  TML: { name:'屯馬綫', en:'Tuen Ma Line', color:'#9d4335', stops:['ETS','AUS'],
    forward:{platform:1,toward:'屯門',en:'Tuen Mun'}, reverse:{platform:2,toward:'烏溪沙',en:'Wu Kai Sha'} },
} as const
export type RailLine = keyof typeof railLines
type Leg = { from: Id, to: Id, platform: number, toward: string, line: RailLine }
// Build direct journeys from ordered services only. Sharing geography, a
// concourse or a future interchange does not imply a through train.
const direct = new Map<Id, Map<Id, Leg[]>>()
for (const line of Object.keys(railLines) as RailLine[]) {
  const service = railLines[line]
  const stops:readonly Id[] = service.stops
  for(const [i,origin] of stops.entries()) {
    const choices = direct.get(origin) ?? new Map<Id,Leg[]>()
    direct.set(origin,choices)
    for(const delta of [-1,1]) {
      const {platform,toward}=delta>0 ? service.forward : service.reverse
      const legs:Leg[]=[]
      for(let j=i+delta; stops[j]; j+=delta) {
        const to=stops[j]
        legs.push({from:stops[j-delta],to,line,platform,toward})
        if(!choices.has(to)) choices.set(to,legs.slice())
      }
    }
  }
}
export function defaultLeg(id:Id):Leg {
  return direct.get(id)!.values().next().value![0]
}
export type RailPhase = 'hall'|'queue'|'gateIn'|'toPlatform'|'down'|'platform'|'waiting'|
  'boarding'|'seated'|'leaving'|'return'|'up'|'gateOut'|'exit'
export type RailTrip = {
  id: Id, from: Id, to: Id, phase: RailPhase, elapsed: number, time: number, zoom: number,
  p: ReturnType<typeof spawn>, gate: number, doors: number, trainX: number,
  paid: boolean, trips: number, leg?: number,
}
export function edgeOf(r: RailTrip) {
  const index=r.leg??0
  if(!Number.isSafeInteger(index) || index<0) return
  return direct.get(r.from)?.get(r.to)?.[index]
}
export const hallPhase = (phase: RailPhase) => ['hall','queue','gateIn','toPlatform','down','up','gateOut'].includes(phase)
export const edgeZ = -5, axisZ = -6.57, doorX = 2.5
export const stopTime = 5.9, rollTime = 1.4, runTime = 11.6, waitTime = 9.2
export const arrivalTime=rollTime+runTime, exchangeTime=7.56
const paces = 3.25
const unit = (u: number) => Math.max(0,Math.min(1,u))
export const ramp = (t:number, a:number, b:number) => unit((t-a)/(b-a))
export const smooth = (u:number) => u*u*(3-2*u)
const interpolate = (a:number,b:number,t:number) => a+(b-a)*t

export function enterRail(id:string):RailTrip {
  if (!Object.hasOwn(stations,id)) throw new RangeError('Unknown rail station '+id)
  const key = id as Id
  return { id:key, from:key, to:key, phase:'hall', time:0, elapsed:0, zoom:24, gate:0, doors:0,
    trainX:stations[key].x, paid:false, trips:0,
    p:{x:stations[key].x-15,y:0,z:0,distance:0,facing:'right',moving:false} }
}

export function railOptions(r: RailTrip): Array<{id:string,label:string}> {
  if (r.phase !== 'hall') return []
  const choices=[...direct.get(r.id)!.entries()].sort((a,b)=>a[1].length-b[1].length)
  return choices.map(([id])=>({id,label:'往'+stations[id].name}))
}

function stage(r: RailTrip, phase: RailPhase) {
  r.phase = phase
  r.elapsed = 0
  r.p.moving = false
}
export function chooseRail(r: RailTrip, action: string) {
  if (r.phase!=='hall') return
  if (action==='exit') { stage(r,'exit'); return }
  const edge = direct.get(r.id)?.get(action as Id)?.[0]
  if (!edge) return
  r.from = edge.from
  r.to = action as Id
  r.leg = 0
  const origin = stations[r.from].x
  r.trainX = origin + Math.sign(origin-stations[edge.to].x)*68
  stage(r,'queue')
}

function move(r: RailTrip,x:number,z:number,y=0) {
  const p = r.p, dx=x-p.x, dz=z-p.z
  const length = Math.hypot(dx,dz,y-p.y)
  p.moving = length > 1e-6
  if (p.moving) p.facing = Math.abs(dx)>Math.abs(dz) ? dx>0?'right':'left' : dz>0?'front':'back'
  p.distance += length
  p.x=x; p.y=y; p.z=z
}
function go(r: RailTrip, x: number, z: number, dt: number) {
  const p=r.p
  const t = unit(paces*dt/(Math.hypot(x-p.x,z-p.z)||1e-7))
  move(r,interpolate(p.x,x,t),interpolate(p.z,z,t))
  return t===1
}

function manual(r: RailTrip, dt:number, dx:number,dz:number,fast:boolean) {
  const speed = (fast ? 4:2.2)*dt/(Math.hypot(dx,dz)||1)
  const x = stations[r.id].x
  const u = Math.max(-22.45,Math.min(-3.4, r.p.x+dx*speed-x))
  const z = Math.max(-3.62,Math.min(5.51,r.p.z+dz*speed))
  move(r,x+u,z)
  if (Math.abs(u+15)<=3.4 && z>=5.49 && dz>0) stage(r,'exit')
  if (u>=-3.41 && Math.abs(z)<0.61 && dx>0) {
    const next = railOptions(r)
    if (next.length) chooseRail(r,next[0].id)
  }
}

// Travel through the aligned pair of doors, then turn in the aisle to reach a
// far-side seat in the centre car. Reverse the same path to alight.
const path = [[0,3.38,-3.1,0],[0.53,doorX,-3.49,0],[1.29,doorX,edgeZ,0],
  [2.09,doorX,axisZ,0],[3.34,0,axisZ,0],[3.74,0,axisZ-0.59,0],[4.1,0,axisZ-1.09,0.45]]
function cabin(r: RailTrip, t:number) {
  for(let i=1;i<path.length;i++) {
    const [a,x,z,y]=path[i-1], [b,u,v,h]=path[i]
    if (t>b && i<path.length-1) continue
    const k=ramp(t,a,b)
    move(r,r.trainX+interpolate(x,u,k),interpolate(z,v,k),interpolate(y,h,k))
    break
  }
}
function stairs(r: RailTrip, t:number) {
  const z=-4.87*ramp(t,0,2.45)
  move(r,stations[r.id].x+15,z,Math.max(0,-1.68-z)*0.391)
}

function step(r:RailTrip,dt:number,dx:number,dz:number,fast:boolean) {
  const x=stations[r.id].x, a=stations[r.from].x, b=stations[r.to].x
  const dir=Math.sign(b-a)
  const t=r.elapsed+=dt
  r.time+=dt
  const segment=r.phase==='seated' ? edgeOf(r) : undefined
  const exchange=segment && ((segment.to!==r.to && t>arrivalTime-1.5) || (segment.from!==r.from && t<rollTime))
  const zoom = segment ? (exchange?20:13) : ['boarding','leaving'].includes(r.phase) ? 15.8 : 24
  r.zoom += (zoom-r.zoom)*(1-Math.exp(-3.4*dt))
  switch(r.phase) {
    case 'hall': manual(r,dt,dx,dz,fast); break
    case 'queue':
      if(Math.abs(r.p.z)>0.001) go(r,r.p.x,0,dt)
      else if(go(r,x-3.4,0,dt)) stage(r,'gateIn')
      break
    case 'gateIn':
      r.gate=smooth(ramp(t,0.14,0.51))-smooth(ramp(t,2.89,3.31))
      move(r,x-3.4+5.62*ramp(t,0.9,3.17),0)
      r.paid=r.p.x>x
      if(t>=3.33) stage(r,'toPlatform')
      break
    case 'toPlatform':
      if(go(r,x+15,0,dt)) stage(r,'down')
      break
    case 'down':
      stairs(r,t)
      if(t>=2.48) {
        Object.assign(r.p,{z:1.81,y:0})
        stage(r,'platform')
      }
      break
    case 'platform':
      if(r.p.z>0.001) go(r,x+15,0,dt)
      else if(r.p.x>x+3.381) go(r,x+3.38,0,dt)
      else if(go(r,x+3.38,-3.1,dt)) { stage(r,'waiting'); r.p.facing='back' }
      break
    case 'waiting':
      r.trainX=a-dir*68*(1-unit(t/stopTime))**2
      r.doors=smooth(ramp(t,stopTime+0.36,stopTime+1.08))
      if(t>=waitTime && r.trainX===a && r.doors===1) stage(r,'boarding')
      break
    case 'boarding':
      cabin(r,t)
      if(t>=4.1) { stage(r,'seated'); r.p.facing='front' }
      break
    case 'seated': {
      const {from,to}=segment!
      const v=ramp(t,rollTime,arrivalTime)
      r.doors=1-smooth(ramp(t,0.32,1.08))+smooth(ramp(t,arrivalTime+0.4,arrivalTime+1.17))
      r.trainX=interpolate(stations[from].x,stations[to].x,smooth(v))
      r.p.x=r.trainX
      if(v===1) r.id=to
      if(v===1 && r.doors===1) {
        if(to===r.to && t>=arrivalTime+1.46) stage(r,'leaving')
        else if(to!==r.to && t>=arrivalTime+exchangeTime) {
          // Remain seated and inside the paid area. Reset the per-leg clock
          // while both doors are open, before the next close and departure.
          r.leg=(r.leg??0)+1
          r.elapsed=0
        }
      }
      break
    }
    case 'leaving':
      if(t<=4.1) cabin(r,4.1-t)
      else move(r,x+3.38,interpolate(-3.1,0,ramp(t,4.1,5.37)))
      r.doors=1-smooth(ramp(t,4.45,5.31))
      if(t>=5.41 && r.doors===0) stage(r,'return')
      break
    case 'return':
      r.trainX=b+dir*3.62*t*t
      if(go(r,x+15,0,dt)) {
        stage(r,'up')
        Object.assign(r.p,{z:-4.87,y:1.247})
      }
      break
    case 'up':
      stairs(r,2.45-t)
      if(t>=2.45) stage(r,'gateOut')
      break
    case 'gateOut':
      go(r,x-3.4,0,dt)
      r.gate=smooth(ramp(r.p.x-x,3.39,2.17))-smooth(ramp(r.p.x-x,-1.72,-3.11))
      r.paid=r.p.x>x
      if(r.p.x<=x-3.399) {
        r.trips++
        r.from=r.to=r.id
        r.leg=0
        r.gate=0
        stage(r,'hall')
      }
      break
  }
}

export function tickRail(r: RailTrip, dt:number, dx:number, dz:number, fast:boolean) {
  if (!Number.isFinite(dt)) return
  while (dt>1e-8 && r.phase!=='exit') {
    const part=Math.min(dt,1/30)
    step(r,part,dx,dz,fast)
    dt-=part
  }
}

// Renderer prewarm samples are independent of the active save and animation.
// Aim the normal rail camera at the returned point, then restore the live view.
export function railPreview(id:string, phase:'hall'|'platform'|'seated'):RailTrip {
  const r=enterRail(id)
  if(phase==='hall') return r
  chooseRail(r,defaultLeg(r.id).to)
  // Include the train, both sets of sliding doors and a waiting passenger.
  const scene=phase==='platform' ? 'waiting' : 'seated'
  while(r.phase!==scene && r.time<60) tickRail(r,0.1,0,0,false)
  tickRail(r,phase==='platform'?stopTime+0.6:1.1,0,0,false)
  return r
}
