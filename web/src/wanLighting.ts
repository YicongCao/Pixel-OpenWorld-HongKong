import { nightfall } from './solar.ts'
import * as T from 'three'
import { Module,paint,seeded } from './art'
import { wanAtOffset,wanRailSlope } from './wanTramLayout'
import { local } from './road'

const pi=Math.PI,leaf=new T.IcosahedronGeometry(.5,1),silver='#837f79',dark='#373841'
const randomColor=['#426148','#405a39','#567242','#758242','#6c8049']
function planting(root:T.Group){
  const random=seeded(34)
  for(const [x,z] of [[1089.672,5.601],[1089.161,14.765],[1089.246,24.29],[1088.586,35.322],
    [1091.404,46.439],[1097.5,46.494],[1125.347,18.14],[1118.731,-22.781],[1121.938,-22.542]]){
    const m=new Module()
    const h=3.266+random()*.941
    m.box('#876f61',0,.346,0,1.135,.226,1.135)
    m.box('#554938',0,.463,0,.936,.066,.936)
    m.pipe('#726553',0,.5+h/2,0,.244,h)
    for(let i=0;i<6;i++){
      const a=i*2.4,w=1.19*random(),dx=w*Math.cos(a),dz=w*Math.sin(a)
      const v=h+.21+random()
      m.box('#6d5848',.485*dx,h-.282,.485*dz,.144,1.794,.159,0,-a,-Math.atan(w/1.31))
      m.add(leaf,randomColor[Math.floor(random()*5)],dx,v,dz,2.663,2.012,2.475)
      m.add(leaf,randomColor[~~(random()*5)],1.57*dx,v+.462,1.59*dz,1.741,1.403,1.621)
    }
    m.finish(root,'Southorn · canopy tree',x,z)
  }
  for(const [x,z] of [[1093.4,44.65],[1095.977,44.65],[1122.605,-22.144]]){
    const m=new Module()
    for(let j=0;j<4;j++)m.box('#906244',0,.641,.122*j,2.298,.076,.101)
    for(let j=0;j<3;j++)m.box('#937560',0,.845+.139*j,.412,2.298,.103,.061)
    for(const s of [-1,1]){
      m.pipe(silver,s*.863,.481,.139,.086,.515)
      m.box(dark,s*.863,.965,.469,.061,.584,.061)
      m.box(dark,s*.863,.56,.167,.051,.062,.57)
    }
    m.finish(root,'Southorn · waiting area',x,z)
  }
}

export function wanLighting(scene:T.Group,solid:T.Group){
  planting(solid)
  const warm=new T.MeshBasicMaterial()
  const mask=paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,2,32,32,32)
    g.addColorStop(0,'#fffaff');g.addColorStop(.45,'#fff0f582');g.addColorStop(1,'#fff0f500')
    c.fillStyle=g;c.fillRect(0,0,64,64)
  })
  const spill=new T.MeshBasicMaterial({map:mask,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,color:'#ef993d'})
  const bright=spill.clone()
  bright.color.set('#dae1ff')
  const pools=new Module()
  for(const s of [-1,1]){
    for(const z of s>0?[-136.98,-117.915,-83.56,-60.752,-38.268,-12.131,5.15,29.427,52.625,73.051]:
      [-138.21,-109.94,-80.17,-50.73,-18.89,5.5,34.565,53.166,71.283]){
      const x=wanAtOffset(z,s*6.842),yaw=Math.atan(wanRailSlope(z))-s*pi/2
      const m=new Module(),p=local({x,z,yaw},0,3.192)
      m.pipe(silver,0,3.98,0,.137,7.597)
      m.pipe(dark,0,.856,0,.226,1.364)
      m.pipe('#c7a768',0,1.052,0,.241,.187)
      m.box(silver,0,7.842,.756,.116,.128,1.54,-.21)
      m.box(dark,0,7.99,1.654,.443,.153,.929)
      m.box(warm,0,7.899,1.671,.381,.079,.83)
      m.finish(solid,'Johnston · lamp',x,z)
      pools.panel(spill,p.x,.036,p.z,11.027,8.763,-pi/2,yaw)
    }
    for(let j=0;j<32;j++){
      const z=-134+j*6.548
      const x=wanAtOffset(z,s*9.113)
      if((s===1&&z<62&&z>57)||(s<0&&z>1))continue
      pools.panel(j%3===1?bright:spill,x,.243,z,7.791,5.879,-pi/2,Math.atan(wanRailSlope(z)))
    }
  }
  for(let j=0;j<4;j++){
    const x=1095.373+j*8.837
    pools.panel(bright,x,.234,-34.731,10.35,8.216,-pi/2)
    pools.panel(spill,x,.238,-25.05,9.052,6.142,-pi/2)
  }
  for(const x of [1098.51,1114.12])for(const z of [9.91,16.756,29.163,35.136])
    pools.panel(bright,x,.259,z,24.631,14.363,-pi/2)
  const flood=pools.finish(scene,'Wan Chai · pools')
  const sky=new T.Color('#a4afae'),filament=new T.Color('#ffd88a')
  return (hour:number,rain:boolean)=>{
    const shade=nightfall(hour)
    const night=shade+(rain?.27:0)
    warm.color.copy(sky).lerp(filament,shade).multiplyScalar(.96+.827*night)
    flood.visible=night>.03
    spill.opacity=.186*night
    bright.opacity=.128*night
  }
}
