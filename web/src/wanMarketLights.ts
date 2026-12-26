import * as T from 'three'
import { Module, paint, seeded } from './art'
import { clamp, type Pose } from './road'
import { half, type Frame, type MarketKit } from './wanMarketKit'
import { along, blueAxis, crossAxis, leeTungMouth, leeTurn, on, streetAxis, toyAxis } from './wanMarketLayout'
import { carriageway } from './wanMarketStreet'

// Indirect colour on paving is deliberately shallow. One instanced pass per
// surface tint avoids allocating shadow-casting lights to every little shop.
export function streetLight(k:MarketKit){
  const m=new Module()
  const soft=paint(48,48,c=>{
    const light=c.createRadialGradient(24,24,1,24,24,24)
    light.addColorStop(0,'#ffffffff')
    light.addColorStop(.45,'#ffffff73')
    light.addColorStop(1,'#ffffff00')
    c.fillStyle=light;c.fillRect(0,0,48,48)
  })
  const random=seeded(7558)
  const ripple=paint(48,84,c=>{
    for(let j=0;j<142;j++){
      const y=random()*84
      const d=Math.sin(Math.PI*y/84)
      const width=Math.floor(3+random()*21*d)
      c.fillStyle='rgba(255,255,255,'+(.24*d)+')'
      c.fillRect(Math.floor(24-width/2+random()*13-7),Math.floor(y),width,1)
    }
  })
  const material=(color:string,map=soft)=>new T.MeshBasicMaterial({
    color,map,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
  })
  const warm=material('#ffa867'),peach=material('#f77942'),cool=material('#afedfa')
  const gold=material('#fed299',ripple),silver=material('#b8def0',ripple)
  function wash(p:Pose,u:number,v:number,w:number,h:number,tone:T.Material=warm){
    const a=on(p,u,v)
    m.panel(tone,a.x,.234,a.z,w,h,-half,p.yaw)
    m.panel(tone===cool?silver:gold,a.x,.239,a.z,w*.67,h*1.18,-half,p.yaw)
  }
  for(const x of [7.71,17.34,27.14,34.679,56.37,75.45]){
    const side=x===7.71||x===17.34||x===56.37?-1:1
    wash(toyAxis,x,2.589*side,5.616,5.22,side===1?warm:cool)
  }
  for(const u of [6.168,13.411,24.345,36.926,44.623])
    wash(crossAxis,u,u>21?2.79:-2.682,6.21,4.491,u<35?warm:cool)
  const mouth=along(leeTungMouth,leeTurn)
  wash(mouth,7.834,-2.476,4.327,4.112,peach)
  wash(mouth,11.481,2.323,4.268,4.916)
  for(const u of [-19.071,-10.382,-.99,8.49,17.649,24.86]){
    wash(streetAxis,u,-2.619,5.306,5.886)
    wash(streetAxis,u-1.18,.049,6.246,4.835,peach)
    if(u>0)wash(streetAxis,u+1.26,4.979,5.63,5.17)
  }
  for(const u of [-91,-82.1,-70.3,-59.12,-43.46,-32.23,-22.41,-9.22,20.44,32.85]){
    wash(carriageway(u,0),0,u< -23?-3.71:3.71,7.28,5.177)
  }
  wash(blueAxis,3.358,-1.008,4.468,3.911)
  wash(blueAxis,8.062,-1.181,3.091,3.101,cool)
  const mat=m.finish(k.surface,'warm light on paving')
  return (f:Frame)=>{
    const dark=clamp(Math.max((f.hour-17.54)/1.56,(6.96-f.hour)/1.32))
    const rain=clamp(f.rain)
    mat.visible=!f.indoors&&(dark>.01||rain>.02)
    warm.opacity=.234*dark
    peach.opacity=.211*dark
    cool.opacity=.141*dark
    gold.opacity=silver.opacity=rain*(.083+.262*dark)
  }
}
