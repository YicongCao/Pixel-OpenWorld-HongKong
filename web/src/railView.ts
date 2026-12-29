import * as T from 'three'
import { actor } from './actor'
import {railLandscape} from './railLandscape'
import type { SolarLight } from './solar'
import { type Art, Module } from './art'
import { station, train, trainDoors, trainMap, transferDeck } from './railModels'
import { type RailTrip, arrivalOnly, arrivalTime, axisZ, changeLevel, changing, defaultLeg, edgeOf,
  expressLane, hallPhase, railLines, ramp, stations, stopTime, transferRise, waitTime } from './rail'

type Person = ReturnType<typeof actor>
type Key = [second: number, x: number, z: number]
const mix = T.MathUtils.lerp

// Actor positions are sampled directly from the saved clock. No timeout or
// extra simulation is needed to re-enter a trip in the middle of an action.
function follow(draw: Person, t: number, at: number, keys: Key[]) {
  let distance = 0
  for(let i=1;i<keys.length;i++) {
    const [a,x,z] = keys[i-1], [b,u,v] = keys[i]
    const span = Math.hypot(u-x,v-z)
    if (t>b && i<keys.length-1) { distance+=span; continue }
    const k = ramp(t,a,b)
    draw(at+mix(x,u,k),mix(z,v,k),u<x?'left':'right',distance+k*span,
      k>0 && k<1 && span>0,0)
    break
  }
}
function sit(draw: Person, r: RailTrip, x: number, side: number) {
  draw(r.trainX+x,axisZ+side*1.09,side<0 && r.to!=='AIR' && r.from!=='AIR'?'right':'left',0,false,0.45,0,true)
}

function tunnel(group:T.Group) {
  const m = new Module()
  const xs=Object.values(stations).map(stop=>stop.x)
  const low=Math.min(...xs)-106, high=Math.max(...xs)+106
  const length=high-low, center=(high+low)/2
  m.box('#18212b',0,0.74,-9.71,length,8.41,0.24)
  m.box('#1c222a',0,-1.64,-6.1,length,0.15,5.83)
  for (const z of [-7.4,-5.74]) m.box('#777f89',0,-1.197,z,length,0.154,0.104)
  for (const y of [0.37,0.55,1.84,2.06]) m.box('#414c58',0,y,-9.414,length,0.081,0.096)
  const count=Math.floor(length/16.72)
  for (let j=-count;j<=count;j++) {
    const x = j*8.36
    m.box('#314250',x,0.49,-9.51,0.47,6.8,0.31)
    m.box('#485562',x+0.5,0.24,-9.16,0.23,2.03,0.24)
    m.box('!#bddeeb',x+0.56,2.54,-9.27,1.66,0.166,0.131)
    if (j%4===0) {
      m.box('#825532',x+1.71,1.29,-9.3,0.42,0.64,0.11)
      m.box('#e7dfbd',x+1.71,1.29,-9.232,0.14,0.29,0.09)
    }
  }
  return m.finish(group,'Running tunnel',center)
}

