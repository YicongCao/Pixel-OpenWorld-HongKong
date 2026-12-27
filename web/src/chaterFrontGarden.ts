import * as T from 'three'
import {Module,label,seeded} from './art'
import type {Finishes,Lot} from './chaterFront'

const ivory='#d9c9b1',lime='#b6a88f',trim='#9d8c7a',slate='#3b4349',ink='#26303a'
const half=Math.PI/2,pi=Math.PI,ends=[-1,1]
const dome=new T.SphereGeometry(.5,28,12,0,2*pi,0,half)
const arch=new T.TorusGeometry(.5,.052,5,13,pi)
const wreath=new T.TorusGeometry(.5,.095,5,14)
const baluster=new T.CylinderGeometry(.32,.5,1,7)
const crown=new T.IcosahedronGeometry(.5,0)
const crest=new T.ConeGeometry(.5,1,8)
const fountain=new T.TorusGeometry(.5,.011,4,15,pi)
const rib=new T.TorusGeometry(.5,.008,4,18,pi)
function archStone(){
  const a=new T.Shape()
  a.moveTo(-.5,.5);a.lineTo(-.5,0)
  a.absarc(0,0,.456,pi,0,true)
  a.lineTo(.5,0);a.lineTo(.5,.5);a.closePath()
  return new T.ExtrudeGeometry(a,{depth:1,bevelEnabled:false,curveSegments:7})
}
const stone=archStone()
function pediment(){
  const s=new T.Shape()
  s.moveTo(-.5,0);s.lineTo(0,1);s.lineTo(.5,0);s.closePath()
  return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})
}
const triangle=pediment()

// Arcade fronts face Statue Square, Chater Garden and both cross streets.
// Model the voids with extruded spandrels, keeping the reveal and deep shadow.
function arcade(m:Module,f:Finishes,x:number,z:number,yaw:number,n:number,front=false){
  const step=3.088,c=Math.cos(yaw),s=Math.sin(yaw)
  const face=(material:string|T.Material,u:number,y:number,v:number,w:number,h:number,d:number,tilt=0)=>
    m.box(material,x+c*u+s*v,y,z-s*u+c*v,w,h,d,0,yaw,tilt)
  for(let j=0;j<n;j++){
    const u=(j+.5-.5*n)*step,mid=x+c*u,centre=z-s*u
    m.add(stone,lime,mid-s*.44,2.559,centre-c*.44,step,3.083,.81,0,yaw)
    m.add(arch,ivory,mid+s*.395,2.535,centre+c*.395,2.735,2.74,3.98,0,yaw)
    face(cream(j),u,4.038,.387,.306,.413,.161)
    face(ink,u,2.107,-1.327,1.748,3.539,.097)
    face(j%2?f.suite:'#3d453b',u,2.084,-1.261,1.462,3.192,.084)
    face('#605747',u,2.132,-1.179,.071,3.479,.11)
    face('#4b433f',u,6.26,-1.253,1.349,3.338,.146)
    face(j%3?'#354147':f.suite,u,6.242,-1.173,1.106,2.945,.044)
    face(cream(j),u,4.374,.1,step,.172,.756)
    face(cream(j),u,5.258,.176,step,.113,.198)
    for(let k=0;k<6;k++){
      const offset=u+(k-2.5)*.386
      m.add(baluster,ivory,x+c*offset+s*.176,4.852,z-s*offset+c*.176,.182,.77,.182)
    }
    face(f.lamp,u,8.147,-.512,.468,.07,.23)
    face('#676058',u,9.117,-.004,step,.483,.16)
    for(let k=0;k<8;k++)face(ivory,u+(k-3.5)*.38,9.182,.079,.133,.654,.192)
  }
  for(let i=0;i<=n;i++){
    const u=(i-.5*n)*step,dx=x+c*u,dz=z-s*u
    face(lime,u,1.439,0,.688,2.674,.798)
    face('#a39680',u,.384,.021,.873,.518,.896)
    for(const y of [1.02,1.694,2.41])face(ivory,u,y,.011,.715,.108,.866)
    m.pipe(ivory,dx,6.175,dz,.493,3.841)
    for(const y of [4.456,7.926,8.056])m.pipe(lime,dx,y,dz,.711,.146)
    face(cream(i),u,8.114,.073,.827,.195,.834)
    face(cream(i),u,9.106,.147,.447,.786,.467)
  }
  const length=n*step+.707
  for(const [y,h,d,color] of [[4.166,.258,2.317,ivory],[4.341,.146,2.064,trim],
    [8.413,.427,2.586,lime],[8.747,.242,2.846,ivory],[9.449,.137,2.367,ivory]] as const)
    face(color,0,y,-.699,length,h,d)
  if(front){
    m.add(triangle,cream(2),x,9.447,z,10.1,2.253,.455,0,yaw)
    for(const k of ends)face(ivory,k*2.57,10.654,.413,5.827,.2,.444,-k*.413)
    m.add(wreath,trim,x+s*.47,10.098,z+c*.47,1.131,1.126,.642,0,yaw)
  }
}
const cream=(k:number)=>k%3?ivory:'#cdc0a9'

