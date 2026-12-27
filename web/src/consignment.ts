import * as T from 'three'
import {Module,type Art} from './art'
import {stallOrigin} from './stallLayout'
import {marketBag,marketStall} from './marketStall'
import {deliveryPose,stallHours} from './marketDay'
import type {Node} from './network'
import {gap,clamp} from './road'
import {actor} from './actor'

function handcart(root:T.Group){
  const base=new Module()
  for(const s of [-1,1]){
    for(const h of [-1,1]){
      base.pipe('#33363c',.329*s,.352,h*.238,.246,.098,Math.PI/2)
      base.pipe('#b3ac8d',.329*s,.352,h*.238,.084,.107,Math.PI/2)
    }
    base.pipe('#908981',.5,.85,.268*s,.049,.83,0,.082)
    base.box('#8c8881',.103,.457,s*.284,1.113,.154,.056)
  }
  base.pipe('#454954',.466,1.246,0,.08,.574,Math.PI/2)
  base.box('#537b74',.084,.501,0,1.124,.105,.658)
  const trolley=base.finish(root,'Tung Choi · handcart')
  const crate=new Module()
  crate.box('#885b3f',0,.024,0,.871,.042,.607)
  for(const s of [-1,1]){
    crate.box('#bf9561',s*.404,.306,0,.035,.573,.614)
    crate.box('#b48357',0,.306,s*.304,.866,.579,.033)
    crate.box('#ead1af',-.205,.35,s*.328,.254,.157,.014)
    crate.box('#83594b',-.205,.38,s*.337,.159,.037,.009)
    crate.box('#7d5440',s*.427,.485,0,.022,.066,.232)
    crate.box('#daab72',0,.606,s*.401,.869,.025,.192,-s*.156)
    crate.box('#c79761',s*.473,.618,0,.175,.03,.61,0,0,-s*.315)
  }
  const carton=crate.finish(root,'Tung Choi · paper carton')
  carton.position.y=.56
  return {trolley,carton}
}

export function replenish(scene:T.Object3D,art:Art){
  const display=marketStall(scene)
  const crew=new T.Group()
  scene.add(crew)
  const {carton,trolley}=handcart(crew)
  const porter=actor(crew,art,2,1.65)
  const clerk=actor(crew,art,1,1.71)
  const bag=Array.from({length:4},(_,i)=>marketBag(crew,i))
  return (p:Node,yaw:number,time:number,hour:number,wet:number,seconds:number)=>{
    const state=stallHours(hour),open=state==='trading'
    const {cart,hand,index,count,clerk:q,outward,walking,inMotion,delivered,hold,folding}=deliveryPose(seconds)
    display(p,yaw,time,open,wet,count,state==='packing')
    crew.visible=open&&gap(p,stallOrigin)<22&&(p.y??.22)<2.4
    if(!crew.visible)return 0
    trolley.visible=seconds>0&&!delivered
    trolley.position.set(cart.x,0,cart.z)
    // Fold flat, lift off the trolley and stow beside the rack before
    // the porter leaves. It stays there until pack-up, even out of view.
    const put=clamp((seconds-42.46)/1.52)
    carton.visible=seconds>0
    carton.scale.y=1-folding*.92
    carton.position.set(cart.x*(1-put)+(stallOrigin.x+1.12)*put,
      .56-.294*put+.555*put*(1-put),cart.z-.536*put)
    if(trolley.visible)porter(cart.x+.836,cart.z,folding===1?'right':'left',seconds*1.45,inMotion,.22,yaw)
    else porter.hide()
    clerk(q.x,q.z,outward||seconds<11?'right':'left',seconds*1.39,walking,.22,yaw)
    for(const [i,item] of bag.entries()){
      item.visible=i===index&&hold
      if(item.visible)item.position.set(hand.x,hand.y,hand.z)
    }
    return trolley.visible?2:1
  }
}
