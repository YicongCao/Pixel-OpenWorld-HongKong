import * as T from 'three'
import {Module,paint,repeated,seeded,type Art} from './art'
import {chaterAxis,chaterSunday} from './chaterLayout'
import {nightfall} from './solar'
import {car} from './coachRoadside'
import {createTaxi} from './taxi'
import type {Game} from './journey'
import {landmark} from './chaterFrontStreet'
import {courthouse,square,garden} from './chaterFrontGarden'

const white='#dfdccb',grey='#a8a59a',mark='#dba542',ruler='#71716c'
const cross=[11,31,96.5]
function surfaces(art:Art){
  const lamp=new T.MeshBasicMaterial(),suite=new T.MeshLambertMaterial({color:'#7b8986',emissive:'#ffc884'})
  const stone=new T.MeshLambertMaterial({map:repeated(art.paving,6,6),color:'#aaa190'})
  const asphalt=new T.MeshLambertMaterial({map:repeated(art.asphalt,25,2),color:'#dfdfd5'})
  const rand=seeded(784)
  const windows=paint(128,48,c=>{
    c.fillStyle='#25445a';c.fillRect(0,0,128,48)
    for(let j=0;j<8;j++)for(let i=0;i<3;i++){
      const x=j*16,y=i*16
      c.fillStyle=rand()<.3?'#50727c':'#405c6d'
      c.fillRect(x,y,15,14)
      c.fillStyle='#7e9494';c.fillRect(x,y,1,14)
      c.fillStyle='#1b3645';c.fillRect(x,y+11,16,2)
      if(rand()<.31){c.fillStyle='#929a8f';c.fillRect(x+1,y,14,2+Math.floor(rand()*6))}
    }
  })
  const wall=new T.MeshLambertMaterial({map:repeated(windows,2,7)})
  const update=(g:Game)=>{
    const t=nightfall(g.hour)
    lamp.color.set('#ffdb99').multiplyScalar(.64+.86*t+.15*g.rainAmount)
    suite.emissiveIntensity=.046+t*.82
  }
  return {lamp,suite,stone,asphalt,wall,update}
}
export type Finishes=ReturnType<typeof surfaces>
// Building coordinates are relative to a ground pivot. A south-facing wall
// uses +v, north-facing uses -v. All dimensions are game metres.
export type Lot=(m:Module,name:string,u:number,v:number,range?:number,turn?:number,cut?:boolean)=>T.Group

