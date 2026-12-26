import * as T from 'three'
import { type Art } from './art'
import { jordan } from './jordan'
import { jordanVisible } from './jordanLayout'
import { westKowloon } from './westKowloon'
import { westLife } from './westLife'
import { westStop } from './westLayout'
import { tour } from './transit'
import { type Game } from './journey'

export function districts(top:T.Group,art:Art) {
  const west=new T.Group(), north=new T.Group()
  top.add(west,north)
  const diners=jordan(north,art)
  westKowloon(west,art)
  const cells=west.children.map(obj=>({obj,bounds:new T.Box3().setFromObject(obj)}))
  const event=westLife(west,art)
  const index=tour.stops.findIndex(s=>s.id===westStop.id)
  const v=new T.Vector3()
  return (g:Game,yaw:number,dusk:number,radius:number,close:boolean)=>{
    const {x,y,z}=g.p
    v.set(x,y,z)
    west.visible=x<-67 && z>-150
    north.visible=x<-140 && z<-110
    for(const {obj,bounds} of cells) {
      obj.visible=bounds.distanceToPoint(v)<radius && (close || !obj.name.includes('· tunnel'))
    }
    const dt=g.clock-tour.arrivals[index], period=tour.duration
    const visitors=event(g.time,yaw,dt-Math.round(dt/period)*period,dusk)
    const staff=diners(g.time,yaw,dusk)
    for(const obj of north.children) obj.visible=jordanVisible(obj.name,x,z,yaw)
    return {...visitors,...staff}
  }
}
