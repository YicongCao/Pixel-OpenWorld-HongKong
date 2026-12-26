import { clamp, local, type Point, type Pose } from './road.ts'

// All points use the harbour datum. Heights below are game levels, never HKPD.
// Junctions share the exact same node. Proximity alone never changes floors.
export type MarketNode=Point & {y:number}
export const node=(x:number,z:number,y=.22):MarketNode=>({x,z,y})
export const on=(p:Pose,u:number,v=0,y=.22):MarketNode=>({...local(p,u,v),y})
export const along=(a:Point,b:Point):Pose=>({x:a.x,z:a.z,yaw:Math.atan2(a.z-b.z,b.x-a.x)})
export function relative(p:Point,axis:Pose) {
  const dx=p.x-axis.x,dz=p.z-axis.z,c=Math.cos(axis.yaw),s=Math.sin(axis.yaw)
  return {u:c*dx-s*dz,v:s*dx+c*dz}
}

// Tai Yuen Street, Cross Street and the existing Johnston Road mouths.
export const taiYuenMouth=node(1145,-16.96),leeTungMouth=node(1145,15.32)
export const taiJunction=node(1185.74,-14.72)
export const toyAxis=along(taiYuenMouth,taiJunction)
export const toyShop=on(toyAxis,27.21)
export const toyGrocer=on(toyAxis,10.31)
export const springGarden=node(1184.79,2.44)
export const crossAxis=along(springGarden,taiJunction)
export const crossSt=on(crossAxis,26.36)
export const arcadeGate=on(crossAxis,37.16)
export const marketRise=on(crossAxis,37.16,3.68)
export const crossEnd=node(1189.98,-48.61)
export const mcGregor=node(1209.08,-13.1)
export const taiLower=node(1214.69,-14.35)

// Queen's Road East. u increases towards Causeway Bay, v towards Stone
// Nullah Lane. Both carriageways and the island use the same normal at H051.
export const queenAxis:Pose={x:1247.72,z:-38.69,yaw:Math.PI/2-.164}
export const northKerb=on(queenAxis,0,-5.6),southKerb=on(queenAxis,0,5.6)
export const marketSouth=on(queenAxis,-12.6,-5.6),taiSouth=on(queenAxis,-26.8,-5.6)
export const queenWest=node(1204.44,47.58)
export const queenPath=[queenWest,node(1211.4,39.36),node(1215.45,34.08),node(1220.96,27.14),
  node(1227.04,15.81),node(1233.49,1.1),node(1234.31,-4.21),node(1236.85,-8.01),
  taiSouth,marketSouth,northKerb]
export const wanRoadGate=node(1199.58,-42.47)
export const wanRoad=[crossEnd,node(1195.12,-45.36),wanRoadGate,node(1202.79,-41.44),
  node(1215.22,-40.9),northKerb]
export const kingSing=node(1269.19,-37.96)
export const blueEnd=node(1275.58,-34.37)
export const blueAxis=along(kingSing,blueEnd)
export const blueHouse=on(blueAxis,3.18)
export const stoneLane=[southKerb,node(1254.68,-37.98),node(1257.88,-39.43),node(1260.47,-39.45),
  node(1267,-38.57),kingSing,blueHouse,blueEnd]

// One staged public aisle on the market's G/F, with an independent route
// outside. The north flight, east entrance and southern apron are distinct.
export const hall=1.96
export const marketTop=node(1194.04,marketRise.z+.21,hall)
export const marketNode=node(1199.18,-34.91,hall)
export const marketAisle=node(1201.48,-33.23,hall)
export const wetMarket=node(1214.2,-32.74,hall)
export const marketTail=node(1224.28,-32.36,hall)
export const marketExit=node(1233.09,-27.35,hall)
export const marketTurn=node(1234.81,-27.31,hall)
export const marketApron=node(1238.56,-27.21)
export const marketSide=node(1199.45,-38.09,hall)
export const marketSideApron=node(1199.54,-41.12)
export const marketPath=[marketTop,marketNode,marketAisle,wetMarket,marketTail,node(1233.43,-33.11,hall),marketExit]

// Exit D is in the connecting subway. Turn in the shopping arcade to reach
// the second escalator, which discharges on the west of the pedestrian mall.
export const wacD=node(1137.79,16.84,-5.6)
export const basement=-3.57
export const firstFoot=node(1143.17,17.11,wacD.y),firstHead=node(1147.46,17.32,basement)
export const leeTurn=node(1159.32,16.3)
export const leeCentre=node(1180.01,30.76)
export const leeAxis=along(leeTurn,leeCentre)
export const streetAxis={...leeAxis,x:leeCentre.x,z:leeCentre.z}
export const leeBasement=node(1158.68,17.9,basement)
export const leeLower=on(streetAxis,-12.62,1.48,basement)
export const leeElbow=on(streetAxis,-12.62,5.07,basement)
export const secondFoot=on(streetAxis,-9.13,5.07,basement),secondHead=on(streetAxis,-1.63,5.07)
export const leeLanding=on(streetAxis,.31,5.07)
export const leeStreet=[leeTungMouth,leeTurn,leeCentre,node(1197.85,43.26),queenWest]
export const leeGallery=[firstHead,leeBasement,leeLower,leeElbow,secondFoot]

