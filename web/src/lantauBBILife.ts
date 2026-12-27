import * as T from 'three'
import { Module } from './art'
import { actor } from './actor'
import { bbiAt, bbiAxis, bbiEast, bbiEnds, bbiFloor, bbiRamps,
  bbiWest, type BbiNode } from './lantauBBILayout'
import { bar, cream, gold, half, ink, iron, pearl, pi, rail, sides, silver, steel, type BbiCamera,
  type BbiKit } from './lantauBBIKit'
import { clamp, gap, type Point } from './road'

const west=(u:number,v:number)=>bbiAt(bbiWest,u,v)
const east=(u:number,v:number)=>bbiAt(bbiEast,u,v)
const period=(time:number,duration:number)=>((time%duration)+duration)%duration
type Job={row:number,height:number,delay:number,returning:boolean,bag:number,night:boolean}
type Motion=BbiNode & {facing:number,distance:number,stair:boolean,walking:boolean,active:boolean}
type Stop=BbiNode & {hold?:number}

// A transfer party approaches from the far end of a platform. Each party
// uses its own side of the corridor and waits off the scheduled bus queue.
const points:Stop[]=[
  {...east(-12.847,-2.123),hold:.366},
  east(-14.356,-2.61),east(-15.656,-3.34),east(-17.895,-5.513),
  east(-18.847,-8.199),east(-19.784,-10.631),
  ...bbiRamps[0],...bbiEnds,bbiRamps[1][1],bbiRamps[1][0],
  west(15.66,-6.111),west(15.401,-3.611),west(13.951,-2.749),
  west(11.418,-2.543),west(9.111,-2.427),{...west(7.511,-2.862),hold:.473},
]
const transfers:Job[]=[
  {row:3,height:1.663,delay:0,returning:false,bag:2,night:true},
  {row:0,height:1.735,delay:1.86,returning:false,bag:-1,night:false},
  {row:2,height:1.807,delay:23.42,returning:false,bag:3,night:false},
  {row:1,height:1.697,delay:44.57,returning:false,bag:-1,night:true},
  {row:0,height:1.742,delay:59.13,returning:false,bag:0,night:false},
  {row:2,height:1.77,delay:4.353,returning:true,bag:4,night:false},
  {row:1,height:1.703,delay:6.116,returning:true,bag:-1,night:true},
  {row:3,height:1.65,delay:24.66,returning:true,bag:-1,night:false},
  {row:2,height:1.838,delay:46.32,returning:true,bag:1,night:true},
  {row:0,height:1.722,delay:68.135,returning:true,bag:2,night:false},
]

function path(returning:boolean){
  const n=points.length
  const route=points.map((p,i)=>{
    const a=points[Math.max(i-1,0)],b=points[Math.min(n-1,i+1)]
    // Keep the two sides parallel on both stairs and throughout the
    // narrow corridor. The wider platform permits only a small offset.
    const direction=i===6||i===7?bbiEast.yaw+pi:i===8||i===9?bbiAxis.yaw:
      i===10||i===11?bbiWest.yaw+pi:Math.atan2(a.z-b.z,b.x-a.x)
    const offset=(i>=6&&i<=11?.449:.368)*(returning?-1:1)
    return {...p,x:p.x+Math.sin(direction)*offset,z:p.z+Math.cos(direction)*offset}
  })
  if(returning)route.reverse()
  const legs=route.slice(1).map((b,i)=>{
    const a=route[i]
    const dz=b.z-a.z,dx=b.x-a.x,dy=b.y-a.y
    const length=Math.hypot(dx,dy,dz),stair=Math.abs(dy)>.1
    const duration=length/(stair?.981:1.306)
    return {a,b,dx,dy,dz,length,stair,duration,facing:Math.atan2(-dz,dx)}
  })
  const start=route[0].hold??0,end=route.at(-1)!.hold??0
  const duration=legs.reduce((sum,leg)=>sum+leg.duration,0)+start+end
  return (time:number):Motion=>{
    // Finish outside the middle-door release strip. Never teleport from
    // one platform to the opposite surface while the actor is visible.
    const clock=period(time,duration+12.42)
    let t=clock-start,distance=0
    for(const leg of legs){
      if(t<leg.duration||leg===legs.at(-1)){
        const {a,dx,dz,dy,facing,stair}=leg
        const u=clamp(t/leg.duration)
        return {x:a.x+dx*u,z:a.z+dz*u,y:a.y+dy*u,distance:distance+u*leg.length,
          facing,stair,walking:u>0&&u<1,active:clock<duration}
      }
      t-=leg.duration
      distance+=leg.length
    }
    throw new Error('empty BBI transfer')
  }
}
const toResort=path(false),toCity=path(true)
export const bbiTravellers=transfers.map(job=>(time:number,hour:number)=>{
  const pose=(job.returning?toCity:toResort)(time-job.delay)
  return {...pose,active:pose.active&&(job.night||hour>=5.36&&hour<23.41)}
})

const luggage=['#bc6e3d','#298777','#b55047','#3d6588','#85647f']
function caseModel(parent:T.Group,id:number,folded=false) {
  const m=new Module()
  const tone=luggage[id%luggage.length]
  m.box(tone,0,.381,0,.303,.623,.446)
  m.box('#6c4e42',.071,.381,0,.032,.626,.463)
  for(let i=-1;i<=1;i++){
    m.box(tone,-.145,.381,.127*i,.039,.497,.037)
    m.box(tone,.144,.381,.126*i,.044,.502,.046)
  }
  m.box(ink,0,.686,0,.107,.074,.213)
  m.box(pearl,.069,.514,.232,.106,.162,.015)
  for(const s of sides){
    m.pipe(iron,0,.086,s*.186,.129,.054,half)
    if(!folded)m.box(silver,.082,.843,.084*s,.028,.357,.029)
  }
  if(!folded)m.box(ink,.084,1.004,0,.044,.078,.217)
  const parked=east(-2.4,-4.275)
  return m.finish(parent,'BBI · case',parked.x,parked.z)
}

