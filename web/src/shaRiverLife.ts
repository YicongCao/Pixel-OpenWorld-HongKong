import * as T from 'three'
import { actor } from './actor'
import { Module, type Art } from './art'
import { ease, track, type Walk } from './modyActivity'
import { parasol } from './weather'

export function riverShift(hour:number,day:number,rain:boolean){
  const school=day%7<5&&hour>=15&&hour<17.45
  const jog=!rain&&hour>=6.5&&hour<9.5
  const evening=hour>=17.33&&hour<21.6
  return {school,jog,evening,cycle:!rain&&hour>=6.5&&hour<20.25}
}

// Two pupils with different bags arrive at the riverside, wait for one
// another, then leave in the same direction. In rain stop only briefly.
export function afterClass(time:number,rain:boolean,i:number){
  const t=time%53-i*3.22,u=173.12+i*1.27
  const leave=(rain?17:24)+i*.29
  return track(t,[[0,u,7.42],[14,u,-13.24-i*.39],[leave,u,-13.24-i*.39],[leave+15.6,u,7.42]])
}

export function riversideRun(time:number,i:number){
  const t=(time+i*12)%63
  return track(t,[[0,183.44,-49],[48,183.44,68]])
}
export function eveningWalk(time:number,rain:boolean,j:number){
  const x=251.65+j*1.58,pause=rain?16:22
  return track(time%47,[[0,x,.825],[14,x,-16.32-j],[pause,x,-16.32-j],[pause+15,x,.825]])
}
export const cyclePose=(time:number)=>({u:181.087,v:time*4.27%144-72})
function bag(root:T.Group,i:number){
  const m=new Module()
  m.box(i?'#286278':'#ac403a',0,0,0,.229,.423,.313)
  m.box(i?'#7eacc1':'#eb986c',0,.128,0,.248,.14,.34)
  m.box('#e8cc88',0,-.093,.163,.154,.066,.017)
  return m.finish(root,'Sha Tin · satchel')
}
export function walker(root:T.Group,art:Art,row:number,height:number,school=false){
  const person=actor(root,art,row,height)
  const pack=school?bag(root,row%2):null
  const umbrella=parasol(row)
  root.add(umbrella)
  person.mesh.material.alphaHash=true
  person.mesh.material.alphaTest=.032
  return (p:Walk|undefined,u:number,v:number,yaw:number,rain=false,look=1)=>{
    if(pack)pack.visible=false
    umbrella.visible=false
    person.hide()
    if(!p||Math.hypot(p.u-u,p.v-v)>35)return 0
    const alpha=p.alpha*ease(Math.hypot(p.u-u,p.v-v),.59,1.22)
    if(alpha<.02)return 0
    const front=(p.move?p.du*Math.cos(yaw)-p.dv*Math.sin(yaw):look)>0?1:-1
    person.mesh.material.opacity=alpha
    person(p.u,p.v,front>0?'right':'left',p.distance,p.move,.22,yaw,false,alpha>.51)
    if(pack&&alpha>.4){
      pack.visible=true
      pack.position.set(p.u-.216*front*Math.cos(yaw),height*.507+.243,p.v+.216*front*Math.sin(yaw))
      pack.rotation.y=yaw
    }
    if(rain&&alpha>.4){
      umbrella.visible=true
      umbrella.scale.setScalar(height*.574)
      umbrella.position.set(p.u,height+.54,p.v)
    }
    return 1
  }
}

function bicycle(parent:T.Group,art:Art){
  const m=new Module()
  const tyre=new T.TorusGeometry(.288,.036,5,18)
  for(const s of [-1,1]){
    m.add(tyre,'#302c30',0,.338,s*.562,1,1,1,0,Math.PI/2)
    for(let j=0;j<4;j++)m.box('#afaba0',0,.338,s*.562,.014,.017,.531,Math.PI*j/4)
    m.box('#c97245',0,.545,s*.39,.063,.642,.059,s*.61)
    m.box('#c97245',0,.545,s*.173,.041,.538,.05,-s*.53)
  }
  m.box('#533a3a',0,.798,-.231,.182,.066,.231)
  m.box('#373e43',0,.961,.296,.487,.059,.068)
  m.box('#cf7147',0,.754,0,.064,.069,.52)
  m.pipe('#403a3b',0,.863,.296,.033,.221)
  const bike=m.finish(parent,'Sha Tin · cycleway')
  const rider=actor(parent,art,1,1.689)
  return (v:number,yaw:number,time:number,active:boolean)=>{
    const {u,v:z}=cyclePose(time)
    rider.hide()
    bike.visible=active&&Math.abs(z-v)<43
    if(!bike.visible)return 0
    bike.position.set(u,.22,z)
    rider(u,z-.131,-Math.sin(yaw)>0?'right':'left',0,false,.985,yaw,true,false)
    return 1
  }
}

export function shaRiverLife(root:T.Group,art:Art){
  const riders=bicycle(root,art)
  const runners=[walker(root,art,2,1.727),walker(root,art,0,1.665)]
  const pupils=[walker(root,art,0,1.462,true),walker(root,art,3,1.512,true)]
  const pair=[walker(root,art,2,1.673),walker(root,art,1,1.689)]
  return (u:number,v:number,yaw:number,t:number,hour:number,rain:boolean,day:number)=>{
    const {school,jog,evening,cycle}=riverShift(hour,day,rain)
    let count=riders(v,yaw,t,cycle&&Math.abs(u-181.087)<38)
    for(let j=0;j<2;j++){
      const a=evening?eveningWalk(t,rain,j):undefined
      count+=pair[j](a,u,v,yaw,rain,j?-1:1)
      count+=runners[j](jog?riversideRun(t,j):undefined,u,v,yaw)
      count+=pupils[j](school?afterClass(t,rain,j):undefined,u,v,yaw,rain,j?-1:1)
    }
    return count
  }
}
