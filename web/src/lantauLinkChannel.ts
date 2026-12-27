import * as T from 'three'
import { Module, paint, seeded, shade } from './art'
import { gap } from './road'
import { type LinkKit, type Position, beam, pi, sides, iron, brass, stone, bright, waterY, mark } from './lantauLinkKit'

function surface(k:LinkKit) {
  const m=new Module(),r=seeded(18846)
  const map=paint(256,256,c=>{
    c.fillStyle='#43898d'
    c.fillRect(0,0,256,256)
    for(let i=0;i<5100;i++) {
      c.fillStyle=['#2757692d','#b7d5bd35','#52ad9f44','#3877784d','#16345328'][i%5]
      const u=Math.floor(256*r()),v=Math.floor(256*r()),w=Math.floor(16*r()+3)
      c.fillRect(u,v,w,1)
      if(u+w>256)c.fillRect(u-256,v,w,1)
    }
    for(let i=0;i<270;i++){
      c.fillStyle=i%5?'#eaf6e377':'#f9f8c8c0'
      c.fillRect(Math.floor(256*r()),Math.floor(256*r()),1+Math.floor(6*r()),1)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(29,26)
  const sea=new T.MeshPhongMaterial({map,specular:'#70766e',shininess:38})
  m.panel(sea,-3100,waterY,4220,2820,2630,-pi/2)
  const shadow=shade(k.art.contact)
  shadow.opacity=.71
  for(const [s,t] of [[7390,7648],[8001,8367],[8304,8622],[8588,8882]]){
    const a=mark(s),b=mark(t)
    m.panel(shadow,(a.x+b.x)/2+14,waterY+.112,(a.z+b.z)/2-21,gap(a,b)*1.37,58,-pi/2,Math.atan2(a.z-b.z,b.x-a.x))
  }
  const water=k.place(m,'Kap Shui Mun and Ma Wan Channel',1100)
  water.traverse(o=>o.receiveShadow=false)
  k.animate(({time,dusk,rain})=>{
    map.offset.set(time*.0047,time*.0094)
    sea.color.setScalar((rain?.663:.886)-.19*dusk)
    sea.emissive.setRGB(.013+.035*dusk,.026,.036)
  })
}

const ship=new T.Shape()
ship.moveTo(-.5,-.381)
for(const [x,y] of [[-.436,-.5],[.287,-.5],[.419,-.349],[.5,0],[.419,.349],[.287,.5],[-.436,.5],[-.5,.381]])
  ship.lineTo(x,y)
ship.closePath()
const hull=new T.ExtrudeGeometry(ship,{depth:1,bevelEnabled:false})
const lifeboat=new T.SphereGeometry(.5,9,5)
type Craft='coaster'|'ferry'|'tug'
function vessel(k:LinkKit,craft:Craft) {
  const freight=craft==='coaster',tug=craft==='tug'
  const m=new Module(),len=freight?49.46:tug?14.7:18.9,width=freight?9.31:tug?6.17:5.63,r=seeded(632)
  const h=freight?3.971:1.61
  const paintwork=freight?'#233748':tug?'#252d32':'#e7e7d4'
  m.add(hull,'#943636',0,-.58,0,len,width,h+.39,-pi/2)
  m.add(hull,paintwork,0,.614,0,len*1.008,width*1.017,h-.554,-pi/2)
  m.add(hull,freight?'#76817b':'#1f7c78',0,h,0,len*1.011,width*1.024,.23,-pi/2)
  if(freight){
    const colors=['#973833','#b75f39','#2e5862','#879693','#34567b','#e2dcca','#c68c37']
    for(let i=0;i<8;i++)for(let j=-1;j<=1;j++) {
      const n=(i===1||i===7)?1:i===4||i===5?3:2
      for(let l=0;l<n;l++){
        const x=i*4.568-12.511,y=h+1.031+l*1.713,z=j*2.482
        const body=colors[Math.floor(colors.length*r())]
        m.box(body,x,y,z,4.497,1.697,2.358)
        m.box(iron,x,y+.835,z,4.47,.071,2.353)
        m.box(body,x,y+.853,z,4.35,.078,2.23)
        if(j!==0)for(let v=-2;v<=2;v++)m.box(body,x+v*.778,y,z+j*1.201,.067,1.632,.069)
      }
    }
    m.box(bright,-18.833,7.683,0,5.973,7.248,7.281)
    for(let i=0;i<3;i++){
      m.box('#a6a49a',-18.847,6.988+i*1.403,0,6.17,.24,7.736)
      for(const d of sides)m.box(iron,-18.662,6.295+i*1.395,d*3.653,4.811,.463,.138)
    }
    m.box(bright,-18.831,12.177,0,6.477,1.921,8.633)
    m.box('#1a4055',-18.81,12.466,0,6.492,.873,8.747)
    m.box(bright,-18.866,13.273,0,6.867,.312,9.174)
    m.box('#8c3430',-21.034,13.926,0,1.841,3.307,2.042)
    m.box(iron,-21.034,15.545,0,1.916,.961,2.114)
    for(const d of sides)m.add(lifeboat,'#e77830',-18.961,8.314,d*4.265,3.951,1.35,1.487)
  }else if(tug){
    m.box('#c15b3b',1.241,2.74,0,6.919,2.171,4.482)
    m.box(bright,1.741,4.55,0,4.76,1.541,4.794)
    m.box(iron,1.741,4.719,0,4.804,.782,4.962)
    m.box('#f3c35a',1.741,5.475,0,5.22,.306,5.117)
    for(const d of sides){
      m.pipe(iron,-2.062,4.174,1.391*d,1.12,4.868)
      m.pipe('#f0b54c',-2.062,5.738,1.391*d,1.13,.597)
      for(let j=0;j<4;j++)m.pipe('#252d32',j*2.412-4.434,1.197,d*3.04,1.583,.569,pi/2)
    }
  }else{
    m.box('#e6e5d1' ,-.569,2.75,0,14.281,2.032,4.541)
    m.box('#31626f',-.558,3.014,0,14.371,.926,4.662)
    m.box('#d7c791',-.456,3.949,0,15.163,.33,4.867)
    m.box('#f6eed3',1.582,4.642,0,9.736,1.473,4.216)
    m.box(iron,1.673,4.814,0,9.847,.788,4.351)
    m.box('#318383',1.562,5.471,0,10.22,.213,4.646)
    for(const d of sides){
      for(let i=0;i<9;i++)m.box(bright,-6.684+i*1.633,3.071,d*2.322,.136,1.281,.19)
      for(let i=0;i<=6;i++)m.box(bright,-3.127+i*1.582,4.793,d*2.146,.134,1.132,.174)
      m.add(lifeboat,'#f08431',-4.67,4.347,d*1.37,2.141,.622,1.082)
    }
  }
  const mast=freight?-16.97:tug?1.62:4.73,y=freight?13.31:5.465
  m.pipe(iron,mast,y+1.497,0,.141,3.11)
  m.box(bright,mast,y+1.741,0,.186,.143,2.645)
  m.box(k.red,mast,y+3.119,0,.351,.264,.36)
  m.box(k.lamps,mast+.174,y+2.462,0,.137,.233,.311)
  const foam=paint(128,64,c=>{
    for(let i=0;i<1000;i++) {
      const t=r()
      c.fillStyle=i%3?'#ddf6ed72':'#f9fffbc7'
      const v=(i%2?1:-1)*(8+19*t+r()*(3+4*t))
      c.fillRect(Math.floor(126-126*t),Math.floor(32+v),2+Math.floor(r()*6),1)
    }
  })
  m.panel(shade(foam),-len*.711,-.021,0,len*.73,width*2.89,-pi/2)
  return m.finish(k.root,'Link · '+craft)
}

// Closed water paths stay in the two measured channels. Sample by travelled
// distance so a vessel rounds the outside of a bend without speeding up.
function voyage(k:LinkKit,craft:Craft) {
  const freight=craft==='coaster',tug=craft==='tug'
  const points=tug?
    [[-3441,3675],[-3217,3694],[-3037,3691],[-2991,3735],[-3223,3750],[-3557,3730],[-3651,3688]]:
    freight?
    [[-3150,3812],[-2712,3824],[-2561,3927],[-2695,4064],[-3156,4092],[-3578,4074],[-3748,3935],[-3599,3797]]:
    [[-3058,4833],[-2851,4714],[-2788,4701],[-2798,4672],[-2949,4733],[-3124,4812],[-3335,4927],[-3342,4978],[-3284,4979]]
  const path=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,waterY,z)),true)
  path.arcLengthDivisions=640
  const length=path.getLength(),obj=vessel(k,craft)
  const pos=new T.Vector3(),dir=new T.Vector3()
  k.animate(({time,p})=>{
    const t=(((time*(freight?4.1:tug?3.48:5.7)/length)+(freight?.29:tug?.742:.083))%1+1)%1
    path.getPointAt(t,pos)
    obj.visible=gap(pos,p)<790
    if(!obj.visible)return
    path.getTangentAt(t,dir)
    obj.position.copy(pos)
    obj.position.y+=.178+.067*Math.sin(time*.72)
    obj.rotation.set(.013*Math.sin(time*.855),Math.atan2(-dir.z,dir.x),.006*Math.sin(time*.663),'YXZ')
  })
}

