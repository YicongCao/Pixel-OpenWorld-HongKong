import { interchange } from './hzmbBay'
import * as T from 'three'
import type { Art } from './art'
import { portKit, type Watch } from './hzmbKit'
import { portIsland } from './hzmbIsland'
import { passengerHall } from './hzmbHall'
import { portRoads } from './hzmbRoads'
import { portTraffic } from './hzmbTraffic'
import { portLife } from './hzmbLife'

// The approach through T1 can prepare the static port in small steps.
// Loading a save directly at the stop still needs a complete first frame.
export function* portStages(scene:T.Object3D,art:Art){
  const kit=portKit(scene)
  kit.world.visible=false
  portIsland(kit)
  yield
  const hall=passengerHall(kit)
  yield
  portRoads(kit)
  yield
  interchange(kit)
  yield
  const traffic=portTraffic(kit)
  yield
  const life=portLife(kit,art)
  return (p:Watch,yaw:number,time:number,hour:number,rain:number|boolean,follow:boolean)=>{
    const f=kit.update(p,yaw,time,hour,rain,follow)
    if(!f)return 0
    hall(f)
    traffic(f)
    return life(f)
  }
}

export function hzmbPort(scene:T.Object3D,art:Art,stages=portStages(scene,art)){
  let next=stages.next()
  while(!next.done)next=stages.next()
  return next.value
}
