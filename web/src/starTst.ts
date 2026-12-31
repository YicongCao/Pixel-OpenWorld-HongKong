import * as T from 'three'
import { paint, type Art } from './art'
import { actor } from './actor'
import type {Node} from './network'
import {nightfall} from './solar'
import {clamp,gap} from './road'
import {tstAt,tstBerth,tstUV,tstUpper} from './starTstLayout'
import {approach,headhouse,stairway} from './starTstHouse'
import {brow,landing,paidArea} from './starTstLanding'
import type {AddPart} from './starTstParts'

// Measure in each wing's own frame before the upper pier is turned to the
// berth. Never treat open space between the wings as one opaque building.
function layers(parent:T.Group){
  const parts:{g:T.Group,box:T.Box3,detail:boolean,keep:boolean}[]=[]
  const eye=new T.Ray(),hit=new T.Vector3()
  const add:AddPart=(m,name,detail=false,keep=false)=>{
    const g=m.finish(parent,'Star TST · '+name)
    const box=new T.Box3().setFromObject(g).expandByScalar(.042)
    parts.push({g,box,detail,keep})
    return g
  }
  function update(x:number,y:number,z:number,yaw:number){
    eye.direction.set(Math.sin(yaw),.526,Math.cos(yaw)).normalize()
    for(const {g,box,detail,keep} of parts){
      g.visible=!detail||Math.abs(x-box.min.x)+Math.abs(z-box.min.z)<109
      if(!g.visible||keep||y+.53>box.max.y)continue
      for(const h of [.36,1.02,1.68,2.34]){
        eye.origin.set(x,y+h,z)
        if(eye.intersectBox(box,hit)&&eye.origin.distanceToSquared(hit)<39**2){
          g.visible=false
          break
        }
      }
    }
  }
  return {add,update}
}

function visitors(root:T.Group,art:Art){
  const crowd=new T.Group()
  crowd.name='Star TST · passengers'
  root.add(crowd)
  const people=Array.from({length:14},(_,i)=>actor(crowd,art,(1+3*i)%4,1.622+.054*(i%3)))
  return (p:Node,yaw:number,time:number,open:number)=>{
    let count=0
    for(const [i,person] of people.entries()){
      let u=0,v=0,d=0,heading=1,moving=false
      const seated=i<5
      if(seated){
        u=[-8.498,-4.631,.322,4.307,8.023][i]+(i%2?.718:-.718)
        v=16.083
        heading=i%2?1:-1
      }else if(i<9){
        // The line compresses at the moving gate but doesn't walk through a
        // passenger in transit or onto a folded bridge.
        const j=i-5
        u=10.18+.45*(j%2)-.375*open
        v=9.034+1.08*j
        heading=-1
        moving=open>0&&open<1
        d=open
      }else if(i<12){
        // Keep both turns continuous instead of teleporting across the aisle.
        const phase=((time*.966+(i-9)*10.6)%32+32)%32
        d=phase
        u=-6.64+13.14*(clamp(phase/13.14)-clamp((phase-16)/13.14))
        v=14.79-2.042*(clamp((phase-13.14)/2.86)-clamp((phase-29.14)/2.86))
        heading=phase<16?1:-1
        moving=true
      }else{
        u=i===12?-14.731:-9.86
        v=i===12?14.816:15.731
        heading=i===12?1:-1
      }
      const pos=tstAt(u,v)
      if(gap(pos,p)<1.10||gap(pos,p)>60){person.hide();continue}
      const facing=heading*Math.cos(yaw-tstBerth.yaw)>0?'right':'left'
      person(pos.x,pos.z,facing,d,moving,tstUpper+(seated?.46:0),yaw,seated)
      count++
    }
    return count
  }
}

export function starTst(scene:T.Object3D,art:Art){
  const root=new T.Group(),jetty=new T.Group()
  root.name='Star TST · Kowloon Point'
  jetty.name='Star TST · Central service'
  const light=new T.MeshBasicMaterial(),day=new T.Color('#f0ecd2'),night=new T.Color('#ffd995')
  const street=layers(root),pier=layers(jetty)
  const windows=new T.MeshLambertMaterial({color:'#779993',emissive:'#ffd095'})
  const spill=new T.MeshBasicMaterial({map:paint(64,64,c=>{
    const pool=c.createRadialGradient(32,32,0,32,32,32)
    pool.addColorStop(0,'#ffcd81')
    pool.addColorStop(.46,'#ffb76375')
    pool.addColorStop(1,'#fbb56900')
    c.fillStyle=pool
    c.fillRect(0,0,64,64)
  }),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  headhouse(street.add,light,windows,spill)
  stairway(street.add)
  approach(street.add,light,spill)
  landing(pier.add,light)
  const signal=paidArea(pier.add)
  const bridge=brow(jetty,pier.add)
  const animate=visitors(root,art)
  jetty.position.set(tstBerth.x,0,tstBerth.z)
  jetty.rotation.y=tstBerth.yaw
  root.add(jetty)
  scene.add(root)
  return (p:Node,yaw:number,time:number,hour:number,rain:boolean,open=0)=>{
    root.visible=gap(p,tstBerth)<735
    if(!root.visible)return 0
    const {u,v}=tstUV(p),y=p.y??.22
    street.update(p.x,y,p.z,yaw)
    pier.update(u,y,v,yaw-tstBerth.yaw)
    const dusk=nightfall(hour)
    spill.opacity=.56*dusk
    windows.emissiveIntensity=.88*dusk
    light.color.copy(day).lerp(night,dusk).multiplyScalar(.84+dusk*1.039+Number(rain)*.14)
    bridge(open,time)
    signal(open)
    return animate(p,yaw,time,open)
  }
}
