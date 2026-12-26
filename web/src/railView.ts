import * as T from 'three'
import { actor } from './actor'
import { type Art, Module } from './art'
import { station, train, trainDoors } from './railModels'
import { type RailTrip, axisZ, edgeOf, hallPhase, ramp, stations, stopTime } from './rail'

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
  draw(r.trainX+x,axisZ+side*1.09,side<0?'right':'left',0,false,0.45,0,true)
}

function tunnel(group:T.Group) {
  const m = new Module()
  const center = -60
  m.box('#18212b',0,0.74,-9.71,342,8.41,0.24)
  m.box('#1c222a',0,-1.64,-6.1,342,0.15,5.83)
  for (const z of [-7.4,-5.74]) m.box('#777f89',0,-1.197,z,342,0.154,0.104)
  for (const y of [0.37,0.55,1.84,2.06]) m.box('#414c58',0,y,-9.414,342,0.081,0.096)
  for (let j=-20;j<=20;j++) {
    const x = j*8.36
    m.box('#314250',x,0.49,-9.51,0.47,6.8,0.31)
    m.box('#485562',x+0.5,0.24,-9.16,0.23,2.03,0.24)
    m.box('!#bddeeb',x+0.56,2.54,-9.27,1.66,0.166,0.131)
    if (j%4===0) {
      m.box('#825532',x+1.71,1.29,-9.3,0.42,0.64,0.11)
      m.box('#e7dfbd',x+1.71,1.29,-9.232,0.14,0.29,0.09)
    }
  }
  m.finish(group,'Running tunnel',center)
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
  tunnel(platform)
  const car=train(art)
  platform.add(car)
  const wall=car.getObjectByName('nearWall')!, roof=car.getObjectByName('roof')!
  const cabs=car.getObjectByName('Cabs')!
  const stock = new Map<string, ReturnType<typeof station>>()
  function stop(id:RailTrip['id'], toward:string, number:number) {
    const code=id+'/'+number
    let result = stock.get(code)
    if(!result) {
      const place=stations[id]
      result=station(art,id,place.name,toward,number)
      result.hall.position.x=result.platform.position.x=place.x
      result.hall.visible=result.platform.visible=false
      root.add(result.hall)
      platform.add(result.platform)
      stock.set(code,result)
    }
    return result
  }
  const hero = actor(root,art,-1,1.8,0)
  const occupants = [-25,-20.8,-15,-5.8,-0.8,0.8,5,5.8,14.2,20.8,25].map((x,i) => ({
    draw:actor(platform,art,i%4,1.68+i%3*0.04,0), x, side:i%4===1?1:-1,
  }))
  const foyer = new T.Group()
  root.add(foyer)
  const machines=actor(foyer,art,3,1.69,0), guide=actor(foyer,art,1,1.72,0)
  const first = actor(foyer,art,0,1.68,0)
  const onward = [-1,1].map((s,i)=>({
    s, exit:actor(platform,art,i+1,1.72,0), enter:actor(platform,art,i+2,1.69,0),
  }))

  return (r:RailTrip | null) => {
    root.visible=!!r && r.phase!=='exit'
    if(!r || !root.visible) return
    for(const st of stock.values()) st.hall.visible=st.platform.visible=false
    const hall = hallPhase(r.phase)
    platform.visible=!hall
    foyer.visible=hall
    const p=r.p, riding=r.phase==='seated'||p.y>0.225&&!hall
    hero(p.x,p.z,p.facing,p.distance,p.moving,p.y,0,riding,!riding)
    const x=stations[r.id].x
    if (hall) {
      const north = r.id==='TST'
      const st=stop(r.id, r.id==='ETS'?'屯門':north?'荃灣':'中環', north||r.id==='ETS'?1:2)
      st.hall.visible=true
      st.gate(r.gate)
      machines(x-8.2,-4.36,'back',0,false)
      guide(x+4.16,-3.91,'right',0,false)
      if(r.phase==='hall' || r.phase==='queue') first(x-1.79,0,'right',0,false)
      else if(r.phase==='gateIn' || r.phase==='toPlatform') {
        const t=r.elapsed+(r.phase==='toPlatform'?3.33:0)
        follow(first,t,x,[[0.5,-1.79,0],[2.11,2.67,0],[3.12,5.2,1.84],[7.48,17.7,1.84]])
      } else first(x-5.7,2.17,'left',0,false)
      return
    }

    const line=edgeOf(r)!
    const a=stations[r.from].x, b=stations[r.to].x
    const src=stop(r.from,line.toward,line.platform)
    const dest=stop(r.to,line.toward,line.platform)
    src.platform.visible=dest.platform.visible=true
    // Cut the station foreground only once through the door, keeping the
    // platform edge, back wall and tiled station names visible in the car.
    for(const stop of [src,dest]) stop.platform.getObjectByName('Platform fixtures')!.visible=p.z>-5.66
    src.screen(r.id===r.from ? r.doors:0)
    dest.screen(r.id===r.to ? r.doors:0)
    car.position.set(r.trainX,0,axisZ)
    cabs.rotation.y=b>a ? Math.PI : 0
    trainDoors(car,r.doors)
    wall.visible=roof.visible=p.z>-4.55
    for(const rider of occupants) sit(rider.draw,r,rider.x,rider.side)

    // The centre door is kept clear for the hero. Two other openings handle
    // the people who leave first, followed by two joining the next section.
    for(const {s,exit,enter} of onward) {
      const door=7.5*s, seat=5*s
      const atOrigin=r.phase==='platform'||r.phase==='waiting'||r.phase==='boarding'
      if (atOrigin) {
        const t=r.phase==='waiting'?r.elapsed-stopTime:r.phase==='boarding'?r.elapsed+3.3:-10
        if(t<0.12) sit(exit,r,seat,1)
        else follow(exit,t,a,[[0.12,seat,axisZ+0.63],[0.5,seat,axisZ],
          [1.49,door,axisZ],[3.39,door,-2.85],[4.45,door-1.83*s,-1.51],[7.5,door-2.1*s,1.44]])
        if(t<7.08) {
          follow(enter,t,a,[[3.21,door+s*0.9,-3.08],[3.76,door,-3.6],[5.31,door,axisZ],
            [6.72,seat,axisZ],[7.08,seat,axisZ+0.63]])
        } else sit(enter,r,seat,1)
      } else {
        exit.hide()
        if (r.phase==='leaving'||r.phase==='return') {
          const t=r.elapsed+(r.phase==='return'?5.41:0)
          follow(enter,t,b,[[0,seat,axisZ+0.6],[0.32,seat,axisZ],
            [1.58,door,axisZ],[3.43,door,-2.84],[4.86,door+1.21*s,-0.67],[9.03,door+6.57*s,0.88]])
        } else sit(enter,r,seat,1)
      }
    }
  }
}
