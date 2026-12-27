import archive from '../../data/blocks/tst-canton-demo/sightseeing.json' with {type:'json'}
import { repulseBay } from './repulseLayout.ts'
import { roadCurve } from './crossHarbourLayout.ts'
import { clamp, gap, local, pull, waitPoint, type Point, type Pose, type Station } from './road.ts'

export type Node=Point & {y?:number}
const pi=Math.PI
const pt=(x:number,z:number)=>({x,z})
const pose=(x:number,z:number,yaw:number):Pose=>({x,z,yaw})
const offset=(p:Pose,u:number,v=0,yaw=p.yaw):Pose=>({...local(p,u,v),yaw})
const station=(id:keyof typeof archive.stations,p:Pose):Station=>{
  const {name,en}=archive.stations[id]
  return {id:'CTB:'+id,name:name.split(',')[0],en:en.split(',')[0],...p}
}

// Same-direction shared bays are literally the same objects. The southbound
// Deep Water Bay and Repulse Bay stops differ from their return platforms.
export const ocpA=pt(2523.62,178.51)
const ocean=station('002225',pose(2570.57,191.23,-.14))
const deep=station('002201',pose(2818.71,-442.09,.668))
const repulse=station('002252',pose(3161.99,-724.42,1.181))
const plaza=station('002378',pose(4170.41,-1214.91,.632-pi))
const village=station('002281',pose(4254.89,-1379.89,0))
const gaol=station('002305',pose(4447.52,-1564.39,pi))
const police=station('002275',offset(village,27.75,11.8,pi))
const westRepulse=station('002241',offset(repulse,-14.26,11.8,repulse.yaw-pi))
const westDeep=station('002197',offset(deep,-89.53,11.8,deep.yaw-pi))
export const h3Stops=[ocean,deep,repulse,plaza,village,gaol,police]
export const h4Stops=[police,plaza,westRepulse,westDeep,ocean]
export const southStops=[...h3Stops,westRepulse,westDeep]

// Y is a staged longitudinal profile, never HKPD. Hills return to zero
// before the tangent zone of every stop on both carriageways.
function rise(t:number) { const f=clamp(t);return f*f*(3-2*f) }
function hill(x:number,c:number,w:number) { return rise(1-Math.abs(x-c)/w) }
export function southHeight(x:number,z:number,_yaw:number) {
  if(x<2690&&z>113)return 0
  return 6.4*hill(z,-186,141)*rise((x-2570)/90)+7.4*hill(x,2994,128)
    +13.2*hill(x,3667,322)+5.4*hill(x,3946,132)
}

// Trunk sections use one centre line. H4 takes the opposing lane, with its
// own stop offsets and its own Ocean Park terminal approach. Return loops
// are one-way, including the Stanley Plaza turnaround and prison forecourt.
const mid=(s:Station,u:number)=>offset(s,u,5.9)
const reverse=(p:Pose)=>({...p,yaw:p.yaw+pi})
type Knot=Pose|[number,number,number,number?,number?]
const arc=(p:Pose,out=8.59,enter=8.59):Knot=>[p.x,p.z,p.yaw,out,enter]
function curve(...knots:Knot[]){
  return roadCurve(knots.map(k=>Array.isArray(k)?[pose(k[0],k[1],k[2]),k[3],k[4]]:[k]))
}
const oceanMerge=pose(2668,6,.86)
const outbound=curve(mid(ocean,40),[2650,197,.11],[2706,149,.86],[2754,103,1.38],
  [2744,68,2.61,18,16],[2678,62,-3.08],[2621,70,3.06],[2582,43,1.614,24,16],
  [2607,19,.02,15,16],[2641,18,.15],oceanMerge)
const inbound=curve(reverse(oceanMerge),[2627,38,-2.72],[2535,73,-2.54],[2462,149,-2.2],
  [2411,246,-1.96],[2417,286,-.446,19,20],[2463.2,292.3,.2],[2491.4,266.2,1.295,14.6,13.1],
  [2493.6,214.2,1.256],arc(mid(ocean,-43),16,14.3))
