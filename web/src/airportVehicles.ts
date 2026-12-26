import * as T from 'three'
import { Module } from './art'
import { airFloor } from './airportLayout'
import { dark, ink, light, pi, shell, sides, steel, type Frame } from './airportKit'
import { airportMotion } from './airportTraffic'

const tire=new T.CylinderGeometry(.5,.5,1,18).rotateX(pi/2)
const tyre='#202a32',window='#213441',reflect='#5f8491'
function axle(m:Module,x:number,z:number,r:number) {
  for(const s of sides){
    m.add(tire,tyre,x,r,z*s,2*r,2*r,.206)
    m.add(tire,steel,x,r,(z+.106)*s,1.32*r,1.32*r,.044)
    m.add(tire,dark,x,r,(z+.134)*s,.69*r,.69*r,.028)
  }
}

// The surface buses are scenery only. The operator, line and destination
// derive from TD rows 1673/2 and 1672/2. Platform timing is a game cycle.
function airportBus(parent:T.Group,line:string,name:string,english:string) {
  const bus=new T.Group(),m=new Module(),red='#b9322e',ochre='#ef9a22',lightGold='#f2c058'
  const display=ink(line+'  '+name,english,'#162321','#ffb854',512)
  const product=ink('城巴機場快線','Cityflyer',red,'#ffda7b',560)
  m.box(window,0,2.28,0,11.96,3.83,2.42)
  m.box(tyre,0,.45,0,11.91,.31,2.43)
  m.box(red,0,4.17,0,11.93,.31,2.49)
  m.box(ochre,0,4.384,0,11.38,.177,2.23)
  m.box('#bdaca0',-1.64,4.56,0,3.81,.23,1.58)
  for(const x of [-4.02,-2.7,3.71])axle(m,x,1.16,.481)
  for(const s of sides) {
    m.box(red,-3.97,1.26,1.237*s,4.02,1.03,.103)
    m.box(ochre,-1.03,1.34,1.237*s,1.92,.81,.109)
    m.box(lightGold,2.88,1.29,s*1.246,2.73,.63,.104)
    m.box(red,0,2.512,s*1.238,11.96,.473,.126)
    m.box(ochre,0,2.29,s*1.243,11.82,.072,.131)
    for(let j=0;j<8;j++){
      const u=-5.22+j*1.491
      m.box('#365668',u,3.39,s*1.213,1.37,1.22,.071)
      m.box('#628489',u,3.71,s*1.247,1.36,.45,.046)
      m.box('#233140',u-.62,3.37,s*1.28,.052,1.19,.069)
      if(j<4||j===5) {
        m.box('#537b83',u,1.98,s*1.224,1.374,.527,.061)
        m.box('#628485',u,2.11,s*1.262,1.36,.074,.051)
      }
    }
    m.box(red,-5.51,3.01,s*1.253,.75,2.11,.081)
    for(let j=0;j<8;j++)m.box(dark,-5.37,.68+j*.094,s*1.288,.851,.048,.057)
    m.box(ochre,5.51,3.34,s*1.277,.421,1.58,.089)
    m.box('#151f2c',5.81,2.1,s*1.41,.17,.38,.29)
    m.panel(product,-2.95,1.43,s*1.301,3.61,.757,0,s*pi/2-pi/2)
    m.panel(display,2.99,2.508,s*1.32,2.68,.463,0,s*pi/2-pi/2)
    m.box(shell,5.978,1.1,s*.91,.114,.223,.366)
    m.box(light,6.044,1.1,s*.91,.04,.149,.26)
    m.box('!#f54037',-6.012,1.21,s*1.046,.071,.568,.149)
  }
  m.box(ochre,5.967,.79,0,.109,.421,2.42)
  m.box(red,5.949,.521,0,.158,.21,2.39)
  m.box(reflect,5.967,3.19,0,.141,.986,2.17,0,0,.071)
  m.box(reflect,5.926,1.829,0,.164,1.199,2.221)
  m.panel(display,6.078,3.934,0,2.18,.481,0,pi/2)
  m.box('#c29244',4.91,.54,-1.22,1.21,.198,.119)
  m.box('#768992',4.91,1.42,-1.231,1.21,1.82,.108)
  m.box('#bb8733',4.79,.75,-1.301,.067,.904,.043)
  m.finish(bus,'AIR · '+line)
  const panels=sides.map(s=>{
    const part=new Module()
    for(const u of [.73,4.91]) {
      const x=u+s*.282
      part.box(dark,x,1.54,-1.308,.551,1.99,.094)
      part.box('#366374',x,1.66,-1.364,.444,1.42,.044)
      part.box(ochre,x,.817,-1.366,.441,.131,.048)
      part.box(steel,x+s*.208,1.54,-1.386,.037,1.96,.054)
    }
    return part.finish(bus,'AIR · coach door')
  })
  parent.add(bus)
  return ({busX,busZ,busYaw,busDoors}:ReturnType<typeof airportMotion>,t:Frame)=>{
    bus.visible=Math.abs(t.x-busX)<52&&t.y<4
    bus.position.set(busX,.014,busZ)
    bus.rotation.y=busYaw
    panels.forEach((q,i)=>q.position.x=sides[i]*busDoors*.534)
  }
}

