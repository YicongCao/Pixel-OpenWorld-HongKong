import data from '../../data/blocks/tst-canton-demo/penny-bay.json' with {type:'json'}
import { resortPoint } from './resortDriveLayout.ts'
import { bbiWest,bbiEast,bbiRelative } from './lantauBBILayout.ts'
import { clamp } from './road.ts'

const ways:Record<number,number[][]>=data.ways
export const pennyWays=(group:keyof typeof data.groups)=>data.groups[group].map(id=>ways[id])
export const inspirationBank=pennyWays('bank')[0]
export const inspirationIslet=pennyWays('islet')[0]
const loop=pennyWays('trail').flatMap((path,i)=>path.slice(i?1:0))
// ResortLake owns both ends at the recreation centre. The rest is
// background, with no implicit player connection across the lake.
export const lakeTrail=loop.slice(loop.findIndex(([x])=>x< -2020),loop.length-[...loop].reverse().findIndex(([x])=>x< -2050))

export const branchRail=pennyWays('rail').flatMap((path,i)=>path.slice(i?1:0))
export const branchSiding=pennyWays('siding').flatMap((path,i)=>path.slice(i?1:0))

const ease=(u:number)=>{const t=clamp(u);return t*t*(3-2*t)}
const sq=(n:number)=>n*n
type Sample={x:number,z:number,h:number}
let samples:Map<number,Sample[]>|undefined
const cell=(x:number,z:number)=>Math.floor(x/72)*1000+Math.floor(z/72)

// Project onto the same rounded roadway as the coach. The two ridges meet
// the abutments at different chainages. The span across the MTR stays open.
function cuttings(){
  const grid=new Map<number,Sample[]>()
  for(const [a,b,west,east] of [[0,1746,1183,1328],[7280,9159,7675,7812]]){
    for(let s=a;s<=b;s+=4.5){
      const {x,z}=resortPoint(s)
      const h=-.39+8.11*ease((s-west+59)/61)*ease((east+62-s)/62)
      const p={x,z,h}
      for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
        const k=cell(x,z)+1000*u+v
        if(!grid.has(k))grid.set(k,[])
        grid.get(k)!.push(p)
      }
    }
  }
  return grid
}

export function roadside(x:number,z:number){
  let d2=71*71,h=-.39
  const grid=samples??=cuttings()
  for(const q of grid.get(cell(x,z))??[]){
    const d=sq(q.x-x)+sq(q.z-z)
    if(d<d2){d2=d;h=q.h}
  }
  return {d:Math.sqrt(d2),h}
}

export function shorelineGap(x:number,z:number,ring=inspirationBank){
  let inside=false,d=1e10
  for(let j=0;j<ring.length;j++){
    const [a,b]=ring[j],[u,v]=ring[(j+1)%ring.length]
    const dx=u-a,dz=v-b
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1))
    d=Math.min(d,sq(a+dx*t-x)+sq(b+dz*t-z))
    if((b>z)!==(v>z)&&x<a+dx*(z-b)/dz)inside=!inside
  }
  return Math.sqrt(d)*(inside?-1:1)
}

export function interchangeTerrace(x:number,z:number){
  if(x< -2980||x> -2830||z<5420||z>5570)return false
  const w=bbiRelative({x,z},bbiWest),e=bbiRelative({x,z},bbiEast)
  return w.u>-35&&w.u<56&&Math.abs(w.v)<31||e.u>-54&&e.u<29&&Math.abs(e.v)<31
}

// Two small spurs are below the resolution of the original long-distance
// profile. Sample the same envelope when siting the roadside tree groups.
function knoll(x:number,z:number,cx:number,cz:number,w:number,d:number,h:number){
  const r=sq((x-cx)/w)+sq((z-cz)/d)
  return r<1?h*(1-r)**1.63:0
}
export function plantingGrade(x:number,z:number) {
  return pennyGrade(x,z,knoll(x,z,-2616,5812,420,325,82))
}

// Only one terrain surface. The subway, water basin, station and power
// plant each meet the existing grade independently of nearby road heights.
export function pennyGrade(x:number,z:number,original:number){
  if(x< -3010||z<5260||z>6215)return original
  // The overview and the north-coast mesh use distinct relief fields
  // and independent triangulations. Both meet this shared level terrace.
  if(z>=6065)return -.39+(original+.39)*ease((z-6065)/150)
  if(interchangeTerrace(x,z))return -.314
  if(x> -2016&&z>5746&&z<5821)return -4.254
  if(x> -2263&&x< -1991&&z>5716&&z<5909){
    const d=shorelineGap(x,z)
    if(d<8.3)return -.958
  }
  // Narrow the earthwork at the rail portal rather than exposing the
  // rectangular edge of the relief cut to the opposite carriageway.
  if(x> -2418&&x< -1986&&z>5872&&z<5956){
    const t=ease((-2338-x)/72)
    const offset=Math.abs(z-5890.48-.3069*(x+2401.94))
    return -.317+Math.min(original,26)*ease((offset-8)/24)*ease((roadside(x,z).d-23)/24)*t
  }
  if(x> -2268&&x< -2010&&z>5715&&z<5874&&shorelineGap(x,z)<23)return -.331
  if(x> -2096&&x< -1954&&z>5542&&z<5709)return -.312
  if(x> -2025&&z>5410&&z<5917)return -.318
  const {d,h}=roadside(x,z)
  if(d<23)return z>6040?-.39:h
  original=Math.max(original,knoll(x,z,-2511,6087,109,106,37),knoll(x,z,-2246,5576,173,207,39))
  const y=h+(original-h)*ease((d-23)/46)
  return -.39+(y+.39)*ease((6065-z)/41)
}
