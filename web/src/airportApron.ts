import * as T from 'three'
import { Module, repeated, seeded, type Art } from './art'
import { apronMotion } from './airportTraffic'
import { airFloor } from './airportLayout'
import { amber, bar, dark, light, p, pi, shell, sides, steel, type Frame } from './airportKit'

const black='#192730',hull='#ecefe7',rim='#c4d1d1'
const wheel=new T.CylinderGeometry(.5,.5,1,16).rotateX(pi/2)
const intake=new T.CylinderGeometry(.5,.5,1,20).rotateZ(pi/2)
const port=new T.SphereGeometry(.5,8,6)
const beacon=new T.SphereGeometry(.5,8,4)
type Section=[number,number,number,number] // axis, centre height, width radius, height radius

// Cross sections in real 3D for the cockpit, tapered tail cone and engines.
// The cabin uses a common profile on each aircraft, with independent liveries.
function loft(sections:Section[],divisions=18) {
  const positions:number[]=[],index:number[]=[]
  for(const [i,[x,y,rz,ry]] of sections.entries()){
    for(let k=0;k<divisions;k++){
      const angle=k*2*pi/divisions
      positions.push(x,y+ry*Math.cos(angle),rz*Math.sin(angle))
      if(!i)continue
      const a=(i-1)*divisions+k,b=(i-1)*divisions+(k+1)%divisions
      index.push(a,b,a+divisions,b,b+divisions,a+divisions)
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geom.setIndex(index)
  geom.computeVertexNormals()
  return geom
}

const fuselage=loft([
  [-13.81,3.71,.014,.014],[-13.22,3.68,.32,.26],[-10.76,3.48,.68,.62],
  [-8.82,3.17,1.06,1.01],[-7.12,2.98,1.29,1.31],[-5.8,2.94,1.37,1.39],
  [8.8,2.94,1.37,1.39],[10.66,2.92,1.29,1.34],[11.41,2.86,1.16,1.2],
  [12.47,2.61,.86,.84],[12.94,2.51,.64,.58],[13.46,2.47,.24,.22],[13.58,2.47,.02,.02],
],24)
const nacelle=loft([[-1.33,0,.48,.51],[-.69,0,.68,.7],[.53,0,.75,.76],[1.13,0,.75,.75],[1.25,0,.69,.7]])
const shape=(points:number[][],depth:number)=>{
  const form=new T.Shape(points.map(([x,z])=>new T.Vector2(x,z)))
  return new T.ExtrudeGeometry(form,{depth,bevelEnabled:false,steps:1})
}
const fin=shape([[-13.32,3.73],[-12.39,8.22],[-11.27,8.17],[-8.88,4.68],[-7.23,4.06]],.242)
const swept=sides.map(s=>({
  wing:shape([[-2.85,0],[2.8,0],[1.89,s*3.4],[-2.31,s*10.18],[-3.88,s*12.39],
    [-4.93,s*12.36],[-4.38,s*6.01],[-3.58,s*3]],.193).rotateX(pi/2),
  stabilizer:shape([[-12.63,0],[-9.02,0],[-11.76,s*4.7],[-12.82,s*4.75]],.143).rotateX(pi/2),
}))

function gear(m:Module,x:number,z:number,front:boolean) {
  const h=front?.351:.473
  m.pipe(steel,x,1.25,z,.15,1.74)
  bar(m,p(x,h+.17,z),p(x-.65,1.86,z),dark,.076)
  for(const s of sides) {
    const d=z+s*.118
    m.add(wheel,black,x,h,d,h*2,h*2,.21)
    m.add(wheel,steel,x,h,d+s*.11,h*.93,h*.93,.029)
  }
}
function aircraft(m:Module,paint:string,band:string) {
  m.add(fuselage,hull,0,0,0,1,1,1)
  m.add(fin,paint,0,0,-.121,1,1,1)
  m.box(band,-11.98,7.94,0,1.19,.21,.269)
  m.box(band,-11.81,7.53,0,1.56,.139,.276)
  m.box('#d7e1df',1,4.38,0,.68,.119,.193)
  m.add(beacon,'!#d44e2c',-.52,4.42,0,.123,.133,.12)
  for(const [i,s] of sides.entries()){
    m.add(swept[i].wing,'#c3cfd1',0,2.41,0,1,1,1,-s*.071)
    m.add(swept[i].stabilizer,'#ccd9d9',0,3.68,0,1,1,1,-s*.103)
    bar(m,p(-3.15,2.62,2*s),p(-4.47,3.28,12.29*s),'#8e9e9f',.097)
    bar(m,p(1.94,2.6,3.4*s),p(-3.72,3.27,12.29*s),shell,.089)
    for(let k=0;k<3;k++){
      const y=2.68+k*.172
      bar(m,p(-3.61-k*.27,y,(4.4+2.31*k)*s),p(-1.6-k*.72,y,(4.4+2.31*k)*s),'#819499',.064)
    }
    m.box(paint,-4.47,3.65,s*12.49,.92,1.36,.105,-s*.32,0,.17)
    m.add(beacon,s>0?'!#7ce6ae':'!#f0483b',-4.82,4.27,s*12.71,.11,.14,.14)
    for(let j=0;j<29;j++) {
      const u=j*.494-6.18
      if(j===10||j===11)continue
      m.add(port,'#194255',u,3.29,s*1.32,.246,.362,.078,.21*s)
    }
    for(const x of [-6.6,-1.01,9.13]){
      m.box('#98a4a3',x,3.04,s*1.369,.79,1.53,.044)
      m.box(shell,x,3.05,s*1.404,.707,1.45,.049)
      m.box(glass,x,3.47,s*1.438,.218,.307,.032)
      m.box(paint,x,2.86,s*1.442,.308,.044,.029)
    }
    m.box(paint,.89,2.59,s*1.338,15.63,.149,.063)
    m.box(band,.88,2.48,s*1.322,15.65,.062,.061)
    m.box('#193747',11.79,3.52,s*.814,.817,.487,.122,.424*s,.529*s,-.094)
    m.box(black,12.13,3.58,s*.311,.31,.484,.762,.27*s,.302*s,-.48)
    m.add(beacon,light,10.21,2.57,s*1.298,.167,.154,.116)
    // Wide nacelles with pylons, a raised lip, inlet fan and exhaust cone.
    const z=s*4.29
    m.box(steel,1.16,2.18,z,1.92,.87,.304,0,0,-.32)
    m.add(nacelle,paint,1.84,1.41,z,1,1,1)
    m.add(intake,rim,3.09,1.41,z,.16,1.48,1.48)
    m.add(intake,black,3.19,1.41,z,.061,1.296,1.296)
    m.add(intake,steel,.378,1.41,z,.48,.908,.908)
    m.add(intake,black,.14,1.41,z,.054,.81,.81)
    m.add(intake,'#798b90',3.24,1.41,z,.082,.341,.341)
    for(let k=0;k<13;k++){
      const a=2*pi*k/13
      m.box('#54666a',3.23,1.41+.37*Math.cos(a),z+.37*Math.sin(a),.032,.42,.058,a+.3)
    }
    gear(m,-1.43,s*2.16,false)
  }
  gear(m,10.09,0,true)
}

const glass='#3a596b'
function tug(m:Module,colour:string) {
  m.box('#374d55',0,.33,0,2.99,.342,1.5)
  m.box(colour,.07,.653,0,3.12,.44,1.61)
  m.box('#434f4c',-.98,1.02,0,.8,.27,1.52)
  m.box(glass,.49,1.11,0,1.19,.74,1.42)
  m.box(shell,.51,1.54,0,1.45,.12,1.51)
  m.pipe('#ed953e',.36,1.72,0,.12,.241)
  for(const s of sides){
    m.box(light,1.65,.67,s*.52,.07,.155,.29)
    for(const x of [-.96,.947]){
      m.add(wheel,black,x,.341,s*.799,.686,.686,.186)
      m.add(wheel,steel,x,.341,s*.882,.329,.329,.089)
    }
  }
}

function baggageCart(m:Module,x:number,z:number,i:number){
  m.box(steel,x,.586,z,2.94,.246,1.63)
  m.box('#eba344',x,.61,z,2.97,.105,1.68)
  m.box('#37474c',x-1.92,.489,z,1.17,.11,.12)
  for(const side of sides)for(const u of [-.94,.94]){
    m.add(wheel,black,x+u,.259,z+side*.66,.521,.521,.116)
    m.box(steel,x+u,1.1,z+side*.812,.062,.93,.066)
  }
  for(let j=-2;j<=2;j++) {
    m.box(['#a75c39','#2a5f6d','#993c49','#a88a35'][(j+i+2)%4],x+j*.532,1.01,z,.503,.61,1.04)
    m.box('#d6b388',x+j*.532,1.12,z,.521,.06,1.06)
  }
}

// This is a compressed airside view, outside the walking graph. A pushback
// tractor moves with the nose gear. A separate service road carries bag tugs.
export function apron(root:T.Group,art:Art){
  const far=(f:Frame)=>f.y>=airFloor.check-.21&&f.z>32
  // The public hall is shown in section. Stage the entire airside scene
  // together behind its glazing to preserve parallax under the street fog.
  const stand=new T.Group()
  stand.position.set(3.3,13.42,12.5)
  stand.scale.setScalar(.73)
  root.add(stand)
  const field=new Module(),rng=seeded(128)
  field.panel(new T.MeshLambertMaterial({map:repeated(art.paving,21,17),color:'#b2bbbd'}),6,-.023,109,146,92,-pi/2)
  for(let i=-8;i<9;i++){
    field.box('#7d8887',i*6.2,.009,108,.076,.013,87)
    field.box('#7a8385',2,.008,111+i*5.8,115,.013,.081)
    field.box(shell,i*5.12,.031,84.3,2.07,.024,.151)
  }
  for(const z of [81,87])field.box(shell,1,.024,z,119,.018,.133)
  for(const x of [-6,24,55]){
    field.box(amber,x,.03,106,.141,.024,37)
    for(const s of sides)field.box('#b65640',x+s*13.6,.02,109,.203,.014,42)
    for(let j=0;j<3;j++)field.box(amber,x,.041,89+j*1.39,3.85,.023,.141)
    for(let k=-4;k<=4;k++)field.box('#da7448',x+k*1.39,.06,88.01,.913,.043,.132)
  }
  // Elevated boarding bridge and fixed plant on the static stand.
  const a=p(-19,8.19,66),b=p(-7.21,3.55,93)
  bar(field,a,b,'#bcc9cd',2.71,2.81)
  for(const side of sides) {
    bar(field,{...a,x:a.x+side*1.42},{...b,x:b.x+side*1.42},glass,.084,1.51)
    for(let j=0;j<=21;j++) {
      const t=j/21
      field.box('#74858a',a.x+(b.x-a.x)*t+side*1.44,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t,.082,1.73,.119)
    }
  }
  field.box('#9ba5a2',-6.27,3.49,93.01,2.88,3.03,2.61)
  field.pipe(steel,-7.28,1.14,93,.61,2.28)
  for(const s of sides){
    field.box('#d5c7aa',-7.25+s*1.4,1.39,93.1,.15,2.49,.19)
    field.add(wheel,black,-7.25+s*1.4,.307,93,.617,.617,.163)
  }
  for(let i=0;i<8;i++){
    const x=-38+rng()*97
    field.box('#8c9897',x,4.12,139,14+rng()*8,8.32,11.7)
    field.box('#d8dad2',x,8.48,139,21,.43,12)
    field.box(glass,x,4.02,133,9.11,5.48,.54)
  }
  for(const x of [-22,9.5,41]){
    field.pipe(steel,x,7.84,118,.46,15.64)
    field.box(dark,x,15.62,118,4.55,1.41,.33)
    for(let k=-2;k<=2;k++)field.box(light,x+k*.83,15.64,117.81,.67,1.16,.095)
  }
  field.finish(stand,'AIR · apron markings')
  const fixed=new Module()
  aircraft(fixed,'#287179','#d99b42')
  const parked=fixed.finish(stand,'AIR · parked jet',-6,102.1,1.33)
  parked.position.y=.06
  const moving=new Module()
  aircraft(moving,'#26496e','#df7843')
  const jet=moving.finish(stand,'AIR · pushback jet',24,100,pi/2)
  const truck=new Module()
  tug(truck,'#e6b342')
  truck.box(steel,-3.05,.423,0,3.43,.144,.106)
  const tractor=truck.finish(stand,'AIR · tow tractor',24,87,pi/2)
  const carts=new Module()
  tug(carts,'#e0ad33')
  for(let i=0;i<3;i++)baggageCart(carts,-4.1-i*3.86,0,i)
  const bags=carts.finish(stand,'AIR · baggage train')
  bags.position.set(-42,.038,84.26)
  // The street fog would entirely erase the more distant tails. Isolate
  // aircraft materials from the shared module palette before adjusting fog.
  const livery=new Map<T.Material,T.Material>()
  for(const obj of [parked,jet,tractor,bags])obj.traverse(child=>{
    if(!(child instanceof T.InstancedMesh))return
    const source=child.material
    if(!livery.has(source)){
      const material=source.clone()
      material.fog=false
      livery.set(source,material)
    }
    child.material=livery.get(source)
  })
  return (f:Frame,time:number)=>{
    stand.visible=far(f)
    if(!stand.visible)return
    // Push back clear of the jetway, wait on the apron and tow to stand.
    const {planeZ:z,baggageX}=apronMotion(time)
    jet.position.set(24,.06,z)
    tractor.position.set(24,.06,z-14.76)
    bags.position.set(baggageX,.038,84.26)
  }
}