export function courthouse(lot:Lot,f:Finishes){
  const m=new Module(),h=9.264,w=7.72
  m.box('#aa9b86',0,4.499,0,w*2-2.738,8.978,h*2-2.737)
  m.box('#8b8176',0,.064,0,w*2+2.233,.262,h*2+2.433)
  for(const d of ends){
    arcade(m,f,d*w,0,d*half,6,d<0)
    arcade(m,f,0,d*h,d<0?pi:0,5)
  }
  m.box(slate,0,8.942,0,14.994,.539,18.035)
  for(const d of ends){
    m.box('#474e58',d*4.944,9.365,0,4.388,.127,17.699,0,0,-d*.233)
    for(let k=-8;k<=8;k++)m.box('#656464',d*4.944,9.449,k*1.031,4.473,.106,.064,0,0,-d*.233)
  }
  m.pipe(lime,0,9.559,0,7.343,2.145)
  m.pipe(ivory,0,10.534,0,7.846,.471)
  m.add(dome,'#827362',0,10.639,0,7.701,7.182,7.701)
  for(let j=0;j<16;j++){
    const a=j*pi/8
    if(j<8)m.add(rib,'#a19176',0,10.639,0,7.708,7.189,2.084,0,a)
    m.box('#605d56',3.667*Math.sin(a),9.868,3.667*Math.cos(a),.427,.684,.044,0,a)
  }
  m.pipe(lime,0,14.363,0,.984,.535)
  m.pipe(ivory,0,14.953,0,.726,.794)
  m.add(crest,'#716552',0,15.67,0,1.158,.709,1.158)
  m.pipe('#a08c66',0,16.334,0,.089,.917)
  for(const u of [-1.486,1.486]){
    m.pipe('#a7a4a2',u,10.447,-h,.059,3.138)
    m.box('#ae3235',u+.566,11.58,-h+.039,1.163,.678,.043,.043,-.134,-.073)
  }
  lot(m,'終審法院',81.595,24.752,126)
}

function trees(m:Module,x:number,z:number,h:number,key:number){
  m.pipe('#665344',x,h*.353,z,.35,h*.688)
  for(let i=0;i<4;i++){
    const a=i*2.4+key,c=Math.cos(a),s=Math.sin(a)
    m.add(baluster,'#735844',x+c*.535,h*.505,z-s*.535,.247,2.466,.247,0,a,-.515)
    m.add(crown,['#477451','#629052','#416543','#507f4e'][(i+key)%4],x+c*1.217,h*(.71+(i%3)*.071),z-s*1.217,
      h*.641,h*.431,h*.617,.18,a,.254)
  }
}
function planter(m:Module,x:number,z:number,w:number,d:number){
  const rand=seeded(Math.floor(x*103+z*571))
  m.box('#a4947b',x,.423,z,w,.563,d)
  m.box('#b5ad91',x,.712,z,w+.082,.109,d+.093)
  m.box('#598052',x,.864,z,w-.158,.318,d-.154)
  for(let i=0;i<Math.ceil(w*d*.6);i++)m.add(crown,i%4?'#739443':'#ad4258',x+(rand()-.5)*(w-.258),1.03,z+(rand()-.5)*(d-.236),.837,.626,.794)
}

function pool(m:Module,x:number,z:number,w:number,d:number,jets:boolean){
  const rand=seeded(Math.floor(x*103+z*571))
  m.box('#897a6b',x,.324,z,w,.268,d)
  m.box('#b4ab92',x,.49,z,w+.179,.14,d+.171)
  m.box('#397b93',x,.57,z,w-.296,.046,d-.296)
  m.box('#abc4bb',x-w/2+.309,.601,z,.218,.019,d-.584)
  for(let i=0;i<26;i++)m.box(i%3?'#62a0a4':'#90b1a5',x+(rand()-.5)*(w-2.59),.597,z+(rand()-.5)*(d-1),.136+rand()*1.07,.009,.079)
  if(jets)for(let k=0;k<6;k++){
    const a=k*pi/3
    m.add(fountain,'#b1d6da',x+.946*Math.sin(a),.606,z+.946*Math.cos(a),2.836,3.576,2.921,0,half-a)
    m.pipe('#bfdddb',x+2.357*Math.sin(a),.611,z+2.357*Math.cos(a),.416,.049)
  }
}

