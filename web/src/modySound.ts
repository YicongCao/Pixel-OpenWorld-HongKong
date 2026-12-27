import type { Point } from './road.ts'

type Source = Point & { distance:number }
export type ModyScene = {
  stop:'h2k'|'h1', yaw:number, stopped:boolean, meeting:number, waiting:number,
  canopy:number, wet:number, load:number, hotelTime:number,
  wheels?:Source, steps?:Source, shelter?:Point
}
type Frame = {modyScene?:ModyScene|null,listener:Point & {y:number},clock:number,seat:string}
type Noise = (to:AudioNode,hz:number,level:number,duration:number,delay?:number,q?:number)=>void

// All transients share ambience's noise, pause gate and volume. Quantise
// contacts by travelled metres, including the short pauses at the doorway.
export function modySound(master:AudioNode,burst:Noise) {
  let last:ModyScene|null|undefined, clock=-1
  const pan=Array.from({length:3},()=>{
    const node=master.context.createStereoPanner()
    node.connect(master)
    return node
  })
  return (f:Frame,continuous:boolean) => {
    const scene=f.modyScene, prev=last, jump=f.clock-clock
    last=scene
    clock=f.clock
    if (!continuous || !scene || prev?.stop!==scene.stop || jump<=0 || jump>.35) return
    const {listener:p,seat}=f
    const {yaw}=scene
    function voice(q:Point,node:StereoPannerNode){
      const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz,p.y-.9)
      if (d>18) return
      const gain=(seat==='street'?1:seat==='open'?.48:.18)/(1+(d/4.25)**2)
      node.pan.value=(dx*Math.cos(yaw)-dz*Math.sin(yaw))/(d+1)
      return (hz:number,level:number,duration:number,delay=0,q=1) =>
        burst(node,hz,gain*level,duration,delay,q)
    }
    const crossed=(a:Source|undefined,b:Source|undefined,stride:number)=>
      a && b && b.distance-a.distance<.76 && Math.floor(b.distance/stride)>Math.floor(a.distance/stride)
    if (scene.steps && crossed(prev.steps,scene.steps,.725)) {
      const pad=voice(scene.steps,pan[0])
      pad?.(324,.132,.16)
      pad?.(1610,.047,.097,.03)
    }
    if (scene.wheels && crossed(prev.wheels,scene.wheels,.51)) {
      const roll=voice(scene.wheels,pan[1])
      roll?.(362,.157,.116)
      roll?.(927,.071,.085,.046)
    }
    if (scene.wheels && prev.load<.98 && scene.load>=.98) {
      const drop=voice(scene.wheels,pan[1])
      drop?.(173,.415,.29)
      drop?.(711,.108,.145,.047)
    }
    if (prev.shelter && scene.shelter && scene.wet>.3 && prev.wet>.3 &&
        ((prev.canopy>.4 && scene.canopy<=.4) || (prev.canopy<.6 && scene.canopy>=.6))) {
      const fold=voice(scene.shelter,pan[2])
      fold?.(1190,.121,.57)
      fold?.(317,.221,.144,.137)
      fold?.(2742,.057,.089,.164)
    }
  }
}
