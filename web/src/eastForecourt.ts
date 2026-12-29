import * as T from 'three'
import { Module, type Art, label, print, seeded } from './art'
import { shelter, vegetation } from './avenue'
import { roundel } from './railModels'
import { ground } from './walk'

// The J sign belongs on the existing ramp. K is on Middle Road, not here.
// Face the long street side as well as the two walking approaches.
export function streetName(j:Module){
  const navy='#163747',light='!#ffefc8'
  j.box(navy,2.09,3,0,.18,.91,3.58)
  j.panel(roundel(),2.193,3,1.32,.73,.73,0,Math.PI/2)
  j.panel(print(label('尖東站','East Tsim Sha Tsui','#fff',navy)),2.193,3,-.055,1.98,.82,0,Math.PI/2)
  j.panel(print(label('J','','#102938','#ffdf53',128)),2.194,3,-1.366,.62,.68,0,Math.PI/2)
  j.box(light,2.05,2.531,0,.092,.045,3.23)
  for(const side of [-1,1]){
    for(let k=0;k<3;k++)j.box('#628085',.01,.39+.255*k,1.68*side,3.86,.11,.032)
    j.box('#ecede0',.12,1.52,1.43*side,3.52,.07,.052)
  }
}

// Local +u along the footway towards Chatham Road. Leave the existing
// through path, door and route pole in the 7 m kerb strip unobstructed.
export function layby(m:Module,art:Art){
  const {tree,flowers}=vegetation(art)
  for(const x of [-11.8,-6.43]){
    shelter(m,x,-7.95)
    m.box('!#ffe7ad',x,ground+2.607,-6.91,3.86,.051,.136)
    m.box('#1c4550',x,ground+2.78,-6.56,5.34,.59,.12)
    m.box('#edad35',x,ground+2.475,-6.55,5.31,.07,.129)
  }
  m.panel(print(label('尖東站　梳士巴利道','East Tsim Sha Tsui Station','#fefef3','#1c4550',516)),
    -6.43,ground+2.78,-6.485,3.94,.56)
  m.panel(print(label('H2　 H2K','','#ffe574','#1c4550')),
    -11.8,ground+2.78,-6.485,2.72,.49)
  for(const x of [-17,-2.39,9.34,14.76]){
    tree(m,x,-9.12,Math.floor(718+x*31))
    for(const s of [-1,1])flowers(m,x+s*1.23,-8.78,Math.round(642+x*56+s))
  }
  // Yellow queue markings stop short of the front door, along the pavement.
  for(let j=0;j<10;j++)m.box('#f6c447',-.91-j*.812,ground+.017,-1.71,.55,.012,.082)
}

export function forecourt(m:Module){
  const rand=seeded(602)
  const leaf=new T.IcosahedronGeometry(.5)
  const bronze='#a47e52',soffit='#685345'
  for(const [u,z,width] of [[-19.5,7.5,14],[-6.9,3,10.85],[14.4,7.5,23.8]]){
    for(const side of [-1,1]){
      const x=u+side*2.89
      m.box('#ae977e',x,1.99,z+1.3,.52,3.98,.59)
      m.box(soffit,x,.37,z+1.3,.59,.74,.72)
      for(let j=0;j<3;j++)m.box(bronze,x,3.51+j*.16,z+1.3,.59+j*.14,.09,.72+j*.14)
      m.box('!#ffe6b1',x,2.51,z+1.624,.186,.51,.091)
      for(let j=0;j<4;j++){
        const v=u+side*(3.65+j*.84)
        m.box('#764438',v,.42,z+.83,.84,.79,.55)
        m.box(bronze,v,.86,z+.83,.86,.091,.6)
        m.add(leaf,'#365943',v,1.22,z+.83,1.21,.96,.91)
      }
    }
    m.box(soffit,u,4.07,z+1.34,7.64,.47,3.62)
    m.box(bronze,u,4.32,z+1.34,7.86,.091,3.75)
    m.box('!#edc289',u,4.01,z+3.155,7.56,.063,.026)
    for(let j=-4;j<=4;j++)m.box('!#ffecbd',u+j*.79,3.821,z+2.7,.18,.035,.18)
    for(let j=0;j<width;j+=.55)m.box('#6f604e',u-width/2+j,5.18,z+.43,.102,1.71,.32)
  }
  for(const x of [-9,17.8])for(let i=0;i<74;i++){
    const u=x+(rand()-.5)*12.54,z=13.11+rand()*1.12
    m.add(leaf,i%3?'#4b7040':'#779145',u,1.25,z,1.06,.73,.81,0,rand()*3)
    m.add(leaf,['#dd4560','#fe9c64','#f5c7bd','#cb3a42'][i%4],u,1.54+rand()*.22,z,.27,.29,.27)
  }
}

// The old podium had only an arcade on its Chatham Road face. Wrap
// the wall and rooftop planting around the visible Salisbury Road return.
export function podiumReturn(m:Module,art:Art){
  const {tree,flowers}=vegetation(art)
  for(const side of [-1,1]){
    const z=side*3.99
    m.box('#344c54',-17.06,2.56,z,.26,4.84,7.65)
    for(let j=-5;j<=5;j++){
      m.box('#7f9091',-17.31,2.73,z+.67*j,.26,4.65,.091)
      for(const y of [1.53,3.92])m.box('#6a888e',-17.22,y,z+.67*j,.067,1.79,.57)
    }
    for(const k of [-1,1])m.box('#e2cab0',-17.48,2.77,z+k*3.78,.89,5.54,.54)
    m.box('!#ffe29e',-17.55,4.82,z,.12,.15,6.83)
    m.box('#864743',-17.51,5.24,z,.77,.55,7.98)
    for(let j=0;j<3;j++)flowers(m,-18.52,z+j-.85,j+44)
    tree(m,-20.61,side*5.48,726+side)
  }
  for(let j=0;j<=22;j++)m.pipe('#596960',-17.14,6.8,-7.92+j*.72,.055,1.27)
  for(const y of [6.59,7.42])m.box('#374e48',-17.14,y,0,.083,.085,15.93)
}
