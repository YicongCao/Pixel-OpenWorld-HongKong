import { nightfall } from './solar.ts'
import * as T from 'three'
import { Module, seeded, type Art } from './art'
import { gap, local, type Point } from './road'
import { beam, iron, pi, sides } from './lantauLinkKit'
import { palm } from './resortKit'
import { berms, cutFaces } from './pennyBayGround'
import { pennyLake } from './pennyBayLake'
import { pennyRail } from './pennyBayRail'
import { resortPoint } from './resortDriveLayout'
import { lakeTrail, pennyWays, plantingGrade, roadside, shorelineGap } from './pennyBayLayout'

type Cue=(clock:number,hour:number,wet:boolean,yaw:number)=>void
type Build=(m:Module)=>void|Cue
const canopy=new T.IcosahedronGeometry(.5)
const greens=['#365f45','#638547','#407350','#526c3d','#78994a','#497861']
function centre(ring:number[][]){
  const x=ring.map(a=>a[0]),z=ring.map(a=>a[1])
  return {x:(Math.max(...x)+Math.min(...x))/2,z:(Math.max(...z)+Math.min(...z))/2}
}
function utility(m:Module){
  for(const path of pennyWays('services')){
    const p=centre(path),[[x,z],[u,v],a]=path
    const yaw=Math.atan2(z-v,u-x),l=Math.hypot(x-u,v-z),d=Math.hypot(u-a[0],v-a[1])
    const anchor={x:p.x,z:p.z+3.5,yaw}
    m.box('#d7ccb3',p.x,1.112,anchor.z,l,4.244,d,0,yaw)
    for(const s of sides){
      const q=local(anchor,0,d*s*.25)
      m.box('#588584',q.x,3.56,q.z,l+.67,.226,d*.55,.193*s,yaw)
      for(let b=-l/2+1;b<l*.5-.8;b+=1.524){
        const r=local(anchor,b,s*d*.5)
        m.box(iron,r.x,2.367,r.z,1.191,.79,.094,0,yaw)
      }
    }
  }
}
function row(m:Module,start:number,end:number){
  const random=seeded(start)
  for(let s=start;s<end;s+=3.185){
    const p=resortPoint(s),{x,z}=local(p,0,-10.416)
    if(roadside(x,z).d<10.1||shorelineGap(x,z)<2)continue
    const color=greens[Math.floor(random()*greens.length)],y=plantingGrade(x,z)
    const garden=s<866||s>8113
    m.add(canopy,color,x,y+.447,z,3.89,1.858,2.8,.141,p.yaw)
    if(garden&&random()<.65){
      for(let j=0;j<6;j++){
        const v=local(p,random()*2.82-1.41,-10.157-random()*.66)
        m.add(canopy,j%3?'#d76b5a':'#dbb559',v.x,y+1.198,v.z,.638,.419,.518,.312,j)
      }
    }
    if(random()>.477)continue
    const q=local(p,0,-14.372)
    if(roadside(q.x,q.z).d<13.376||shorelineGap(q.x,q.z)<3.5||Math.abs(shorelineGap(q.x,q.z,lakeTrail))<2.14)continue
    const h=3.51+random()*4.3,top=plantingGrade(q.x,q.z)+h
    if(garden&&random()>.52){
      palm(m,q.x,q.z,h+1.669)
      m.pipe('#90795a',q.x,-.49,q.z,.49,1.24)
      continue
    }
    m.pipe('#735840',q.x,top*.5-1,q.z,.29,top+2.1)
    for(let j=0;j<4;j++){
      const t=j*pi*.5,r=j?1.29:0
      m.add(canopy,j?color:'#739246',q.x+r*Math.cos(t),top-j*.644,q.z+r*Math.sin(t),4.743,3.672,4.391,.18,t)
    }
  }
}