export const wanMarketPaths:MarketNode[][]=[
  [taiYuenMouth,toyGrocer,toyShop,taiJunction,mcGregor,taiLower,taiSouth],
  [springGarden,taiJunction,crossSt,arcadeGate,crossEnd],[arcadeGate,marketRise],
  marketPath,[marketNode,marketSide],wanRoad,stoneLane,queenPath,
  leeStreet,[wacD,firstFoot],leeGallery,[secondHead,leeLanding,leeCentre],
  [marketExit,marketTurn],[marketApron,marketSouth],[wanRoadGate,marketSideApron],
]
export const wanMarketRamps:[MarketNode,MarketNode][]=[
  [firstFoot,firstHead],[secondFoot,secondHead],[marketRise,marketTop],
  [marketTurn,marketApron],[marketSideApron,marketSide],
]
export const wanMarketCrossings:[MarketNode,MarketNode][]=[[northKerb,southKerb]]
export const wanMarketPorts:[string,MarketNode][]=[
  ['灣仔站 D',wacD],['利東街',leeCentre],['太原街',toyShop],['交加街',crossSt],
  ['灣仔街市',wetMarket],['藍屋',blueHouse],
]

const flats=wanMarketPaths.flatMap((line,j)=>line.slice(1).map((b,i)=>{
  const a=line[i],dx=b.x-a.x,dz=b.z-a.z
  const radius=[1.44,1.31,1.13,1.19,1.03,1.14,1.01,1.23,1.82,1.17,1.13,1.04][j]??1
  return {a,dx,dz,r2:radius*radius,length2:dx*dx+dz*dz}
}))
export function wanMarketWalkable(x:number,z:number,y=.22){
  if(x<1136||x>1277||z< -50.1||z>49.6)return false
  return flats.some(({a,dx,dz,length2,r2})=>{
    if(Math.abs(a.y-y)>.02)return false
    const u=clamp(((x-a.x)*dx+(z-a.z)*dz)/length2)
    return (x-a.x-u*dx)**2+(z-a.z-u*dz)**2<r2
  })
}

// The island is level with the crossing at the walk line. Staging a single
// edge here keeps a pedestrian released on green moving across both lanes.
export function wanMarketCrossingAt(x:number,z:number) {
  if(x<1240||x>1256||z< -43||z> -34)return -1
  const {u,v}=relative({x,z},queenAxis)
  return Math.abs(u)<1.5&&Math.abs(v)<5.81?0:-1
}

const cycle=(t:number)=>((t%40)+40)%40
export const walkingGreen=(time:number)=>cycle(time)>=7&&cycle(time)<21
// Vehicles stop in advance of the island, then accelerate smoothly after
// the clearance interval. The game clock determines every pose for replay.
export const queenFleet=[
  {side:1,start:0,kind:'taxi'},{side:-1,start:0,kind:'truck'},
  {side:1,start:29,kind:'van'},{side:-1,start:33,kind:'taxi'},
  {side:1,start:37,kind:'car'},
] as const
export function queenDrive(i:number,time:number) {
  const {side,start}=queenFleet[i]
  const phase=cycle(time),t=phase>33?phase-40:phase,hold=5.82
  const u=start?(cycle(time-start+20)-20)*7.2
    :t<1.4?-hold-12.96+(t-1.4)*7.2
    :t<5?-hold-(5-t)**2
    :t<=22.5?-hold
    :t<26.1?-hold+(t-22.5)**2
    :-hold+12.96+7.2*(t-26.1)
  return {u:u*side,v:-side*2.05,side,visible:u> -59&&u<61,stopped:!start&&t>=5&&t<22.5}
}
export function wanMarketClear(x:number,z:number,time:number) {
  if(wanMarketCrossingAt(x,z)<0)return true
  if(!walkingGreen(time))return false
  const p=relative({x,z},queenAxis)
  return queenFleet.every((_,i)=>{
    const v=queenDrive(i,time)
    return Math.abs(v.u-p.u)>3.45||Math.abs(v.v-p.v)>1.66
  })
}

function smooth(x:number){
  const u=clamp(x)
  return u*u*(3-2*u)
}
const ease=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
const mix=(a:number,b:number,u:number)=>a+(b-a)*u
const turn=(a:number,b:number,u:number)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u
export function wanMarketYaw(p:Point & {y?:number}) {
  const {x,z}=p,y=p.y??.22
  if(x<1136||x>1277||z< -50.1||z>49.6||y>2.2||y< -5.8)return
  if(y<.21&&z>10&&x<1183)return -.19-.44*ease(x,1151,1164)-2.99*ease(y,-3.48,.21)
  if(x<1143.5)return
  const qre=mix(.01,-1.78,ease(x,1203,1227))
  // Keep the same facing through both escalators. The mall turns away from
  // Johnston Road, then opens the view towards the old post office.
  if(z>7&&x<1204.5){
    const {u}=relative(p,streetAxis)
    const lee=mix(-.22,-.82,ease(x,1154,1167))-2.81*ease(u,-15,-2)
    return turn(lee,qre,ease(u,12,29.4))
  }
  const north=.21+2.67*ease(x,1153,1174)
  const cross=mix(3.72,4.57,ease(-z,13,32))
  const corner=mix(north,cross,ease(x,1175,1185))
  const hallAngle=mix(4.57,6.09,ease(x+2*Math.max(0,y-.22),1190,1205))
  const road=-.13-1.05*ease(x,1240,1256)+.39*ease(x,1259,1274)
  const market=mix(corner,hallAngle,ease(x,1187,1196))
  const lane=mix(corner,2.52,ease(x,1187,1203))
  const east=mix(lane,market,ease(-z,16,28))
  const approach=turn(east,qre,ease(z,-12,4)*ease(x,1196,1204.4))
  const outside=mix(qre,road,ease(-z,12,31))
  const wrapped=approach>Math.PI?approach-2*Math.PI:approach
  return turn(wrapped,outside,ease(x,1220,1238))
}