function harbour(k:LinkKit){
  const m=new Module()
  // Public pier on Ma Wan, a work pier beside Tsing Yi's storage yards and
  // small rafts in the lee of the western fishing village.
  for(const [x,z,yaw,n] of [[-3267,4792,.059,23],[-2988,3476,1.278,38],[-3925,3941,1.641,31]]){
    m.box(stone,x,-1.221,z,n,.617,5.547,0,yaw)
    for(let j=-2;j<=2;j++)for(const d of sides){
      const q=.213*n*j
      m.pipe(iron,x+Math.cos(yaw)*q+1.73*d*Math.sin(yaw),-3.031,z-Math.sin(yaw)*q+1.73*d*Math.cos(yaw),.836,4.711)
    }
    m.box('#c2b699',x,.476,z,n*.61,2.75,3.24,0,yaw)
    m.box('#376575',x,1.977,z,n*.67,.386,3.817,0,yaw)
  }
  for(const [x,z,u,v] of [[-3267,4792,-3288,4782],[-2988,3476,-2986,3433],[-3925,3941,-3978,3927]]){
    beam(m,stone,{x,y:-1.17,z},{x:u,y:1.752,z:v},4.141,.481)
    for(let j=1;j<5;j++)m.pipe(iron,x+(u-x)*j/5,-2.461+j*.38,z+(v-z)*j/5,.972,4.473)
  }
  for(let i=0;i<19;i++){
    const x=-3441+(i%5)*14.327,z=4741+Math.floor(i/5)*9.173
    m.box('#59706e',x,-3.758,z,10.3,.474,6.418)
    for(let j=-1;j<=1;j++)m.box('#4c433b',x+j*3.061,-3.436,z,.216,.183,6.781)
    if(i%3===0)m.box('#417d8b',x-1.757,-2.453,z,2.661,1.836,3.44)
  }
  for(const [x,z,a] of [[-3046,3432,.22],[-2996,3445,-.37],[-2755,3251,.16]]){
    m.box('#bbac8e',x,4.489,z,8.92,8.611,6.121)
    m.box(iron,x,8.572,z,10.391,1.07,7.035)
    m.pipe(brass,x,12.967,z,1.916,9.773)
    m.box('#d28e49',x,17.117,z,33.803,.857,1.236,0,a)
    m.box(iron,x,20.112,z,.621,8.789,.621)
    for(const d of sides)beam(m,iron,{x,y:24.07,z},{x:x+d*15.224*Math.cos(a),y:17.37,z:z-d*15.224*Math.sin(a)},.146)
  }
  // Protective islands around the offshore Tsing Ma and Ting Kau piers.
  const island=new T.CylinderGeometry(.411,.5,1,12)
  const rock=new T.OctahedronGeometry(.5,0)
  for(const [cx,cz,w,d] of [[-3238,4225,84,64],[-3868,3551,51,48]]){
    m.add(island,'#786f63',cx,-2.525,cz,w,5.391,d)
    m.add(island,'#938f80',cx,.63,cz,w*.795,1.38,d*.795)
    for(let i=0;i<48;i++){
      const a=2*pi*i/48,x=cx+.439*w*Math.cos(a),z=cz+.428*d*Math.sin(a)
      m.add(rock,i%3?'#646864':'#949378',x,-2.146,z,5.63,4.43,4.2,k.random(),k.random())
    }
    for(const sign of sides){
      const x=cx+sign*w*.345
      m.pipe(bright,x,2.001,cz,.89,4.743)
      m.pipe('#b53a32',x,3.358,cz,.914,1.432)
      m.pipe(k.red,x,4.511,cz,.679,.641)
    }
  }
  k.place(m,'shore activity',752)
}

