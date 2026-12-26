import { clamp, gap, local, pull, waitPoint, type Point, type Pose, type Station } from './road.ts'
import harbour from '../../data/blocks/tst-canton-demo/harbour-links.json' with { type:'json' }

// The TD stop sequence is 9..13. The four new door anchors are fixed on the
// left kerb. Southbound through the tunnel, then westbound across Hong Kong.
export const crossStops: Station[] = [
  {id:'CTB:001476',name:'海底隧道巴士轉乘站',en:'Cross Harbour Tunnel Bus-Bus Interchange',
    x:-111.24,z:-582.52,yaw:-.38},
  {id:'CTB:002570',name:'伊利莎伯大廈',en:'Elizabeth House',x:951.41,z:-427.96,yaw:-.82},
  {id:'CTB:002964',name:'香港會議展覽中心',en:'HK Convention & Exhibition Centre',
    x:941.87,z:-64.01,yaw:-1.656},
  {id:'CTB:001171',name:'中環碼頭 - 天星小輪',en:'Central Ferry - Star Ferry',
    x:546.37,z:488.4,yaw:1.04},
]
export const eastTst: Station = {...harbour.design.authoredN2.eastDoor,name:'尖東站',en:'East Tsim Sha Tsui Station'}
const [tunnel,elizabeth,centre,star]=crossStops
const pose=(x:number,z:number,yaw:number):Pose=>({x,z,yaw})
const median=(s:Station,u:number):Pose=>({...local(s,u,5.9),yaw:s.yaw})
const lane=(s:Pose)=>local(s,0,-2.9)

// Consecutive tangent controls. Interpolate the actual centre once, then use
// the very same normals for the coach, opposing carriageway and platforms.
type Knot = [Pose,number?,number?]
export function roadCurve(controls: Knot[]) {
  const path=[controls[0][0]]
  for(let j=1;j<controls.length;j++) {
    const a=path.at(-1)!, [b,out,enter]=controls[j], len=gap(a,b)
    const c=local(a,out??len/3,0),d=local(b,-(enter??len/3),0)
    const n=Math.ceil(len/(Math.abs(Math.sin(b.yaw-a.yaw))>.45?1.22:3.2))
    for(let i=1;i<n;i++) {
      const t=i/n,s=1-t
      const v=(k:'x'|'z')=>s*s*s*a[k]+3*s*s*t*c[k]+3*s*t*t*d[k]+t*t*t*b[k]
      const dv=(k:'x'|'z')=>s*s*(c[k]-a[k])+2*s*t*(d[k]-c[k])+t*t*(b[k]-d[k])
      path.push(pose(v('x'),v('z'),Math.atan2(-dv('z'),dv('x'))))
    }
    path.push(b)
  }
  return path
}