const valley=curve(oceanMerge,[2695,-31,.77],[2719,-65,1.55],[2725,-130,1.42],
  [2731,-166,1.623],[2715,-207,1.58],[2732,-255,.97],[2749.8,-289.5,1.64,19.1,14.2],
  [2715.3,-328.5,2.098,23,18.5],arc(reverse(mid(westDeep,40)),11.4,10.9))
const bays=curve(mid(deep,40),[2909,-447,-.65,28,20],[2952,-391,-.87],
  [3010,-371,.01],[3052,-380,.52],[3117,-439,.37],[3174,-454,.43],
  [3213,-495,1.126],[3228,-550,1.887],[3190.6,-598.2,2.743,24,21.3],
  [3145.2,-644,1.845,41,14.3],arc(reverse(mid(westRepulse,40)),9.9,9.3))
const through=(u:number)=>offset(plaza,-u,31.2,.632)
const cape=curve(mid(repulse,40),[3219,-805,1.61,17,20],[3199,-878,1.56],
  [3231,-907,-.11,22,14],[3305,-897,.026],[3370,-919,.6],[3429,-953,-.44],
  [3476,-898,-.74],[3585,-855,.004],[3641,-886,.735],[3730,-960,.373],
  [3869,-991,.286],[3923,-1005,-.17],[3989,-950,-.287],[4098,-940,.07],
  [4154,-951,.39],[4216,-993,.185],[4251,-993,.136],[4315,-1028,1.381,25,17],
  [4292,-1063,2.664],[4245,-1090,3.067],[4160,-1109,pi],[4122,-1087,-2.12],
  [4069,-1034,-3.105,35,14],[4040,-1069,1.703],[4058,-1147,.93],through(-84))
const towardVillage=curve(through(84),[4220.5,-1323.1,2.469,14.2,13.6],
  [4191.4,-1348.3,1.76,11.5,16.9],arc(mid(village,-43),15.2,12.1))
const prisonHill=curve(reverse(mid(police,-43)),[4371,-1434.9,1.464,26,32],
  [4376.2,-1523.4,1.745],arc(reverse(mid(gaol,40)),25.7,23))
const centralDeep=curve(reverse(mid(westDeep,40)),mid(deep,40))
const centralRepulse=curve(reverse(mid(westRepulse,40)),mid(repulse,40))
const plazaRoad=curve(through(-84),through(84))
const villageRoad=curve(mid(village,-43),reverse(mid(police,-43)))
const prisonStreet=curve(mid(gaol,-43),mid(gaol,40))
const oceanRoad=curve(mid(ocean,-43),mid(ocean,40))
const bayRoad=curve(mid(plaza,-43),mid(plaza,40))
const lane=(a:Pose[],back=false)=>back?a.slice().reverse().map(p=>offset(p,0,2.9,p.yaw+pi)):
  a.map(p=>offset(p,0,-2.9))
const stationLane=(s:Station,u:number)=>offset(s,u,3)
const throughLane=(u:number,back=false)=>offset(through(u),0,back?2.9:-2.9,.632+(back?pi:0))
const plazaIn=curve(throughLane(43),arc(offset(plaza,-58.55,18.55,.632-pi/2)),
  arc(stationLane(plaza,-43)))
const plazaOut=curve(stationLane(plaza,40),arc(offset(plaza,55.55,18.55,.632+pi/2)),arc(throughLane(-40)))
const plazaReturn=curve(throughLane(84,true),stationLane(plaza,-43))
const leavePlaza=curve(stationLane(plaza,40),throughLane(-84,true))
const prisonLoop=curve(offset(mid(gaol,40),0,2.9,0),
  [4461.1,-1592,.432,25,15.4],[4490.52,-1598.49,0,7,12.8],
  [4506.07,-1582.94,-pi/2,8.59,8.59],arc(stationLane(gaol,-43)))

export const carriageways=[oceanRoad,outbound,inbound,valley,centralDeep,bays,centralRepulse,
  cape,plazaRoad,bayRoad,towardVillage,villageRoad,prisonHill,prisonStreet]
