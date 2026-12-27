import { clamp, local, pull, waitPoint, type Point, type Pose, type Station } from './road.ts'
import { crossPaths, crossRoad, crossStops, crossVia, eastTst, roadCurve } from './crossHarbourLayout.ts'

// Only the Kowloon end of H1. Its preceding cross-harbour leg is not the
// reverse of the H2 lane. Each anchor is at the front door on the left kerb.
const west = -Math.PI/2
export const h1Stops:Station[]=[
  {id:'CTB:001475',name:'海底隧道巴士轉乘站',en:'Cross Harbour Tunnel Bus-Bus Interchange',x:-107.07,z:-550.6,yaw:2.6},
  {id:'CTB:003301',name:'星光大道',en:'Avenue of Stars',x:239.3,z:-324,yaw:west},
  {id:'CTB:001589',name:'尖東站',en:'East Tsim Sha Tsui Station',x:239.3,z:-202.96,yaw:west},
  {id:'CTB:003559',name:'香港文化中心',en:'Hong Kong Cultural Centre',x:239.3,z:-72.99,yaw:west},
]
const [north,stars,station,culture]=h1Stops
const [south,elizabeth]=crossStops
const mody:Station={id:'CTB:003887',name:'尖沙咀東',en:'East Tsim Sha Tsui, Mody Road',x:78.86,z:-453.75,yaw:-1.02}
export const nightStops:Station[]=[eastTst,mody,south,elizabeth]
const start=(p:Station)=>[local(p,-43,3),...pull(p,-1)]
const end=(p:Station)=>[...pull(p,1),local(p,40,3)]
const pose=(x:number,z:number,yaw:number)=>({x,z,yaw})
const at=(p:Pose,u:number,v:number,turn=0):Pose=>({...local(p,u,v),yaw:p.yaw+turn})
const coast=crossRoad[0]
const parallel=(p:Pose)=>at(p,0,2.9)
const reverse=(p:Pose)=>at(p,0,2.9,Math.PI)
const through=(p:Pose)=>at(p,0,-2.9)

// The northbound bus joins the outside lane of the loop by PolyU. After
// the hairpin it rises above the southbound traffic and the footbridges.
const join=282, divide=380, crest=140, descend=82
const branch=roadCurve([[at(north,30,3)],[parallel(coast[join]),12,14]])
export const northLane=[at(north,-53,3),...branch]
export const eastViaduct=roadCurve([
  [parallel(coast[divide])],[pose(-217,-621,-.53),14,15],
  [pose(-145,-587,-.38),27,29],[pose(-65,-556,-.34),27,25],
  [pose(8,-530,-.33),28,25],[pose(32,-523,-.12),8,9],
  [pose(55,-523,.03),8,8],[reverse(coast[crest]),10,12],
]).concat(coast.slice(descend,crest).reverse().map(reverse))
// Smoothed ends and a constant grade in the middle. Called for H1 only.
export function eastHeight(x:number,z:number,yaw:number) {
  if(Math.cos(yaw)<.3 || z>-420 || x<=-252 || x>=161)return 0
  const d=Math.min(x+252,161-x)
  const edge=(u:number)=>u<26?u*u/52:u-13
  return 12.2*(d<58 ? edge(d)/90 : 1-edge(Math.max(0,116-d))/90)
}

export const h1Via:Point[][]=[
  start(north),
  [...pull(north,1),...northLane.slice(1),...coast.slice(join+1,divide).map(parallel),
    ...eastViaduct,...coast.slice(0,descend).reverse().map(reverse),...pull(stars,-1)],
  [...pull(stars,1),...pull(station,-1)],
  [...pull(station,1),...pull(culture,-1)],
  end(culture),
]

// A one-way loop in the Mody Road terminus, not another stop on Salisbury
// Road. The entry and exit turn around separate ends of the platform.
const incoming=(u:number,v:number)=>at(mody,u,v,Math.PI)
const merge=182
export const modyEntry=roadCurve([
  [pose(230.5,-325,Math.PI/2)],[pose(215,-341,Math.PI),9,9],
  [pose(184,-340,-3.07)],[pose(156,-317,-2.67),13,15],
  [incoming(116,22),13,16],[incoming(-43,22)],
  [at(mody,-53.25,11.75,Math.PI/2),5.67,5.67],[at(mody,-43,1.5),5.67,5.67],
])
export const modyExit=roadCurve([
  [at(mody,30,3)],[at(mody,42,15,-Math.PI/2),6.63,6.63],
  [incoming(30,27),6.63,6.63],[incoming(-47,27)],
  [pose(34,-512,1.43),14,12],[through(coast[merge]),10,12],
])
export const nightVia:Point[][]=[
  start(eastTst),
  [...pull(eastTst,1),...modyEntry,local(mody,-12,1.5)],
  [...pull(mody,1),...modyExit,...coast.slice(merge+1,-2).map(through),...pull(south,-1)],
  crossVia[1],
  end(elizabeth),
]