export function square(lot:Lot,f:Finishes){
  const m=new Module()
  m.box('#988e7e',0,.114,0,29.91,.211,25.433)
  for(let j=-6;j<=6;j++)m.box('#d4cfc1',0,.226,j*1.913,29.872,.012,.268)
  for(let k=-2;k<=2;k++)m.box('#d9d1be',k*6.456,.231,0,.108,.012,25.19)
  pool(m,3.3,-5.785,9.17,7.585,true)
  pool(m,-4.293,6.634,7.888,5.975,false)
  for(const z of [-10.64,10.06]){
    for(let j=0;j<4;j++){
      const x=9.5-j*5.015
      m.pipe('#857b71',x,1.78,z,.211,3.134)
      for(const k of ends)m.box('#dcd2ba',x+1.171*k,3.292,z,2.451,.124,2.927,0,0,k*.174)
      m.box(f.lamp,x,3.094,z,1.164,.08,.17)
      m.box('#97886f',x,.675,z+.384,3.566,.165,.741)
    }
  }
  for(let j=0;j<4;j++)trees(m,j<2?-11.76:13.294,j%2?8.22:-2.926,6.837,j)
  planter(m,11.832,-4.796,1.641,8.643)
  planter(m,-11.814,6.699,1.937,10.153)
  lot(m,'皇后像廣場',54.911,24.681)
  const n=new Module()
  n.box(f.stone,0,.163,0,19.728,.115,19.352)
  pool(n,1.28,-1.556,9.668,8.882,true)
  for(const k of ends){
    trees(n,-6.98,6.37*k,6.922,k+1)
    planter(n,1,8.224*k,9.771,1.418)
    for(let i=-2;i<=2;i++){
      if(k===1)n.pipe('#99918a',7.671,1.814,i*3.312,.181,3.226)
      n.box(ivory,7.671+k*.689,3.357,i*3.312,1.603,.151,3.345,0,0,k*.244)
    }
  }
  lot(n,'皇后像廣場花園',55.61,-14.731)
  const memorial=new Module()
  memorial.box('#63814d',0,.166,0,20.76,.138,18.99)
  for(let j=0;j<5;j++)memorial.box(cream(j),0,.337+j*.152,0,8.764-j*.746,.167,6.28-j*.702)
  for(const [y,h,w,d] of [[1.402,.94,3.168,2.342],[3.401,3,2.714,1.882],[5.431,1.156,2.496,1.742],[6.283,.622,2.308,1.553],[6.61,.175,2.537,1.628],[6.751,.152,1.786,1.226]])
    memorial.box('#beb09b',0,y,0,w,h,d)
  for(const x of [-.344,0,.344])memorial.pipe('#674b3a',x,3.567,.977,.041,3.239)
  for(const d of ends)memorial.add(wreath,trim,d*1.398,4.062,0,1.014,1.014,.872,0,half)
  lot(memorial,'和平紀念碑',80.285,-14.517)
}

export function garden(lot:Lot,f:Finishes){
  const rand=seeded(112)
  const m=new Module(),shade=new Module()
  m.box('#5d874c',0,.089,0,47.303,.232,27.61)
  m.box(f.stone,0,.17,-10.92,47.42,.092,6.081)
  m.box(f.stone,-19.094,.177,.419,9.261,.093,26.316)
  pool(m,1.09,-1.806,20.24,8.52,false)
  for(let j=0;j<9;j++)m.box('#698f85',-7.919+2.346*j,.621,-2.719+rand()*1.2,1.983,.066,.211)
  for(const x of [-20.433,-16.204,-8.713,5.233,18.292]){
    for(let i=0;i<3;i++)m.pipe(i===2?'#7e9362':i?'#d8cdb0':'#968c75',x,.368+i*.178,-10.583,2.796-i*.427,.272)
    m.add(crown,'#cc5760',x,.953,-10.523,1.563,.698,1.741)
  }
  // Dark mineral wall and offset brass lettering at the garden entrance.
  m.box('#47483e',11.434,1.143,-12.396,6.664,1.937,.851)
  for(let k=-5;k<=5;k++)m.box(k%2?'#565c51':'#404a43',11.434+k*.594,1.13,-12.84,.587,1.826,.193)
  const name=label('遮 打 花 園','CHATER GARDEN','#e5bc74','',486)
  const title=new T.MeshLambertMaterial({map:name,emissiveMap:name,emissive:'#7e5e38',alphaTest:.4})
  m.panel(title,11.432,1.187,-12.954,4.371,1.172,0,pi)
  for(const x of [-12.171,0,18.79]){
    m.pipe('#4f5752',x,1.775,-11.826,.092,3.327)
    for(let i=-1;i<=1;i++){
      m.pipe('#6d6863',x+i*.352,3.296,-11.826,.063,.678)
      m.add(crown,f.lamp,x+i*.352,3.691-Math.abs(i)*.241,-11.826,.416,.493,.416)
    }
  }
  for(let j=0;j<12;j++){
    const x=-21.417+(j%6)*8.142,z=j<6?10.345:5.382
    trees(shade,x,z,6.539+(j%3)*1.212,j)
  }
  for(const x of [-12.803,13.786,20.292])trees(shade,x,-5.964,6.695,2)
  for(let j=0;j<11;j++){
    const z=-9.16+j*2.051
    shade.pipe('#917f70',-22.279,2.038,z,.362,3.716)
    shade.box('#ac9682',-22.186,3.865,z,3.029,.191,2.061)
    shade.add(crown,j%2?'#477638':'#6b8c46',-21.991,4.112,z,3.427,.948,3.892)
  }
  lot(m,'遮打花園',125.274,33.851,113,0,false)
  lot(shade,'遮打花園 · 榕樹',125.274,33.851)
}