export const turnLanes=[plazaIn,plazaOut,plazaReturn,leavePlaza,prisonLoop]
function via(s:Station,t:Station,...pieces:Point[][]) {
  const path=[...pull(s,1),...pieces.flat(),...pull(t,-1)]
  return path.filter((q,i)=>!i||gap(path[i-1],q)>.01)
}
const enter=(s:Station)=>[stationLane(s,-43),...pull(s,-1)]
const leave=(s:Station)=>[...pull(s,1),stationLane(s,40)]
export const h3Via:Point[][]=[
  enter(ocean),
  via(ocean,deep,lane(outbound),lane(valley),[stationLane(deep,-43)]),
  via(deep,repulse,lane(bays),[stationLane(repulse,-43)]),
  via(repulse,plaza,lane(cape),plazaIn),
  via(plaza,village,plazaOut,lane(towardVillage)),
  via(village,gaol,[stationLane(village,40)],lane(prisonHill),prisonLoop),
  via(gaol,police,lane(prisonHill,true)),
  leave(police),
]
export const h4Via:Point[][]=[
  enter(police),
  via(police,plaza,[stationLane(police,40)],lane(towardVillage,true),plazaReturn),
  via(plaza,westRepulse,leavePlaza,lane(cape,true),[stationLane(westRepulse,-43)]),
  via(westRepulse,westDeep,lane(bays,true),[stationLane(westDeep,-43)]),
  via(westDeep,ocean,lane(valley,true),inbound.map(p=>local(p,0,-2.9))),
  leave(ocean),
]

// A and the bus stops are on the ground level. Exit B instead leads to
// the elevated park footway, which does not connect by projection here.
const wait=(p:Pose,u:number)=>local(p,u,-1.8)
const villageCross=[wait(village,-8.78),wait(police,36.53)] as [Node,Node]
const repulseCross:[Node,Node]=[{...wait(repulse,9.1),y:.22},{...wait(westRepulse,-23.36),y:.22}]
export const {walk:repulseWalk,shore:repulseShore,parallel:repulseParallel,end:repulseEnd,
  ramps:repulseRamps,paths:repulsePaths}=repulseBay(repulse,repulseCross)
// 3DPN 270012834, the signalised arm east of the H3 stop. The two other
// crossing records on this straight have no verified light or zebra.
const deepCross:[Node,Node]=[wait(deep,24),local(deep,24,13.6)]
export const southCrossings:[Node,Node][]=[villageCross,repulseCross,deepCross]
const marketEntry=wait(police,18.52),junction=wait(plaza,-11.24)
const deepTurn=wait(westDeep,-14)
const cuts=[[wait(ocean,-35)],[deepCross[0]],[repulseCross[0]],[junction],[villageCross[0]],[],
  [marketEntry,villageCross[1]],[repulseCross[1]],[deepTurn]]