function grove(m:Module,ring:number[][],id:number){
  const r=seeded(671+id),{x,z}=centre(ring),station=pennyWays('station')[0]
  const w=Math.max(...ring.map(([a])=>a))-x,d=Math.max(...ring.map(([,b])=>b))-z
  for(let i=0;i<Math.min(1402,w*d*.184);i++){
    const a=x+(r()-.5)*2*w,b=z+(r()-.5)*2*d
    if(a> -2027||b>6082||b>5876&&b<5938&&a> -2414)continue
    if(shorelineGap(a,b,ring)>0||roadside(a,b).d<19||shorelineGap(a,b)<4||
       Math.abs(shorelineGap(a,b,lakeTrail))<7||shorelineGap(a,b,station)<3)continue
    const h=plantingGrade(a,b),width=4.533+6.18*r()
    m.add(canopy,greens[Math.floor(6*r())],a,h+1.16,b,width,width*1.279,width,.158,r()*pi)
    m.add(canopy,greens[Math.floor(6*r())],a+1.932,h+2.063,b-1.291,width*.86,width*1.083,width*.91,.083,r()*pi)
  }
}
function plant(m:Module){
  const perimeter=pennyWays('station')[0]
  const slab=new T.ShapeGeometry(new T.Shape(perimeter.map(([x,z])=>new T.Vector2(x,-z))))
  m.add(slab,'#8b928b',0,-.17,0,1,1,1,-pi/2)
  for(const [i,[x,z]] of perimeter.entries()){
    const [a,b]=perimeter[(i+1)%perimeter.length]
    beam(m,'#89948a',{x,y:.568,z},{x:a,y:.568,z:b},.368,1.685)
    beam(m,'#385853',{x,y:1.415,z},{x:a,y:1.415,z:b},.404,.161)
  }
  const window=new T.MeshBasicMaterial(),beacon=new T.MeshBasicMaterial()
  for(const [i,ring] of pennyWays('halls').entries()){
    const yaw=.411,anchor={...centre(ring),yaw}
    const units=ring.map(([x,z])=>(x-anchor.x)*Math.cos(yaw)-(z-anchor.z)*Math.sin(yaw))
    const w=Math.max(...units)-Math.min(...units),d=[10.9,14.8,10.24][i],h=[10.38,6.417,5.264][i]
    // Irregular plan retained at the base. The main roof spans the three bays.
    const body=new T.ExtrudeGeometry(new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z))),{depth:h+.68,bevelEnabled:false})
    m.add(body,i?'#a5b4b3':'#bfcac3',0,-.68,0,1,1,1,-pi/2)
    const band=(ink:string|T.Material,u:number,y:number,v:number,l:number,t:number,b:number,angle=0)=>{
      const q=local(anchor,u,v+(i===0?2.03:0))
      m.box(ink,q.x,y,q.z,l,t,b,angle,yaw)
    }
    for(const side of sides){
      band('#cdd2ca',0,h+.314,d*side*.25,w+.59,.221,d*.53,.106*side)
      band('#647e7e',0,h-.216,d*side*.5,w+.631,.544,.33)
      const n=Math.ceil(w/3.93)
      for(let j=0;j<n;j++){
        const x=(j+.5-n/2)*w/n
        band('#506771',x,h-2.26,d*side*.5,w/n-.39,1.94,.32)
        band(window,x,h-2.01,(d*.5+.17)*side,w/n-.42,.354,.091)
        band('#e5dac2',x+w/n/2,h*.5,d*side*.5,.159,h,.37)
        band('#a2b5ae',x,h+.436,d*side*.25,.122,.114,d*.54,.106*side)
      }
    }
    if(!i)for(const u of [-18.514,0,18.514]){
      band('#7d8990',u,h+.684,0,12.471,1.52,5.134)
      band('#d5ddd3',u,h+1.511,0,12.831,.191,5.491)
      for(let j=0;j<9;j++)band(iron,u-5.403+j*1.329,h+1.627,0,.713,.098,4.411)
      band('#95a4a8',u,2.4,6.18,8.663,5.572,2.66)
      band('#59716e',u,5.14,6.41,8.939,.51,2.812)
    }
  }
  for(const ring of pennyWays('stacks')){
    const {x,z}=centre(ring)
    m.pipe('#c5ceca',x,16.35,z,2.512,33.929)
    for(const h of [5.41,14.884,23.126,31.44])m.pipe('#778889',x,h,z,2.73,.324)
    m.pipe('#747e7c',x,33.225,z,2.538,.324)
    m.pipe(iron,x,33.399,z,2.196,.055)
    m.pipe('#8c9997',x,30.062,z,3.46,.177)
    for(let j=0;j<8;j++){
      const t=j*pi/4
      m.pipe('#acb8b2',x+1.59*Math.cos(t),30.37,z+1.59*Math.sin(t),.09,.72)
    }
    m.pipe(beacon,x+1.241,33.509,z,.31,.316)
  }
  for(const ring of pennyWays('tanks')){
    const {x,z}=centre(ring),w=Math.max(...ring.map(([a])=>a-x))*2
    m.pipe('#d0cdb9',x,2.53,z,w,6.41)
    for(const y of [.441,5.613])m.pipe('#657a79',x,y,z,w+.14,.294)
  }
  const lit=new T.Color('#ffdc94')
  return (time:number,hour:number)=>{
    const dusk=nightfall(hour)
    window.color.set('#73979f').lerp(lit,dusk)
    beacon.color.setRGB(.6+dusk*(.14+.74*Math.max(0,Math.cos(time*3.64))),.064,.027)
  }
}

