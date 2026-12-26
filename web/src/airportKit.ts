import * as T from 'three'
import { Module, label, paint, print, repeated, seeded } from './art'
import { gap } from './road'
import type { AirNode } from './airportLayout'

// Local geometry throughout. The operating floor and each raised span have
// independent clips so a roof never doubles as an invisible walking surface.
export type Frame={x:number,y:number,z:number,angle:number}
type Rule=(f:Frame)=>boolean
export const pi=Math.PI,sides=[-1,1]
export const shell='#dbded7',light='!#fff2c9',steel='#96a3a7',dark='#2c414c',navy='#142f55'
export const aqua='#037e8b',amber='#ffcd4a',warm='#bb9260'
export const pane=new T.MeshPhongMaterial({color:'#a1d6df',transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide})
pane.forceSinglePass=true
export const glass='#356071'
export const ink=(a:string,b='',bg=navy,fg='#fff8db',w=474)=>print(label(a,b,fg,bg,w))
export const p=(x:number,y:number,z:number):AirNode=>({x,y,z})
export const sign=(m:Module,face:T.Material,u:number,y:number,v:number,w:number,h:number,yaw=0)=>{
  m.box('#213544',u,y,v,w+.084,h+.094,.147,0,yaw)
  m.panel(face,u+.083*Math.sin(yaw),y,v+.083*Math.cos(yaw),w,h,0,yaw)
}
export function bar(m:Module,a:AirNode,b:AirNode,color:string|T.Material,w:number,h=w) {
  const d=gap(a,b),dy=b.y-a.y
  m.box(color,(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5,Math.hypot(d,dy)+.009,h,w,
    0,Math.atan2(a.z-b.z,b.x-a.x),Math.atan2(dy,d))
}

function terrazzo(){
  const rnd=seeded(3192)
  return paint(192,192,c=>{
    c.fillStyle='#d8d1bf';c.fillRect(0,0,192,192)
    for(let i=0;i<9294;i++){
      c.fillStyle=['#a78e701f','#ffffff29','#3a484619'][Math.floor(rnd()*3)]
      c.fillRect(Math.floor(rnd()*192),Math.floor(rnd()*192),1+(i%2),1)
    }
    for(let u=0;u<192;u+=48) {
      c.fillStyle='#918d8261'
      c.fillRect(0,u,192,1);c.fillRect(u,0,1,192)
      c.fillStyle='#fff7ef70'
      c.fillRect(0,u+1,192,1);c.fillRect(u+1,0,1,192)
    }
  })
}

export function airportKit(parent:T.Group){
  const cells:{obj:T.Group,rule:Rule,box:T.Box3}[]=[]
  const root=new T.Group()
  parent.add(root)
  const tile=terrazzo()
  function deck(m:Module,u:number,y:number,v:number,w:number,d:number,color='#f5fbff',depth=.64) {
    m.box('#999b93',u,y-.031-depth/2,v,w,depth,d)
    const map=repeated(tile,w/5.4,d/5.4)
    m.panel(new T.MeshLambertMaterial({map,color}),u,y-.011,v,w,d,-pi/2)
  }
  function place(m:Module,name:string,rule:Rule=()=>true,x=0,z=0,yaw=0){
    const obj=m.finish(root,'AIR · '+name,x,z,yaw)
    cells.push({obj,rule,box:new T.Box3().setFromObject(obj)})
    return obj
  }
  const foot=new T.Vector3()
  function show(f:Frame){
    foot.set(f.x,f.y,f.z)
    for(const {obj,box,rule} of cells)obj.visible=box.distanceToPoint(foot)<69&&rule(f)
  }
  return {place,deck,show}
}
export type AirportKit=ReturnType<typeof airportKit>