export const platforms=southStops.map((s,i)=>{
  const along=(p:Point)=>(p.x-s.x)*Math.cos(s.yaw)-(p.z-s.z)*Math.sin(s.yaw)
  return [wait(s,-38),...cuts[i],waitPoint(s),wait(s,38)].sort((a,b)=>along(a)-along(b))
})
const market=pt(4253.05,-1328.7), seafront=pt(4271.73,-1308.01),blake=pt(4328,-1240)
const square=pt(4249.72,-1254.78),murray=pt(4279,-1233.56)
export const stallWalk=[marketEntry,pt(4264.13,-1360.01),market,pt(4257.72,-1316.84),seafront]
export const promenade=[seafront,pt(4259.3,-1289.79),square,pt(4256,-1240),murray,pt(4299,-1233),blake]
const balcony={x:4202,z:-1230,y:5.02},lookout={x:4225,z:-1237,y:5.02}
const plazaCourt=pt(4188,-1214),greens=pt(4239,-1240)
export const plazaWalk=[junction,plazaCourt,pt(4191,-1211),pt(4210,-1223),pt(4242,-1236),greens,square]
export const southRamps:[Node,Node][]=[[plazaCourt,balcony],[lookout,greens],...repulseRamps]
const beachEnd=local(westDeep,-103,-23)
export const deepWalk=[deepTurn,local(westDeep,-14,-20),local(westDeep,-54,-22),beachEnd]
const entry=local(deep,20.08,22.1)
// H4 faces the opposite way. Its rear end is the first point in the
// sorted pavement, not its front door. Share nodes at both ends of the loop.
export const deepShore=[deepCross[1],platforms[8][0]]
export const deepAccess=[deepCross[1],entry,local(deep,19.73,30.35),beachEnd]
export const beachWalk=repulseShore
export const approach=[cuts[0][0],ocpA]
export const beachPaths:Node[][]=[approach,stallWalk,promenade,plazaWalk,[balcony,lookout],deepWalk,deepShore,deepAccess,...repulsePaths]
export const southPaths:Node[][]=[...platforms,...beachPaths]
export const southPorts:[string,Node][]=[
  ['深水灣泳灘',deepWalk[2]],['淺水灣泳灘',repulseWalk[22]],['赤柱廣場平台',lookout],
  ['赤柱市場',market],['赤柱大街',seafront],['美利樓',murray],['卜公碼頭',blake],
  ['深水灣泳灘入口',entry],['淺水灣泳灘入口',repulseWalk[19]],
  ['淺水灣海灘道',repulseWalk[14]],['麗海堤岸路',repulseWalk[28]],
]

export function southWalkable(x:number,z:number,y=.22) {
  if(x<2521||x>4490||z>209||z< -1566)return false
  if(Math.abs(y-.22)<.02)for(const s of southStops){
    const c=Math.cos(s.yaw),t=Math.sin(s.yaw)
    const u=(x-s.x)*c-(z-s.z)*t,v=(x-s.x)*t+(z-s.z)*c
    if(Math.abs(u)<38.6&&v>=-3.88&&v<=(u>=-7.6&&u<=.7?-.31:-.73))
      return Math.abs(u-1.6)>.692||v< -1.05
  }
  return [...beachPaths,...southCrossings].some(path=>Math.abs((path[0].y??.22)-y)<.02&&path.some((p,i)=>{
    if(!i)return false
    const a=path[i-1],dx=p.x-a.x,dz=p.z-a.z
    const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))
    return (x-a.x-dx*t)**2+(z-a.z-dz*t)**2<1.35**2
  }))
}

export function southYaw({x,z}:Point) {
  if(z>0)return -.14+1.71*clamp((2560-x)/32)
  if(x<3000){
    const v=(x-deep.x)*Math.sin(deep.yaw)+(z-deep.z)*Math.cos(deep.yaw)
    return deep.yaw+pi*rise((v+1.14)/14.33)
  }
  if(x<4000){
    const v=(x-repulse.x)*Math.sin(repulse.yaw)+(z-repulse.z)*Math.cos(repulse.yaw)
    // Turn by the upper landing to clear the retaining wall. After
    // Beach Road, open the camera towards the sand and water again.
    return repulse.yaw+pi*(rise((v-4)/11)*(1-rise((v-15)/8))+rise((v-39)/11))
  }
  if(z< -1460)return pi
  return 1.82-.941*clamp((z+1328)/26)+1.944*clamp((z+1270)/32)
    -2.49*clamp((4252-x)/24)-1.078*clamp((x-4280)/38)
}
export function southVisible(name:string,x:number,z:number,yaw:number,y=.22) {
  const [,kind,sx,sz]=name.split(' · ')
  const dx=Number(sx)-x,dz=Number(sz)-z,d=dx*dx+dz*dz
  if(d>165**2)return false
  if(kind==='roof')return d>33**2||y>4
  if(kind==='shade'){
    const across=dx*Math.cos(yaw)-dz*Math.sin(yaw),depth=dx*Math.sin(yaw)+dz*Math.cos(yaw)
    return Math.abs(across)>3.25||depth<-.6||depth>22
  }
  return kind!=='wall'||d>52**2 || dx*Math.sin(yaw)+dz*Math.cos(yaw)<2.6||
    Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))>24
}
