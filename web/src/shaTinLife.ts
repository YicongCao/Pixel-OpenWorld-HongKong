import * as T from 'three'
import { Module, type Art } from './art'
import {actor} from './actor'
import {stream} from './islandLife'
import {shaTinAxis} from './shaTinLayout'
import {local,type Point} from './road'
import {lekSpine} from './shaRiverLayout'

// The tidal basin is shallow in this cutaway. Boats turn before the bridge
// rather than passing through the lowered bridge deck.
function scull(scene:T.Object3D,colour:string,lane:number) {
  const boat=new Module(),pairs=[-1,1]
  const hull=new T.SphereGeometry(.5,16,6)
  boat.add(hull,colour,0,0,0,.812,.484,8.311)
  boat.add(hull,'#f9ebc9',0,.121,0,.683,.307,7.918)
  for(const s of pairs){
    boat.box('#34505b',0,.247,s*1.241,.467,.095,1.409)
    boat.box('#949fa1',0,.378,s*1.286,1.573,.067,.067)
    boat.box('#85aaa6',s*.432,.061,-2.933,.057,.033,3.568,0,s*.146)
    for(let i=0;i<7;i++){
      const d=.675+i*.566
      boat.box('#92bdba',s*(.36+d*.243),-.008,-3.07-d,.098-i*.008,.013,.514,0,-s*.24)
    }
  }
  const root=boat.finish(scene,'Sha Tin · double scull')
  const rowers=pairs.map(s=>{
    const athlete=new Module()
    athlete.add(hull,colour,0,.36,0,.408,.711,.316)
    athlete.add(hull,'#d69966',0,.821,0,.293,.336,.301)
    athlete.pipe('#edd5b9',0,.939,0,.337,.122)
    athlete.box('#eee4df',0,.91,-.143,.291,.039,.22)
    for(const side of pairs)athlete.box('#be8866',side*.178,.389,-.25,.095,.101,.572,-.341)
    const torso=athlete.finish(root,'Rowing crew',0,s*1.241)
    torso.position.y=.353
    const blades=pairs.map(side=>{
      const paddle=new Module()
      paddle.box('#363f4d',side*.413,0,0,2.593,.052,.051)
      paddle.box(colour,side*1.88,0,0,.632,.051,.151)
      paddle.box('#fffbeb',side*1.633,.002,0,.08,.054,.155)
      const pivot=paddle.finish(root,'Oarlock',side*.743,s*1.286)
      pivot.position.y=.432
      return {pivot,side}
    })
    return {torso,blades}
  })
  return (t:number,enabled:boolean)=>{
    root.visible=enabled
    if(!enabled)return
    const a=t*.241+lane*.675,stroke=t*3.77+lane*.6
    const side=lane?1:-1
    const x=195.93+Math.sin(a)*4.012,z=13.48+side*(18.49-10.27*Math.cos(a))
    root.position.set(x,-.872+.028*Math.sin(stroke),z)
    root.rotation.y=Math.atan2(4.012*Math.cos(a),side*10.27*Math.sin(a))
    for(const {torso,blades} of rowers){
      torso.rotation.x=.371*Math.sin(stroke)
      for(const {pivot,side} of blades){
        pivot.rotation.y=.575*side*Math.sin(stroke)
        pivot.rotation.z=side*(-.156-.095*Math.cos(stroke))
      }
    }
  }
}

function craftTables(root:T.Object3D,art:Art) {
  const shade=new Module(),colours=['#b55943','#376d68','#d0924d']
  const people=colours.map((c,i)=>{
    const x=101.4+i*4.355,z=5.676
    shade.box(c,x,7.067,z,3.379,.923,1.188)
    shade.box('#e5ccb1',x,7.548,z,3.464,.091,1.227)
    for(const s of [-1,1]){
      shade.pipe('#948576',x+s*1.538,8.468,z,.064,2.12)
      shade.box(c,x,9.367,z+.411*s,3.851,.133,.971,s*.438)
      shade.box('#ebd0ad',x,9.141,z+.82*s,3.857,.167,.077)
    }
    for(let j=-4;j<=4;j++) {
      const dx=x+j*.337,base=7.636+Math.abs(j%3)*.061
      shade.pipe(j%2?'#b38763':'#fcf1d6',dx,base,z+.231,.24,.221+Math.abs(j%3)*.112)
      shade.pipe('#8c6c4e',dx,base+.098+Math.abs(j%3)*.054,z+.231,.219,.022)
    }
    return {x,z,host:actor(root,art,i,1.65),guest:actor(root,art,(i+2)%4,1.541)}
  })
  const canopy=shade.finish(root,'Sha Tin · pottery tables')
  return (t:number,yaw:number,active:boolean)=>{
    canopy.visible=active
    for(const [i,{x,z,host,guest}] of people.entries()){
      if(!active){ host.hide();guest.hide();continue }
      const a=t*.47+i*2.69
      host(x+.18*Math.cos(a),z-.952,'left',0,false,6.6,yaw)
      guest(x+.993*Math.sin(a),z+.971,Math.cos(a)>0?'right':'left',t*.568,Math.abs(Math.cos(a))>.55,6.6,yaw)
    }
  }
}

export function shaTinLife(root:T.Object3D,world:T.Object3D,art:Art) {
  const bridge=(u:number,v:number,y=.22)=>({...local(shaTinAxis,u,v),y})
  const runners=stream(world,art,'Sha Tin · bridge crossing',
    lekSpine,9,1)
  const opposite=stream(world,art,'Sha Tin · bridge return',
    lekSpine,7,-1)
  const shelter=stream(world,art,'Sha Tin · arcade',[
    bridge(2.8,4.106,6.6),bridge(27,4.371,6.6),bridge(41.26,4.89,6.6)],11,1)
  const stalls=craftTables(root,art)
  const boats=[scull(root,'#b83332',0),scull(root,'#ffbe37',1)]
  return (t:number,yaw:number,hour:number,day:number,rain:boolean,viewer:Point)=>{
    const weekend=day%7>=5,active=!rain&&hour>=7&&hour<19,open=hour>=10&&hour<19
    const fair=weekend && open && !rain
    stalls(t,yaw-shaTinAxis.yaw,fair)
    boats[0](t,active)
    boats[1](t,active&&weekend)
    const count=hour<6||hour>22?1:rain?2:weekend?8:5
    const footfall=runners(t*1.04,count,rain,yaw,false,0,viewer)+opposite(t*1.09,count-1,rain,yaw,true,0,viewer)
    const arcade=shelter(t,open?rain?11:weekend?9:6:2,false,yaw,true,4.9)
    return footfall+arcade+(fair?6:0)+(active?weekend?4:2:0)
  }
}
