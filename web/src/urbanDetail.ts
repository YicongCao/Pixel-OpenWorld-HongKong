import * as T from 'three'
import type { Art } from './art'
import type { Game } from './journey'
import { fixtures, nathanReturns } from './urbanFronts'
import { urbanLife } from './urbanLife'
import { cantonReturns } from './urbanCanton'

export function urbanDetail(top:T.Group,art:Art){
  const root=new T.Group()
  root.name='Urban · street life'
  top.add(root)
  const kit=fixtures(art),corners=nathanReturns(root,kit),canton=cantonReturns(root,kit,art)
  const life=urbanLife(root,art,kit)
  return (g:Game,yaw:number,eye:T.Vector3)=>{
    const {x,z,y}=g.p
    root.visible=!g.rail&&y>=0&&y<6&&x> -1090&&x<272&&z<48&&z> -257
    if(!root.visible)return 0
    const aboard=g.phase==='seated'
    kit.light(g.hour,g.rainAmount)
    corners(g,yaw,aboard)
    canton(g.p,eye,aboard)
    return life(g,yaw)
  }
}