type Node=Point & { y?:number }
const edge=(p:Pose,u:number,v:number,y=.22):Node=>({...local(p,u,v),y})
const aisle=(p:Pose,u=0)=>edge(p,u,-3.21)
const pavement=(z:number)=>({x:243,z})
const toNorth=edge(north,-19,-8.55), nTop=edge(north,-5.4,-8.55,6.82)
const toSouth=edge(south,-14,-8.55), sTop=edge(south,-27.6,-8.55,6.82)
export const eastRamps:[Node,Node][]=[[toNorth,nTop],[toSouth,sTop]]
export const eastBridge=[nTop,edge(north,-1.4,-8.55,6.82),edge(south,-31.6,-8.55,6.82),sTop]
export const eastPaths:Node[][]=[
  [aisle(north,-35),aisle(north,-21),aisle(north),aisle(north,25)],
  [waitPoint(north),aisle(north)],
  [aisle(north,-21),edge(north,-21,-8.55),toNorth],
  eastBridge,
  [toSouth,edge(south,-12,-8.55),aisle(south,-12),crossPaths[0][1]],
  [aisle(mody,-33),aisle(mody,-24),aisle(mody),aisle(mody,26)],
  [waitPoint(mody),aisle(mody)],
  [pavement(-355),pavement(stars.z),pavement(-295),pavement(station.z),pavement(-189.63),
    pavement(-128),pavement(culture.z),pavement(6)],
  ...h1Stops.slice(1).map(p=>[waitPoint(p),pavement(p.z)]),
]
export const eastPorts:[string,Node][]=[
  ['海隧轉乘站 · 往尖沙咀',waitPoint(north)],['星光大道站',waitPoint(stars)],
  ['尖東站 · 往天星碼頭',waitPoint(station)],['香港文化中心站',waitPoint(culture)],
  ['尖沙咀東 · 麼地道',waitPoint(mody)],
]
function uv(p:Point,s:Pose) {
  const a=p.x-s.x,b=p.z-s.z,c=Math.cos(s.yaw),d=Math.sin(s.yaw)
  return [a*c-b*d,a*d+b*c]
}
export function eastYaw(p:Node) {
  if(p.z<-519 && p.x<-49 && p.x>-140) {
    if((p.y??.22)>4 && p.z>-590 && p.z<-544)return 1.25
    if(p.z>-567)return north.yaw
  }
  if(p.x>47 && p.x<110 && p.z>-492 && p.z<-425)return mody.yaw
  if(p.x>239 && p.x<246 && p.z<-294 && p.z>-360)return west
}
const southPoles=h1Stops.slice(1).map(s=>local(s,1.72,-.52))
export const atSouthPole=(x:number,z:number)=>x<240.5&&southPoles.some(p=>Math.abs(x-p.x)<.55&&Math.abs(z-p.z)<.77)
export function eastWalkable(x:number,z:number,y=.22) {
  if(z>-50||x>246||x<-155||z<-610)return false
  if(Math.abs(y-.22)<.02) {
    if(x>239.85&&x<245.55&&z>=-357&&z<=-295)return !atSouthPole(x,z)
    for(const station of [north,mody]) {
      const [u,v]=uv({x,z},station)
      if(u<-35.5||u>26.5||v< -4.61||v>-.38)continue
      if(Math.hypot(u-1.72,v+.52)<.53)return false
      return v<=-.77||u>=-7.3&&u<=3.62
    }
  }
  return eastPaths.slice(2,5).some(path=>Math.abs((path[0].y??.22)-y)<.02&&path.some((b,i)=>{
    if(!i)return false
    const a=path[i-1],dx=b.x-a.x,dz=b.z-a.z
    const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))
    return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<1.17
  }))
}
