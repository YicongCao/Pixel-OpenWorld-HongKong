import * as T from 'three'
import type { Art } from './art'
import type { Point } from './road'
import { airportAxis, airA, airLocal } from './airportLayout'
import { airportKit } from './airportKit'
import { airportStation } from './airportStation'
import { apron } from './airportApron'
import { envelope } from './airportEnvelope'
import { travellers } from './airportLife'
import { feederTime } from './airportTraffic'
import { vehicles } from './airportVehicles'
import { terminal } from './airportTerminal'

export function airport(scene:T.Object3D,art:Art) {
  const world=new T.Group()
  world.name='AIR · passenger terminal'
  const kit=airportKit(world)
  const trains=airportStation(world,kit,art)
  const planes=apron(world,art)
  const traffic=vehicles(world)
  const people=travellers(world,art)
  terminal(kit,art)
  envelope(kit,art)
  world.position.set(airA.x,0,airA.z)
  world.rotation.y=airportAxis.yaw
  world.visible=false
  scene.add(world)
  return (p:Point & {y?:number},yaw:number,time=0,hour=13,_rain=false,_day=0,clock=time)=>{
    world.visible=p.z>10350&&p.z<10670&&p.x> -2720&&p.x< -2320
    if(!world.visible)return 0
    const {u:x,v:z}=airLocal(p)
    const f={x,z,y:p.y??.22,angle:yaw-airportAxis.yaw}
    kit.show(f)
    trains(f,time,hour)
    planes(f,time)
    const feeder=feederTime(clock)
    traffic(f,time,feeder)
    return people(f,time,hour,feeder)
  }
}
