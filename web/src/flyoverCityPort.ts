import * as T from 'three'
import { Module, label, print, seeded } from './art'
import { flyoverAt } from './flyoverLayout'
import { local } from './road'

const pi=Math.PI,sides=[-1,1],steel='#84969d',iron='#314451',white='#dedfd6'
const cargo=['#1a555f','#a84834','#b34137','#d1c6ac','#19466e','#205f88','#853f3d','#44786f','#395679']

// The two parallel crossings across Rambler Channel stand to the right of
// Cheung Tsing Bridge. Leave its entire deck and its piers to the road builder.
function bridges(scene:T.Object3D) {
  for(const [x,z,yaw,w,h] of [[-2860,2117,1.692,5.6,8.35],[-2848,2110,1.707,11.6,9.89]]){
    const m=new Module()
    m.box('#535459',0,h,0,281,.42,w)
    m.box('#a4a49b',0,h-.63,0,281,1.021,w+.24)
    for(let i=-3;i<=3;i++){
      const u=i*43
      m.box('#686b67',u,-3,0,6.79,2.32,w+1.51)
      m.box('#727874',u,h-2.17,0,6.84,1.79,w-.46)
      for(const s of sides){
        m.box('#909894',u,h*.5-2.443,s*w*.29,3.52,h+.074,w*.23)
        for(let j=0;j<3;j++) {
          const y=h-2.31+j*.554
          m.box('#969b95',u+s*(5.247+j*3.39),y,0,4.427,.831,w-.44,0,0,s*(.231-.062*j))
        }
      }
    }
    for(const s of sides) {
      m.box('#c2c0b3',0,h+.51,s*w*.48,281,.68,.16)
      m.box(iron,0,h+.975,s*w*.48,281,.083,.083)
      for(let i=-5;i<=5;i++){
        const u=i*25.5
        m.pipe(steel,u,h+2.11,s*w*.47,.106,4.3)
        m.box(steel,u,h+4.287,s*(w*.47-.44),.124,.132,1.03)
        m.box('!#ffdda5',u,h+4.201,s*(w*.47-.85),.23,.095,.52)
      }
    }
    m.finish(scene,'A21 · Rambler Channel bridges',x,z,yaw)
  }
}

function stack(m:Module,x:number,y:number,z:number,n:number,seed:number){
  for(let i=0;i<n;i++){
    m.box(cargo[(seed+i*5)%cargo.length],x,y+i*1.727,z,6.51,1.658,1.61)
  }
}

function yard(scene:T.Object3D) {
  // Long red and blue rows are broken up by the gantry lanes. The near end
  // faces have spaced door locks. No inferred shipping-line identities.
  const rand=seeded(8395)
  for(const [x,z,yaw,n,k] of [
    [-2821,1951,1.713,18,4],[-2790,1786,.143,16,6],[-2797,1722,.143,10,5],
    [-2662,1749,.143,16,7],[-2673,1693,.143,10,3],[-2515,1776,.143,14,3],
    [-2370,1524,.143,11,3],[-2200,1454,.143,10,5],[-2135,1532,1.713,16,5],
    [-2075,1644,.143,12,6],[-1907,1477,.143,19,7],[-2657,2216,3.285,21,6],
    [-2342,2184,3.285,16,6],[-3203,1976,.242,10,3],[-2924,1824,1.713,17,7],[-2960,1792,1.713,12,3],
    [-2746,1661,.143,9,3],[-2332,1485,.143,7,3],[-2126,1408,.143,6,5],
  ]){
    const m=new Module()
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      if(rand()<.087)continue
      const u=7.074*(i-(n-1)/2),v=(j-(k-1)/2)*5.16,height=2+Math.floor(rand()*4)
      stack(m,u,.54,v,height,Math.floor(rand()*9))
      stack(m,u,.54,v+1.739,height-1,Math.floor(rand()*9))
      if(j===0){
        for(const s of sides)m.box('#9b988b',u+s*3.047,height*.862-.29,v-.817,.066,height*1.708,.048)
        m.box(white,u-2.24,height*1.727-1.23,v-.823,1.313,.312,.064)
      }
    }
    for(let i=0;i<n/7;i++){
      const u=(i*7-n/2+3)*7
      for(const s of sides){
        const v=s*(k*2.56+1)
        m.box(iron,u,.37,v,5.4,1.37,1.16)
        for(const t of sides)m.box('#ba5a37',u+t*1.71,6.201,v,.754,11.467,.89,0,0,-t*.072)
        m.box('#e7913d',u,11.89,v,4.43,1.148,1)
        m.box('#d06e32',u+s*1.218,11.424,0,.729,1.003,k*5.32+5)
        m.box('#fff0c1',u+s*1.218,10.858,-k*2.56,.449,.13,1.6)
      }
      m.box(steel,u+2.02,10.98,0,1.53,2.138,1.74)
      m.box('#314351',u+2.08,11.23,0,1.55,.898,1.79)
    }
    for(const s of sides){
      const u=n*s*3.599
      m.pipe(steel,u,10.34,0,.287,21.38)
      m.box(iron,u,20.513,0,2.306,.713,1.36)
      for(let i=-2;i<=2;i++)m.box('!#ffedc1',u+i*.426,20.61,-.74,.341,.45,.171)
    }
    m.finish(scene,'A21 · container stacks',x,z,yaw)
  }
}

