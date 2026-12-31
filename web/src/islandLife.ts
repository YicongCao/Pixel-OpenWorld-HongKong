import * as T from 'three'
import { actor } from './actor'
import { type Art, Module } from './art'
import { crossStops } from './crossHarbourLayout'
import { cabWalk, cenWalk, wacWalk, wacApproach, platforms, pier7, terrace, islandRamps, type IslandNode } from './islandLayout'
import { gap, local } from './road'

const {euclideanModulo:mod,lerp,smoothstep}=T.MathUtils
const canopy=new T.ConeGeometry(.61,.304,9)
const colours=['#b64647','#4b6079','#488e87','#dbb06b']
const getY=(n:IslandNode)=>n.y??.22

// Arc length is shared by stride, the queue at a landing and the return
// trip. A stream stays in its own lane on both stair flights and decks.
export function stream(scene:T.Object3D,art:Art,name:string,points:IslandNode[],count:number,side:number) {
  const origin=points[Math.floor(points.length/2)]
  const root=new T.Group()
  root.name=['Island','people',origin.x,origin.z,name].join(' · ')
  root.position.set(origin.x,0,origin.z)
  scene.add(root)
  const distance=[0],yaw:number[]=[]
  for(let i=1;i<points.length;i++) {
    const a=points[i-1],b=points[i]
    distance.push(distance[i-1]+Math.hypot(gap(a,b),getY(b)-getY(a)))
    yaw.push(Math.atan2(a.z-b.z,b.x-a.x))
  }
  const len=distance.at(-1)!
  const team=Array.from({length:count},(_,j)=>{
    const person=actor(root,art,(j+name.length)%4,1.579+.059*(j%4))
    person.mesh.name=name
    const prop=new Module()
    prop.add(canopy,colours[j%4],0,1.943,0,1,1,1)
    prop.pipe('#4e5360',.093,1.507,0,.024,.701)
    return {person,umbrella:prop.finish(root,'umbrella')}
  })
  return (time:number,active:number,rain:boolean,view:number,inbound=false,pause=0,viewer?:IslandNode)=>{
    const speed=1.21, duration=len/speed+pause, delay=len*.58/speed
    let visible=0
    for(const [j,{person,umbrella}] of team.entries()) {
      const t=mod(time+(j+.67)*(duration+4)/count,duration+4)
      if(t>duration||j>=active) {
        person.hide()
        umbrella.visible=false
        continue
      }
      const meters=(Math.min(t,delay)+Math.max(0,t-delay-pause))*speed
      const d=inbound?len-meters:meters
      const i=Math.max(1,distance.findIndex(v=>v>=d))
      const a=points[i-1],b=points[i],u=(d-distance[i-1])/(distance[i]-distance[i-1])
      const p={x:lerp(a.x,b.x,u),z:lerp(a.z,b.z,u),yaw:yaw[i-1]}
      // Ease the lateral offset through corners, particularly into the
      // covered stair where the exhibition and bus flows diverge.
      const edge=side*(.49+(j%2)*.491)*(.4+.6*smoothstep(Math.min(d-distance[i-1],distance[i]-d),0,2))
      const q=local(p,0,edge)
      const y=lerp(getY(a),getY(b),u)
      const x=q.x-origin.x,z=q.z-origin.z
      const personal=viewer?smoothstep(gap(q,viewer),.76,1.43):1
      const opacity=smoothstep(Math.min(d,len-d),0,1.2)*personal
      const forward=Math.cos(view-p.yaw)*(inbound?-1:1)>0
      person.mesh.material.opacity=opacity
      person(x,z,forward?'right':'left',meters,t<delay||t>delay+pause,y,view,false,opacity>.5)
      umbrella.visible=rain&&y<.3&&opacity>.55
      if(umbrella.visible)umbrella.position.set(x,y,z)
      visible+=+(opacity>.5)
    }
    return visible
  }
}

