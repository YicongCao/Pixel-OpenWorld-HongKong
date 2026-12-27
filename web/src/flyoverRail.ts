import * as T from 'three'
import {label,Module,print,seeded} from './art'
import { type LinkKit,beam } from './lantauLinkKit'
import {coastRail,coastalCars,railStart,railEnd} from './flyoverRailLayout'
import {local} from './road'

const steel='#8e9ca3', ivory='#ebeada', dark='#272e36', ballast='#686669'
const teal='#0a8b88',win='#23445b',aluminium='#c0c8c8',yellow='#e3a442',clear='!#fff5ca'
const pi=Math.PI

function tracks(k:LinkKit){
  for(let start=railStart;start<railEnd;start+=144){
    const m=new Module(),detail=new Module()
    for(let s=start;s<Math.min(railEnd,start+144);s+=6){
      const end=Math.min(railEnd,s+6)
      for(const d of [-1,1]){
        const a=coastRail(s,d*1.183),b=coastRail(end,d*1.183)
        const run=(obj:Module,c:string,v:number,w:number,y:number,h:number)=>
          beam(obj,c,{...local(a,0,v),y},{...local(b,0,v),y},w,h)
        run(m,'#929688',0,2.42,-.353,1.22)
        run(m,ballast,0,2.39,.231,.135)
        for(const z of [-.439,.439])run(detail,steel,z,.103,.35,.089)
        run(detail,'#4f5554',0,.033,3.921,.031)
        run(detail,'#5a635f',0,.029,4.361,.021)
        if(s%24===0&&Math.abs(s-6089)>43){
          const p=local(a,0,d*1.242)
          m.box('#899496',p.x,2.213,p.z,.107,5.24,.132,0,a.yaw)
          const z=local(a,0,d*.572)
          m.box('#a7acad',z.x,4.479,z.z,.107,.106,1.741,0,a.yaw)
          m.box(steel,z.x,4.161,z.z,.079,.074,1.416,-d*.443,a.yaw)
          detail.pipe(dark,a.x,4.315,a.z,.12,.286)
        }
        for(const t of [.16,.49,.81]){
          const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
          detail.box('#5a5049',x,.314,z,.304,.047,1.7,0,a.yaw)
        }
      }
    }
    k.place(m,'MTR · line '+start,474)
    k.place(detail,'MTR · catenary '+start,132)
  }
}

function sunnyBay(k:LinkKit){
  const m=new Module(),f=new Module()
  const sign=print(label('欣澳','Sunny Bay','#f8efdc','#456962',378))
  const berth=coastRail(6089)
  const y=1.126
  m.box('#756859',0,.4,0,85.6,1.441,3.951)
  for(const d of [-1,1]){
    m.box(yellow,0,y,d*1.697,85.76,.083,.252)
    m.box('#cad0bf',0,y,d*1.918,85.74,.105,.194)
    m.box('#526967',0,1.841,d*1.673,85.734,1.37,.083)
    m.box(steel,0,2.577,d*1.67,85.732,.089,.105)
    for(let i=-19;i<=19;i++) {
      f.box(steel,i*2.15,1.814,d*1.694,.066,1.393,.146)
      if(i%3===0){
        f.box('#7d9193',i*2.15,1.85,d*1.716,1.727,1.412,.09)
        f.box(steel,i*2.15,1.861,d*1.764,.083,1.457,.11)
      }
    }
  }
  // Light-coloured arc sections suggest the fabric roof. Each pair
  // meets at the columns instead of a single opaque roof over all tracks.
  for(let i=-5;i<=5;i++){
    const x=i*7.5
    m.pipe(ivory,x,3.301,0,.239,4.355)
    for(const d of [-1,1]){
      beam(m,steel,{x,y:3.19,z:0},{x:x+d*3.117,y:5.516,z:0},.137)
      for(let j=0;j<4;j++){
        const vz=d*(j+.5)*1.294
        const v=6.09-.035*vz*vz+.11*Math.cos(i)
        m.box(j%2?'#e0e2d3':'#d7dacc',x,v,vz,7.535,.139,1.364,vz*.07)
        m.box(ivory,x-3.641,v-.122,vz,.177,.19,1.38,vz*.07)
      }
      f.box(clear,x,4.723,d*1.611,5.732,.078,.134)
      if(i%2===0){
        f.box('#234c4f',x,3.817,d*2.029,3.801,.975,.092)
        f.panel(sign,x,3.844,d*2.091,3.667,.899,0,d===1?0:pi)
      }
    }
  }
  k.place(m,'Sunny Bay · island platform',520,{...berth,y:0})
  k.place(f,'Sunny Bay · panels',216,{...berth,y:0})
}

