import * as T from 'three'
import { Module, label, print, type Art } from './art'
import { actor } from './actor'
import { centralHall, centralStructure } from './starCentralHall'
import { centralDoor, centralHinge, pierFrame, pierUV } from './starCentralLayout'
import { clamp, gap } from './road'
import type { Node } from './network'

const iron='#363e46',green='#2c5e51',silver='#b3bbba'
const sides=[-1,1],half=Math.PI/2

// The steel frame rotates about the landward pin, not about its centre.
// Stop the sill at the yellow line on the ship's open upper doorway.
function gangway(scene:T.Group){
  const {u,v}=pierUV(centralHinge),height=centralHinge.y-centralDoor.y
  const run=gap(centralHinge,centralDoor),span=Math.hypot(run,height)
  const apron=new Module(),hoist=new Module(),plank=new Module()
  const greenLamp=new T.MeshBasicMaterial()
  const warning=print(label('警 告','WARNING','#fff3d5','#ad3028',254))
  apron.pipe(silver,u,3.545,v,.182,2.897,half)
  for(const s of sides){
    const z=v+1.554*s
    hoist.box(green,u+.158,5.174,z,.227,3.238,.226)
    hoist.pipe(silver,u+.164,6.52,z,.413,.278,half)
    hoist.box(iron,u+.179,5.653,z,.386,.97,.355)
    hoist.box('#dbaa4b',u+.396,5.87,z,.128,.19,.288)
    apron.pipe(green,u+1.881,4.317,z,.178,1.428)
    apron.pipe(iron,u+1.881,5.064,z,.292,.146)
    apron.pipe(greenLamp,u+1.881,5.247,z,.192,.261)
    apron.pipe(iron,u+1.881,5.394,z,.229,.047)
    apron.box(green,u+1.859,4.551,z+s*.543,.07,.684,1.08)
    for(const d of sides)apron.panel(warning,u+1.859+d*.043,4.551,z+s*.543,1.024,.636,0,d*half)
    plank.box(green,-span/2,-.104,1.296*s,span,.229,.088)
    for(const h of [.36,.727,1.053])plank.box(green,-span/2,h,1.277*s,span,.056,.069)
    plank.box(silver,-span/2,1.102,1.277*s,span,.068,.061)
    for(let i=0;i<5;i++)plank.pipe(green,-.1-i*(span-.2)/4,.531,1.278*s,.064,1.117)
    plank.box(s<0?'#b53836':'#dda53e',-span/2,-.058,s*.635,span,.114,1.267)
    for(let i=1;i<11;i++)plank.box('#805038',-span*i/11,.006,s*.637,.048,.026,1.264)
  }
  plank.box('#633f33',-span/2,-.044,0,span,.093,.041)
  plank.box('#dfc18c',-span+.074,.002,0,.146,.016,2.651)
  hoist.box(green,u+.157,6.699,v,.251,.299,3.627)
  hoist.box('!#fff1c7',u+.136,6.491,v,.139,.075,1.764)
  hoist.panel(print(label('出 口','EXIT','#ffffde','#256148',267)),u-.017,6.224,v,1.522,.561,0,-half)
  const portal=hoist.finish(scene,'Central Star · hoist')
  const cableMaterial=new T.MeshLambertMaterial({color:iron})
  const cableForm=new T.CylinderGeometry(.021,.021,1,6)
  const ropes=sides.map(s=>{
    const rope=new T.Mesh(cableForm,cableMaterial)
    rope.position.z=v+1.408*s
    portal.add(rope)
    return rope
  })
  apron.finish(scene,'Central Star · warning beacons')
  const ramp=plank.finish(scene,'Central Star · gangway',u,v)
  ramp.position.y=centralHinge.y
  const split=sides.map(s=>{
    const m=new Module()
    for(const h of [3.787,4.808])m.box(green,0,h,s*.784,.083,.107,1.568)
    for(let j=0;j<=8;j++)m.box(green,0,4.281,s*(j+.5)*.174,.054,.953,.043)
    return m.finish(scene,'Central Star · sliding gate',u+1.872,v)
  })
  const angle=Math.atan2(height,run)
  return {portal,set:(t:number,position:number)=>{
    const step=clamp(position)
    ramp.rotation.z=T.MathUtils.lerp(-1.24,angle,T.MathUtils.smoothstep(step,0,.82))
    const dx=.158+(span-.103)*Math.cos(ramp.rotation.z)
    const dy=6.52-centralHinge.y+(span-.103)*Math.sin(ramp.rotation.z)
    for(const rope of ropes){
      rope.position.x=u+.158-dx/2
      rope.position.y=6.52-dy/2
      rope.rotation.z=-Math.atan2(dx,dy)
      rope.scale.y=Math.hypot(dx,dy)
    }
    for(const [i,door] of split.entries())door.position.z=v+sides[i]*1.56*T.MathUtils.smoothstep(step,.82,1)
    greenLamp.color.set(step>=1?'#7df69e':step>0&&Math.cos(t*9)>0?'#ffd471':'#e5573f')
  }}
}