function apron(m:Module,a:Position,b:Position) {
  beam(m,'#596272',a,b,17.61,1.12)
  for(const d of sides){
    const x=-d*2.511,z=-d*8.331
    beam(m,stone,{x:a.x+x,y:a.y+.86,z:a.z+z},{x:b.x+x,y:b.y+.86,z:b.z+z},.311,.761)
  }
}

// The three separate single-shaft towers on the north side of Tsing Yi
// identify Ting Kau behind the Tsing Ma suspension span.
function tingKau(k:LinkKit) {
  const m=new Module()
  const spans=[[-3609,3472],[-3664,3489],[-3868,3551],[-4058,3609],[-4113,3626]]
  const pts=spans.map(([x,z])=>({x,y:25,z}))
  for(let j=0;j<4;j++)apron(m,pts[j],pts[j+1])
  // Approach roads descend into the northern Tsing Yi cut. The two ramps
  // converge only in projection, below the A21 viaduct.
  function ramp(path:number[][],width:number){
    const curve=new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(x,y,z)))
    const pts=curve.getSpacedPoints(Math.ceil(curve.getLength()/13))
    pts.forEach((q,i)=>{
      if(!i)return
      const a=pts[i-1],dx=q.x-a.x,dz=q.z-a.z,d=Math.hypot(dx,dz)
      beam(m,'#62696c',a,q,width,1.19)
      for(const sign of sides){
        const x=-sign*dz*(width-.36)*.5/d,z=sign*dx*(width-.36)*.5/d
        beam(m,stone,{x:a.x+x,y:a.y+.84,z:a.z+z},{x:q.x+x,y:q.y+.84,z:q.z+z},.38,.827)
      }
      if(i%3===0)m.box(stone,q.x,q.y/2-1,q.z,2.643,q.y+1.758,width*.463,0,Math.atan2(-dz,dx))
    })
  }
  for(const i of [0,4])m.box(stone,pts[i].x,11,pts[i].z,3.878,28,12.611,0,.29)
  ramp([[-3609,25,3472],[-3594,24,3463],[-3520,21,3441],[-3435,17,3414],[-3299,6,3356]],15.631)
  ramp([[-3609,23,3474],[-3576,21,3509],[-3537,19,3506],[-3499,18,3487],[-3436,17,3465],
    [-3393,19,3464],[-3360,20,3484],[-3329,19,3519]],6.357)
  ramp([[-4113,25,3626],[-4163,18,3642],[-4234,12,3680]],16.899)
  for(let i=1;i<=3;i++){
    const p=pts[i],top=[0,69,84,72][i]
    m.pipe(stone,p.x,-2,p.z,17.2,6)
    m.box('#b8b5a6',p.x,(top-3)/2,p.z,3.579,top+3,3.677,.0,.294)
    m.box(k.red,p.x,top+.271,p.z,.687,.679,.687)
    const extent=i===2?103.2:91
    for(const d of sides){
      const n=pts[i+d]
      const l=i+d===0||i+d===4?53:extent
      for(const sign of sides)for(let j=0;j<13;j++){
        const f=j/12,t=(14+(l-14)*f)/gap(p,n)
        const a={x:p.x,y:top-.31-6*(1-f),z:p.z}
        const b={x:p.x+(n.x-p.x)*t+2.214*sign,y:25.41,z:p.z+(n.z-p.z)*t+7.466*sign}
        beam(m,'#a19980',a,b,.148)
      }
      if(i===2)beam(m,'#b4a179',{...p,y:top-.18},n,.232)
    }
  }
  k.place(m,'Ting Kau · background',850)
}

export function channel(k:LinkKit){
  surface(k)
  tingKau(k)
  harbour(k)
  voyage(k,'coaster')
  voyage(k,'ferry')
  voyage(k,'tug')
}
