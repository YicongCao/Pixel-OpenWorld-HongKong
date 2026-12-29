import * as T from 'three'
import type {Art} from './art'
import type {Game} from './journey'
import {Blocks} from './coachBlocks'
import {coachSouth} from './coachSouth'
import {coachEast} from './coachEast'
import {coachWest} from './coachWest'
import {coachNathan} from './coachNathan'
import {coachIsland} from './coachIsland'
import {lockhartReserve} from './lockhartLayout'
import {citySites} from './coachCitySites'

export function coachInfill(top:T.Group,art:Art){
  const root=new T.Group()
  root.name='Coach · street returns'
  top.add(root)
  const blocks=new Blocks(art)
  coachSouth(blocks)
  coachWest(blocks)
  coachEast(blocks)
  coachNathan(blocks)
  coachIsland(blocks)
  for(const [x,z,yaw,w,d,n,way] of citySites){
    if(way===1223091711||way===107324767||lockhartReserve({x,z}))continue
    blocks.building(x>420?'Island · upper streets':'Kowloon · upper streets',{x,z,yaw},w,d,n,way%6)
  }
  blocks.finish(root)
  const cells=root.children.map(obj=>({obj,box:new T.Box3().setFromObject(obj)}))
  return (g:Game,_yaw:number,eye:T.Vector3,close=true)=>{
    root.visible=!g.rail
    if(!root.visible)return
    for(const {obj,box} of cells){
      obj.visible=box.distanceToPoint(eye)<165
      if(obj.name.includes('flyover parapet'))obj.visible&&=close||g.phase!=='seated'&&g.p.y>1.6&&g.p.z> -518
    }
  }
}
