import * as T from 'three'
import type {Game} from './journey'
import {sailing,berths} from './starSailing'
import {starSeats} from './starVesselLayout'
import {local} from './road'

export function starLens(camera:T.PerspectiveCamera,g:Game,zoom:number,orbit:number){
  const {step,seat,from}=g.sail!,boat=sailing(g.clock)
  const q=starSeats[seat],side=Math.sign(q.z),dir=from?-1:1
  const pi=Math.PI
  if(step==='seat'&&zoom===1){
    const p=local(boat,q.x+.09*dir,q.z+.23*side)
    camera.position.set(p.x,boat.y+5.07,p.z)
    const look=.47*dir*side*(boat.progress*2-1)
    camera.rotation.set(-.045,boat.yaw+(side>0?pi:0)+look-orbit*.68,0,'YXZ')
    camera.fov=Math.min(89,Math.max(64,64/camera.aspect))
    return true
  }
  const seatView=step==='seat',wait=step==='wait'
  const pier=wait?from:boat.origin
  let yaw=berths[pier].yaw+(pier?0:pi)+orbit*.42
  if(wait)yaw+=.51
  let pitch=wait?.448:.473,d=wait?46:18,lookUp=0
  if(seatView){
    // A wide tracking view off the quarter, facing the next berth.
    const age=g.clock-g.sail!.call
    const stern=from?pi:0
    const shore=T.MathUtils.smoothstep(age,70,92)
    const arrive=T.MathUtils.smoothstep(age,96,150)
    yaw=boat.yaw+stern+2.06-shore*(zoom===2?1.09:.948)-arrive*2.12+orbit*1.43
    // Ease out over open water, then come back in as the pier draws alongside.
    const reach=T.MathUtils.smoothstep(age,48,89)*(1-T.MathUtils.smoothstep(age,115,151))
    lookUp=zoom===0?2.45*reach:0
    pitch=zoom===2?.31:.162-.073*reach
    d=zoom===2?68:46+9*reach
  }
  const target=seatView?boat:wait?local(berths[from],from?3:6,from?-8:7):g.p
  const y=seatView?3.65+lookUp:g.p.y+.996
  const distance=d*Math.max(1,Math.min(1.65,1.44/camera.aspect))
  camera.position.set(target.x+Math.sin(yaw)*distance*Math.cos(pitch),
    y+distance*Math.sin(pitch),target.z+Math.cos(yaw)*distance*Math.cos(pitch))
  camera.rotation.set(-pitch,yaw,0,'YXZ')
  // Fit both ends of the ferry on a portrait phone. Widen the lens
  // without pushing the eye back through a pier or changing the seat view.
  const width=seatView&&zoom===0?Math.max(1,.67/camera.aspect):1
  camera.fov=seatView?T.MathUtils.radToDeg(2*Math.atan(Math.tan(39*pi/360)*width)):32
  return false
}
