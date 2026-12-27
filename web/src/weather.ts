import { airShelter } from './airportLayout'
import {sailing} from './starSailing'
import {cutCover} from './flyoverSection'
import * as T from 'three'
import { Module, seeded } from './art'
import { tunnelAmount } from './crossHarbourLayout'
import type { Game } from './journey'
import { openTop, isExpress, type Vehicle } from './transit'
import { local } from './road'

export function parasol(index:number) {
  const m=new Module(), tint=['#157d7b','#b94651','#deaa46','#395979','#633963'][index%5]
  m.add(new T.ConeGeometry(.72,.19,8),tint,0,0,0,1,1,1)
  m.add(new T.CylinderGeometry(.72,.72,.048,8),tint,0,-.102,0,1,1,1)
  m.pipe('#463e42',0,-.41,0,.028,1.09)
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4
    m.box('#ebd5ad',.679*Math.sin(a),-.089,.679*Math.cos(a),.067,.039,.066)
  }
  const parent=new T.Group()
  m.finish(parent,'umbrella').rotation.z=.131
  return parent
}

export function rainField(parent:T.Group) {
  const r=seeded(734)
  const drops=new Float32Array(3500*6)
  const cycle=Array.from({length:3500},()=>[r()*62-31,r()*22,r()*62-31,14+r()*6,.23+r()*.42])
  const geometry=new T.BufferGeometry()
  const data=new T.BufferAttribute(drops,3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',data)
  const streaks=new T.LineSegments(geometry,new T.LineBasicMaterial({color:'#cce6fc',transparent:true,opacity:.45,depthWrite:false}))
  streaks.frustumCulled=false
  parent.add(streaks)
  const m=new Module()
  for(let i=0;i<500;i++) {
    const x=r()*28-14,z=r()*28-14
    m.box(i%5?'#74838f':'#9da3a0',x,.023,z,r()*.23+.021,.005,r()*.047+.022)
  }
  const spray=m.finish(parent,'Rain · splashes')
  streaks.name='Rain · falling'
  return(g:Game,bus:Vehicle)=>{
    const express=isExpress(g.line)&&g.phase==='seated'
    const shade=express?cutCover(bus.s??0):g.line==='h1'?0:tunnelAmount(g.p.x,g.p.z)
    const wet=g.rainAmount*(1-shade)*(1-airShelter(g.p))
    streaks.position.y=express?bus.y:0
    const {x,y,z}=g.p
    const tunnel=x< -185 && x> -248 && z>=94 && z<333
    streaks.visible=spray.visible=wet>.02 && !g.rail && !tunnel && y>=.2
    if(!streaks.visible)return
    const boat=g.sail?sailing(g.clock):null
    streaks.material.opacity=wet*(boat?.docked===false?.21:.46)
    const seated=g.phase==='seated'||g.phase==='boarding'||g.phase==='leaving'
    const c=Math.cos(bus.yaw),s=Math.sin(bus.yaw)
    const bc=boat?Math.cos(boat.yaw):0,bs=boat?Math.sin(boat.yaw):0
    const center=seated ? local(bus,12,0) : g.p
    spray.position.set(Math.round(x/6)*6,0,Math.round(z/6)*6)
    spray.visible=g.rain&&Math.abs(z-6)<23&&x>-170&&x<212
    let k=0
    for(const [i,[u,v,w,speed,len]] of cycle.entries()){
      if(i>wet*cycle.length*(boat?.41:1))break
      const h=22-(v+g.time*speed)%22
      const a=center.x+u+h*.15,b=center.z+w
      if(boat&&h<5.58&&Math.abs((a-boat.x)*bc-(b-boat.z)*bs)<14.8&&
        Math.abs((a-boat.x)*bs+(b-boat.z)*bc)<4.3)continue
      if(seated && Math.abs((a-bus.x)*c-(b-bus.z)*s)<5.91 &&
        Math.abs((a-bus.x)*s+(b-bus.z)*c)<1.29 && (!openTop(g.line) || (a-bus.x)*c-(b-bus.z)*s>2.2))continue
      drops[k++]=a; drops[k++]=h; drops[k++]=b
      drops[k++]=a+len*.15; drops[k++]=h+len; drops[k++]=b
    }
    geometry.setDrawRange(0,k/3)
    data.needsUpdate=true
  }
}
