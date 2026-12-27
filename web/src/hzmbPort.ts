import { interchange } from './hzmbBay'
import * as T from 'three'
import type { Art } from './art'
import { portKit, type Watch } from './hzmbKit'
import { portIsland } from './hzmbIsland'
import { passengerHall } from './hzmbHall'
import { portRoads } from './hzmbRoads'
import { portTraffic } from './hzmbTraffic'
import { portLife } from './hzmbLife'

export function hzmbPort(scene:T.Object3D,art:Art){
  const kit=portKit(scene)
  portIsland(kit)
  const hall=passengerHall(kit)
  portRoads(kit)
  interchange(kit)
  const traffic=portTraffic(kit)
  const life=portLife(kit,art)
  kit.world.visible=false
  return (p:Watch,yaw:number,time:number,hour:number,rain:number|boolean,follow:boolean)=>{
    const f=kit.update(p,yaw,time,hour,rain,follow)
    if(!f)return 0
    hall(f)
    traffic(f)
    return life(f)
  }
}
