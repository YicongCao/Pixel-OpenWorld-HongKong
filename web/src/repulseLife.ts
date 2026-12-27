import * as T from 'three'
import { actor } from './actor'
import { type Art, Module } from './art'
import { clamp, gap, local, type Point } from './road'
import { h4 } from './transit'
import { repulseWalk, repulseShore, southStops, type Node } from './southLayout'
import { parasol } from './weather'

const pole=southStops[7]
// Stay behind the kerb. The last family member stops short of the door.
const exit=[...repulseWalk.slice(1,23).reverse(),local(pole,-12,-1.8),local(pole,-2.3,-1.8)]
const level=(p:Node)=>p.y??.22
function trail(path:Node[]){
  let total=0
  const parts=path.slice(1).map((b,i)=>{
    const a=path[i],dx=b.x-a.x,dz=b.z-a.z,dy=level(b)-level(a)
    const length=Math.hypot(dx,dz,dy)
    const start=total
    total+=length
    return {a,b,start,length,dx,dz,dy}
  })
  function sample(distance:number){
    const {a,dx,dz,dy,start,length}=parts.find(p=>p.start+p.length>=distance)??parts.at(-1)!
    const t=clamp((distance-start)/length)
    return {x:a.x+dx*t,z:a.z+dz*t,y:level(a)+dy*t,dx,dz}
  }
  return {sample,total}
}
const home=trail(exit),coast=trail(repulseShore)
export function beachDeparture(clock:number,hour:number,day:number,rain:boolean,i:number){
  if(hour<6||hour>=21)return
  // A group packs up at the promenade and walks to H4 before the coach
  // pulls in. Other parties pause at the shelter, away from its door.
  const service=i<3
  const family=i%3
  const rush=hour>=16.3&&hour<19.6
  const busy=day%7>=5
  if(!service&&!rain&&!rush&&hour<9)return
  if(i>=6&&!rush&&!rain&&!busy)return
  const stop=home.total-(service?0:9.7+Math.floor(i/3)*3)-family*1.35
  const speed=1.36
  const approach=clock+h4.offset-h4.arrivals[2]
  const phase=approach-h4.duration*Math.floor((approach-40)/h4.duration)-h4.duration
  const t=service?phase+17+home.total/speed-family*1.1:
    (clock+(i<6?0:65))%132-7-family*1.38
  const end=service?phase-4-family*1.41:t-stop/speed-10
  if(t< -4||end>=0)return
  const distance=Math.min(stop,Math.max(0,t*speed))
  const pose=home.sample(distance)
  return {...pose,distance,moving:distance>0&&distance<stop,alpha:clamp(4+t)*clamp(-end),service}
}

// Beach accessories use the same camera plane as the passenger atlas.
function luggage(parent:T.Group,i:number){
  const m=new Module()
  if(i%3===1){
    m.box('#945536',0,0,0,.48,.35,.14)
    for(let j=-2;j<=2;j++)m.box(j%2?'#fff2c1':'#d98c44',j*.092,0,.077,.087,.31,.021)
    for(const x of [-.135,.135])m.box('#975032',x,.19,0,.032,.23,.047)
    m.box('#975032',0,.3,0,.3,.039,.047)
  }else if(i%3===2){
    const ring=new T.TorusGeometry(.257,.084,6,16)
    m.add(ring,'#e86348',0,0,0,1,1,1)
    for(const s of [-1,1]){
      m.box('#ffebc9',0,s*.257,0,.122,.173,.174)
      m.box('#ffebc9',s*.257,0,0,.174,.122,.174)
    }
  }else{
    m.box('#2b8185',0,0,0,.36,.5,.185)
    for(const y of [-.16,-.09,.15])m.box('#f8e2a6',0,y,.099,.362,.05,.021)
  }
  return m.finish(parent,'Repulse · beach gear')
}

export function repulseLife(scene:T.Group,art:Art){
  const visitors=new T.Group()
  visitors.name='Repulse · returning parties'
  scene.add(visitors)
  const group=Array.from({length:13},(_,i)=>{
    const height=[1.72,1.6,1.42][i%3]
    const draw=actor(visitors,art,(i*3+1)%4,height)
    draw.mesh.material.alphaHash=true
    draw.mesh.material.alphaTest=.032
    const bag=luggage(visitors,i),umbrella=parasol(i%4)
    visitors.add(umbrella)
    return {draw,height,bag,umbrella}
  })
  return (p:Point,yaw:number,clock:number,hour:number,day:number,rain:boolean)=>{
    visitors.visible=gap(p,repulseWalk[14])<140
    if(!visitors.visible)return 0
    let count=0
    for(const [i,{draw,height,bag,umbrella}] of group.entries()){
      draw.hide()
      bag.visible=umbrella.visible=false
      const s=(clock*1.14+(i-9)*32)%106
      const returning=i<9
      const q=returning?beachDeparture(clock,hour,day,rain,i):
        rain||hour<7||hour>19.8||s>coast.total?undefined:
          {...coast.sample(s),distance:s,moving:true,alpha:clamp(s)*clamp(coast.total-s)}
      if(!q)continue
      const d=gap(q,p)
      const alpha=clamp((d-.77)*2)*clamp((37-d)/4)*q.alpha
      if(alpha<.04)continue
      const front=q.dx*Math.cos(yaw)-q.dz*Math.sin(yaw)>0?1:-1
      draw.mesh.material.opacity=alpha
      draw(q.x,q.z,front>0?'right':'left',q.distance,q.moving,q.y,yaw,false,alpha>.56)
      if(alpha>.48){
        const bob=q.moving?.025*Math.cos(q.distance*5):0
        bag.visible=true
        bag.rotation.y=yaw
        bag.position.set(q.x+.218*front*Math.cos(yaw)+.12*Math.sin(yaw),q.y+height*.43+bob,
          q.z-.218*front*Math.sin(yaw)+.12*Math.cos(yaw))
        if(rain){
          umbrella.visible=true
          umbrella.scale.setScalar(height*.56)
          umbrella.position.set(q.x,q.y+height+.36+bob,q.z)
        }
      }
      count++
    }
    return count
  }
}
