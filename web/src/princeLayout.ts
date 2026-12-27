// Survey vertices refer to prince-walk.json. X and Z are game metres,
// relative Y keeps the three streets below the two landings of the bridge.
import {mongKokCrossings,mongKokYaw} from './mongKokLayout.ts'
import {gap,clamp} from './road.ts'
import type {Node} from './network.ts'

export const at=(x:number,z:number,y=.22)=>({x,z,y})
export type Site=ReturnType<typeof at>
export type Span=[Site,Site]
const mid=(x:number,z:number)=>at(x,z,6.6),high=(x:number,z:number)=>at(x,z,10.22)
const low=(x:number,z:number)=>at(x,z,4.92)
export const fe={...mongKokCrossings[3][1],y:.22}
// toEast v0–35. Match the existing straightened Fa Yuen Street and
// lengthen both refuges to support a practical manual turn.
const turn=at(-997.34,-272.97)
const [sa,sb,ha,hb,ya,yb,yc,yd]=[-291.45,-296.35,-319.92,-324.12,-338.59,-342.3,-344.08,-347.28]
  .map(z=>at(-997.36,z))
// The Argyle staircase makes two turns. Preserve both intermediate landings.
const foot=at(-996,-349.52),l1=at(-992.91,-349.52,2.32),b1=at(-991.65,-350.78,2.32)
const l2=at(-991.65,-354.28,4.52),b2=at(-992.91,-355.54,4.52),head=mid(-996.52,-355.54)
export const princeStairs:Span[]=[[foot,l1],[b1,l2],[b2,head]]
export const argyleBridge=mid(-1007.5,-352.03)
const first=mid(-1016,-348.6),second=high(-1035,-344.14),fork=high(-1091.63,-335.2)
const upA=mid(-1018.4,-347.26),upB=high(-1032.87,-344.65)
const downA=high(-1033.21,-346.54),downB=mid(-1018.74,-349.15)
// MTR level v59–69 then the OSM B entrance. Both legs of the journey
// share one crossing and pass the same outdoor fork.
const near=high(-1091.54,-336.71),far=high(-1091.54,-340.38)
export const mkkB=high(-1097.22,-349.22)
const crest=high(-1099.38,-328.96),toe=low(-1088.01,-329.1)
const descend=high(-1097.46,-329.93),alight=low(-1090.24,-330.1)
const ascend=low(-1090.2,-328.2),arrival=high(-1097.42,-328.03)
// [entry, exit] in the allowed direction only. 3DPN 240006298,
// 240021644, 240006060 and 240006354 respectively.
export const princeEscalators:Span[]=[[upA,upB],[downA,downB],[descend,alight],[ascend,arrival]]
const [slopeTop,slopeToe]=[low(-1120.98,-325.52),at(-1138.47,-322.44)]
export const princeSlope:Span=[slopeTop,slopeToe]
export const princeRamps:Span[]=[...princeStairs,princeSlope]
const ba=at(-1140.03,-311.83),bb=at(-1144.1,-311.76)
export const bute=at(-1144.32,-301.43)
const wa=at(-1218.89,-293.2),wb=at(-1223.09,-293.2)
const [ta,tb,tc,td]=[-292.45,-289.64,-287.99,-284.54].map(z=>at(-1231.08,z))
const market=at(-1234.73,-264.77),tung=at(-1234.08,-236.27),other=at(-1234.08,-232.45)
const choi=at(-1232.81,-212.25),south=at(-1232.81,-208.56)
export const stalls=at(-1209.43,-265.42),preB2=at(-1226.21,-207.92)
export const princeCrossings:Span[]=[
  [sa,sb],[ha,hb],[ya,yb],[yc,yd],[near,far],[ba,bb],[wa,wb],[ta,tb],[tc,td],[tung,other],[choi,south],
]
export const princeRoads=['洗衣街','黑布街','染布房街','染布房街','旺角東站平台','弼街','洗衣街','洗衣街','洗衣街','通菜街','西洋菜南街']
export const princeLights=(i:number)=>[0,2,3,7,8].includes(i)
export const princeGreen=(i:number,t:number,d=0)=>!princeLights(i)||(t+(i===0?4:i<4?11:7))%17+d<8.7
export const princePaths:Site[][]=[
  [fe,at(-957.36,-273.78),at(-958.66,-273.58),at(-961.60,-272.97),turn,sa],[sb,ha],[hb,ya],[yb,yc],
  [yd,at(-997.36,-349.52),foot],[l1,at(-991.65,-349.52,2.32),b1],[l2,at(-991.65,-355.54,4.52),b2],
  [head,mid(-998.37,-355.54),argyleBridge,first],[first,mid(-1016.52,-347.45),upA],[first,mid(-1016.88,-349.47),downB],
  [upB,high(-1034.3,-344.38),second],[downA,high(-1034.7,-346.3),second],[second,high(-1062.44,-340.63),fork],
  [fork,near],[far,high(-1093.2,-340.91),high(-1096.94,-343.72),high(-1096.38,-347.19),high(-1097.54,-347.36),mkkB],
  [fork,high(-1099.38,-333.82),crest],[crest,high(-1098.8,-329.91),descend],[crest,high(-1098.8,-328.04),arrival],[alight,low(-1088.76,-330.12),toe],[ascend,low(-1088.76,-328.19),toe],
  [toe,low(-1088.32,-332.89),low(-1096.75,-331.41),low(-1104,-328.49),slopeTop],
  [slopeToe,at(-1139.3,-316.5),ba],[bb,bute,at(-1144.32,-296.52),at(-1145.4,-295.29),wa],
  [wb,at(-1231.08,-293.06),ta],[tb,tc],[td,at(-1231,-283.97),at(-1235.17,-283.86),market,tung],
  [other,at(-1233.57,-212.81),choi],[south,at(-1232.72,-204.82),at(-1224.02,-204.82),at(-1224.02,-207.93),preB2],
  [market,at(-1227.94,-264.95),at(-1219.15,-265.17),stalls],
]
export const princePorts:[string,Site][]=[
  ['亞皆老街天橋',argyleBridge],['旺角東站 B 外',mkkB],['弼街',bute],['花園街排檔',stalls],['太子站 B2 外',preB2],
]
const sections=princePaths.flatMap((ps,i)=>ps.slice(1).map((b,k)=>{
  const a=ps[k],d=gap(a,b)
  const entry=i>=8&&i<=11||i>=16&&i<=19
  const r=entry?.418:i===0&&k<4?.64:i===3||i===24?.55:i===28?1.05:i===20?.78:a.y===.22?.93:.72
  return {a,d,r,u:(b.x-a.x)/d,v:(b.z-a.z)/d}
}))
export function princeWalkable(x:number,z:number,y=.22){
  if(x< -1237||x> -955||z< -358||z> -204)return false
  for(const {a,d,r,u,v} of sections){
    if(Math.abs(a.y-y)>.014)continue
    const dx=x-a.x,dz=z-a.z,k=Math.min(d,Math.max(0,dx*u+dz*v))
    if((dx-k*u)**2+(dz-k*v)**2<r*r)return true
  }
  return false
}
const ease=(k:number)=>{const t=clamp(k);return t*t*(3-2*t)}
export function princeYaw(p:Node){
  const {x,z}=p
  if(x> -956.4||z> -203||x< -1240||z< -360||x> -982&&(z> -271||z< -274.2)||x> -1100&&z> -270)return
  if(x> -992&&z> -278)return (mongKokYaw(p)??0)*(1-ease((-x-956.4)/10))+.14*ease((-x-956.4)/10)-1.56*ease((-x-985)/8)
  if(x> -1017&&z> -346)return -1.42+.23*ease((-z-306)/16)
  if(x> -1070)return -1.19+1.34*ease((-z-346)/8)+1.24*ease((-x-1002)/13)*(1-ease((-z-346)/8))
  if(x> -1145)return .08+.27*ease((-x-1070)/22)-1.76*ease((-x-1120)/19)
  if(z< -287)return -1.41+1.35*ease((-x-1145)/10)-1.4*ease((-x-1224)/8)
  const intoMarket=ease((x+1234.73)/8)*ease((z+276)/7)*(1-ease((z+260)/5))
  return -1.46+1.57*intoMarket+2.74*ease((z+217)/9)*ease((x+1234)/8)
}