export function railView(scene:T.Scene, art:Art) {
  const root = new T.Group()
  root.visible=false
  scene.add(root)
  scene.background=new T.Color('#1b2532')
  const key = new T.DirectionalLight('#fff6da',2.17)
  key.position.set(6,13,7)
  root.add(new T.HemisphereLight('#e8f6ff','#b5afab',1.99),key)
  const platform = new T.Group()
  root.add(platform)
  const tunnelWalls=tunnel(platform)
  const openTrack=railLandscape(platform)
  const car=train(art)
  platform.add(car)
  const wall=car.getObjectByName('nearWall')!, roof=car.getObjectByName('roof')!
  const cabs=car.getObjectByName('Cabs')!
  const board=car.getObjectByName('Saloon map')!
  const transfers=new Map<string,T.Group>()
  const changers=[1,2,3].map(i=>actor(root,art,i,1.694,0))
  const stock = new Map<RailTrip['id'], ReturnType<typeof station>>()
  function stop(id:RailTrip['id']) {
    let result = stock.get(id)
    if(!result) {
      const place=stations[id], route=defaultLeg(id)
      result=station(art,id,place.name,route.toward,route.platform)
      result.hall.position.x=result.platform.position.x=place.x
      result.hall.visible=result.platform.visible=false
      root.add(result.hall)
      platform.add(result.platform)
      stock.set(id,result)
    }
    return result
  }
  function prepare(id:string) {
    if(!Object.hasOwn(stations,id)) throw new RangeError('Unknown rail station '+id)
    stop(id as RailTrip['id'])
  }
  const hero = actor(root,art,-1,1.8,0)
  const occupants = [-25,-20.8,-15,-5.8,-0.8,0.8,5,5.8,14.2,20.8,25].map((x,i) => ({
    draw:actor(platform,art,i%4,1.68+i%3*0.04,0), x, side:i%4===1?1:-1,
  }))
  const foyer = new T.Group()
  root.add(foyer)
  const machines=actor(foyer,art,3,1.69,0), guide=actor(foyer,art,1,1.72,0)
  const first = actor(foyer,art,0,1.68,0)
  const visitor = actor(foyer,art,2,1.64,0)
  const onward = [-1,1].map((s,i)=>({
    s, exit:actor(platform,art,i+1,1.72,0), enter:actor(platform,art,i+2,1.69,0),
  }))

  function show(r:RailTrip | null,light?:SolarLight) {
    root.visible=!!r && r.phase!=='exit'
    if(!r || !root.visible) return
    for(const st of stock.values()) st.hall.visible=st.platform.visible=false
    const hall = hallPhase(r.phase), change=r.phase==='transfer'
    for(const link of transfers.values()) link.visible=false
    for(const person of changers) person.hide()
    platform.visible=!hall&&!change
    foyer.visible=hall
    const p=r.p, riding=r.phase==='seated'||p.y>0.225&&!hall&&!change
    hero(p.x,p.z,p.facing,p.distance,p.moving,p.y,0,riding,!riding)
    const x=stations[r.id].x
    if(change) {
      const next=changing(r)!
      const height=transferRise(edgeOf(r)!,next)
      const key=[r.id,next.line,next.platform,height].join('/')
      let deck=transfers.get(key)
      if(!deck) {
        deck=transferDeck(art,next,height,stop(r.id).diagrams.get(next.line)!)
        root.add(deck)
        transfers.set(key,deck)
      }
      deck.visible=true
      for(const [i,draw] of changers.entries()) {
        const u=r.elapsed*.143+(i-1)*.54
        const rise=changeLevel(r.id,1-u,height)
        draw(x+15-11.62*u,-1.12,'left',(u+.54)*11.62,true,rise)
      }
      return
    }
    if (hall) {
      const route=edgeOf(r)??defaultLeg(r.id),lane=expressLane(r)
      const st=stop(r.id)
      const terminal=arrivalOnly(r)||r.id==='AIR' && r.phase==='gateOut'
      if(terminal)st.direction(railLines.AEL.forward.toward,1,'AEL')
      else st.direction(route.toward,r.id===route.to?route.arrival:route.platform,route.line)
      st.hall.visible=true
      st.gate(r.gate,lane,terminal)
      machines(x-8.2,-4.36,'back',0,false)
      guide(x+4.16,-3.91,'right',0,false)
      if(r.id==='MKK') {
        const t=r.time%26
        if(t<4)visitor(x-20.5,-3.84,'back',0,false)
        else if(t>13&&t<17)visitor(x-4.08,-4.12,'back',0,false)
        else follow(visitor,t,x,[[4,-20.5,-3.84],[5,-19,-2.24],[12,-5.27,-2.24],[13,-4.08,-4.12],
          [17,-4.08,-4.12],[18,-5.27,-2.24],[25,-19,-2.24],[26,-20.5,-3.84]])
      } else visitor.hide()
      if(r.id==='AIR')first(x+7.524,-3.27,'right',0,false)
      else if(r.phase==='hall' || r.phase==='queue') first(x-1.79,lane,'right',0,false)
      else if(r.phase==='gateIn' || r.phase==='toPlatform') {
        const t=r.elapsed+(r.phase==='toPlatform'?3.33:0)
        follow(first,t,x,[[0.5,-1.79,lane],[2.11,2.67,lane],[3.12,5.2,1.84],[7.48,17.7,1.84]])
      } else first(x-5.7,2.17,'left',0,false)
      return
    }

    const edge=edgeOf(r)!
    tunnelWalls.visible=!openTrack(edge,r.trainX,light)
    const a=stations[edge.from].x, b=stations[edge.to].x
    const src=stop(edge.from), dest=stop(edge.to)
    // Cut the station foreground only once through the door, keeping the
    // platform edge, back wall and tiled station names visible in the car.
    for(const station of [src,dest]) {
      station.direction(edge.toward,station===dest?edge.arrival:edge.platform,edge.line)
      station.platform.visible=true
      station.fixtures.visible=p.z>-5.66
      station.screen(station.platform.position.x===x ? r.doors:0)
    }
    trainMap(car,edge.line,stop(r.id).diagrams.get(edge.line)!,edge.toward)
    board.visible=p.z<=-4.55
    car.position.set(r.trainX,0,axisZ)
    cabs.rotation.y=b>a ? Math.PI : 0
    trainDoors(car,r.doors)
    wall.visible=roof.visible=p.z>-4.55
    for(const rider of occupants) sit(rider.draw,r,rider.x,rider.side)

    // The hero uses the centre door at each end of the trip. At intermediate
    // stops, exchange the seated pair through that section's two openings.
    for(const {s,exit,enter} of onward) {
      const seat=5*s
      if(edge.line==='AEL') {
        // At the urban stops airport-bound trains only pick up. City-bound
        // trains only set down. Assign the two travellers different stops.
        const outbound=r.to==='AIR',station=s===1?'TSY':'KOW'
        const point=stations[station].x
        const applies=outbound?stations[r.from].x>=point:stations[r.to].x>=point
        exit.hide();enter.hide()
        if(!applies)continue
        const atStart=r.from===station||!outbound
        const atEnd=r.to===station||outbound
        if(r.phase==='platform'||r.phase==='waiting'||r.phase==='boarding') {
          if(!atStart)continue
          const t=r.phase==='waiting'?r.elapsed-stopTime:r.phase==='boarding'?r.elapsed+waitTime-stopTime:-10
          exchange(exit,enter,r,a,t,s,7.5)
          exit.hide()
        } else if(r.phase==='seated'&&edge.to===station&&r.to!==station) {
          if(outbound)exchange(exit,enter,r,b,r.elapsed-arrivalTime,s,2.5)
          else exchange(enter,exit,r,b,r.elapsed-arrivalTime,s,2.5)
          exit.hide()
        } else if(r.phase==='leaving'||r.phase==='return') {
          if(atEnd)alight(enter,r,s,b)
        } else if(outbound?a<=point:a<point) sit(enter,r,seat,1)
        continue
      }
      const [onboard,next]=(r.leg??0)%2 ? [exit,enter] : [enter,exit]
      if (r.phase==='platform'||r.phase==='waiting'||r.phase==='boarding') {
        const t=r.phase==='waiting'?r.elapsed-stopTime:r.phase==='boarding'?r.elapsed+waitTime-stopTime:-10
        exchange(exit,enter,r,a,t,s,7.5)
      } else if (r.phase==='seated' && edge.to!==r.to && !changing(r)) {
        exchange(onboard,next,r,b,r.elapsed-arrivalTime,s,2.5)
      } else {
        next.hide()
        if (r.phase==='leaving'||r.phase==='return') {
          alight(onboard,r,s,b)
        } else sit(onboard,r,seat,1)
      }
    }
  }
  return Object.assign(show,{prepare})
}

function alight(draw:Person,r:RailTrip,s:number,at:number) {
  const door=7.5*s, t=r.elapsed+(r.phase==='return'?5.41:0)
  follow(draw,t,at,[[0,5*s,axisZ+0.6],[0.32,5*s,axisZ],
    [1.58,door,axisZ],[3.43,door,-2.84],[4.86,door+1.21*s,-0.67],[9.03,door+6.57*s,0.88]])
}

function exchange(exit:Person, enter:Person, r:RailTrip, at:number, t:number, s:number, width:number) {
  const seat=5*s, door=width*s
  if(t<0.12) sit(exit,r,seat,1)
  else follow(exit,t,at,[[0.12,seat,axisZ+0.63],[0.5,seat,axisZ],
    [1.49,door,axisZ],[3.39,door,-2.85],[4.45,door-1.83*s,-1.51],[7.5,door-2.1*s,1.44]])
  if(t<7.08) {
    follow(enter,t,at,[[3.21,door+s*0.9,-3.08],[3.76,door,-3.6],[5.31,door,axisZ],
      [6.72,seat,axisZ],[7.08,seat,axisZ+0.63]])
  } else sit(enter,r,seat,1)
}
