import * as T from 'three'
import { Module, type Art } from './art'
import { roundel } from './railModels'
import { airFloor, airLocal, airportRamps, type AirNode } from './airportLayout'
import { amber, aqua, bar, dark, glass, ink, light, navy, p, pane, pi, shell, sides, sign, steel,
  type AirportKit, type Frame } from './airportKit'
import { clamp } from './road'

const {bus,arrival,rail,check}=airFloor
const black='#14252f'
const atStation=(f:Frame)=>f.z<34&&f.x<21.94
const upperView=(f:Frame)=>f.y>=rail-.14&&f.y<check+.3&&atStation(f)
const lowerView=(f:Frame)=>f.y<rail-.2&&atStation(f)
const point=(a:AirNode)=>{const {u,v}=airLocal(a);return p(u,a.y,v)}

// The airport has two superimposed platforms on the Terminal 1 side.
// Each floor has an independent train, lintel, glazed side bridge and portal.
function platform(kit:AirportKit,upper:boolean) {
  const y=upper?rail:arrival,x=upper?0:-2.33,gate=upper?'A':'D'
  const visible=upper?upperView:lowerView
  let m=new Module()
  if(upper)kit.deck(m,-25,y,-7.2,90,15.6)
  else {
    kit.deck(m,-25,y,-12.28,90,5.55)
    kit.deck(m,-37.55,y,-4.51,64.9,10.01)
    kit.place(m,'D · platform level',visible)
    m=new Module()
    kit.deck(m,4.42,y,-1.97,19.04,4.91)
    // A side light and enclosed service room border the sloping bus link.
    m.box('#708789',9.19,y+2.23,-1.97,12.42,4.45,4.89)
    for(const s of sides){
      for(let i=0;i<7;i++){
        const u=3.97+i*1.764
        m.box('#3e6572',u,y+2.18,-1.97+s*2.41,1.73,3.53,.23)
        m.box('#82a5a1',u,y+2.68,-1.97+s*2.55,1.64,1.27,.085)
        m.box(steel,u+.791,y+2.19,-1.97+s*2.62,.084,4.41,.11)
      }
      m.box('#bfd0c9',9.19,y+4.47,-1.97+s*2.59,12.73,.27,.62)
      m.box(light,9.19,y+4.29,-1.97+s*2.67,12.61,.092,.12)
    }
    m.box(steel,9.18,y+4.5,-1.96,12.9,.33,5.32)
    m.box('#80918d',-.89,y+.63,-4.31,8.41,1.26,.162)
    m.box('#31505b',-.89,y+1.21,-4.31,8.46,.127,.191)
    kit.place(m,'D · glazed side',f=>visible(f)&&f.z> -3.6)
    m=new Module()
    m.box('#65888b',6.79,y+.57,-9.67,24.43,1.14,.156)
  }
  // Track and the far side of the station appear through the doors.
  const line=upper?'1':'2'
  m.box('#485256',-22,y-.98,-17.23,169,.54,5.84)
  for(const s of sides)m.box(steel,-22,y-.59,-17.26+s*.72,169,.16,.11)
  m.box('#647879',-23,y+1.94,-21.53,112,5.5,.48)
  for(let i=-14;i<8;i++){
    const u=i*4.55
    m.box(glass,u,y+2.18,-21.19,4.455,3.41,.28)
    m.box('#b6d3cc',u,y+2.17,-21,3.69,.12,.11)
    m.box(steel,u+2.1,y+2.48,-20.84,.24,4.96,.36)
    m.box(black,u,y+.008,-14.56,4.559,.045,.24)
    m.box(amber,u,y+.012,-14.15,4.55,.025,.22)
    m.box('#708787',u,y+3.14,-14.43,4.56,.4,.24)
    m.box(light,u,y+2.99,-14.26,4.21,.078,.044)
    m.box(steel,u+2.21,y+1.54,-14.38,.106,3.09,.133)
    m.box(pane,u+1.46,y+1.46,-14.36,1.39,2.77,.082)
    for(const z of [-13.06,-10.55]){
      m.box('#717c79',u,y+.008,z,4.54,.032,.103)
      m.box('#bda359',u,y+.018,z-.17,4.54,.025,.118)
    }
    if(i%4===2){
      m.pipe('#dde3df',u,y+2.47,-10.32,.61,4.94)
      m.pipe(steel,u,y+.43,-10.32,.71,.86)
      m.pipe(aqua,u,y+1.72,-10.32,.64,.142)
    }
  }
  const guide=upper?ink('往博覽館','AsiaWorld-Expo',aqua):ink('往市區','To city',aqua)
  for(const u of [-24,0,18]){
    sign(m,guide,u,y+3.85,-12.41,4.49,1.14)
    sign(m,ink(line,'',aqua,'#ffffff',120),u-2.87,y+3.85,-12.41,1.09,1.14)
  }
  kit.place(m,'platform '+line,visible)
  m=new Module()
  // No fare barrier is introduced at the airport door.
  const logo=roundel()
  for(const s of sides) {
    const u=x+3.94*s
    m.box('#657e84',u,y+2.2,-.34,.68,4.42,1.16)
    m.box(steel,u,y+.67,-.34,.77,1.35,1.21)
    m.box(aqua,u,y+2.03,-.34,.71,.42,1.2)
    m.box('#c9dcda',u,y+3.01,-.34,.7,1.21,1.19)
    for(let j=-2;j<=2;j++)m.box(dark,u,y+2.97+j*.131,.27,.42,.059,.04)
    m.box('#d8bb76',x+s*2.91,y+.009,-1.34,.23,.024,6.4)
  }
  m.box('#d9daca',x,y+4.59,-.27,8.73,.28,1.42)
  m.box(aqua,x,y+3.82,-.27,8.42,.87,.63)
  m.box(light,x,y+4.54,.445,8.32,.074,.048)
  m.panel(logo,x-2.94,y+3.71,.21,1,1)
  sign(m,ink('機場站','Airport',aqua),x-.27,y+3.71,.21,4.23,1.27)
  sign(m,ink(gate,'',navy,'#ffffff',132),x+2.92,y+3.71,.21,1.13,1.24)
  sign(m,ink(upper?'一號客運大樓':'接機大堂',upper?'Terminal 1':'Arrivals Hall',navy),
    x,y+3.71,-.668,5.5,1.17,pi)
  for(let k=-4;k<=4;k++){
    if(!k)continue
    const u=x+4.59*k+Math.sign(k)*2.09
    if(!upper&&k>0)continue
    m.box('#0a606d',u,y+.59,-.7,4.64,1.08,.411)
    m.box(pane,u,y+2.52,-.69,4.47,2.77,.105)
    m.box(steel,u+2.22,y+2.24,-.72,.18,4.42,.27)
    for(const h of [1.21,2.81,4.23])m.box(steel,u,y+h,-.71,4.67,.112,.213)
  }
  kit.place(m,'entrance '+gate,f=>visible(f)&&(upper||f.z> -1.33))
}

