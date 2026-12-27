import * as T from 'three'
import {Module,shade,type Art} from './art'
import {streamCars} from './flyoverFlow'
import {motorwayLamps,vehicleLights} from './vehicleLights'
import type {Point} from './road'

const white='#e2e5d9',metal='#a2adab',coal='#202a32',iron='#505965'
const rubber='#1d222c',red='!#d93538',head='!#fff2c9',sun='#e5af30',pi=Math.PI
const bodies=['#c82937','#16507a','#dfe2d5','#89989c','#b0363b','#214f40','#336580','#e9d59a']
const wheel=new T.CylinderGeometry(.5,.5,1,10)
const mirror='#78a3ae'
function vehicle(type:number) {
  const m=new Module(),hub=new Module()
  const cargo=type>5,taxi=type===0,van=type===2||type===3
  const finish=bodies[type],w=cargo?1.183:van?.945:.864,length=cargo?5.32:van?2.568:2.292
  const glass='#233c4c',r=cargo?.467:van?.37:.324
  const axles=cargo?[3.997,-1.915,-3.32,-4.59]:[-length*.639,length*.622]
  for(const x of axles){
    m.add(wheel,rubber,x,r,0,r*2,w*2.032,r*2,pi/2)
    m.add(wheel,metal,x,r,0,r*1.298,w*2.051,r*1.298,pi/2)
    for(const d of [-1,1]){
      hub.box(iron,x,r,w*d*1.037,r*.921,.047,.017)
      hub.box(iron,x,r,w*d*1.037,.048,r*.912,.018)
    }
  }
  m.box(iron,0,r+.128,0,length*2,.391,w*1.67)
  m.box(white,length-.032,r+.08,0,.102,.161,.56)
  m.box(sun,-length-.041,r+.079,0,.107,.166,.527)
  if(cargo){
    m.box(finish,4.141,1.844,0,2.281,1.927,w*2)
    m.box(glass,4.46,2.29,0,1.712,.882,2.368)
    m.box(coal,5.293,1.461,0,.115,.608,1.518)
    m.box(white,4.071,2.937,0,2.413,.376,2.336)
    m.box(iron,-1.16,1.12,0,8.031,.394,2.24)
    const tint=type===6?'#9d473b':'#20436a'
    m.box(tint,-1.198,2.48,0,7.953,2.327,2.367)
    for(const d of [-1,1]){
      for(let i=0;i<16;i++)m.box(type===6?'#b55843':'#1e5782',-4.93+.497*i,2.469,d*1.184,.154,2.266,.09)
      for(const i of [1,2])m.box(metal,-5.202,2.516,d*i*.433,.073,2.2,.052)
      m.box(white,3.52,1.584,d*w,.891,.089,.079)
    }
  }else{
    const h=van?1.97:taxi?1.527:1.395
    m.box(finish,0,.761,0,length*2,.651,w*1.993)
    m.box(glass,van?-.217:-.09,(h+1.04)/2,0,van?4.281:2.545,h-.978,w*1.792)
    m.box(taxi?white:finish,van?-.21:-.109,h,0,van?4.295:2.414,.159,w*1.849)
    if(taxi){
      m.box('#a32023',0,h+.11,0,.393,.196,.584)
      m.box(head,0,h+.179,0,.421,.132,.497)
    }
    if(van){
      m.box(type===2?white:finish,-.94,1.521,0,2.778,.856,w*1.844)
      for(const d of [-1,1])m.box(type===2?'#578ca5':sun,-.951,1.361,d*w*.926,2.737,.213,.047)
    }
    m.box(mirror,van?1.994:1.383,h*.5+.528,0,.092,h-.954,w*1.716,0,0,van?.326:.734)
    m.box(glass,van?-2.35:-1.502,h*.5+.528,0,.113,h-.878,w*1.719,0,0,van?0:-.62)
    for(const d of [-1,1]){
      m.box(iron,1.026,1.171,d*w*1.06,.274,.137,.216)
      m.box(metal,.24,h*.5+.508,d*w*.913,.104,h-.99,.053)
      for(const x of [-1,.182])m.box(white,x,.997,d*w,.202,.052,.026)
    }
  }
  for(const d of [-1,1]){
    m.box(head,length+.009,r+.349,d*w*.764,.085,.143,.367)
    m.box(red,-length-.025,r+.272,d*w*.796,.067,.184,.328)
    m.box(sun,-length-.026,r+.427,d*w*.796,.063,.075,.242)
  }
  return {m,hub,axles,r,kit:motorwayLamps(length,w,r)}
}

export function flyoverTraffic(scene:T.Group,art:Art) {
  const group=new T.Group()
  scene.add(group)
  group.name='A21 · motorway traffic'
  const keys=Array.from({length:8},(_,i)=>vehicle(i))
  const lamps=vehicleLights(group)
  const parts=new Map<T.BufferGeometry,Map<T.Material,T.InstancedMesh>>()
  const all:T.InstancedMesh[]=[]
  const bake=(m:Module)=>{
    const cuts=[]
    for(const [g,paints] of m.batches){
      if(!parts.has(g))parts.set(g,new Map())
      const map=parts.get(g)!
      for(const [surface,items] of paints){
        if(!map.has(surface)){
          const mesh=new T.InstancedMesh(g,surface,3072)
          mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
          mesh.frustumCulled=false
          mesh.receiveShadow=true
          group.add(mesh)
          map.set(surface,mesh);all.push(mesh)
        }
        cuts.push({mesh:map.get(surface)!,items})
      }
    }
    return cuts
  }
  const batches=keys.map(({m,hub})=>({main:bake(m),wheels:bake(hub)}))
  const shadow=new T.InstancedMesh(new T.PlaneGeometry(),shade(art.contact),64)
  shadow.frustumCulled=false
  group.add(shadow)
  const local=new T.Matrix4(),world=new T.Matrix4(),spin=new T.Matrix4()
  const angles=new T.Euler(0,0,0,'YXZ')
  return (p:Point,s:number,clock:number,hour:number,rainAmount:number)=>{
    group.visible=s>1410&&s<14510
    if(!group.visible)return
    for(const mesh of all)mesh.count=0
    shadow.count=0
    lamps.begin(p,hour,rainAmount)
    for(const q of streamCars(clock,s)){
      const distance=Math.hypot(q.x-p.x,q.z-p.z)
      if(distance>355)continue
      const {main,wheels}=batches[q.type],{r}=keys[q.type]
      world.makeRotationFromEuler(angles.set(0,q.yaw,q.pitch,'YXZ')).setPosition(q.x,q.y,q.z)
      for(const {mesh,items} of main)for(const item of items){
        local.multiplyMatrices(world,item.matrix)
        mesh.setMatrixAt(mesh.count,local)
        mesh.setColorAt(mesh.count++,item.color)
      }
      if(distance<85){
        lamps.motorway(q,keys[q.type].kit)
        spin.makeRotationZ(-q.dir*q.s/r)
        for(const {mesh,items} of wheels)for(const item of items){
          local.multiplyMatrices(spin,item.matrix).copyPosition(item.matrix).premultiply(world)
          mesh.setMatrixAt(mesh.count,local)
          mesh.setColorAt(mesh.count++,item.color)
        }
        local.makeRotationX(-pi/2).scale(new T.Vector3(q.type>5?15:7,3.42,1)).setPosition(0,.027,0)
        shadow.setMatrixAt(shadow.count++,local.premultiply(world))
      }
    }
    for(const mesh of all){
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
    }
    shadow.instanceMatrix.needsUpdate=true
    lamps.finish()
  }
}
