import * as T from 'three'
import { Module, paint, print, seeded } from './art'
import { nightfall } from './solar.ts'
import type { Point } from './road.ts'
import { wekHall, wekBridge } from './westWalkLayout.ts'

// +U goes west towards Elements. +V points towards the camera (north).
// Heights below are relative to each floor, except for the lift cabin.
export const pi=Math.PI,sides=[-1,1],white='#e5e7e4',silver='#9aaeb6',ink='#233749',iron='#596c79',tube='!#fff5d7'
export type Pt=[number,number,number]
export type Colour=string|T.Material

export function floorGroup(scene:T.Group,name:string,y:number) {
  const g=new T.Group()
  g.name='WEK · '+name
  g.position.y=y
  g.rotation.y=-pi/2
  scene.add(g)
  return g
}
function ordinate(line:Point[],u:number) {
  let i=1
  while(i<line.length-1&&line[i].z<u)i++
  const a=line[i-1],b=line[i]
  return -a.x-(b.x-a.x)*(u-a.z)/(b.z-a.z)
}
export const hallV=(u:number)=>ordinate(wekHall,u)
const bridgeAxis=wekBridge.slice(3)
export const bridgeV=(u:number)=>ordinate(bridgeAxis,u)

export function beam(m:Module,color:Colour,a:Pt,b:Pt,width:number,h:number) {
  const [x,y,z]=a,u=b[0]-x,v=b[2]-z,t=b[1]-y
  m.box(color,x+u*.5,y+.5*t,z+.5*v,Math.hypot(u,v,t)+.021,h,width,0,-Math.atan2(v,u),Math.atan2(t,Math.hypot(u,v)))
}

// Join cross sections with continuous metre-based UVs even round a corner.
export function deck(m:Module,mat:T.Material,rows:number[][],y:number) {
  const vertices:number[]=[],uv:number[]=[],indices:number[]=[]
  rows.forEach(([u,a,b],i)=>{
    for(const v of [a,b]){
      vertices.push(u,y,v)
      uv.push(u/3.4,-v/3.4)
    }
    const k=2*i
    if(i)indices.push(k-2,k-1,k,k,k-1,k+1)
  })
  const geom=new T.BufferGeometry()
  geom.setIndex(indices)
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.computeVertexNormals()
  const floor=new T.Mesh(geom,mat)
  floor.receiveShadow=true
  m.root.add(floor)
}

function tiles(seed:number,base:string,grout:string) {
  const rand=seeded(seed)
  const map=paint(192,192,c=>{
    c.fillStyle=base
    c.fillRect(0,0,192,192)
    for(let j=0;j<5800;j++){
      c.fillStyle=j%3?'#ffffff37':'#33281930'
      c.fillRect(Math.floor(rand()*192),Math.floor(rand()*192),1+Math.floor(rand()*2),1)
    }
    c.fillStyle=grout
    for(let k=0;k<4;k++){
      c.fillRect(k*48,0,1,192)
      c.fillRect(0,k*48,192,1)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return new T.MeshLambertMaterial({map})
}

export function surfaces(){
  const terrazzo=tiles(123,'#d6cdc0','#9b938f')
  const slate=tiles(342,'#78828c','#a6aeb0')
  const glazing=new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:'#b3ddf4',opacity:.22,side:T.DoubleSide})
  const light=new T.MeshBasicMaterial({color:'#fcf5e1'})
  const sky=new T.MeshBasicMaterial(),silverSky=new T.MeshBasicMaterial()
  const profile=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#ffffffdf')
    g.addColorStop(.43,'#fff5e043')
    g.addColorStop(1,'#fff3e000')
    c.fillStyle=g
    c.fillRect(0,0,128,128)
  })
  const gleam=new T.MeshBasicMaterial({map:profile,color:'#fff1c2',transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const sun=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:'#fff5ce'})
  const update=(hour:number,wet:number)=>{
    const night=nightfall(hour)
    sky.color.set('#bde3ef').lerp(darkSky,night)
    silverSky.color.set('#86abbc').lerp(dusk,night)
    light.color.set('#fff0cd').multiplyScalar(1.15+night*.24)
    sun.opacity=.185*(1-night)*(1-wet*.89)
    gleam.opacity=.33+.27*night
  }
  const darkSky=new T.Color('#172847'),dusk=new T.Color('#314359')
  return {terrazzo,slate,glazing,light,sky,silverSky,gleam,sun,update}
}
export type Surface=ReturnType<typeof surfaces>

// Letter blocks and direction order from the archived A and M photographs.
// Arrows are reoriented to the side view. No timetable or boarding gate.
export function guide(m:Module,u:number,y:number,v:number,key:'A'|'M'|'lift'|'station'|'rail',width:number) {
  const [zh,en]={
    A:['柯士甸站','Austin Station'],M:['圓方　九龍站','ELEMENTS   ·   Kowloon Station'],
    lift:['升降機','Lift   L1 / G / B1 / B3M'],station:['香港西九龍站','Hong Kong West Kowloon Station'],
    rail:['高速鐵路','High Speed Rail'],
  }[key]
  const sign=print(paint(576,112,c=>{
    c.fillStyle='#10151e'
    c.fillRect(0,0,576,112)
    c.fillStyle='#fff9e7'
    c.textBaseline='middle'
    c.textAlign='center'
    c.font='bold 74px Arial'
    const exit=key==='A'||key==='M'
    if(exit){
      c.fillText(key==='A'?'←':'→',53,53)
      c.fillStyle='#007340'
      c.fillRect(98,16,78,80)
      c.fillStyle='#f4fff3'
      c.font='bold 52px "PingFang HK",sans-serif'
      c.fillText('出',137,44)
      c.font='bold 21px Arial'
      c.fillText('EXIT',137,83)
      c.fillStyle='#3d5869'
      c.fillRect(187,16,76,80)
      c.fillStyle='#f7f7e9'
      c.font='bold 66px Arial'
      c.fillText(key,225,60)
    }
    if(key==='rail')c.fillText('←',70,53)
    const mid=exit?418:key==='rail'?323:288
    c.font='bold 46px "PingFang HK",sans-serif'
    c.fillText(zh,mid,38,exit?278:530)
    c.font='600 24px Arial'
    c.fillText(en,mid,83,exit?284:512)
  }))
  m.box(ink,u,y,v,width+.113,1.04,.194)
  m.panel(sign,u,y,v+.105,width,.94)
}
