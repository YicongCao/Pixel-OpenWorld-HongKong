import {paving} from './islandLayout.ts'
import {admiraltyPaths} from './admiraltyLayout.ts'
import {clamp,gap,local,type Point,type Pose} from './road.ts'
import type {Node} from './network.ts'

const line={x:770,z:599,yaw:1.1703}
export const chaterAxis=(u:number,v=0):Pose=>({...local(line,u,v),yaw:line.yaw})

// Controls use game metres. Preserve the order of the harcourt survey,
// including the two sides of the public transport interchange on Drake St.
const p=(x:number,z:number,y=.22)=>({x,z,y})
const at=(u:number,v=0)=>{const {x,z}=chaterAxis(u,v);return p(x,z)}
const short=p(721.6,623.2),down=p(723.6,622.2)
const a=p(726,620),b=p(731,615.3)
const [c,d,e,f,g]=[8,14,28,34,92].map(u=>at(u))
const h=at(92,15.8),refuge=at(95,15.8),j=at(101,15.8),garden=at(124,15.8)
const k=p(848,465),l=p(859,470.17,6.6)
const turn=p(862,471.2,6.6),bridge=p(882.5,467.31,6.6)
const m=p(894,448,6.6),n=p(897.12,441.76,9.57)
const o=p(905.2,433.16,9.57),r=p(913.2,442.76,3.14)
const s=p(917.2,437.4,3.14),t=p(912.42,431.7)
const u=p(912.62,427),v=p(915.2,423.4)
const drake=[398,393,389.4,384.8,381,376].map(z=>p(909+(z-376)*.293,z))
const taxi=p(919,367),shelter=p(916.55,364.17),bay=p(921,362.33),exit=p(925,358)
const foot=p(922.55,335.7),half=p(916.95,341.3,3.48)
const flight=p(913.48,337.83,3.48),landing=p(918.38,332.93,6.6)
const gate=admiraltyPaths[1][0]
// The tiny Connaught Road kerb is traversed on foot. The five major
// changes of level have distinct upper and lower landings.
export const chaterStairs:[Node,Node][]=[[k,l],[m,n],[o,r],[s,t],[foot,half],[flight,landing]]
export const chaterCrossings:[Node,Node][]=[
  [a,b],[c,d],[e,f],[g,h],[refuge,j],[u,v],
  [drake[0],drake[1]],[drake[2],drake[3]],[drake[4],drake[5]],[taxi,shelter],[bay,exit],
]
export const chaterRoads=['畢打街','遮打道','中環站','遮打道','昃臣道','紅棉路','德立街','巴士總站','德立街','金鐘站','金鐘站']
export const chaterLights=(id:number)=>id===0||id===1||id===3||id===4
export const chaterGreen=(id:number,clock:number)=>!chaterLights(id)||((clock+id*6)%30+30)%30<16
export const chaterPaths:Node[][]=[
  [paving[7][1],p(718.06,624.2),short,down,a],[b,p(743.8,593),p(753.25,583.12),p(768,592),c],
  [d,e],[f,at(57),at(81),g],[j,garden,at(148,15.8),p(844.7,463.45),k],
  [l,turn,p(867.2,461.1,6.6),bridge,m],
  [n,p(898.68,438.64,9.57),p(900.27,431.9,9.57),p(902.87,430.34,9.57),o],
  [r,p(915.59,445.63,3.14),p(918.41,445.34,3.14),p(919.56,440.21,3.14),s],
  [t,p(910.56,429.48),u],[v,p(908.61,406.6),drake[0]],
  [drake[1],drake[2]],[drake[3],drake[4]],[drake[5],p(916.8,373.3),taxi],
  [shelter,p(918.7,361.38),bay],[exit,p(927.08,357),p(919.41,347.22),p(927.82,337.36),p(924.46,333.8),foot],
  [half,p(914.82,343.43,3.48),p(911.35,339.96,3.48),flight],
  [landing,p(920.77,330.54,6.6),p(917.77,326.57,6.6),gate],[h,refuge],
]
export const chaterPorts:[string,Node][]=[
  ['畢打街',b],['雪廠街',c],['遮打道',chaterPaths[3][1]],['遮打花園',garden],['紅棉路天橋',bridge],
  ['金鐘道天橋',n],['德立街',drake[0]],['添馬街',chaterPaths[14][2]],['夏慤道天橋',landing],
]
const lines=chaterPaths.flatMap(way=>way.slice(1).map((b,i)=>{
  const a=way[i],len=gap(a,b)
  return {a,len,u:(b.x-a.x)/len,v:(b.z-a.z)/len}
}))
export function chaterWalkable(x:number,z:number,y:number){
  if(x<717||x>930||z<319||z>633)return false
  for(const {a,len,u,v} of lines){
    if(Math.abs((a.y??.22)-y)>.012)continue
    const dx=x-a.x,dz=z-a.z,d=Math.min(len,Math.max(0,dx*u+dz*v))
    if((dx-u*d)**2+(dz-v*d)**2<1.14**2)return true
  }
  return false
}
export function chaterYaw({x,z}:Point){
  if(x<718||x>930||z<=322||z>632||x<895&&z<410)return
  const bridge=clamp((486-z)/40),gate=clamp((377-z)/49)
  return -1.97+2.81*bridge-1.38*gate-.57*clamp(1-Math.abs(z-514)/19)+2.63*clamp((z-594)/36)
}

// In-game calendar has a weekly cycle. It has no public-holiday database.
export const chaterSunday=(day:number,hour:number)=>day%7===6&&hour>=7