function street(lot:Lot,f:Finishes){
  const m=new Module()
  m.box(f.asphalt,78.04,-.046,7.9,156.08,.432,7.8)
  for(const side of [-1,1]){
    for(const [a,b] of (side===1?[[0,8],[14,88],[101,155]]:[[0,8],[14,28],[34,88],[101,155]])){
      m.box(grey,(a+b)/2,.124,7.9+side*3.841,b-a,.192,.115)
      for(const v of [3.42,3.657])m.box(mark,(a+b)/2,.176,7.9+side*v,b-a,.009,.075)
    }
  }
  for(let u=3;u<155;u+=3.7){
    if(cross.some(p=>Math.abs(p-u)<6))continue
    m.box(u>97?'#e8ddb1':white,u,.175,7.9,1.923,.008,.086)
    if(u%2>=1)continue
    for(const k of [3.15,-3.15]){
      m.box(ruler,u,.174,7.9+k,.74,.007,.33)
      for(let i=-2;i<=2;i++)m.box('#3e4243',u+.132*i,.18,7.9+k,.074,.005,.241)
    }
  }
  for(const u of [6.19,26.36,88.5,102.354]){
    m.box(white,u,.184,u>100?10.03:7.9,.231,.011,u>100?3.377:6.835)
  }
  for(const [u,v,d] of [[19,6.16,1],[19,9.635,1],[79.39,6.16,1],[79.39,9.635,1],[110,9.635,-1],[145,6.16,1]]){
    m.box(white,u,.181,v,2.468,.011,.138)
    for(const k of [-1,1])m.box(white,u+.74*d,.181,v+.219*k,1.103,.012,.141,0,k*d*.443)
  }
  for(const [x,z,w,d] of [[4,23.6,8,23.63],[27.5,24.83,27,26.04],[119,-8.35,36,24.658],
    [146.25,-8.35,18.5,24.658],[57,-15,46,22],[84.92,-15,9.827,22]]){
    m.box(f.stone,x,.086,z,w,.252,d)
  }
  // Carry Ice House Street into the recessed gap between the two podiums.
  m.box('#53585c',11,.07,23.92,6,.192,24.234)
  for(const side of [-1,1])for(const h of [2.61,2.828])m.box(mark,11+side*h,.175,23.912,.086,.013,23.751)
  m.box(white,11,.179,13.105,4.773,.01,.204)
  // Jackson Road continues north of the pedestrian crossing.
  m.box('#595e61',96.486,.072,-10.43,9.071,.191,28.886)
  for(let i=0;i<7;i++)m.box(white,96.46,.174,-1.6-i*3.215,.093,.008,1.633)
  for(const s of [-1,1])m.box(mark,96.485+s*4.241,.181,-10.469,.087,.011,28.753)
  // Eastern T-junction. Keep the west kerb clear of the Cotton Tree Drive steps.
  m.box('#54595e',160.306,-.046,5.5,8.452,.432,57)
  for(const [u,a,b] of [[156.15,-23,3.4],[156.15,12.4,34],[164.46,-23,34]]){
    m.box(grey,u,.121,(a+b)/2,.126,.197,b-a)
    for(const d of [.212,.455])m.box(mark,u+(u>160?-d:d),.176,(a+b)/2,.078,.01,b-a)
  }
  for(let i=-7;i<=6;i++)m.box(white,160.306,.176,7.9+i*3.791,.091,.011,1.942)
  m.box(white,154.117,.181,5.977,.243,.009,3.393)
  m.box(f.stone,168.133,.086,5.5,7.202,.252,57)
  lot(m,'遮打道',0,0,155,0,false)
  const west=new Module(),east=new Module()
  for(const [x,i] of [[39,1],[63,2],[70,4],[114,3],[137,1]]){
    const first=x<92
    car(first?west:east,{x,z:9.97,yaw:first?0:Math.PI},.17,i)
  }
  const cars=lot(west,'置地太子 · roadside',0,0,87)
  lot(east,'美利道 · roadside',0,0,87)
  const taxi=createTaxi()
  taxi.position.set(46,.17,9.944)
  cars.add(taxi)
  return (g:Game)=>{
    // On Sundays, pedestrianisation extends eastwards to Jackson Road.
    if(chaterSunday(g.day,g.hour))cars.visible=false
  }
}

export function chaterFront(parent:T.Group,art:Art){
  const root=new T.Group(),origin=chaterAxis(0),f=surfaces(art)
  const entries:{part:T.Group,box:T.Box3,range:number,cut:boolean}[]=[]
  const lot:Lot=(m,name,u,v,range=92,turn=0,cut=true)=>{
    const part=m.finish(root,'Chater · '+name,u,v,turn)
    const box=new T.Box3().setFromObject(part)
    box.expandByScalar(.085)
    entries.push({part,box,range,cut})
    return part
  }
  const cars=street(lot,f)
  courthouse(lot,f)
  square(lot,f)
  garden(lot,f)
  landmark(lot,f)
  root.position.set(origin.x,0,origin.z)
  root.rotation.y=origin.yaw
  root.name='Chater Road · street and precincts'
  parent.add(root)
  const ray=new T.Ray(),target=new T.Vector3(),hit=new T.Vector3(),point=new T.Vector3()
  const c=Math.cos(origin.yaw),s=Math.sin(origin.yaw)
  return (g:Game,yaw:number,eye?:T.Vector3)=>{
    const {x,y,z}=g.p,dx=x-origin.x,dz=z-origin.z
    const u=c*dx-s*dz,v=s*dx+c*dz
    root.visible=!g.rail&&u> -136&&u<297&&v> -156&&v<168
    if(!root.visible)return
    point.set(u,y+1.26,v)
    const a=Math.sin(yaw-origin.yaw),b=Math.cos(yaw-origin.yaw)
    if(eye){
      const x=eye.x-origin.x,z=eye.z-origin.z
      target.set(c*x-s*z,eye.y,s*x+c*z)
    }else target.set(u+35*a,y+19,v+35*b)
    const d=point.distanceToSquared(target)
    for(const {part,box,range,cut} of entries){
      part.visible=box.distanceToPoint(point)<range
      if(!part.visible||!cut)continue
      for(const side of [0,-4,4]){
        ray.origin.set(u+b*side,y+(side?.48:1.26),v-a*side)
        ray.direction.subVectors(target,ray.origin).normalize()
        if(ray.intersectBox(box,hit)&&hit.distanceToSquared(ray.origin)<d+6){part.visible=false;break}
      }
    }
    f.update(g)
    cars(g)
  }
}
