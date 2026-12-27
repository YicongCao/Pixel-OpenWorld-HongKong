import * as T from 'three'
import { Module, label, print } from './art'
import type { Point } from './road'
import { portLocal, portOrigin } from './hzmbLayout'

export const steel='#697e8a',edge='#c1ced0',pearl='#eeece2',ivory='#dedfd5',ink='#2b3947'
export const night='#162c40',teal='#216671',blue='#1c4478',pale='#8fa8af',stone='#a69e94'
export const amber='#e99027',yellow='#ffcb27',danger='#ca382a',lamp='!#ffecb4'
export const pi=Math.PI,half=pi/2,sides=[-1,1]
export type XYZ=[number,number,number]
export type Paint=T.Material|string
export type Watch=Point & {y?:number}
export type Frame={x:number,y:number,z:number,angle:number,time:number,hour:number,rain:number,
  follow:boolean,dark:number}
export const sign=(cn:string,en='',background=blue,fg=pearl,width=456)=>print(label(cn,en,fg,background,width))
export const bar=(m:Module,tone:Paint,a:XYZ,b:XYZ,w=.12,h=w,pipe=false)=>{
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const len=Math.hypot(x,y,z),u=(a[0]+b[0])*.5,v=(a[2]+b[2])*.5,r=(a[1]+b[1])*.5
  const yaw=Math.atan2(-z,x),roll=Math.atan2(y,Math.hypot(x,z))
  if(pipe)m.add(rod,tone,u,r,v,w,len,w,0,yaw,roll-half)
  else m.box(tone,u,r,v,len+.009,h,w,0,yaw,roll)
}
const rod=new T.CylinderGeometry(.5,.5,1,8)
export function placard(m:Module,face:T.Material,x:number,y:number,z:number,w:number,h:number,yaw=0,
  frame:Paint=ink,both=false){
  m.box(frame,x,y,z,w+.089,h+.089,.142,0,yaw)
  for(const s of both?sides:[1])m.panel(face,x+.077*Math.sin(yaw)*s,y,z+.077*Math.cos(yaw)*s,w,h,0,yaw+(s===-1?pi:0))
}

type Cut='never'|'view'|'overhead'
type Cell={group:T.Group,bounds:T.Box3,radius:number,cut:Cut,casts:T.Object3D[],visible?:(f:Frame)=>boolean}
export function portKit(parent:T.Object3D) {
  const world=new T.Group()
  world.name='A21 · Hong Kong Port'
  world.position.set(portOrigin.x,0,portOrigin.z)
  world.rotation.y=portOrigin.yaw
  parent.add(world)
  const cells:Cell[]=[]
  function place(m:Module,name:string,radius=274,cut:Cut='view',visible?:(f:Frame)=>boolean) {
    const group=m.finish(world,'HZMB · '+name)
    // In local coordinates so an object at the far end of a long angled
    // island is not selected by a large, empty corner in the world bounds.
    const bounds=new T.Box3()
    for(const mesh of group.children)if(mesh instanceof T.InstancedMesh){
      mesh.computeBoundingBox()
      if(mesh.boundingBox)bounds.union(mesh.boundingBox)
    }
    cells.push({group,bounds,radius,cut,visible,casts:group.children.filter(o=>o.castShadow)})
    return group
  }

  function update(p:Watch,yaw:number,time:number,hour:number,rain:number|boolean,follow:boolean):Frame | null{
    const {x,z}=portLocal(p),y=p.y??.22
    world.visible=x> -834&&x<1028&&z> -899&&z<915
    if(!world.visible)return null
    const dark=Math.min(1,Math.max(0,(hour-17.64)/1.48,(6.91-hour)/1.39))
    const f={x,z,y,time,hour,rain:Number(rain),dark,angle:yaw-portOrigin.yaw,follow}
    const ca=Math.cos(f.angle),sa=Math.sin(f.angle)
    const iu=1/(Math.abs(sa)<.00001?.00001:sa),iv=1/(Math.abs(ca)<.00001?.00001:ca)
    for(const {group,bounds:{min:a,max:b},radius,cut,visible,casts} of cells){
      group.visible=false
      const dx=Math.max(0,a.x-x,x-b.x),dz=Math.max(0,a.z-z,z-b.z),r2=dx*dx+dz*dz
      if(r2>radius*radius||visible&&!visible(f))continue
      const du=(a.x+b.x)*.5-x,dv=(a.z+b.z)*.5-z
      const w=(b.x-a.x)*.5,d=(b.z-a.z)*.5
      const depth=du*sa+dv*ca,extent=Math.abs(sa)*w+Math.abs(ca)*d
      const side=Math.abs(du*ca-dv*sa)-Math.abs(ca)*w-Math.abs(sa)*d
      if(f.follow){
        if(side>24-.46*Math.min(19,depth+extent)||depth-extent>37||depth+extent< -83)continue
        if(cut!=='never'&&r2<53*53&&b.y>y+.41){
          const halfWidth=cut==='overhead'?6.58:2.37
          const ex=.15+Math.abs(ca)*halfWidth,ez=.15+Math.abs(sa)*halfWidth
          const xmin=(a.x-x-ex)*iu,xmax=(b.x-x+ex)*iu
          const zmin=(a.z-z-ez)*iv,zmax=(b.z-z+ez)*iv
          const start=Math.max(.05,Math.min(xmin,xmax),Math.min(zmin,zmax),(a.y-y-4.47)/.85)
          const end=Math.min(43,Math.max(xmin,xmax),Math.max(zmin,zmax),(b.y-y-.06)/.394)
          if(end>start)continue
        }
      }else if(depth-extent>9||side>19+1.75*Math.max(0,extent-depth))continue
      group.visible=true
      for(const mesh of casts)mesh.castShadow=r2<43*43
    }
    return f
  }
  return {place,world,update}
}
export type PortKit=ReturnType<typeof portKit>
