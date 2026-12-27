import {clamp,type Point} from './road.ts'
import {stallHooks,stallOrigin} from './stallLayout.ts'

export const displayStop='女人街 · 到貨'
export const stallHours=(h:number)=>h<12||h>=23?'away':h<12.1||h>=22.5?'packing':'trading'
const handoff=11,step=7,fold=handoff+4*step
export const lastBox=fold+5,finished=lastBox+12
export const newConsignment=()=>({day:-1,seconds:0})
export type Consignment=ReturnType<typeof newConsignment>
// One batch per game day. Travel, weather, refreshes and accelerated time
// never create new bags. An old save after trading starts uses local time.
export function existingConsignment(day:number,hour:number){
  return hour<12.1?newConsignment():{day,seconds:Math.min(finished,(hour-12.1)*900)}
}
export function updateConsignment(g:{market:Consignment,day:number,hour:number,rain:boolean,
    rainAmount:number,weatherSince:number,recovering:boolean,p:Point,rail:unknown},dt:number,watch:boolean){
  const {market:m,day,hour,p}=g
  if(m.day!==day){
    if(g.rail||stallHours(hour)!=='trading'||p.x< -945||p.x> -916||Math.abs(p.z+243.66)>1.48)return
    m.day=day
    m.seconds=0
  }
  const old=m.seconds
  m.seconds=Math.min(finished,old+dt)
  if(watch&&old<24&&m.seconds>=24&&!g.rain){
    g.rain=true;g.weatherSince=0;g.recovering=false
  }
}

const lerp=(a:number,b:number,t:number)=>a+(b-a)*clamp(t)
const smooth=(t:number)=>clamp(t)**2*(3-2*clamp(t))
const {x,z}=stallOrigin
const park=x+1.55
const box={x:park,y:1.205,z:z+1.229}
// Each bag has one owner. Position and carton folds are reconstructed from
// a single cursor so there is no second object to serialize at hand-off.
export function deliveryPose(t:number){
  const inMotion=t<9.75||t>lastBox
  const shift=t<9.75?1-t/9.75:clamp((t-lastBox)/(finished-lastBox))
  const cart={...box,x:park+13.54*shift}
  const index=Math.min(3,Math.floor(Math.max(0,t-handoff)/step))
  const u=t-handoff-index*step
  const hook=stallHooks[index]
  const hold=u>=.58&&u<4.02
  const carry=smooth((u-1.28)/1.76)
  const offset=(1-carry)+smooth((u-4.46)/2.04)
  const clerk={x:lerp(hook.x+.37,park-.49,offset),z:lerp(z+1.038,box.z-.11,offset)}
  const hand={x:lerp(box.x,hook.x,carry),
    z:lerp(box.z,hook.z+.84,carry)-smooth((u-3.36)/.66)*.84,
    y:1.18+smooth((u-.58)/.83)*.49+smooth((u-3)/1.02)*(hook.y-1.67)}
  const count=t<handoff?0:index+Number(u>=4.02)
  const folding=smooth((t-fold)/3.39)
  return {count,clerk,hand,cart,hold,index,folding,inMotion,walking:u>1.28&&u<3.04||u>4.46&&u<6.5,
    outward:u>=4.02,unloading:t>9.75&&t<lastBox,delivered:t>=finished}
}

// At either end choose the sheltered shop arcade or the market aisle.
// During the crossing stick to that choice, including after a reload.
export function shoppingWalk(t:number,i:number,rain:boolean,since:number){
  const leg=31,clock=t+i*11.7
  const east=Math.floor(clock/leg)%2===0,u=clock%leg
  const covered=since>=u?rain:!rain
  const side=i%2?1:-1,s=covered?side*4.83:side*.319
  const dx=clamp((u-3.5)/24)
  const x=lerp(-949,-914.7,east?dx:1-dx)
  const z=-243.66+s*Math.min(1,u/3.5,(leg-u)/3.5)
  return {x,z,east,covered,turn:u<3.5||u>27.5}
}