function travellers(scene:T.Group,art:Art){
  const group=new T.Group()
  group.name='Central Star · passengers'
  scene.add(group)
  const draw=Array.from({length:13},(_,i)=>actor(group,art,(i*3+1)%4,1.62+.043*(i%3)))
  return (u:number,v:number,view:number,time:number,hour:number,rain:boolean,open:number)=>{
    group.visible=u>-9&&u<29&&v<7&&v>-58&&hour>=6.22&&hour<23.67
    if(!group.visible)return 0
    const busy=hour>=17&&hour<20
    const count=busy?13:hour<7||hour>=22?5:rain?10:9
    let visible=0
    for(const [i,person] of draw.entries()){
      if(i>=count){person.hide();continue}
      const t=time+i*2.15,seat=i>=5&&i<=8
      let x=5.08,z=-29.355,moving=false
      if(seat){
        x=i%2?13.681:4.359
        z=-30.45+(i>6?1.026:-.585)
      }else if(i>0&&i<5){
        x=6.54+1.22*i-(.493+.183*i)*open
        z=-28.923-.514*(i%2)+.312*open
      }else if(i>8){
        // Follow the waiting hall, stopping at the far windows. The
        // station-side crowd never walks onto a raised bridge.
        const d=(t*1.03+(i-9)*5)%30
        x=d<15?11.893:12.572
        z=-23.211-Math.min(13,d,30-d)
        moving=d<13||d>17
      }
      const distance=Math.hypot(x-u,z-v)
      if(distance<1.19){person.hide();continue}
      person(x,z,Math.cos(view)*(i%2?-1:1)>0?'right':'left',t,moving,seat?4.084:3.62,view,seat)
      visible++
    }
    return visible
  }
}

// Hide only the near occluder. Its AABB is measured in pier coordinates,
// so walking round the pier or changing the orbit keeps the other side.
function sightlines(cuts:T.Group[]){
  const eye=new T.Ray(),hit=new T.Vector3()
  const boxes=cuts.map(obj=>new T.Box3().setFromObject(obj))
  return (u:number,y:number,v:number,a:number)=>{
    eye.direction.set(Math.sin(a),.531,Math.cos(a)).normalize()
    for(const [i,obj] of cuts.entries()){
      obj.visible=true
      for(const h of [1.07,1.57]){
        eye.origin.set(u,y+h,v)
        if(eye.intersectBox(boxes[i],hit)&&eye.origin.distanceToSquared(hit)<36**2){
          obj.visible=false
          break
        }
      }
    }
  }
}

export function starCentral(scene:T.Object3D,art:Art){
  const pier=new T.Group()
  pier.name='Central Star · Pier 7'
  const {clock,roof,porch}=centralStructure(pier,art)
  const hall=centralHall(pier)
  const ramp=gangway(pier)
  const crowd=travellers(pier,art)
  const cut=sightlines([clock.group,hall.arch,hall.office,hall.reader,ramp.portal,...hall.windows])
  pier.position.set(pierFrame.x,0,pierFrame.z)
  pier.rotation.y=pierFrame.yaw
  scene.add(pier)
  return (p:Node,yaw:number,time:number,hour:number,rain:boolean,open=0)=>{
    const {u,v}=pierUV(p),angle=yaw-pierFrame.yaw
    pier.visible=Math.hypot(u-8,v+19)<665
    if(!pier.visible)return 0
    const near=u>-2.11&&u<19&&v<1.49&&v> -45
    roof.visible=!near||v> -3.66
    porch.visible=!(u>-14&&u<31&&v<3.54&&v> -20)
    cut(u,p.y??.22,v,angle)
    clock.tick(hour)
    hall.update(hour,rain)
    ramp.set(time,open)
    return crowd(u,v,angle,time,hour,rain,open)
  }
}
