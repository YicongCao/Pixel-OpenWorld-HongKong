import type {TramTrip} from './tramRide'
import { nightfall } from './solar.ts'
import * as T from 'three'
import { type Art, Module } from './art'
import { actor } from './actor'
import { gap, type Point } from './road'
import { tramCar } from './wanTramCar'
import { tramRiders, tramStops, wanTramState } from './wanTramLayout'
import { permanentWay, platforms } from './wanTramStreet'

function umbrella(parent:T.Group,ink:string) {
  const m=new Module()
  m.pipe('#414552',0,1.55,0,.026,1.111)
  m.add(new T.CylinderGeometry(.125,.471,.205,8),ink,0,1.946,0,1,1,1)
  m.add(new T.ConeGeometry(.126,.055,8),'#eee4c9',0,2.074,0,1,1,1)
  m.pipe('#eee4c9',0,1.841,0,.892,.026)
  return m.finish(parent,'Tram · umbrella')
}

export function wanTram(scene:T.Object3D,art:Art){
  const root=new T.Group()
  root.name='Tram · Johnston Road'
  scene.add(root)
  const lights=new T.MeshBasicMaterial(),daylight=new T.Color('#eee3c9'),warm=new T.Color('#ffd486')
  const ways=[...permanentWay(root),...platforms(root,tramStops,lights)]
    .map(g=>({g,bounds:new T.Box3().setFromObject(g)}))
  const east=tramCar(root,art,-1,lights), west=tramCar(root,art,1,lights)
  const moving=new T.Group()
  moving.name='Tram · passengers'
  root.add(moving)
  const commuters=tramRiders(0).map((_,i)=>actor(moving,art,i%4,i%2?1.64:1.738))
  const umbrellas=[umbrella(moving,'#435c9b'),umbrella(moving,'#d9644e')]
  const up=new T.Vector3(0,1,0),here=new T.Vector3(),ray=new T.Ray(),foot=new T.Ray()

  return (p:Point & {y?:number},yaw:number,time:number,hour:number,rain:boolean,day:number,ride?:TramTrip|null)=>{
    root.visible=p.x>1020&&p.x<1210&&p.z<187&&p.z> -248
    if(!root.visible)return 0
    here.set(p.x,1.48+(p.y??.22),p.z)
    ray.set(here,ray.direction.set(Math.sin(yaw),.49,Math.cos(yaw)).normalize())
    foot.set(foot.origin.copy(here).addScaledVector(up,-1.146),ray.direction)
    for(const {g,bounds} of ways){
      g.visible=bounds.distanceToPoint(here)<58 &&
        !(g.name.startsWith('Tram · gantry')&&ray.intersectsBox(bounds))&&
        !(g.name.includes('island canopy')&&(foot.intersectsBox(bounds)||ride&&bounds.distanceToPoint(here)<9))
    }
    const dusk=nightfall(hour)
    lights.color.copy(daylight).lerp(warm,dusk).multiplyScalar(.75+dusk*1.27)
    const state=wanTramState(time)
    const section=ride&&ride.step!=='wait'&&ride.step!=='seat'
    let n=east(state.east,yaw,gap(state.east,p)<59,!!section&&ride.from<3)
      +west(state.west,yaw,gap(state.west,p)<59,!!section&&ride.from>=3)
    umbrellas.forEach(o=>o.visible=false)
    tramRiders(time,state).forEach((r,i)=>{
      const person=commuters[i]
      if(gap(p,r)>54){person.hide();return}
      person.shift((r.row+day)%4)
      person(r.x,r.z,Math.cos(yaw-r.heading)<0?'left':'right',r.walk,r.moving,r.y,yaw,false,r.y<.23)
      if(rain&&r.umbrella>.01){
        const obj=umbrellas[i%2]
        obj.visible=true
        obj.position.set(r.x,r.y,r.z)
        obj.scale.set(r.umbrella,1,r.umbrella)
      }
      n++
    })
    return n
  }
}