function cranes(scene:T.Object3D){
  const hoists:T.Group[]=[]
  // A straddle, trolley rail, footbridge, paired backstays and suspended
  // spreader have separate silhouettes through the upper windscreen.
  for(const [x,z,yaw,count,step] of [
    [-2546,1789,.143,10,50],[-2307,1674,1.715,3,53],[-1950,1695,.143,7,48],
    [-2816,1960,1.714,3,53],[-2520,2181,3.285,8,53],[-2124,2124,3.285,5,47],
  ]){
    for(let i=0;i<count;i++){
      const m=new Module(),paint=i%4===1?'#345471':i%3===1?'#ce6647':'#a33839'
      const frame=i%4===1?'#223f58':'#7e3139'
      const line=(u:number,a:number,b:number,c:number,d:number,col:string,width:number)=>{
        const length=Math.hypot(c-a,d-b)
        m.box(col,u,(a+c)/2,(b+d)/2,width,width,length,-Math.atan2(c-a,d-b),0)
      }
      // Width is along X. The boom points out over +Z.
      const raised=i%4===2
      const lift=raised?37:0,reach=raised?29:53
      for(const s of sides){
        for(const p of sides){
          const v=p*10.65
          m.box(iron,s*7.461,1.496,v,6.763,2.248,1.909)
          m.box('#de9d4d',s*7.461,2.58,v,8.214,.813,2.402)
          m.box(paint,s*6.356,16.66,v,1.511,28.531,1.849,0,0,.079*s)
          m.box(frame,0,23.45,v,13.248,1.44,1.88)
          m.box(paint,s*3.02,19.48,v,.737,10.661,1.016,0,0,s*.652)
        }
        const u=s*5.177
        m.box(paint,u,31.66,-8.71,1.835,2.48,39.49)
        m.box(white,u,32.88,-9.57,1.85,.194,38.661)
        line(u,31.61,10.46,31.61+lift,reach,paint,1.55)
        line(u,31.64,-8,50.8,7.5,paint,1.242)
        line(u,31.64,11,50.8,7.5,paint,1.38)
        for(const v of [-26,-18])line(u,33,v,50.638,7.5,iron,.194)
        for(const t of [.46,.81,1])line(u,50.74,7.48,32+lift*t,10.46+(reach-10.46)*t,iron,.182)
        m.box('!#fc6249',u,51.19,7.5,.471,.612,.442)
        m.box(iron,u,24.3,0,.793,.846,21.4)
      }
      m.box(frame,0,50.408,7.5,11.846,1.311,1.62)
      m.box(white,0,34.65,-16.14,9.762,6.002,14.318)
      for(const s of sides)m.box(iron,s*4.919,35.399,-16.14,.125,2.114,13.958)
      m.box(steel,0,31.412,-4.919,11.621,1.923,30.465)
      m.box(frame,0,31.61+lift,reach,10.716,1.604,1.624)
      m.box('#d7903c',0,30.6,1,6.2,1.504,4.604)
      m.box('#e9ebdb',2.592,29.432,1,1.874,2.15,2.201)
      m.box('#284255',2.648,29.637,1,1.917,1.304,2.28)
      const q=local({x,z,yaw},(i-(count-1)/2)*step,0)
      const root=m.finish(scene,'A21 · quay gantry',q.x,q.z,yaw)
      if(raised)continue
      const moving=new Module()
      for(const s of sides)for(const t of sides)moving.box(iron,s*2.7,12.01,t*.606,.095,23.587,.095)
      moving.box('#edb549',0,0,0,6.724,.725,1.78)
      moving.box(cargo[i%9],0,-1.136,0,6.562,1.677,1.624)
      hoists.push(moving.finish(root,'A21 · suspended load'))
    }
  }
  const matrix=new T.Matrix4()
  return (clock:number)=>{
    for(const [i,o] of hoists.entries()){
      if(!o.parent!.visible)continue
      const t=clock*.142+i*2.067
      o.position.set(0,19.6+4.66*Math.cos(t*2),19+14.1*Math.sin(t))
      for(const m of o.children){
        // Hoist cables terminate inside the boom. The box itself never scales.
        const mesh=m as T.InstancedMesh
        for(let k=0;k<4;k++){
          const h=31.37-o.position.y
          matrix.makeScale(.092,h,.092)
          matrix.setPosition(k<2?-2.7:2.7,h/2,k%2?.606:-.606)
          mesh.setMatrixAt(k,matrix)
        }
        mesh.instanceMatrix.needsUpdate=true
      }
    }
  }
}

