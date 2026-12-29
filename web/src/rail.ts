import { mkkStairHeight, mkkStairX } from './mkkLayout.ts'
import type { spawn } from './walk.ts'

import {optionsFor, planFor, stations, transferRise, type Id} from './railRoutes.ts'
export {defaultLeg, railLines, stations, stopOnly, transferRise, type RailLine} from './railRoutes.ts'

export type RailPhase = 'hall'|'queue'|'gateIn'|'toPlatform'|'down'|'platform'|'waiting'|
  'boarding'|'seated'|'leaving'|'transfer'|'return'|'up'|'gateOut'|'exit'
export type RailTrip = {
  id: Id, from: Id, to: Id, phase: RailPhase, elapsed: number, time: number, zoom: number,
  p: ReturnType<typeof spawn>, gate: number, doors: number, trainX: number,
  paid: boolean, trips: number, leg?: number, route?: string,
}
export function edgeOf(r: RailTrip) {
  const index=r.leg??0
  if(!Number.isSafeInteger(index) || index<0) return
  const legs=planFor(r.from,r.route??r.to)?.legs
  if(!legs || legs.at(-1)?.to!==r.to) return
  if(r.phase==='transfer' && (!legs[index+1] || legs[index+1].line===legs[index]?.line)) return
  return legs[index]
}
export function changing(r: RailTrip) {
  const current=edgeOf(r)
  const next=planFor(r.from,r.route??r.to)?.legs[(r.leg??0)+1]
  return current && next && next.line!==current.line ? next:undefined
}
// Choose the stop where the passenger must get off this train. While walking
// the interchange, the platform and waiting signs refer to the next train.
export function legDestination(r:RailTrip):Id {
  const legs=planFor(r.from,r.route??r.to)?.legs
  if(!legs)return r.to
  let index=(r.leg??0)+Number(r.phase==='transfer')
  while(legs[index+1] && legs[index+1].line===legs[index]?.line)index++
  return legs[index]?.to??r.to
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
  if (r.phase !== 'hall'||arrivalOnly(r)) return []
  return optionsFor(r.id)
}

// The Airport concourse is one-way per level. A new entry from T1 is a
// separate trip at L5, even when it immediately follows a train to L6.
export const arrivalOnly=(r:RailTrip)=>r.id==='AIR'&&r.trips>0
export const expressLane=(r:RailTrip)=>
  (r.id==='HOK'||r.id==='KOW') && edgeOf(r)?.line==='AEL' ? 2.035:0
export const changeLevel=(id:string,u:number,height:number)=>height*(id==='SUN'?
  ramp(Math.min(u,1-u),.11,.453):ramp(u,.17,.83))