export function pennyBay(scene:T.Object3D,art:Art){
  const root=new T.Group()
  root.name='R8 · Penny’s Bay'
  scene.add(root)
  const cells:{name:string,at:Point,range:number,build:Build,cut:boolean,group?:T.Group,box?:T.Box3,cue?:Cue}[]=[]
  function add(name:string,at:Point,range:number,build:Build,cut=false){
    cells.push({name,at,range,build,cut})
  }
  for(const [i,ring] of pennyWays('wood').entries())add('Broadleaf · '+i,centre(ring),i===0?532:375,m=>grove(m,ring,i))
  add('Magic Road · verges',{x:-2136,z:5720},359,berms)
  add('Highway · cuttings',{x:-2476,z:5966},585,cutFaces)
  add('Resort line',{x:-2214,z:5926},495,pennyRail)
  add('Pumping station',{x:-2646,z:6048},386,utility)
  add('Lake banks',{x:-2130,z:5812},409,m=>pennyLake(m,art))
  add('Power station',{x:-2020,z:5646},548,plant)
  for(const [a,b] of [[675,1022],[1137,1430],[7540,7844],[7947,8372]]){
    for(let s=a;s<b;s+=39){
      const end=Math.min(b,s+39)
      add('Magic Road · '+s,local(resortPoint((s+end)/2),0,-13),206,m=>row(m,s,end),true)
    }
  }
  const here=new T.Vector3(),ray=new T.Ray(),point=new T.Vector3()
  return (p:Point&{y?:number},yaw:number,clock:number,hour:number,rain:number|boolean,follow=false)=>{
    root.visible=p.x> -3230&&p.x< -1700&&p.z>5110&&p.z<6500
    if(!root.visible)return
    here.set(p.x,p.y??.22,p.z)
    ray.origin.copy(here)
    ray.direction.set(Math.sin(yaw),.4663,Math.cos(yaw)).normalize()
    for(const cell of cells){
      const d=gap(cell.at,p)
      if(!cell.group){
        if(d>cell.range+38)continue
        const m=new Module(),cue=cell.build(m)
        if(cue)cell.cue=cue
        cell.group=m.finish(root,'R8 · '+cell.name)
        cell.group.traverse(o=>o.castShadow=false)
        if(cell.cut)cell.box=new T.Box3().setFromObject(cell.group).expandByVector(new T.Vector3(6.1,3.4,6.1))
      }
      cell.group.visible=d<cell.range
      if(follow&&cell.box&&d<63&&ray.intersectBox(cell.box,point)&&point.distanceTo(here)<36)cell.group.visible=false
      if(cell.group.visible)cell.cue?.(clock,hour,!!rain,yaw)
    }
  }
}
