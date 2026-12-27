import * as T from 'three'
import type { Game } from './journey'
import { Module,label,print,type Art } from './art'
import { ausConcourse } from './ausConcourse'
import { westKowloonHall } from './westKowloonHall'
import { elementsHall } from './elementsHall'
import { ausLift,westInterior } from './westWalkLayout'
import { gap } from './road'

function austinCar(scene:T.Group){
  const box=new Module(),metal='#8b9da3'
  box.box('#485663',0,-.076,0,2.68,.16,2.17)
  box.box('#a79472',0,-.003,0,2.42,.054,1.93)
  box.box(metal,0,1.6,1.094,2.74,3.24,.116)
  for(const s of [-1,1]){
    box.box(metal,s*1.34,1.56,0,.129,3.1,2.18)
    box.box('#d7ccb2',s*1.24,.99,0,.079,.089,1.92)
    box.box('#344555',s*1.31,1.61,-1.14,.17,3.21,.156)
  }
  box.box('#243a4c',0,3.11,-1.15,2.8,.25,.14)
  box.box('!#fff8dc',0,2.95,.88,2.46,.13,.24)
  box.box('#364149',-.88,1.46,.97,.29,.83,.09)
  for(let j=0;j<4;j++)box.box(j===1?'!#ffcc85':'#abb1ac',-.88,1.18+j*.18,.917,.104,.103,.045)
  box.panel(print(label('柯士甸','Austin','#fefaf0','#344d68')),0,2.39,1.009,1.82,.7,0,Math.PI)
  return box.finish(scene,'Austin · passenger lift',ausLift[0].x,ausLift[0].z)
}

export function westRooms(scene:T.Scene,art:Art){
  const rooms=new T.Group()
  const a=new T.Group(),b=new T.Group(),c=new T.Group()
  rooms.add(a,b,c)
  scene.add(rooms)
  const lift=austinCar(a)
  const austin=ausConcourse(a,art),rail=westKowloonHall(b,art),mall=elementsHall(c,art)
  return (g:Game,yaw:number)=>{
    const {p}=g
    rooms.visible=!g.rail&&westInterior(p)
    if(!rooms.visible)return 0
    a.visible=p.z<105
    b.visible=p.z>73&&p.z<227
    c.visible=p.z>194
    lift.visible=gap(p,ausLift[0])<1.75
    lift.position.y=p.y
    return (a.visible?austin(g,yaw):0)+(b.visible?rail(g,yaw):0)+(c.visible?mall(g,yaw):0)
  }
}