function ferryQueue(scene:T.Object3D,art:Art) {
  const root=new T.Group(),p=crossStops[3]
  root.name=['Island','people',p.x,p.z,'Pier waiting area'].join(' · ')
  root.position.set(p.x,0,p.z)
  root.rotation.y=p.yaw
  scene.add(root)
  const line=Array.from({length:9},(_,i)=>{
    const person=actor(root,art,(1+i)%4,1.611+.055*(i%4))
    person.mesh.name='Central · waiting for ferry'
    return person
  })
  return (time:number,late:boolean,rush:boolean,yaw:number)=>{
    const count=late?2:rush?9:6
    let n=0
    for(const [i,person] of line.entries()) {
      // Parties wait under the canopy, then advance in a short wave.
      const t=mod(time-i*.362,22), progress=smoothstep(t,11,19)
      if(i>=count||t>=19) {person.hide();continue}
      const x=lerp(-1.533+i*1.085,13.6+i*.392,progress)
      const z=-9.243-i%2*1.661
      const opacity=smoothstep(t,0,.724)*(1-smoothstep(t,18,19))
      person.mesh.material.opacity=opacity
      person(x,z,'right',x+2,progress>0,.22,yaw-p.yaw,false,opacity>.51)
      n+=+(opacity>.51)
    }
    return n
  }
}

export function islandLife(scene:T.Object3D,art:Art) {
  const [wac,pier,mall,down]=islandRamps
  const expo=stream(scene,art,'exhibition · bridge',wacWalk.slice(0,5),17,1)
  const exit=stream(scene,art,'exhibition · kerb',
    [wacWalk[0],wacWalk[1],wac[1],wac[0],wacApproach[1],wacApproach[0],platforms[1][1]],9,-1)
  const offices=stream(scene,art,'Wan Chai · offices',wacWalk.slice(3),12,-1)
  const retail=stream(scene,art,'Causeway Bay · retail',cabWalk.slice(1),9,1)
  const pierFlow=stream(scene,art,'Central · pier',[pier7,...pier,...cenWalk.slice(0,3)],15,1)
  const bankers=stream(scene,art,'Central · offices',[...cenWalk.slice(5),down[1]],12,-1)
  const lunch=stream(scene,art,'Central · lunch',[cenWalk[6],...mall,terrace[1]],9,1)
  // Window shopping and the after-work promenade use the clear strip
  // behind the pole line. Neither stream enters a bus queue or stair.
  const frontage=(i:number,u:number,v:number)=>local(crossStops[i],u,v)
  const shopping=stream(scene,art,'Causeway Bay · windows',
    [frontage(1,-7,-6.47),frontage(1,15,-6.47),frontage(1,33,-7)],7,1)
  const lobby=stream(scene,art,'Wan Chai · lobby',
    [frontage(2,-23,-6.09),frontage(2,7,-6.09)],6,1)
  const queue=ferryQueue(scene,art)
  return (time:number,hour:number,rain:boolean,view:number,dusk:number,day=0)=>{
    const event=day%3!==2&&hour>=9&&hour<20
    const dispersal=event&&hour>=16.5
    const rush=hour>=17&&hour<20,late=hour>=22||hour<6
    const lunchTime=hour>=11.75&&hour<14
    const wave=event&&(dispersal||hour<11)
    const bridge=wave?(rain?17:12):event?7:late?1:3
    const street=wave?(rain?2:9):event?4:1
    const crowd=expo(time,bridge,rain,view,!dispersal)+exit(time,street,rain,view,!dispersal)
      +offices(time,late?1:rush?12:6,rain,view,hour<12)
      +retail(time,late?1:dusk>.5?9:6,rain,view,false,2.6)
      +pierFlow(time,rush?15:late?3:8,rain,view,rush)
      +bankers(time,rush?12:late?1:6,rain,view,hour<12)
      +lunch(time,lunchTime?9:late?0:3,rain,view,rush,lunchTime?6.2:0)
      +shopping(time,late?1:dusk>.45?7:4,rain,view,true,2.8)
      +lobby(time,late?1:rush?6:4,rain,view,hour<12,.74)
      +queue(time,late,rush,view)
    return {event,crowd}
  }
}
