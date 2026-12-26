import * as T from 'three'
import { shade,type Art } from './art'
import { clips,views,kits,courtPixels,atlasHeight,atlasWidth,anchor,cellHeight,cellWidth,standingHeight,
  type CourtFrame } from './courtAtlas'

const base=new T.PlaneGeometry()
let atlas:T.DataTexture
export function courtPlayer(parent:T.Group,art:Art,kit:number,height:number){
  if(!atlas){
    atlas=new T.DataTexture(courtPixels(),atlasWidth,atlasHeight)
    atlas.magFilter=atlas.minFilter=T.NearestFilter
    atlas.colorSpace=T.SRGBColorSpace
    atlas.needsUpdate=true
  }
  const map=atlas.clone()
  const rows=kits.length*views.length
  map.repeat.set(1/clips.length,-1/rows)
  const material=new T.MeshLambertMaterial({map,alphaTest:.5,side:T.DoubleSide,
    emissive:'#ffffff',emissiveMap:map,emissiveIntensity:.204})
  const obj=new T.Mesh(base,material),contact=new T.Mesh(base,shade(art.contact))
  obj.name='Southorn · player '+kit
  obj.castShadow=obj.receiveShadow=true
  const unit=height/standingHeight
  obj.scale.set(cellWidth*unit,cellHeight*unit,1)
  contact.rotation.x=-Math.PI/2
  contact.scale.set(1.628,.717,1)
  parent.add(obj,contact)
  function pose(x:number,z:number,yaw:number,heading:number,frame:CourtFrame,jump=0){
    obj.visible=contact.visible=true
    obj.rotation.y=yaw
    obj.position.set(x,.257+jump+(anchor[1]-cellHeight/2)*unit,z)
    contact.position.set(x,.265,z)
    contact.material.opacity=.83-.986*jump
    const view=Math.round((heading-yaw)*2/Math.PI+1)
    const index=((view%4)+4)%4
    map.offset.set(clips.indexOf(frame)/clips.length,(kit*views.length+index+1)/rows)
  }
  pose.hide=()=>{obj.visible=contact.visible=false}
  return pose
}