const still:[BbiNode,number,number,boolean][]=[
  [east(-9.943,-4.643),3,1.707,true],[east(-4.413,-4.641),2,1.79,true],
  [east(.865,-4.645),0,1.686,true],[east(6.555,-4.886),1,1.763,true],
  [east(-8.594,-1.469),1,1.665,false],[east(8.897,-1.538),3,1.612,false],
  [east(6.814,-1.681),0,1.779,false],[east(-23.766,-8.103),2,1.741,true],
  [west(-14.492,-4.984),2,1.729,true],[west(-9.803,-4.976),0,1.688,true],
  [west(-4.779,-4.984),1,1.593,true],[west(4.437,-4.991),3,1.646,true],
  [west(-8.148,-1.164),3,1.72,false],[west(9.829,-1.418),1,1.716,false],
  [west(-13.47,-1.663),0,1.74,false],[west(-11.728,-1.169),2,1.825,false],
]
const coat='#3e5b6d'
function porterGear(k:BbiKit){
  // Two maintenance trolleys and folded wet-weather equipment by the
  // service cabinet, outside the covered route and lift landing.
  const m=new Module()
  const x=8.861,v=-6.844
  m.box(steel,x,.471,v,1.005,.106,.558)
  for(const s of sides){
    m.pipe(ink,x+.378*s,.341,v+.261,.219,.078,half)
    m.pipe(ink,x+.378*s,.341,v-.261,.219,.078,half)
    m.box(rail,x-.411,.877,v+s*.237,.054,.733,.058,0,0,.158)
  }
  m.box(iron,x-.487,1.231,v,.065,.091,.539)
  m.box(gold,x+.136,.711,v,.515,.424,.489)
  m.box(cream,x+.136,.899,v,.492,.087,.463)
  for(const s of sides){
    bar(m,coat,[x-.136,.577,v+.161*s],[x-.243,1.554,v+.163*s],.071,.071,true)
    m.box(rail,x-.212,1.192,v+.175*s,.126,.187,.136)
  }
  k.place(m,bbiWest,'service trolley')
}

export function bbiLife(k:BbiKit){
  const root=new T.Group()
  root.name='BBI · travellers'
  k.root.add(root)
  porterGear(k)
  const move=transfers.map((job,i)=>{
    const draw=actor(root,k.art,job.row,job.height)
    draw.hide()
    return {draw,i,bag:job.bag>=0?caseModel(root,job.bag):null}
  })
  const waiting=still.map(([p,row,h,sit],i)=>{
    const draw=actor(root,k.art,row,h)
    draw.hide()
    const q=i<8?bbiEast:bbiWest,dir=i%3===1?-1:1
    const bag=[0,1,3,4,6,7,9,11,12].includes(i)?caseModel(root,i,true):null
    if(bag){
      const u=sit?.413:-.471,v=sit?.491:.124
      bag.position.set(p.x+Math.cos(q.yaw)*u+Math.sin(q.yaw)*v,bbiFloor,
        p.z-Math.sin(q.yaw)*u+Math.cos(q.yaw)*v)
      bag.rotation.y=q.yaw+half
    }
    return {p,dir,sit,q,draw,i,bag}
  })
  return (p:BbiCamera,yaw:number,time:number,hour:number,rain:number,follow:boolean,low:boolean)=>{
    const far=gap(p,bbiEnds[0])>174
    root.visible=!far
    if(far)return 0
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const y=p.y??bbiFloor
    function seen(b:Point,floor:number){
      const dx=b.x-p.x,dz=b.z-p.z
      const depth=dx*s+dz*c,side=dx*c-dz*s
      if(follow&&Math.abs(y-floor)<1.51&&Math.abs(side)<.69&&depth>-.5&&depth<2.66)return false
      if(floor<bbiFloor-.13&&!low)return false
      if(floor>=bbiFloor-.021&&low)return false
      if(follow)return depth<17&&depth> -46&&Math.abs(side)<21-depth*.49
      return depth<6&&depth> -101&&Math.abs(side)<11-1.594*depth
    }
    let count=0
    for(const {p:x,sit,draw,bag,i,dir,q} of waiting){
      const idle=i%3===1&&hour<5||i%3===2&&hour>23||!sit&&rain>.67&&i%2===1
      const visible=!low&&!idle&&seen(x,bbiFloor)
      if(bag)bag.visible=visible
      if(!visible){draw.hide();continue}
      const check=Math.cos(.175*time+i*1.382)>.884?-dir:dir
      draw(x.x,x.z,check*Math.cos(yaw-q.yaw)>0?'right':'left',0,false,
        sit?(i<4?.739:.767):.242,yaw,sit)
      count++
    }
    for(const {i,draw,bag} of move){
      const a=bbiTravellers[i](time,hour)
      const visible=a.active&&seen(a,a.y)
      if(bag)bag.visible=visible
      if(!visible){draw.hide();continue}
      const right=Math.cos(a.facing-yaw)>0
      draw(a.x,a.z,right?'right':'left',a.distance,a.walking,a.y+.026,yaw,false,!a.stair)
      if(bag){
        const x=a.stair?-.337:-.506,z=a.stair?.259:.195
        const c=Math.cos(a.facing),s=Math.sin(a.facing)
        bag.position.set(a.x+x*c+z*s,a.y+(a.stair?.342:.042),a.z-x*s+z*c)
        bag.rotation.set(0,a.facing,a.stair?0:-.113,'YXZ')
      }
      count++
    }
    return count
  }
}
