import * as T from 'three'
import { Module, paint, print } from './art'
import { createTaxi } from './taxi'
import { dropoff, link, path2, routeGrade, trafficTime, upper } from './hzmbLayout'
import { bar, half, ink, ivory, lamp, pearl, pi, sides, steel, type Frame, type PortKit } from './hzmbKit'
import { clamp } from './road'

const black='#202126',tyre='#22252b',glass='#2b4252',trim='#4d575e',orange='#e96f20'
const tail='!#f33921',windowBlue='#445f6d'

function destination(route:string,cn:string,en:string){
  return print(paint(336,88,c=>{
    c.fillStyle='#18191d';c.fillRect(0,0,336,88)
    c.fillStyle='#ffad3a';c.textBaseline='middle';c.textAlign='center'
    c.font='bold 58px sans-serif';c.fillText(route,270,45,122)
    c.font='bold 43px sans-serif';c.fillText(cn,104,29,181)
    c.font='bold 23px sans-serif';c.fillText(en,104,67,188)
    c.fillStyle='#1a17263d'
    for(let x=1;x<336;x+=4)c.fillRect(x,0,1,88)
    for(let y=1;y<88;y+=4)c.fillRect(0,y,336,1)
  }))
}

// Independent low-resolution mark on the black waist panel. Proportions
// and placement follow the E2 reference vehicle; no advert or licence plate.
function longWin(){
  return print(paint(166,64,c=>{
    c.fillStyle=orange
    c.font='900 47px sans-serif'
    c.fillText('LWB',41,44,122)
    c.fillRect(42,49,102,6)
    c.fillRect(34,6,6,49)
    for(let j=0;j<4;j++)c.fillRect(5,6+j*10,26,5)
    for(let j=0;j<13;j++)c.fillRect(27-j,7+j*4,6,3)
  }))
}