function stage(r: RailTrip, phase: RailPhase) {
  r.phase = phase
  r.elapsed = 0
  r.p.moving = false
}
export function chooseRail(r: RailTrip, action: string) {
  if (r.phase!=='hall') return
  if (action==='exit') { stage(r,'exit'); return }
  if (arrivalOnly(r))return
  const plan=planFor(r.id,action)
  if (!plan) return
  const edge=plan.legs[0]
  r.from=edge.from
  r.to=plan.legs.at(-1)!.to
  if(action!==r.to) r.route=action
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
function stairX(r:RailTrip, edge:ReturnType<typeof edgeOf>) {
  if(r.id!=='MKK'||!edge) return 15
  return mkkStairX(r.id===edge.to?edge.arrival:edge.platform)
}
function stairs(r: RailTrip, t:number) {
  const z=-4.87*ramp(t,0,2.45)
  move(r,r.p.x,z,r.id==='MKK'?mkkStairHeight(z):Math.max(0,-1.68-z)*0.391)
}

function step(r:RailTrip,dt:number,dx:number,dz:number,fast:boolean) {
  const x=stations[r.id].x, edge=edgeOf(r)
  const dir=edge?Math.sign(stations[edge.to].x-stations[edge.from].x):0
  const t=r.elapsed+=dt
  r.time+=dt
  const segment=r.phase==='seated' ? edge : undefined
  const exchange=segment && ((segment.to!==r.to && t>arrivalTime-1.5) || (segment.from!==r.from && t<rollTime))
  const wide=segment&&(segment.line==='AEL'||segment.line==='TCL'||segment.line==='DRL')
  const zoom = segment ? (exchange?20:wide?18:13) : ['boarding','leaving'].includes(r.phase) ? 15.8 : 24
  r.zoom += (zoom-r.zoom)*(1-Math.exp(-3.4*dt))
  switch(r.phase) {
    case 'hall': manual(r,dt,dx,dz,fast); break
    case 'queue': {
      const lane=expressLane(r)
      if(Math.abs(r.p.z-lane)>0.001) go(r,r.p.x,lane,dt)
      else if(go(r,x-3.4,lane,dt))stage(r,r.id==='AIR'?'toPlatform':'gateIn')
      break
    }
    case 'gateIn':
      r.gate=smooth(ramp(t,0.14,0.51))-smooth(ramp(t,2.89,3.31))
      move(r,x-3.4+5.62*ramp(t,0.9,3.17),expressLane(r))
      r.paid=r.p.x>x
      if(t>=3.33) stage(r,'toPlatform')
      break
    case 'toPlatform':
      if(go(r,x+stairX(r,edge),0,dt)) {
        if(r.id==='AIR'){
          r.p.z=1.81
          stage(r,'platform')
        } else stage(r,'down')
      }
      if(r.id==='AIR')r.paid=r.p.x>x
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
      r.trainX=x-dir*68*(1-unit(t/stopTime))**2
      r.doors=smooth(ramp(t,stopTime+0.36,stopTime+1.08))
      if(t>=waitTime && r.trainX===x && r.doors===1) stage(r,'boarding')
      break
    case 'boarding':
      cabin(r,t)
      if(t>=4.1) { stage(r,'seated'); r.p.facing=edge?.line==='AEL'?'left':'front' }
      break
    case 'seated': {
      const {from,to}=segment!
      const v=ramp(t,rollTime,arrivalTime)
      r.doors=1-smooth(ramp(t,0.32,1.08))+smooth(ramp(t,arrivalTime+0.4,arrivalTime+1.17))
      r.trainX=interpolate(stations[from].x,stations[to].x,smooth(v))
      r.p.x=r.trainX
      if(v===1) r.id=to
      if(v===1 && r.doors===1) {
        if((to===r.to || changing(r)) && t>=arrivalTime+1.46) stage(r,'leaving')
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
      if(t>=5.41 && r.doors===0) stage(r,changing(r)?'transfer':'return')
      break
    case 'transfer': {
      const next=changing(r)!
      const rise=transferRise(edge!,next)
      const u=ramp(t,.24,rise?6.15:3.89)
      const offset=changeLevel(r.id,u,rise)
      move(r,x+3.38+11.62*u,1.81*u,offset)
      if(u===1) {
        r.leg=(r.leg??0)+1
        r.trainX=x+Math.sign(x-stations[next.to].x)*68
        r.p.y=0
        stage(r,'platform')
      }
      break
    }
    case 'return':
      r.trainX=x+dir*3.62*t*t
      if(go(r,x+stairX(r,edge),0,dt)) {
        if(r.id==='AIR')stage(r,'gateOut')
        else {
          stage(r,'up')
          Object.assign(r.p,{z:-4.87,y:r.id==='MKK'?mkkStairHeight(-4.87):1.247})
        }
      }
      break
    case 'up':
      stairs(r,2.45-t)
      if(t>=2.45) stage(r,'gateOut')
      break
    case 'gateOut': {
      const lane=expressLane(r)
      go(r,lane&&r.p.x>x+4.001?x+4:x-3.4,lane,dt)
      if(r.id!=='AIR')r.gate=smooth(ramp(r.p.x-x,3.39,2.17))-smooth(ramp(r.p.x-x,-1.72,-3.11))
      r.paid=r.p.x>x
      if(r.p.x<=x-3.399) {
        r.trips++
        r.from=r.to=r.id
        delete r.route
        r.leg=0
        r.gate=0
        stage(r,'hall')
      }
      break
    }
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
  chooseRail(r,optionsFor(r.id)[0].id)
  // Include the train, both sets of sliding doors and a waiting passenger.
  const scene=phase==='platform' ? 'waiting' : 'seated'
  while(r.phase!==scene && r.time<60) tickRail(r,0.1,0,0,false)
  tickRail(r,phase==='platform'?stopTime+0.6:1.1,0,0,false)
  return r
}
