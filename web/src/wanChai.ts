import type {TramTrip} from './tramRide'
import { wanLighting } from './wanLighting'
import { wanCrowd } from './wanCrowd'
import { wanFrontages } from './wanFrontages'
import { southorn } from './southorn'
import * as T from 'three'
import { type Art } from './art'
import { wanCrossings,inLeeGallery } from './wanChaiLayout'
import { wanPaving } from './wanPaving'
import { wanBridge } from './wanBridge'
import { wanMarket } from './wanMarket'
import { wanTram } from './wanTram'
import { wanMarketCrossings } from './wanMarketLayout'
import { activeArm } from './sideStreets'
import type { Node } from './network'

export function wanChai(scene:T.Object3D,art:Art) {
  const district=new T.Group(),root=new T.Group(),solid=new T.Group()
  scene.add(district)
  district.name='Wan Chai · tram to Queen’s Road East'
  district.add(root)
  root.add(solid)
  const lamps=wanLighting(root,solid),facades=wanFrontages(solid,art)
  const sports=southorn(root,solid,art),neighbours=wanCrowd(root,art)
  const signals=wanPaving(root,solid,art),bridge=wanBridge(root,solid,art)
  const trams=wanTram(root,art),market=wanMarket(district,art)
  const forms=solid.children.map(obj=>{
    const box=new T.Box3().setFromObject(obj).expandByScalar(.225)
    const transform=obj.matrixWorld.clone().invert()
    // A world box includes the empty corner in front of a diagonal veranda.
    const localBox=new T.Box3()
    obj.traverse(o=>{
      if(!(o instanceof T.InstancedMesh))return
      o.computeBoundingBox()
      if(o.boundingBox)localBox.union(o.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(transform,o.matrixWorld)))
    })
    localBox.expandByScalar(.135)
    return {obj,box,localBox,transform,centre:box.getCenter(new T.Vector3()),half:box.getSize(new T.Vector3()).multiplyScalar(.5)}
  })
  const origin=new T.Vector3(),ray=new T.Ray(),sample=new T.Ray(),hit=new T.Vector3()
  return (p:Node,yaw:number,clock:number,hour:number,rain:boolean,day:number,crossing?:Node,ride?:TramTrip|null,windowSeat=true)=>{
    district.visible=p.x>1020&&p.x<1331&&p.z> -238&&p.z<183
    if(!district.visible)return 0
    const queenArm=crossing&&activeArm(p,crossing,wanMarketCrossings)
    const guests=market(p,yaw,clock,hour,rain,day,queenArm)
    const y=p.y??.22
    root.visible=!inLeeGallery(p)&&p.x<1220
    if(!root.visible)return guests
    lamps(hour,rain)
    facades(hour)
    signals(clock,crossing&&activeArm(p,crossing,wanCrossings))
    const u=Math.sin(yaw),v=Math.cos(yaw)
    origin.set(p.x,y+1.13,p.z)
    ray.set(origin,ray.direction.set(u,.49,v).normalize())
    for(const {obj,box,localBox,transform,centre,half} of forms){
      obj.visible=box.distanceToPoint(origin)<(ride?.step==='seat'?114:59)
      // Only a passenger at the window is already inside the street wall.
      // The chase camera still needs a clear view through the near block.
      if(!obj.visible||windowSeat&&ride?.step==='seat')continue
      if(obj.name.includes('stair canopy')&&box.distanceToPoint(origin)<9){obj.visible=false;continue}
      const x=centre.x-p.x,z=centre.z-p.z
      const side=Math.abs(x*v-z*u)-Math.abs(v)*half.x-Math.abs(u)*half.z
      const front=x*u+z*v
      if(box.max.y>y+2.74&&front>1&&front<38&&side<Math.max(3.5,10.84-front*.24)){
        obj.visible=false;continue
      }
      if(ray.intersectsBox(box)&&sample.copy(ray).applyMatrix4(transform).intersectBox(localBox,hit)){
        if(hit.applyMatrix4(obj.matrixWorld).distanceToSquared(origin)<40*40)obj.visible=false
      }
    }
    bridge(p,clock)
    return guests+neighbours(p,clock,hour,rain,day,yaw)+sports(p,clock,hour,rain,day,yaw)+trams(p,yaw,clock,hour,rain,day,ride)
  }
}
