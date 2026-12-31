import {expoReserve} from './expoLayout'
import {shoreRoad,oncoming} from './expoTraffic'
export {shoreRoad} from './expoTraffic'
import {lockhartReserve} from './lockhartLayout'
import { inLeeGallery } from './wanChaiLayout'
import * as T from 'three'
import { Module, paint, repeated, seeded, type Art } from './art'
import { crossStops } from './crossHarbourLayout'
import { gap,local, type Point, type Pose } from './road'
import { islandPaths } from './islandLayout'
import { pierFrame } from './starCentralLayout'
import { observationWheel } from './observation'
import { islandIllumination, type IslandLighting } from './islandIllumination'
import { harbourGardens } from './harbourGardens'
import { lamp } from './furniture'
import { createTaxi } from './taxi'

// Authored contour compressed around the four surveyed street sections. Land
// extends behind the walking areas, independently of the camera or road mesh.
// Recess the sea wall behind Pier 7. The old straight chord crossed the
// last 35 metres of the Star Ferry approach at both high and low water.
const quay=(u:number)=>local(pierFrame,u,-6.8)
const opening=quay(16.8)
const shore=[
  [833,-772],[840,-553],[840,-514],[814,-448],[816,-277],[808,-213],[821,-172],
  [757,-154],[739,-68],[779,-49],[817,-46],[828,34],[811,104],[763,173],
  [749,208],[745.87,257.30],[747.47,262.09],[741.06,272.69],[735.09,282.55],[680,298],[584,363],[542,384],
].map(([x,z])=>({x,z})).concat(quay(43),opening,quay(2.63),quay(-46),
  {x:485,z:508},{x:442,z:575},{x:401,z:755})

const offset=(p:Point,d:number)=>({x:p.x+d,z:p.z})
const center=(a:Point,b:Point)=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2})
const yaw=(a:Point,b:Point)=>Math.atan2(a.z-b.z,b.x-a.x)
const ivory='#d9d6c5',kerb='#878981',steel='#69777a'
const leaf=new T.IcosahedronGeometry(.5,1)