function shuttle(root:T.Group,upper:boolean) {
  const row=new T.Group(),cars=new Module()
  row.position.set(0,upper?rail:arrival,-17.23)
  const upperBlue=upper?'#50888b':'#428493'
  const travel=upper?-1:1
  const end=travel*25.5
  const doors=sides.map(()=>new Module())
  for(let i=-1;i<=1;i++){
    const x=i*17
    cars.box('#a4b0ad',x,1.39,0,16.79,2.94,3.13)
    cars.box('#42616c',x,1.72,0,16.8,1.55,3.22)
    cars.box(dark,x,.02,0,16.73,.41,3.04)
    cars.box('#d2ddd7',x,2.87,0,16.8,.27,3.09)
    cars.box('#7b9495',x,3.09,0,13.64,.22,2.17)
    cars.box('#2c3e48',x,1.51,0,17.08,2.86,2.84)
    for(const v of sides){
      const z=v*1.611
      cars.box(upperBlue,x,.61,z,16.82,.56,.087)
      cars.box('#22b1b3',x,.934,z,16.82,.083,.1)
      cars.box('#e9ece6',x,2.6,z,16.82,.27,.095)
      for(const j of [-7.26,-3.38,-1.49,1.49,3.38,7.26]){
        cars.box(black,x+j,1.81,z,1.81,1.29,.126)
        cars.box('#456976',x+j,1.84,z+v*.06,1.66,1.13,.072)
        cars.box('#86a7a9',x+j,2.19,z+v*.11,1.61,.17,.031)
      }
    }
    for(const u of [x-5.43,x+5.43]){
      cars.box('#654f41',u,1.39,1.662,1.86,2.46,.12)
      cars.box('#e7cca5',u,1.56,1.729,1.73,1.94,.019)
      cars.box('#2d6c7d',u,.73,1.745,1.74,.7,.022)
      for(let j=0;j<2;j++){
        const door=doors[j],a=u+sides[j]*.449
        door.box('#bbd0d0',a,1.36,1.813,.884,2.42,.067)
        door.box(black,a,1.78,1.86,.691,1.17,.038)
        door.box(aqua,a,.67,1.86,.881,.47,.042)
        door.box('#bec6c5',a+sides[j]*.419,1.35,1.86,.062,2.41,.04)
      }
    }
  }
  cars.box('#b0bfc1',end,1.37,0,.7,2.86,2.66)
  cars.box('#194b56',end+.31*travel,1.42,0,.66,1.59,2.55,0,0,.18*travel)
  for(const s of sides)cars.box(light,end+.644*travel,.68,s*.9,.17,.29,.41)
  cars.finish(row,'AIR · express')
  const leaves=doors.map(door=>door.finish(row,'AIR · sliding door'))
  root.add(row)
  return (f:Frame,t:number,hour:number)=>{
    row.visible=(upper?upperView:lowerView)(f)&&!(hour>1&&hour<5.6)
    if(!row.visible)return
    // Acceleration and braking are continuous at both edges of the dwell.
    const u=(t+(upper?9:18))%70-17
    row.position.x=travel*1.15*(Math.pow(Math.max(0,u-20),2)-Math.pow(Math.max(0,-u),2))
    const open=clamp((Math.min(u,20-u)-1.4)*1.11)
    for(const [i,obj] of leaves.entries())obj.position.x=open*.855*sides[i]
    row.visible=Math.abs(row.position.x-f.x)<66
  }
}