// Parked buses on the adjacent E / W islands, outside the timed A21 bay.
// The lower windscreen is split at the door pillar, with narrow illuminated
// displays on the front and entry side. All parts are in +X forward space.
function airportBus(parent:T.Group,a31:boolean,mark:T.Material){
  const m=new Module()
  const display=a31?destination('A31','荃灣','TSUEN WAN'):destination('A36','元朗','YUEN LONG')
  m.box(black,0,1.849,0,11.703,2.975,2.471)
  m.box(pearl,-.82,1.094,0,10.036,1.733,2.481)
  m.box(black,0,3.719,0,11.633,1.133,2.442)
  m.box(pearl,0,4.273,0,11.598,.114,2.368)
  m.box(pearl,-3.86,4.362,0,2.451,.092,1.71)
  m.box(orange,-5.786,2.325,0,.184,3.829,2.458)
  m.box(orange,5.784,2.54,0,.152,3.416,2.446)
  for(const s of sides){
    const z=s*1.239
    m.box(black,.682,1.038,z,8.963,1.387,.044)
    m.box(pearl,-2.619,2.642,z,6.223,.968,.047)
    m.box(orange,3.026,3.089,z,5.36,.046,.055)
    m.box(orange,-5.369,.532,z,.964,.559,.052)
    m.box(orange,5.408,2.862,z,.648,.785,.064)
    m.box(orange,5.626,3.754,z,.214,.991,.051)
    for(let j=0;j<9;j++){
      const x=-5.037+1.241*j
      m.box(j===8?windowBlue:glass,x,3.686,z,1.149,.895,.052)
      m.box(j%3?trim:steel,x,4.021,z+s*.032,1.101,.108,.013)
      m.box('#363539',x-.229,3.382,z+s*.034,.367,.254,.017)
      if(j===4||j===8||j===7)continue
      m.box(glass,x,1.579,z,1.158,.893,.073)
      m.box(windowBlue,x+.266,1.956,z+s*.041,.606,.109,.017)
    }
    for(const x of [-3.919,-2.354,3.164]){
      m.pipe(tyre,x,.482,z,.989,.137,half)
      m.pipe('#55545a',x,.482,z+s*.083,.649,.061,half)
      m.pipe('#9b9b96',x,.482,z+s*.129,.347,.033,half)
    }
    bar(m,orange,[.443,.923,z+s*.04],[1.552,.269,z+s*.04],.042)
    bar(m,orange,[5.716,3.226,z+s*.051],[4.065,2.291,z+s*.051],.067)
    m.box(pearl,1.056,.339,z,.991,.279,.061)
    m.box(pearl,5.702,.471,z,.232,.53,.072)
    m.box(pearl,-4.338,2.528,z,1.213,1.224,.05)
    for(let j=0;j<5;j++)m.box(steel,-5.011,1.224+.141*j,z+s*.044,.613,.062,.041)
    m.box(orange,5.81,2.261,1.393*s,.617,.051,.083)
    m.box(black,6.093,2.115,1.393*s,.118,.331,.177)
    m.box(lamp,5.936,.811,.932*s,.077,.148,.276)
    m.box(tail,-5.911,1.146,s,.067,.476,.094)
  }
  m.box(pearl,5.872,.439,0,.194,.41,2.474)
  m.box(black,5.884,1.574,0,.15,1.579,2.431)
  m.box(glass,5.968,1.619,0,.037,1.251,2.171)
  m.box(glass,5.864,3.696,0,.061,.847,2.263)
  m.panel(display,5.881,2.784,0,2.137,.558,0,half)
  m.panel(display,3.338,1.848,-1.329,1.684,.448,0,pi)
  m.panel(mark,2.371,2.693,-1.296,2.091,.657,0,pi)
  m.panel(mark,2.371,2.693,1.296,2.091,.657)
  m.panel(mark,5.977,.495,0,.646,.239,0,half)
  for(const x of [4.838,.287]){
    m.box('#e2dbcd',x,1.224,-1.297,1.378,2.09,.064)
    for(const i of sides){
      m.box(black,x+i*.327,1.219,-1.337,.601,2.045,.038)
      m.box(glass,x+i*.327,1.563,-1.368,.506,1.078,.036)
      m.box(trim,x+i*.327,.704,-1.361,.508,.421,.021)
    }
  }
  const group=m.finish(parent,a31?'LWB · E2':'LWB · W3',a31?16.348:1.167,a31?-14.28:-19.344,a31?pi:0)
  group.position.y=.004
  return group
}

function coach(parent:T.Group,i:number){
  const m=new Module()
  const tone=[pearl,'#b49a6a','#58939e'][i%3]
  m.box(tone,0,1.663,0,10.585,2.74,2.438)
  m.box(ivory,0,3.12,0,10.313,.219,2.362)
  m.box(pearl,-1.651,3.294,0,4.413,.196,1.507)
  m.box(ink,0,2.227,0,10.653,1.458,2.519)
  m.box(windowBlue,5.339,2.011,0,.093,1.867,2.316)
  m.box('#24384a',5.343,.891,0,.104,.452,2.41)
  for(const s of sides){
    for(let j=-3;j<=3;j++)m.box(glass,1.457*j,2.219,1.263*s,1.352,1.275,.048)
    m.box('#904139',.126,.761,1.225*s,9.871,.186,.031)
    for(const u of [-3.173,3.39])m.pipe(tyre,u,.466,1.226*s,.918,.119,half)
    m.box(lamp,5.41,.945,.919*s,.036,.166,.311)
    m.box(tail,-5.326,.921,.934*s,.036,.257,.142)
  }
  return m.finish(parent,'transfer coach',-18,-43)
}
function shuttle(parent:T.Group,i:number){
  const m=new Module(),tone=[ivory,'#3c6676','#9f6750'][i%3]
  m.box(tone,0,.727,0,5.20,.986,1.98)
  m.box(tone,-.304,1.423,0,4.595,1.398,1.941)
  m.box(glass,-.252,1.599,0,4.581,.689,1.975)
  for(const s of sides){
    for(let j=0;j<4;j++)m.box(tone,-2.46+j*1.27,1.577,.983*s,.107,.709,.074)
    for(const u of [-1.612,1.659])m.pipe(tyre,u,.378,s,.736,.149,half)
    m.box(lamp,2.612,.884,.696*s,.034,.147,.33)
    m.box(tail,-2.615,.863,.775*s,.039,.309,.181)
  }
  return m.finish(parent,'passenger van',-61,-77)
}

