// Survey vertex references in data/blocks/tst-canton-demo/ssp.json. Position
// along Cheung Sha Wan Road increases to the northwest, v points southwest.
import { at,princePaths,type Site } from './princeLayout.ts'
import { clamp,gap,type Point } from './road.ts'

export const heading=.709
export const cs=Math.cos(heading),sn=Math.sin(heading)
export const districtPoint=(u:number,v:number)=>at(-1364.74-u*cs+v*sn,-164.12+u*sn+v*cs)
export function districtUV(p:Point){
  const x=p.x+1364.74,z=p.z+164.12
  return {u:-x*cs+z*sn,v:x*sn+z*cs}
}
const loc=districtPoint
// Existing B2 court, shared exactly; no edge across the station footprint.
const corner=princePaths.find(path=>path.some(p=>p.x===-1232.72&&p.z===-204.82))![1]
const pre=[at(-1234.73,-188.1),at(-1244.73,-188.1)]
const nathan=[-185.32,-181.29,-179.5,-176.29,-174.47,-170.51].map(z=>at(-1247.86,z))
const playing=[at(-1293.17,-170.51),at(-1297.44,-170.51)]
const boundary=[0,7.24,12.04,15.68].map(u=>loc(u,0))
const street=(u:number)=>loc(u,1.46)
const poplar=[44.66,49.14].map(street),maple=[100.72,104.74].map(street)
const wong=[144.9,150.98].map(street),shek=[190.13,194.12].map(street)
const nam=[234.83,239.68,244.25,249.19].map(street)
const field=at(-1308.67,-170.51),approach=at(-1360.48,-167.74)
const csw=street(73),wongCorner=street(155.34),namCorner=street(251.09)
const ap=loc(251.09,21.36),tools=loc(270.04,21.36)
const aFork=loc(296.8,21.36),a2=loc(296.8,19.94),kweilin=loc(349.58,21.36)
export const c2=loc(349.58,19.94)
const radio=loc(322.51,21.36)
export const sspPorts:[string,Site][]=[
  ['運動場道',field],['界限街',approach],['長沙灣道',csw],['黃竹街',wongCorner],['南昌街',namCorner],
  ['鴨寮街',tools],['深水埗站 A2 外',a2],['北河街',aFork],['桂林街',kweilin],['深水埗站 C2 外',c2],
]
// Connected 30+30 at Prince Edward, Boundary and Cheung Sha Wan Road
// represent single arms. Keep every intervening refuge as its own path.
export const sspCrossings:[Site,Site][]=[
  [pre[0],pre[1]],[nathan[0],nathan[1]],[nathan[2],nathan[3]],[nathan[4],nathan[5]],
  [playing[0],playing[1]],[boundary[0],boundary[1]],[boundary[2],boundary[3]],
  [poplar[0],poplar[1]],[maple[0],maple[1]],[wong[0],wong[1]],[shek[0],shek[1]],
  [nam[0],nam[1]],[nam[2],nam[3]],
]
export const sspRoads=['太子道西','彌敦道','彌敦道','彌敦道','運動場道','界限街','長沙灣道',
  '白楊街','楓樹街','黃竹街','石硤尾街','南昌街','南昌街']
export const sspLight=(i:number)=>![4,7,8,10].includes(i)
export function sspGreen(i:number,clock:number,span=0){
  const offset=[4,15,15,15,0,4,4,0,0,9,0,12,12][i]
  return !sspLight(i)||(clock+offset)%21+span<10.8
}
export const sspPaths=[
  [corner,at(-1234.73,-204.82),pre[0]],[pre[1],at(-1247.86,-188.1),nathan[0]],
  [nathan[1],nathan[2]],[nathan[3],nathan[4]],[nathan[5],playing[0]],
  [playing[1],field,at(-1351.87,-170.51),approach,boundary[0]],
  [boundary[1],boundary[2]],[boundary[3],street(19.3),poplar[0]],
  [poplar[1],csw,maple[0]],[maple[1],wong[0]],[wong[1],wongCorner,shek[0]],
  [shek[1],nam[0]],[nam[1],nam[2]],[nam[3],namCorner,ap,tools,aFork,radio,kweilin,c2],
  [aFork,a2],
]
const segments=sspPaths.flatMap((ps,i)=>ps.slice(1).map((b,j)=>{
  const a=ps[j],d=gap(a,b)
  const r=(b===c2||b===a2)?.734:i===13&&j>1?1.27:.89
  return {a,d,r,dx:(b.x-a.x)/d,dz:(b.z-a.z)/d}
}))
export function sspWalkable(x:number,z:number,y=.22){
  if(x> -1231||x< -1621||z>84||z< -206||Math.abs(y-.22)>.014)return false
  for(const {a,dx,dz,d,r} of segments){
    const u=x-a.x,v=z-a.z,k=Math.min(d,Math.max(0,u*dx+v*dz))
    if((u-k*dx)**2+(v-k*dz)**2<r*r)return true
  }
  return false
}
function smooth(k:number){const t=clamp(k);return t*t*(3-2*t)}
export function sspYaw(p:Point) {
  const {x,z}=p
  if(x> -1231||x< -1621||z>84||z< -204.28)return
  if(x> -1245)return -1.21+.38*smooth((z+200)/9)+.62*smooth((-x-1238)/7)
  if(x> -1334)return -.21+.21*smooth((-x-1245)/11)
  const {u,v}=districtUV(p)
  // Track the Nam Cheong corner partway round before opening out on the bazaar.
  return heading*smooth((-x-1341)/28)-1.24*smooth((u-244)/7)*smooth((v-2)/7)*(1-smooth((v-10)/11))
}