function glazedBridge(kit:AirportKit,upper:boolean) {
  const y=upper?rail:arrival,z=upper?13.7:7.61,x=upper?.24:-2.25
  const len=upper?26.41:14.39
  const catwalk=new Module()
  const show=(f:Frame)=>upper?f.y>=rail-.14&&f.y<check+.08:f.y<rail-.1&&f.z> -.1
  kit.deck(catwalk,x,y,z,8.47,len,upper?'#d5e4ea':'#e1f0eb')
  for(const s of sides){
    const u=x+s*3.96
    catwalk.box(steel,u,y+.31,z,.31,.62,len)
    catwalk.box(aqua,u,y+.58,z,.33,.111,len)
    const frame=new Module()
    frame.box(pane,u,y+2.32,z,.11,3.75,len)
    frame.box('#d7b360',x+s*2.68,y+.012,z,.191,.026,len)
    for(const h of [1.08,3.87,4.23])frame.box(h<2?dark:shell,u,y+h,z,.16,.102,len+.1)
    for(let i=0;i<len-1;i+=4.26){
      const v=z-len*.5+i
      frame.box(steel,u,y+2.26,v,.177,4.33,.171)
      bar(frame,p(u,y+.48,v),p(u,y+3.89,v+4.18),shell,.069)
      frame.box(light,u-s*.21,y+3.98,v+2,.134,.06,2.63)
      if(i%2===0)catwalk.pipe('#8b8f89',u,y*.5-.15,v,.54,y-.35)
    }
    kit.place(frame,'glazed bridge · windows',f=>show(f)&&(
      Math.sin(f.angle)*s<.38||f.z<.06||f.z>z+len*.5+5.82))
  }
  if(upper)for(const s of sides){
    catwalk.box(dark,x+s*3.29,y+1.07,26.84,1.41,.137,.091)
    catwalk.box(steel,x+s*3.29,y+.519,26.84,1.41,1.02,.076)
  }
  kit.place(catwalk,upper?'A · Terminal 1 bridge':'D · arrivals bridge',
    show)
}