function ribbon(group:T.Group,path:Point[],left:Point[],right:Point[],y:number,mat:T.Material,repeat:number) {
  const positions:number[]=[],uv:number[]=[],ix:number[]=[]
  let t=0
  for(const [i,p] of path.entries()) {
    if(i){
      const k=i*2
      ix.push(k-2,k-1,k,k,k-1,k+1)
      t+=gap(p,path[i-1])
    }
    positions.push(left[i].x,y,left[i].z,right[i].x,y,right[i].z)
    uv.push(t/repeat,0,t/repeat,gap(left[i],right[i])/repeat)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(ix)
  geo.computeVertexNormals()
  const surface=new T.Mesh(geo,mat)
  surface.receiveShadow=true
  group.add(surface)
  return surface
}
function edge(group:T.Group,art:Art) {
  const rng=seeded(992)
  const water=new T.MeshLambertMaterial({side:T.DoubleSide,map:repeated(paint(192,192,c=>{
    c.fillStyle='#38758a'
    c.fillRect(0,0,192,192)
    for(let i=0;i<1200;i++){
      c.fillStyle=['#95d4c95b','#316676a7','#52659e67','#d9fcf754'][i%4]
      c.fillRect(rng()*192,rng()*192,rng()*18+1,1)
    }
  }),1,1)})
  const ground=new T.MeshLambertMaterial({color:'#887c6e',side:T.DoubleSide,map:repeated(art.paving,1,1)})
  const plaza=new T.MeshLambertMaterial({color:'#cbbda6',side:T.DoubleSide,map:repeated(art.paving,1,1)})
  ribbon(group,shore,shore,shore.map(p=>offset(p,533)),-.143,ground,6)
  // The raised promenade stops at the covered tunnel exit, like its railing.
  const portal=shore.findIndex(p=>p.z===-553)
  for(const bank of [shore.slice(0,portal+1),shore.slice(portal+1)])
    ribbon(group,bank,bank,bank.map(p=>offset(p,13.45)),.106,plaza,4)
  // Water stays away from the covered bore. The rest of the sea is hidden
  // by the seawall on land, and the near shore is a separate tidal plane.
  // Clip both sides. Leaving the shore-side vertices above the tunnel
  // creates a triangle through the bus as the eastern lots come into range.
  const tide=shore.map(p=>({x:p.x,z:Math.max(-528,p.z)}))
  ribbon(group,tide,tide.map(p=>({x:Math.max(318,p.x-222),z:p.z})),tide,-.724,water,17)
  const m=new Module()
  for(const [i,a] of shore.slice(0,-1).entries()){
    const b=shore[i+1],mid=center(a,b),w=gap(a,b),angle=yaw(a,b)
    if(i===portal)continue // covered exit portal
    m.box('#464e57',mid.x,-.612,mid.z,w+.24,1.6,.72,0,angle)
    if(a===opening)continue
    m.box(ivory,mid.x,1.226,mid.z,w+.146,.084,.075,0,angle)
    const n=Math.floor(w/2.3)
    for(let j=0;j<n;j++){
      const p=local({...a,yaw:angle},j*w/n,0)
      m.pipe(steel,p.x,.654,p.z,.093,1.21)
      if(j%5===2){
        m.box('#38444c',p.x-.45,-.41,p.z,.45,1.3,.5)
        m.box('!#d6ece9',p.x-2.21,-.699,p.z,.15,.01,1+rng()*3)
      }
    }
  }
  const neighbour=quay(34)
  for(const [x,z] of [[852,-197],[797,-172],[neighbour.x,neighbour.z],[485,508],[446,552]]) {
    const a=z>300?.96:1.57
    for(let j=0;j<9;j++){
      const q=local({x,z,yaw:a},0,-j*6)
      m.box('#8f989c',q.x,-.275,q.z,14.65,1.02,6.12,0,a)
      for(const side of [-1,1]){
        const p=local({...q,yaw:a},side*6,0)
        m.pipe('#506069',p.x,-.26,p.z,.56,1.66)
        if(j<7)m.pipe(ivory,p.x,1.872,p.z,.27,3.57)
      }
      if(j<7)m.box('#90a29c',q.x,3.72,q.z,14.93,.326,6.02,0,a)
    }
  }
  m.finish(group,'Island coastline · sea walls and landing stages')
  return (time:number)=>{
    water.map!.offset.set(time*.004%1,time*.013%1)
  }
}

function plant(m:Module,p:Point,seed:number,f:IslandLighting) {
  const r=seeded(seed),h=1.93+r()*1.9
  m.box('#5d605a',p.x,.19,p.z,1.57,.347,1.52)
  m.box('#4d553a',p.x,.37,p.z,1.29,.065,1.26)
  m.pipe('#644b3e',p.x,h/2,p.z,.244,h)
  for(const side of [-1,1])m.pipe('#715043',p.x+side*.49,h-.024,p.z,.146,1.75,0,-side*.73)
  for(let j=0;j<8;j++){
    const a=j*2.4,w=1.87+.42*Math.sin(a)
    m.panel(f.leaves,p.x+Math.sin(a)*1.52,h+.882+.596*Math.cos(j*3),
      p.z+Math.cos(a)*1.52,w,w*.914,-.44,a)
  }
  for(let j=0;j<16;j++){
    const a=j*2.4,d=1.42*r(),w=1.18+r()*.94
    const y=h+.142+(1.47-d)*1.29+r()*.36
    m.add(leaf,['#83a44a','#679139','#476a38','#325d49','#294c38'][Math.floor(d*3.3)],
      p.x+d*Math.cos(a),y,p.z+d*Math.sin(a),w*1.27,w*.84,w,.18,a)
  }
}

const distanceTo=(p:Point,a:Point,b:Point)=>{
  const dx=b.x-a.x,dz=b.z-a.z
  const k=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(p.x-a.x-dx*k,p.z-a.z-dz*k)
}
const beside=(p:Point,line:Point[],width:number)=>line.some((q,i)=>i&&distanceTo(p,line[i-1],q)<width)
const protectedArea=(p:Point,r:number)=>
  beside(p,shoreRoad.chain,6.35+r)||islandPaths.some(line=>beside(p,line,2.68+r))||
  crossStops.some(s=>gap(s,p)<34+r)||gap(p,{x:584,z:405})<31+r

function pavement(group:T.Group,art:Art,f:IslandLighting) {
  const {chain,at,length}=shoreRoad
  const stone=new T.MeshLambertMaterial({color:'#c4b39d',side:T.DoubleSide,map:repeated(art.paving,1,1)})
  for(const sign of [-1,1])ribbon(group,chain,chain.map(p=>local(p,0,sign*5.88)),
    chain.map(p=>local(p,0,sign*10.68)),.189,stone,4.37)
  const m=new Module()
  const rand=seeded(611)
  for(let d=1;d<length;d+=4.7){
    const base=at(d)
    for(const k of [-1,1]){
      const i=Math.round(d/4.7)
      const p=local(base,0,k*7.15), tree=local(base,0,k*9.23)
      if(!expoReserve(p)&&!protectedArea(p,.46)){
        if(i%5===(k<0?2:0)){
          const yaw=base.yaw+(k===1?Math.PI:0)
          lamp(m,p.x,yaw,p.z)
          const beam=local({...p,yaw},0,1.9)
          m.box(f.strip,beam.x,8.004,beam.z,.33,.092,.68,0,yaw)
          const patch=local(base,0,k*8.34)
          // Tight inside bends can bring a corner back over the lane.
          if([-3.38,0,3.38].every(u=>!beside(local({...patch,yaw},u,1.85),shoreRoad.chain,6.06)))
            m.panel(f.white,patch.x,.206,patch.z,6.76,3.69,-Math.PI/2,yaw)
        }
        else if(i%3){
          for(const yy of [.62,1])m.box(steel,p.x,yy,p.z,4.28,.068,.085,0,base.yaw)
          for(const s of [-1,1]){
            const pole=local({...p,yaw:base.yaw},2.06*s,0)
            m.pipe('#647277',pole.x,.57,pole.z,.096,.86)
          }
        }
      }
      if(expoReserve(tree)||protectedArea(tree,2.79))continue
      if(i%3===1||i%8===2)plant(m,tree,Math.round(rand()*1e6),f)
      else if(i%4===2){
        m.box(kerb,tree.x,.443,tree.z,3.54,.52,.87,0,base.yaw)
        m.box('#577438',tree.x,.846,tree.z,3.29,.48,.77,0,base.yaw)
        for(let j=0;j<12;j++){
          const q=local({...tree,yaw:base.yaw},-1.48+j*.27,rand()*.4-.2)
          m.box(j%2?'#d45347':'#efa058',q.x,1.086+rand()*.1,q.z,.152,.158,.17)
        }
      }
    }
  }
  m.finish(group,'Island coastline · trees and lamps')
}

// Keep the documented landmarks and station approaches in island.ts clear.
// Other parcels supply the ordinary backs, lobbies and mechanical floors.
function reserved(p:Point,r:number) {
  const {x,z}=p
  return protectedArea(p,r) ||
    (x>928-r && z< -417+r) || (x>887-r && z>-118-r && z<27+r) ||
    (x>798-r && x<993+r && z>219-r && z<407+r) ||
    (x>515-r && x<565+r && z>423-r && z<485+r) ||
    (x>556-r && x<759+r && z>516-r && z<676+r) ||
    (x<852+r && z< -497+r) || Math.min(...shore.map((q,i)=>i?distanceTo(p,shore[i-1],q):9999))<r+13
}
const fronts=[
  ['#688997','#36586b','#b9cbcb','#184c65'],
  ['#b58869','#455764','#ceaf85','#8f3927'],
  ['#96a9ae','#33506a','#dfded1','#2f5461'],
  ['#b4ab9b','#556b78','#a69480','#5f4140'],
  ['#527584','#16445b','#7a97a6','#737c73'],
]
type Parcel=Pose & { width:number,depth:number,floors:number,style:number }
function bay(group:T.Group,p:Parcel,id:number,f:IslandLighting) {
  const {width:w,depth:d,floors:n,style}=p
  const m=new Module(),height=4.1+n*3.19,rand=seeded(id*9288)
  const [stone,blue,rail,awning]=fronts[style]
  const old=style%2===1,columns=Math.floor(w/3.21),size=w/columns
  m.box(stone,0,height*.5-.11,0,w,height+.46,d)
  m.box('#77736b',0,1.94,0,w+.27,4,d+.2)
  for(const side of [-1,1]){
    const facade=d*.5*side
    for(let k=0;k<n;k++){
      const y=5.59+k*3.19
      m.box(blue,0,y,facade,w-.22,old?1.83:2.91,.095)
      if(!old&&k%4===1)m.box('#89a0a3',0,y-.66,facade,w-.31,.128,.132)
      for(let j=0;j<columns;j++){
        const x=(j+.5)*size-w/2
        if(rand()<.21){
          const occupied=rand()<.38
          if(occupied||k<3)m.panel(f.office,x,y,facade+side*.079,size-.19,old?1.71:2.74,0,side>0?0:Math.PI)
          else m.box('#749598',x,y,facade,size-.18,old?1.71:2.74,.149)
        }
        if(old&&rand()<.42){
          m.box('#ddd3bd',x+.48,y-.54,facade+side*.28,.934,.62,.56)
          m.box('#615e53',x+.58,y-.53,facade+side*.57,.586,.44,.062)
        }
      }
      m.box(rail,0,y-1.44,facade,w+.164,.146,.234)
      m.box(blue,side*w*.5,y,0,.092,old?1.8:2.71,d-.72)
    }
    for(let j=0;j<columns;j++){
      const x=(j+.5)*size-w/2
      m.box(rail,x-size/2+.13,height/2+1.9,facade,old?.38:.133,height-3.81,.225)
      m.box(j%3===1?'#405861':'#254457',x,1.85,facade+side*.122,size-.29,3.46,.181)
      m.box(ivory,x-size/2,1.92,facade+side*.205,.255,3.87,.585)
      m.box(steel,x,1.77,facade+side*.247,.072,3.07,.11)
      if(old&&j%2===0){
        for(let k=0;k<11;k++)m.box('#726c5e',x,.4+k*.2,facade+side*.319,size-.38,.16,.126)
      }else{
        // Alternate lit windows with service shutters. Keep the side facing
        // the bend active even where there is only a narrow end bay.
        m.panel([f.lobby,f.display,f.samples][(id+j)%3],x,1.83,facade+side*.226,size-.32,3.09,0,side>0?0:Math.PI)
        m.panel(f.pool,x,-.124,facade+side*1.64,size*2.07,5.38,-Math.PI/2)
        m.box('#966e50',x,.68,facade+side*.32,size-.58,.9,.334)
        for(let k=0;k<4;k++)m.box(['#abc6af','#c98747','#a88b6a','#cdba9f'][k],x-.8+k*.482,1.24,facade+side*.35,.323,.35,.26)
      }
    }
    const sideX=side*(w/2+.18)
    m.box(blue,sideX,1.87,0,.15,3.48,d-.16)
    const bays=Math.ceil(d/2.83),span=d/bays
    for(let k=0;k<bays;k++){
      const z=-d/2+(k+.5)*span
      if(k%3!==0)m.panel(f.display,sideX+side*.083,1.76,z,span-.26,3.02,0,side*Math.PI/2)
      m.box(ivory,sideX,1.92,z-span/2,.53,3.87,.22)
      m.box(rail,sideX+side*.09,1.8,z,.1,3.12,.08)
      m.box('!#ffd898',sideX+side*.1,3.02,z,.096,.08,span-.25)
      if(k%3===1)for(const h of [-.25,.25])m.pipe(ivory,sideX+side*.2,1.12,z+h,.059,.76)
      else {
        m.box('#845747',sideX+side*.13,.52,z,.29,.67,span-.36)
        for(let j=0;j<3;j++)m.box(j%2?'#b67550':'#cdbc8c',sideX+side*.17,1,z+.43*(j-1),.21,.42,.31)
      }
    }
    m.box(awning,sideX+side*.48,3.62,0,1.35,.419,d-.08)
    m.box(awning,0,3.62,facade+side*.64,w+.26,.436,1.42,old?side*.18:0)
    m.box(f.strip,0,3.531,facade+side*1.357,w-.43,.083,.058)
    m.box(rail,0,height,facade,w+.192,.48,.48)
  }
  for(let j=-1;j<2;j++)m.box(rail,0,height/2,4.22*j,w+.228,height,.138)
  m.box(rail,0,height+.54,0,w*.72,1.5,d*.69)
  m.box(blue,w*.11,height+1.89,0,w*.36,1.21,d*.43)
  return m.finish(group,'Island · wall · '+p.x+' · '+p.z+' · service frontage '+id,p.x,p.z,p.yaw)
}
export function ordinaryLots() {
  const {at,length}=shoreRoad
  const lots:Parcel[]=[],rand=seeded(9241)
  for(const row of [0,1]){
    for(let u=2;u<length;u+=15+rand()*8)for(const side of [-1,1]){
      const width=14+rand()*9,depth=11.9+rand()*6
      const r=Math.hypot(width,depth)/2+1.45
      const q=at(u),p=local(q,0,side*(11+r*.68+row*31))
      if(reserved(p,r))continue
      const coastIndex=shore.findIndex(a=>a.z>=p.z)
      if(coastIndex<1)continue
      const a=shore[coastIndex-1],b=shore[coastIndex]
      if(p.x<a.x+(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+r+4)continue
      if(lots.some(l=>gap(p,l)<r+Math.hypot(l.width,l.depth)*.48))continue
      if(p.z>108 && p.z<380 && side>0)continue
      const tall=row===1||p.z>32
      lots.push({...p,width,depth,floors:Math.floor((tall?16:4)+rand()*(tall?19:12)),style:Math.floor(rand()*5),yaw:q.yaw})
    }
  }
  return lots.filter(p=>!lockhartReserve(p)&&!expoReserve(p))
}

function counterflow(group:T.Group) {
  const taxi=createTaxi()
  const cars=Array.from({length:16},(_,i)=>{
    if(i%4===3){
      const body=taxi.clone()
      group.add(body)
      return body
    }
    const van=i%3===0
    const m=new Module(),tone=['#dbdfd8','#673c2c','#20526f','#759c9a','#525b6f','#ede8ca'][i%6]
    m.box(tone,0,.649,0,4.54,.716,1.85)
    m.box('#2c4352',van?-.202:-.14,1.21,0,van?3.98:2.91,van?1.29:.74,1.74)
    if(van)m.box(tone,-.739,1.311,0,2.994,1.22,1.867)
    m.box(tone,van?-.218:-.14,van?1.949:1.58,0,van?4.032:2.891,.14,1.753)
    for(const sign of [-1,1]){
      m.box('!#fbecc2',2.28,.69,sign*.611,.067,.239,.43)
      m.box('!#b2341d',-2.284,.663,sign*.629,.086,.25,.41)
      m.box(tone,-.38,1.232,.882*sign,.111,.72,.092)
      for(const j of [-1,1]){
        m.pipe('#23252b',j*1.46,.325,sign*.854,.653,.25,Math.PI/2)
        m.pipe('#a79f91',j*1.46,.325,sign*.93,.354,.17,Math.PI/2)
      }
    }
    return m.finish(group,'Island · counterflow '+i)
  })
  return (p:Point,time:number)=>{
    for(const [i,car] of cars.entries()) {
      const q=oncoming(i,time)
      car.visible=gap(p,q)<121
      car.position.set(q.x,.01,q.z)
      car.rotation.y=q.yaw
    }
  }
}
// Reuse the same 71 sites and roof heights from the walking scene offshore.
// One batch per frontage colour group. Omit the distant shop interiors.
function offshore(lots:Parcel[],parent:T.Group){
  const group=new T.Group(),m=new Module(),lamps=new T.MeshBasicMaterial()
  const off=new T.Color('#495763'),on=new T.Color('#efba80')
  parent.add(group)
  for(const [i,p] of lots.entries()){
    const [wall,glass,edge]=fronts[p.style],h=4.1+p.floors*3.19
    const w=p.width,d=p.depth
    function box(material:string|T.Material,u:number,v:number,y:number,a:number,b:number,c:number){
      const q=local(p,u,v)
      m.box(material,q.x,y,q.z,a,b,c,0,p.yaw)
    }
    box(wall,0,0,h*.5-.11,w,h+.46,d)
    box(edge,0,0,h,w+.7,.84,d+.7)
    box(steel,w*.19,0,h+.94,w*.38,1.92,d*.42)
    for(let j=0;j<p.floors;j++){
      const y=5.32+j*3.19
      box(glass,0,0,y,w+.14,1.8,d+.14)
      if((j+i)%3===0)box(lamps,((j*5+i)%7-3)*w*.12,0,y,w*.18,1.4,d+.3)
      if(j%2===1)box(lamps,0,((j*5+i)%7-3)*d*.12,y,w+.25,1.46,d*.17)
    }
    for(let k=-2;k<=2;k++){
      box(edge,w*k*.203,0,h*.5,.29,h,d+.36)
      box(edge,0,d*k*.203,h*.5,w+.37,h,.29)
    }
  }
  m.finish(group,'Island · harbour-facing lots').traverse(o=>o.castShadow=false)
  return (night:number,show:boolean)=>{
    group.visible=show
    lamps.color.copy(off).lerp(on,night).multiplyScalar(.85+night)
  }
}

export function foreshore(parent:T.Group,art:Art) {
  const group=new T.Group()
  parent.add(group)
  const water=edge(group,art),lights=islandIllumination()
  const gardens=harbourGardens(group,art,lights)
  pavement(group,art,lights)
  const lots=ordinaryLots().map((p,i)=>({p,m:bay(group,p,i,lights)}))
  const far=offshore(lots.map(o=>o.p),group)
  const wheel=observationWheel(group)
  const taxis=counterflow(group)
  return (p:Point,time:number,angle:number,close:boolean,sailing=false,dusk=0,clock=time) => {
    group.visible=sailing||((p.x>698 || p.x>340 && p.z>-432)&&!inLeeGallery(p))
    if(!group.visible)return
    far(dusk,sailing)
    wheel(p.x,p.z,time)
    water(time)
    lights.update(dusk)
    gardens(p,angle,clock,dusk,sailing)
    taxis(p,clock)
    const c=Math.cos(angle),s=Math.sin(angle)
    for(const {p:q,m} of lots){
      const dx=q.x-p.x,dz=q.z-p.z
      m.visible=!sailing&&gap(p,q)<(close?152:99)&& (close||dx*s+dz*c<0||Math.abs(dx*c-dz*s)>25)
    }
  }
}