const visible=(f:Frame,x:number,z:number,r:number)=>{
  const u=x-f.x,v=z-f.z
  if(u*u+v*v>r*r)return false
  const depth=u*Math.sin(f.angle)+v*Math.cos(f.angle)
  return depth<(f.follow?27:10)&&(!f.follow||depth> -85)
}

export function portTraffic(k:PortKit){
  const parent=new T.Group()
  parent.name='HZMB · traffic';k.world.add(parent)
  const badge=longWin()
  const bays=[airportBus(parent,true,badge),airportBus(parent,false,badge)]
  const taxi=createTaxi()
  function cab(x=-60,z=-79,yaw=0){
    const g=taxi.clone()
    g.position.set(x,.003,z);g.rotation.y=yaw
    parent.add(g);return g
  }
  const waiting=[cab(14.72,28.039),cab(8.405,28.014),cab(-4.031,28.077),cab(-16.1,32.808,pi)]
  const parkedCars=[...bays,...waiting]
  const taxiRun=path2([[-34.1,41.035],[14.12,41.035],[20.6,40.823],[22.507,41.502],
    [23.12,42.915],[22.673,44.646],[20.702,45.227],[14.018,44.947],[-33.217,44.947]])
  const through=cab()
  const cars=[shuttle(parent,0),cab(),shuttle(parent,1),cab()]
  const linkFleet=[coach(parent,1),shuttle(parent,2),coach(parent,2),shuttle(parent,0),shuttle(parent,1),coach(parent,0)]
  const parked=[coach(parent,0),coach(parent,2)]
  parked[0].position.set(-2.242,0,-44.701)
  parked[1].position.set(-11.774,0,-41.442)
  parked[1].rotation.y=pi
  return (f:Frame)=>{
    for(const item of parkedCars)item.visible=visible(f,item.position.x,item.position.z,159)
    for(const item of parked)item.visible=visible(f,item.position.x,item.position.z,182)
    for(const [j,item] of cars.entries()){
      const t=trafficTime(f.time*7.638+j*103.86,dropoff.total)
      const p=dropoff.at(t,j===0?1.469:-1.451)
      item.position.set(p.x,upper+.015,p.z)
      item.rotation.y=p.yaw
      item.visible=visible(f,p.x,p.z,227)&&!(f.follow&&Math.hypot(f.x-p.x,f.z-p.z)<18)
    }
    const t=trafficTime(f.time,43),run=taxiRun.total
    const p=taxiRun.at(run*clamp(t/38))
    through.position.set(p.x,0,p.z)
    through.rotation.y=p.yaw
    through.visible=t<38&&visible(f,p.x,p.z,122)
    for(const [j,item] of linkFleet.entries()){
      const q=trafficTime(f.time*(12.88+2.156*(j%2))+j*91.72,link.total)
      const a=(j%2)?link.total-q:q
      const p=link.at(a,j%2?4.503:-3.121)
      item.position.set(p.x,routeGrade(p.x)+.04,p.z)
      item.rotation.set(0,p.yaw+pi*(j%2),(j%2?-1:1)*Math.atan((routeGrade(p.x+1)-routeGrade(p.x-1))*.5),'YXZ')
      item.visible=q>6&&q<link.total-6&&visible(f,p.x,p.z,478)&&!(f.follow&&Math.hypot(f.x-p.x,f.z-p.z)<34)
    }
  }
}