// Flights, sloped passenger bridges and the downramps use the exact
// path endpoints. Perpendicular landings have separate walkable polygons.
function circulation(kit:AirportKit) {
  for(const [i,ends] of airportRamps.entries()) {
    const [a,b]=ends.map(point)
    const m=new Module(),dx=b.x-a.x,dz=b.z-a.z
    const length=Math.hypot(dx,dz),rise=b.y-a.y,yaw=Math.atan2(-dz,dx)
    const pt=(t:number,v=0,up=0)=>p(a.x+t*dx-Math.sin(-yaw)*v,a.y+rise*t+up,a.z+t*dz+Math.cos(yaw)*v)
    const steps=i===2||i===3, width=steps?3.99:i===1?7.56:5.19
    const active=(f:Frame)=>i===0?f.y>=rail-.11&&f.y<=check+.01&&f.x> -21:
      i===1?f.y>=check-.14&&f.x< -7:i<4?f.x<-13&&f.z>16&&(f.x< -33||f.y>arrival+.21):i===4?f.y<=arrival+.11:f.y<=4.22||f.x>15
    const beamY=steps?-.49:-.37
    bar(m,pt(0,0,beamY),pt(1,0,beamY),'#839392',width+.28,.55)
    if(steps) {
      for(let j=0;j<36;j++) {
        const q=pt((j+.5)/36)
        m.box('#6b817e',q.x,q.y-.153,q.z,length/36+.015,.304,width,0,yaw)
        const lip=pt((j+.5+.34*Math.sign(rise))/36)
        m.box(j%6?shell:'#ecb544',lip.x,q.y+.002,lip.z,.066,.017,width,0,yaw)
      }
    } else {
      bar(m,pt(0,0,-.092),pt(1,0,-.092),i===1?'#bebfb6':'#b6c0be',width,.15)
      for(let j=2;j<length;j+=2.05) {
        const q=pt(j/length)
        m.box(steel,q.x,q.y-.012,q.z,.059,.028,width,0,yaw)
      }
    }
    for(const s of sides) {
      const v=s*(width/2-.12)
      for(const h of [.1,.36,1.09])bar(m,pt(0,v,h),pt(1,v,h),h>1?dark:steel,.114,.088)
      bar(m,pt(0,v,.58),pt(1,v,.58),pane,.043,.84)
      for(let j=0;j<=12;j++) {
        const q=pt(j/12,v)
        m.box(steel,q.x,q.y+.53,q.z,.086,1.06,.092,0,yaw)
      }
      bar(m,pt(0,v*.81,.003),pt(1,v*.81,.003),steps?aqua:'#e9c165',.146,.02)
    }
    kit.place(m,'connector '+i,active)
  }
  const landing=new Module()
  kit.deck(landing,-33.51,rail,28.64,11.64,5.01)
  for(let i=0;i<=6;i++)landing.box(steel,-39.18+i*1.85,rail+.48,26.28,.11,1.09,.11)
  landing.box(dark,-33.61,rail+1.04,26.28,11.41,.092,.124)
  kit.place(landing,'escalator landing',f=>f.x< -18&&f.z>17&&(f.x< -28||f.y>arrival+1))
  const island=new Module()
  kit.deck(island,11.49,3.56,-6.8,4.03,5.58)
  kit.place(island,'downramp landing',f=>f.y<arrival+.28)
  const concourse=new Module()
  kit.deck(concourse,43.01,bus,-12.63,9.45,18.01)
  kit.place(concourse,'GTC entrance')
}

export function airportStation(parent:T.Group,kit:AirportKit,art:Art) {
  platform(kit,true)
  platform(kit,false)
  glazedBridge(kit,true)
  glazedBridge(kit,false)
  circulation(kit)
  const top=shuttle(parent,true),bottom=shuttle(parent,false)
  const road=new Module()
  road.box(new T.MeshLambertMaterial({map:art.asphalt}),0,-.21,2.2,288,.4,11.24)
  for(let i=-13;i<=24;i++){
    road.box(shell,4.72*i,.016,2.83,2.3,.018,.089)
    if(i%3===0&&i<0)road.box(steel,4.72*i,2.82,-.73,.92,5.63,.85)
  }
  kit.place(road,'Cheong Tat Road')
  return (f:Frame,t:number,hour:number)=>{top(f,t,hour);bottom(f,t,hour)}
}