// The former straight Salisbury Road pavement ends at -368. The two
// Gloucester Road and Harbour Road approaches share the agreed station axes.
const coast=pose(233.4,-368,Math.PI/2)
const kowloon=roadCurve([
  [coast],[pose(182,-424,2.7),27,21],[pose(126,-462,2.21),26,24],
  [pose(68,-521,2.6),30,26],[pose(29,-532,Math.PI),13,16],
  [pose(-65,-518,Math.PI),36,31],[pose(-122,-543,2.35),22,20],
  [pose(-172,-578,2.72),22,21],[pose(-228,-605,2.92),18,19],
  [pose(-277,-600,-3.06),21,16],[pose(-296,-618,Math.PI/2),12,10],
  [pose(-273,-637,.24),10,16],[pose(-226,-629,-.38),16,15],
  [median(tunnel,-43),23,27],
])
const crossing=roadCurve([
  [median(tunnel,40)], [pose(-16,-547.3,-.007),19,21],
  [pose(32,-547.08,-.007)],[pose(810,-541.64,-.007)],
  [pose(856,-522,-.72),19,15],[median(elizabeth,-43),27,27],
])
const wanchai=roadCurve([
  [median(elizabeth,40)],[pose(984,-363,-1.38),12,14],
  [pose(1001,-274,-1.44),28,32],[pose(993,-243,-2.81),15,11],
  [pose(961,-231,-2.37),12,11],[pose(953,-202,-1.656),13,12],
  [median(centre,-43)],
])
const central=roadCurve([
  [median(centre,40)],[pose(927,40,-1.74),23,23],
  [pose(901,85,-2.02),23,19],[pose(891,147,-1.71),19,22],
  [pose(872,174,2.97),15,11],[pose(834,164,Math.PI),13,12],
  [pose(816,190,-1.76),11,12],[pose(799,252,-1.82),21,20],
  [pose(769,353,-1.99),34,33],[pose(712,457,-2.31),45,31],
  [pose(690,471,2.99),10,9],[pose(661,460,2.94),11,10],
  [pose(640,469,-2.4),9,9],[pose(604,502,-2.95),18,14],
  [pose(577,496,3.08),10,10],[pose(555,521,-2.11),12,13],
  [pose(520,574,-2.21),28,20],[pose(502,584,Math.PI),8,8],
  [pose(487,569,Math.PI/2),8.3,8.3],[pose(503,547,.91),9,10],[median(star,-43)],
])
// One centre line per leg, in travel order, including the full 83 m stop bay.
function bay(s:Station) {
  return [median(s,-43),median(s,0),median(s,40)]
}
export const crossRoad: Pose[][] = [
  [...kowloon,...bay(tunnel).slice(1)],
  [...crossing,...bay(elizabeth).slice(1)],
  [...wanchai,...bay(centre).slice(1)],
  [...central,...bay(star).slice(1)],
]
export const crossVia: Point[][] = [
  ...[kowloon,crossing,wanchai,central].map((road,i)=>[
    ...pull(i ? crossStops[i-1] : eastTst,1), ...road.map(lane), ...pull(crossStops[i],-1),
  ]),
  [...pull(star,1),lane(median(star,40))],
]

const smooth = (x:number) => { const t=clamp(x); return t*t*(3-2*t) }
export function tunnelAmount(x:number,z:number) {
  // The inbound Kowloon slip road crosses the same X range north of the bore.
  if(x<500 && Math.abs(z+547.3-.007*x)>9.5)return 0
  if(z<-575 || z>-495)return 0
  return smooth(Math.min(x-25,865-x)/14)
}
export function crossHeight(x:number,z:number,yaw:number) {
  if(z<-575 || z>-495 || Math.cos(yaw)<.3)return 0
  return -9.2*smooth(Math.min(x-38,812-x)/243)
}

// The interchange is on the Hung Hom side. A 3DPN stair and bridge walk
// lead to the exterior of entrance D1. No indoor rail link is inferred.
type Node = Point & {y?:number}
const landing=(u:number,v:number,y=.22): Node => ({ ...local(tunnel,u,v),y })
const grade=6.82
const queue=landing(0,-3.21), before=landing(31,-3.21)
const toe=landing(32,-7.5), top=landing(45.6,-7.5,grade)
const elbow=landing(47.8,-7.5,grade)
const station={x:-62.3,z:-580.44,y:grade}
export const crossPaths:Node[][]=[
  [landing(-35,-3.21),queue,before,landing(38,-3.21)],
  [waitPoint(tunnel),queue],
  [before,landing(30,-7.5),toe],
  [top,elbow,station],
]
export const crossRamps:[Node,Node][]=[[toe,top]]
export const crossPorts:[string,Node][]=[
  ['海底隧道巴士轉乘站',waitPoint(tunnel)], ['紅磡站 D1 外',station],
]
export function crossYaw(p:Point) {
  return tunnel.yaw + clamp((p.x+75)/12)*1.17
}
export function crossWalkable(x:number,z:number,y=.22) {
  if (x<-149 || x>-58 || z<-605 || z>-555) return false
  const c=Math.cos(tunnel.yaw),s=Math.sin(tunnel.yaw)
  const u=(x-tunnel.x)*c-(z-tunnel.z)*s, v=(x-tunnel.x)*s+(z-tunnel.z)*c
  if(Math.abs(y-.22)<.02 && u>=-36 && u<=38.5 && v<=-.38 && v>=-4.65) {
    if(Math.hypot(u-1.72,v+.52)<.52)return false
    return v<=-.77 || u>=-7.3 && u<=3.62
  }
  return crossPaths.slice(2).some(line=>Math.abs((line[0].y??.22)-y)<.02 && line.some((b,i)=>{
    if(!i)return false
    const a=line[i-1],dx=b.x-a.x,dz=b.z-a.z
    const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))
    return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<1.24
  }))
}
