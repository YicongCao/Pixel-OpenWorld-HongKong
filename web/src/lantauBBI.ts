import * as T from 'three'
import type { Art } from './art'
import { bbiKit, type BbiCamera } from './lantauBBIKit'
import { platforms } from './lantauBBIPlatform'
import { bbiPassage } from './lantauBBISubway'
import { bbiYard } from './lantauBBIYard'
import { bbiLife } from './lantauBBILife'

export function lantauBBI(parent:T.Group,art:Art){
  const k=bbiKit(parent,art)
  bbiYard(k)
  platforms(k)
  const moveLifts=bbiPassage(k)
  const people=bbiLife(k)
  k.root.visible=false
  return (p:BbiCamera,yaw:number,clock:number,hour:number,rain:boolean|number,follow:boolean)=>{
    const f=k.activate(p,yaw,hour,Number(rain),follow)
    if(!f)return 0
    moveLifts(p,yaw)
    return people(p,yaw,clock,hour,Number(rain),follow,f.low)
  }
}