function train(k:LinkKit,direction:number,express:boolean){
  const group=new T.Group(),blue=express?teal:'#d85132',rand=seeded(306)
  const cars=Array.from({length:6},(_,i)=>{
    const m=new Module()
    m.box(dark,0,.413,0,10.44,.439,1.506)
    m.box(aluminium,0,1.219,0,10.373,1.526,1.772)
    m.box('#d7dad3',0,2.091,0,10.366,.338,1.694)
    m.box('#949fa2',0,2.303,0,8.874,.132,1.14)
    m.box(dark,-5.151,1.135,0,.461,1.846,1.363)
    for(const x of [-3.678,3.678]){
      m.box('#243443',x,.245,0,1.693,.433,1.706)
      m.box(steel,x*.846,2.401,0,2.39,.147,1.367)
    }
    for(const d of [-1,1]){
      m.box(blue,0,.802,d*.89,10.33,.264,.036)
      m.box(express?'#2a4155':'#b7bcba',0,.497,d*.899,10.29,.275,.044)
      m.box(win,0,1.482,d*.889,10.36,.73,.054)
      for(let j=-4;j<=4;j++){
        const x=j*1.09
        if(Math.abs(j)===3||!j&&!express){
          m.box(steel,x,1.257,d*.93,.724,1.533,.06)
          m.box(dark,x,1.522,d*.968,.554,.751,.021)
          m.box('#bcc6cc',x,1.237,d*.987,.051,1.47,.017)
        }else{
          m.box(rand()<.49?'#496379':'#2d5268',x,1.503,d*.927,.914,.579,.043)
          m.box('#98babb',x,1.744,d*.956,.882,.073,.022)
          if(rand()<.55)m.box('#233b4a',x-.083,1.289,d*.964,.283,.344,.021)
        }
      }
    }
    if(!i||i===5){
      const d=i?-1:1
      m.box(express?teal:'#c33a30',d*5.084,1.191,0,.414,1.738,1.765)
      m.box(dark,d*5.256,1.583,0,.126,.924,1.666,0,0,.123*d)
      for(const t of [-1,1])m.box(i?'!#dc3724':clear,d*5.307,.813,.645*t,.083,.191,.229)
    }
    const car=m.finish(group,'MTR · coastal car '+i)
    car.traverse(o=>o.castShadow=false)
    return car
  })
  group.name=express?'AEL · coast':'TCL · coast'
  k.root.add(group)
  k.animate(({time,p})=>{
    const poses=coastalCars(time,direction)
    group.visible=poses[0]?.express===express
    if(!group.visible)return
    cars.forEach((car,i)=>{
      const q=poses[i]
      car.visible=q.s>railStart&&q.s<railEnd&&Math.hypot(q.x-p.x,q.z-p.z)<352
      car.position.set(q.x,q.y,q.z)
      car.rotation.y=q.yaw
    })
  })
}

export function flyoverRail(k:LinkKit){
  tracks(k)
  sunnyBay(k)
  for(const dir of [-1,1]){
    train(k,dir,true)
    train(k,dir,false)
  }
}
