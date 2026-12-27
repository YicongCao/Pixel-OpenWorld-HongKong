import * as T from 'three'
import {local} from './road'
import {tramVehicle,tramDue,tramLeave,type TramTrip} from './tramRide'
import {tramStops} from './wanTramLayout'

export function tramLens(camera:T.PerspectiveCamera,trip:TramTrip,time:number,zoom:number,orbit:number){
  const {step,upper,from}=trip
  const car=tramVehicle(trip,time)
  const seated=step==='seat'
  const pi=Math.PI
  if(seated&&zoom!==2){
    const u=upper?.884:.084,v=upper?.877:.814
    const p=local(car,u,v)
    const elapsed=time-tramDue(trip),left=tramLeave(trip)-time
    // Eastbound, Woo Cheong is behind the first stop. Gently turn from
    // the rearward view to the upcoming corner, without rotating the car.
    const turn=from===0?T.MathUtils.smoothstep(elapsed,17.7,25.8):1
    const aim=zoom===1?-1.135:from===3?-.43:.57-1.954*(1-turn)
    const rocking=Math.min(1,car.speed/3)*.009*Math.sin(time*6.2)
    camera.position.set(p.x,(upper?3.783:1.746)+rocking,p.z)
    camera.rotation.set(-.056+.14*(1-turn)+.026*Math.sin(left*.25),car.yaw+pi+aim-orbit*1.29,0,'YXZ')
    camera.fov=Math.min(88,Math.max(66,69/camera.aspect))
    return true
  }
  const waiting=step==='wait'
  const pose=waiting?tramStops[from]:car
  const distance=waiting?23:seated?26:14
  const azimuth=pose.yaw+pi+orbit*.285+(seated?.395:0)
  const pitch=waiting?.364:seated?.281:.123
  const target=local(pose,waiting?-2.37:0,waiting?-1.461:0)
  camera.position.set(target.x+Math.sin(azimuth)*distance*Math.cos(pitch),
    (waiting?1.25:2.21)+distance*Math.sin(pitch),target.z+Math.cos(azimuth)*distance*Math.cos(pitch))
  camera.rotation.set(-pitch,azimuth,0,'YXZ')
  camera.fov=Math.max(26,Math.min(52,39/camera.aspect))
  return false
}
