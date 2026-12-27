import source from '../../data/blocks/tst-canton-demo/airport-bus.json' with {type:'json'}
import { clamp,local } from './road.ts'

// s measures horizontal travel along OSM 10791708, starting where the
// original airport bay begins. The deck levels are game dimensions.
const trace=source.trace
export const flyingDistance=trace.at(-1)![0]
const profile=[
  [0,0],[342,0],[540,5],[920,5],[1078,0],[1422,0],
  [1676,13],[2480,13],[2740,4],[3630,3],[5700,4],[6110,11],
  [6570,11],[6760,0],[6850,0],[7302,31],[8881,31],[9345,12],
  [9610,7],[10445,7],[10640,16],[11520,16],[11900,7],[12460,7],[12870,0],[13447,0],[13587,7],[13733,7],[13902,0],[15000,0],
]
export function flyoverHeight(s:number) {
  let i=1
  while(i<profile.length-1&&s>profile[i][0])i++
  const [a,u]=profile[i-1],[b,v]=profile[i]
  const t=clamp((s-a)/(b-a))
  return u+(v-u)*t*t*(3-2*t)
}
export function sourceAt(s:number) {
  let a=0,b=trace.length-1
  while(b-a>1){
    const m=(a+b)>>1
    if(trace[m][0]<s)a=m
    else b=m
  }
  const [u,x,z]=trace[a],[v,bx,bz]=trace[b]
  const t=(s-u)/(v-u)
  return {x:x+(bx-x)*t,z:z+(bz-z)*t}
}

// Smooth the pose through slight digitisation kinks. Towers and cable
// attachments on long straight spans keep the same datum as the carriageway.
function base(s:number){
  const a=sourceAt(s-4),p=sourceAt(s),b=sourceAt(s+4)
  return {x:(a.x+2*p.x+b.x)/4,z:(a.z+2*p.z+b.z)/4,
    y:flyoverHeight(s),yaw:Math.atan2(a.z-b.z,b.x-a.x)}
}


// Some junctions in the centreline data are right angles at a single
// node. Spread steering across both approaches rather than rotating an
// entire double-decker around that vertex. Preserve the original trace.
const turns=[399,442,947,12699,13190,13311,14028,14142]
const smooth=(u:number)=>{const t=clamp(u);return t*t*(3-2*t)}
const loop=base(1260)
function rounded(s:number,k:number){
  const p=base(s)
  if(k<0){
    const t=s-1288,r=8
    const a=clamp(t/(r*Math.PI))*Math.PI
    const run=Math.max(0,t-Math.PI*r)
    const bend=local(loop,28+Math.min(0,t)+r*Math.sin(a)-run,8-8*Math.cos(a)-11.1*smooth(run/57))
    const f=Math.min(smooth((t+12)/11),smooth((1376-s)/10))
    return {x:p.x+(bend.x-p.x)*f,z:p.z+(bend.z-p.z)*f}
  }
  const f=Math.max(...turns.map(v=>smooth((31-Math.abs(v-s))/13)))
  let x=0,z=0
  for(let i=-8;i<=8;i++){
    const q=base(s+i*1.85)
    x+=q.x;z+=q.z
  }
  return {x:p.x+(x/17-p.x)*f,z:p.z+(z/17-p.z)*f}
}
export function flyoverAt(s:number){
  const k=s>1276&&s<1376?-1:turns.find(v=>Math.abs(v-s)<31)
  if(!k)return base(s)
  const p=rounded(s,k),a=rounded(s-.64,k),b=rounded(s+.64,k)
  return {...p,y:flyoverHeight(s),yaw:Math.atan2(a.z-b.z,b.x-a.x)}
}
