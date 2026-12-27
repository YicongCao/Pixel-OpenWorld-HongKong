import { nightfall } from './solar.ts'
import * as T from 'three'
import { Module, seeded, type Art } from './art'
import { local, type Point } from './road'
import { flyoverAt } from './flyoverLayout'

export const pi=Math.PI, sides=[-1,1], waterY=-4
export const centre=5.49
export const iron='#374754', concrete='#bac0b8', stone='#888e8c', bright='#ecdfca', brass='#c19156'
export type Ink=string|T.Material
export type Position=Point&{y:number}
export type Shot={p:Point,time:number,hour:number,dusk:number,rain:boolean,yaw:number,follow:boolean}
export function mark(s:number,offset=0,dy=0):Position{
  const pose=flyoverAt(s)
  return {...local(pose,0,centre+offset),y:pose.y+dy}
}
const strand=new T.CylinderGeometry(.5,.5,1,8)
export function beam(m:Module,c:Ink,a:Position,b:Position,w:number,h=w,round=false){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,r=Math.hypot(dx,dz)
  const len=Math.hypot(r,dy)+.024, yaw=Math.atan2(-dz,dx),slope=Math.atan2(dy,r)
  const x=a.x+dx/2,y=a.y+dy/2,z=a.z+dz/2
  if(round)m.add(strand,c,x,y,z,w,len,w,0,yaw,slope-pi/2)
  else m.box(c,x,y,z,len,h,w,0,yaw,slope)
}

export function linkKit(scene:T.Object3D,art:Art,
    active:(p:Point)=>boolean=p=>p.x< -2150&&p.x> -4000&&p.z>2240&&p.z<6130){
  const root=new T.Group()
  root.name='Lantau Link · 青嶼幹線'
  scene.add(root)
  const random=seeded(7302)
  const lamps=new T.MeshBasicMaterial()
  const white=new T.Color('#e3ded2'),amber=new T.Color('#ffbc64')
  const red=new T.MeshBasicMaterial({color:'#ca4438'})
  const cells:{g:T.Group,box:T.Box3,range:number}[]=[]
  const cues:((f:Shot)=>void)[]=[]
  function place(m:Module,title:string,range=820,pose?:Position&{yaw:number}){
    const obj=m.finish(root,'Link · '+title,pose?.x,pose?.z,pose?.yaw)
    obj.position.y=pose?.y??0
    // Over the channel the shadow rig follows the bus. Only the near
    // kerb sets cast on the carriageway, not kilometres of distant cables.
    if(range>300)obj.traverse(o=>o.castShadow=false)
    cells.push({g:obj,box:new T.Box3().setFromObject(obj),range})
    return obj
  }
  const animate=(f:(f:Shot)=>void)=>cues.push(f)
  const here=new T.Vector3()
  function update(p:Point,yaw:number,clock:number,hour:number,rain:boolean,follow=false) {
    root.visible=active(p)
    if(!root.visible)return
    here.set(p.x,22,p.z)
    for(const {g,box,range} of cells)g.visible=box.distanceToPoint(here)<range
    const dusk=nightfall(hour)
    lamps.color.copy(white).lerp(amber,dusk).multiplyScalar(.7+1.28*dusk)
    red.color.setRGB(.57+.52*Math.pow(Math.max(0,Math.cos(clock*2.41)),6),.048,.035)
    const f={p,yaw,time:clock,hour,dusk,rain,follow}
    for(const cue of cues)cue(f)
  }
  return {art,root,random,place,animate,update,lamps,red}
}
export type LinkKit=ReturnType<typeof linkKit>