function vessels(scene:T.Object3D) {
  const boats:T.Group[]=[]
  for(const [x,z,yaw,color] of [
    [-2654,1840,.143,'#324757'],[-2412,1805,.143,'#253d52'],[-2054,1752,.143,'#225460'],
    [-2234,2108,3.285,'#383b4b'],[-2070,2084,3.285,'#364d71'],
  ] as const){
    const m=new Module()
    m.box('#a63f31',0,-2.89,0,126,3.062,17.612)
    m.box(color,0,.71,0,128,5.127,18.492)
    m.box('#919c9a',0,3.243,0,128,.481,18.725)
    for(let j=0;j<8;j++){
      m.box(color,64+j*1.583,.745,0,1.743,5.819+j*.267,17.95-j*2.136)
    }
    for(let i=-6;i<=8;i++)for(let j=-3;j<=3;j++)stack(m,i*6.91,4.37,2.104*j,2+((i+12)*17+(j+3)*5)%4,i*9+71+j)
    m.box(white,-54,10.227,0,9.266,13.744,13.6)
    for(let i=0;i<4;i++)m.box(iron,-54,7.335+i*2.414,0,9.464,.913,13.802)
    m.box(white,-53.81,16.89,0,10.227,2.253,18.579)
    m.box('#37606b',-53.658,17.169,0,10.481,1.121,18.641)
    m.box('#ad4336',-60.29,17.632,0,3.19,5.536,4.217)
    m.box(iron,-60.29,20.58,0,3.253,.691,4.251)
    m.pipe(white,-52.25,20.671,0,.251,6.046)
    m.box(white,-52.25,22.071,0,.231,.302,5.144)
    boats.push(m.finish(scene,'A21 · freighter',x,z,yaw))
  }
  const tug=new Module()
  tug.box('#702d2e',0,-.86,0,14,1.584,4.791)
  tug.box('#244051',0,.426,0,14.361,1.471,5.027)
  tug.box('#e7c398',0,1.148,0,14.475,.211,5.307)
  tug.box(white,-1.24,2.46,0,5.846,2.65,3.932)
  tug.box('#313e49',-.791,3.312,0,5.175,1.126,4.093)
  tug.box('#e25239',-.833,4.004,0,5.641,.352,4.416)
  tug.pipe(steel,-.21,5.292,0,.217,2.58)
  for(const s of sides) {
    tug.box('#87cec6',-11.413,-.037,s*2.89,11.53,.186,.336,0,.16*s)
    for(let i=0;i<6;i++)tug.pipe(iron,i*2.311-5.644,.712,s*2.475,1.173,.447,pi/2)
  }
  const workboat=tug.finish(scene,'A21 · tug',-3033,2153,.154)
  return (clock:number,rain:number)=>{
    boats.forEach((q,i)=>q.position.y=Math.sin(clock*.624+i)*(.132+.063*rain))
    const phase=clock*.0265
    workboat.position.set(-3000+128*Math.sin(phase),-3.961+.158*Math.sin(phase*24),2163-21*Math.sin(phase)+13*Math.cos(phase))
    workboat.rotation.y=Math.atan2(21*Math.cos(phase)+13*Math.sin(phase),128*Math.cos(phase))
  }
}