function van(parent:T.Group,electric:boolean){
  const root=new T.Group(),m=new Module(),color=electric?'#d8e2d9':'#ad3230'
  const lower=electric?'#279884':'#7f2026'
  const h=electric?2.04:1.61
  m.box(color,0,.711,0,4.88,.827,1.922)
  m.box(tyre,0,.331,0,4.82,.146,1.88)
  m.box(window,-.48,1.26,0,3.73,h-1,1.861)
  m.box(electric?color:'#c8caca',-.54,h-.11,0,3.67,.19,1.84)
  m.box('#3d626e',1.322,h*.73,0,.18,h-.93,1.81,0,0,.438)
  m.box('#2c3e47',2.446,.568,0,.072,.271,1.39)
  m.box('#fcf3cc',2.493,.68,0,.051,.136,.476)
  for(const x of [-1.59,1.53])axle(m,x,.919,.367)
  for(const s of sides){
    m.box(lower,0,.786,.966*s,4.81,.261,.064)
    m.box(color,-2.31,h*.69,s*.915,.121,h-.76,.087)
    for(const u of [-1.72,-.62,.625]) {
      m.box('#486a77',u,h*.766,.939*s,.988,h*.295,.074)
      m.box('#b9d2d4',u,h*.814,.985*s,.94,.083,.024)
    }
    m.box(dark,1.25,1.364,s*1.048,.152,.226,.343)
    m.box(light,2.455,.96,s*.731,.086,.218,.402)
    m.box('!#ea3b2d',-2.45,.991,s*.844,.071,.341,.19)
  }
  if(electric) {
    m.box('#344445',-.27,1.123,-1.037,1.24,1.53,.073)
    m.box('#b4a582',-.27,.664,-1.069,1.16,.084,.107)
    m.box('#9da9a2',-.83,h+.077,0,1.54,.193,1.381)
    m.panel(ink('EV','',lower,'#fcf2ca',174),-1.69,.784,-1.012,.56,.259,0,pi)
  } else {
    m.box('#f4eee0',0,h+.092,0,.57,.188,.241)
    m.panel(ink('的士','TAXI',color,'#fff3cb',174),-.53,.85,-1.008,.512,.391,0,pi)
  }
  m.finish(root,'AIR · '+(electric?'electric van':'taxi'))
  const side=new Module()
  if(electric){
    side.box(color,-.27,1.124,-1.104,1.19,1.53,.098)
    side.box('#325765',-.27,1.543,-1.17,1.06,.573,.047)
    side.box(lower,-.27,.786,-1.17,1.21,.264,.047)
    side.box(steel,.107,1.141,-1.191,.21,.05,.061)
  }
  const door=side.finish(root,'AIR · sliding passenger door')
  root.rotation.y=pi
  parent.add(root)
  return (x:number,z:number,y:number,open:number,visible:boolean)=>{
    root.visible=visible
    root.position.set(x,y,z)
    door.position.x=-1.23*open
  }
}

export function vehicles(world:T.Group){
  const city=airportBus(world,'A21','紅磡站','Hung Hom Station')
  const east=airportBus(world,'A11','北角碼頭','North Point Ferry Pier')
  const ev=van(world,true),cab=van(world,false),taxi=van(world,false)
  return (f:Frame,time:number)=>{
    const st=airportMotion(time)
    const high=f.y>airFloor.check+.4
    const late=airportMotion(time+36)
    city(st,f)
    east(late,f)
    ev(st.vanX,9.02,airFloor.curb-.217,st.vanDoor,high)
    cab(47-((time*6.72+31)%162),2.69,airFloor.curb-.217,0,high)
    taxi(156-(time*7.34)%236,5.88,.001,0,f.y<=airFloor.rail)
  }
}