function warehouses(scene:T.Object3D){
  for(const [x,z,yaw,w,d,h,name] of [
    [-2920,2251,.254,58,36,29,''],[-2883,1702,-.305,84,17,25,''],
    [-2490,1683,.144,122,111,23,'亞洲貨櫃物流中心'],[-2388,1656,.144,68,183,33,'和黃物流中心'],
    [-1997,1323,.144,48,73,19,'華潤國際物流中心'],
  ] as const){
    const m=new Module()
    m.box('#a9a59b',0,h/2-.25,0,w,h+.278,d)
    for(let i=0;i<h/3.09;i++){
      const y=1.84+i*3.09
      if(y>h-.67)break
      m.box('#455766',0,y,0,w+.074,1.587,d+.119)
      m.box('#c5c4ba',0,y-.892,0,w+.248,.353,d+.384)
    }
    for(const s of sides){
      for(let j=-.467*w;j<w*.486;j+=5.036)m.box('#bebeb3',j,h/2,s*d/2,.608,h,.629)
      for(let i=-.463*d;i<d*.496;i+=6.211)m.box('#adafa2',s*w/2,h/2,i,.522,h,.751)
    }
    m.box(steel,0,h+.027,0,w+.53,.629,d+.53)
    m.box('#9a9c94',0,h+.432,0,w-1.2,.491,d-1.2)
    for(let i=0;i<7;i++)m.box('#d0cfc0',(.4-i*.137)*w,h+1.44,-d*.198,w*.072,2.594,d*.32)
    if(name){
      m.box('#335466',0,h-2.56,-d*.5-.396,31,4.2,.83)
      m.panel(print(label(name,'','#fcf7e8','#335466',864)),0,h-2.56,-d*.5-.84,29,3.928,0,pi)
    }
    m.finish(scene,'A21 · logistics',x,z,yaw)
  }
}

export function port(scene:T.Object3D){
  bridges(scene);warehouseShores(scene);warehouses(scene);yard(scene)
  const load=cranes(scene),sail=vessels(scene)
  return (clock:number,rain:number)=>{load(clock);sail(clock,rain)}
}

// A narrow band of scrub and planted embankments separates the interchange
// from the container yards. The horizontal positions follow road tangents.
function warehouseShores(scene:T.Object3D){
  const crown=new T.DodecahedronGeometry(.5),rand=seeded(852)
  for(const [start,end,s] of [[10712,10914,-1],[10841,10900,1],[11171,11477,-1],[11422,11560,1],
    [11584,12063,-1],[11835,12007,1],[12094,12596,-1],[12288,12510,1],[12519,12616,1]]){
    const m=new Module()
    for(let i=start;i<end;i+=1.8+rand()*4.969) {
      const p=flyoverAt(i),v=(s<0?15:23)+4*rand()
      const q=local(p,0,s*v),a=rand()*6.3+5,h=rand()*4+3
      m.pipe('#645043',q.x,h*.41,q.z,.53,h)
      m.add(crown,rand()<.48?'#425f43':'#42674b',q.x,h,q.z,a,a*.96,a,0,p.yaw)
      m.add(crown,'#6a8653',q.x-1,h+a*.26,q.z+1,a*.76,a*.59,a*.68,0,p.yaw)
    }
    m.finish(scene,'A21 · planted embankment')
  }
}
