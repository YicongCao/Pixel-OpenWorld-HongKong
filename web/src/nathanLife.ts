import * as T from 'three'
import { actor } from './actor'
import { type Art, Module, label, print, repeated, seeded } from './art'
import { nathanCentre, nathanMarket } from './nathanLayout'
import { gap, type Point } from './road'

const {smoothstep,euclideanModulo:mod,lerp}=T.MathUtils
const g=0.22, half=Math.PI/2, steel='#a4aaa5', green='#29694e', iron='#3d4944'
const round=new T.SphereGeometry(0.5,8,6)
const sides=[-1,1]

function group(scene:T.Object3D,face:string,p:Point,angle=0) {
  const root=new T.Group()
  root.name='Nathan · '+face+' · '+p.x
  root.position.set(p.x,0,p.z)
  root.rotation.y=angle
  scene.add(root)
  return root
}

// Kansu Street climbs diagonally across the map. The walk follows its south
// pavement without dropping into the carriageway at the Temple Street gaps.
function approach(scene:T.Object3D,art:Art) {
  const [,a,b]=nathanMarket, ang=Math.atan2(a.z-b.z,b.x-a.x)
  const length=gap(a,b), root=group(scene,'market',a,ang)
  const m=new Module(), asphalt=new T.MeshLambertMaterial({map:repeated(art.asphalt,19,2)})
  const tile=new T.MeshLambertMaterial({map:repeated(art.paving,17,1)})
  m.box('#72685e',length/2,-0.45,1.42,length+38,0.45,66)
  m.box(asphalt,length/2,-0.113,5.15,length,0.215,7.15)
  for(const z of [-0.41,10.63]) {
    m.box(tile,length/2,0.041,z,length,0.352,4.011)
    m.box('#b3a596',length/2,0.116,z<0?1.56:8.74,length,0.214,0.11)
  }
  for(let i=1;i<14;i++) {
    m.box('#e6dfc7',i*4.95,0.004,5.13,1.61,0.009,0.112)
    for(const z of [1.89,8.41])m.box('#c89345',i*4.95,0.004,z,4.31,0.009,0.109)
  }
  for(const x of [7,21,40,56,66]) {
    m.pipe(steel,x,2.13,1.76,0.117,3.88)
    m.box(iron,x,4.093,1.93,0.291,0.304,1.19)
    m.box('!#f4d391',x,3.939,2.129,0.256,0.044,0.59)
    m.box('#644838',x,g+0.489,-2.66,1.431,0.941,0.59)
    for(const s of sides) m.add(round,'#4b7549',x+0.334*s,1.22,-2.63,1.038,0.823,0.728)
    m.box('#535253',x+0.56,g+0.019,1.175,0.748,0.018,0.366)
    m.box('#75665f',x+13,10.6,24,19,21.4,1)
    for(let i=0;i<4;i++)m.box('#2e3640',x+13,4.19+i*3.53,23.397,17.91,1.66,0.281)
  }
  m.finish(root,'Kansu Street')
  const rand=seeded(714)
  for(const side of sides) {
    const face=group(scene,side<0?'south bank':'north bank',a,ang)
    for(const x of side<0?[12.91,34.74,56.88]:[24.91,45.14,65.35]) {
      const row=new Module(),w=17.87
      row.box('#8a8780',0,11.54,-4.47,w,23.08,8.92)
      for(let j=0;j<6;j++) {
        const u=j*2.929-7.31
        const colour=['#a34b4c','#247363','#6e808b','#ad6f42'][Math.floor(rand()*4)]
        row.box(colour,u,3.179,0.137,2.91,0.941,0.362)
        row.panel(new T.MeshLambertMaterial({map:art.shop}),u,1.375,0.039,2.71,2.72)
        row.box(colour,u,2.791,0.646,2.89,0.121,1.22,0.27)
        for(let floor=0;floor<6;floor++) {
          const y=5.26+floor*3.137
          row.box(rand()<0.21?'#c09978':'#39414b',u,y,0.003,2.568,1.64,0.091)
          row.box('#c5b6a1',u,y-1.093,0.14,2.936,0.311,0.831)
          for(const s of sides) row.box(steel,u+s*0.429,y,0.064,0.066,1.698,0.101)
          if(rand()<0.5) row.box('#bdb6a9',u-0.681,y-0.687,0.339,0.82,0.548,0.509)
        }
        row.pipe('#72625a',u+1.434,12.99,0.221,0.103,18.85)
      }
      row.finish(face,'Kansu · tenements',x,side<0?-2.47:12.22,side<0?0:Math.PI).position.y=g
    }
  }
}

function marketHall(root:T.Group,front:T.Group,art:Art) {
  const m=new Module(), paint='#e5b9b1', shade='#ae7970'
  const paved=new T.MeshLambertMaterial({map:repeated(art.paving,8,4),color:'#afa69a'})
  m.box(paved,16.5,0.033,0,39,0.374,15)
  m.box('#81725e',15.6,-0.43,0,98,0.347,64)
  m.box(paint,12.4,6.34,10.114,30,12.37,8.3)
  for(const y of [3.71,8.32,12.53])m.box(shade,12.4,y,5.977,30.24,0.31,0.799)
  for(let j=-1;j<10;j++) {
    const x=j*2.642+0.6
    for(const y of [5.91,9.981]) {
      m.box('#444951',x,y,5.948,1.88,1.83,0.213)
      m.box(paint,x,y-0.914,5.76,2.07,0.204,0.471)
      for(let k=0;k<7;k++) m.box('#a49e93',x,y+0.24*k-0.721,5.793,1.86,0.082,0.16,-0.351)
    }
  }
  m.pipe('#c2966a',-1.217,6.631,5.616,0.162,11.988)
  m.box(paint,17.87,5.86,5.262,12.45,1.949,0.272)
  m.panel(print(label('油 麻 地 街 市','YAU MA TEI MARKET','#443e46','#eac4b6',596)),17.87,5.916,5.093,11.91,1.819,0,Math.PI)
  // The market continues south beyond the authored turn-back. Keep its
  // diminishing returns in shot from the last reachable stall.
  m.box('#a99682',35,8.27,9.73,16.2,17.18,10.1)
  m.box('#71675e',38,9.58,-3,4.57,19.35,19.36)
  for(let j=0;j<4;j++) {
    m.box(j%2?green:'#b05c4e',26.58+j*4.04,2.97,3.33,4.038,0.21,3.042,-0.201)
    m.box('#353a37',26.58+j*4.04,1.32,3.41,3.827,2.77,1.97)
    for(let i=0;i<4;i++) m.box('#49535a',26.58+j*4.04,5.04+i*3.14,4.618,3.441,1.95,0.229)
  }
  for(let j=1;j<6;j++) {
    const x=j*4.15+2
    m.box(iron,x,0.231,-1.89,1.096,0.022,0.341)
    for(let i=-3;i<=3;i++) m.box(steel,x+i*0.131,0.247,-1.89,0.053,0.019,0.292)
    m.box(j%2?green:'#706349',x,0.821,-3.86,3.64,1.21,1.282)
    m.box(iron,x,1.474,-3.67,3.711,0.144,1.532)
    for(let i=-3;i<=3;i++) {
      m.box(i%2?steel:'#417687',x+i*0.488,1.58,-3.73,0.494,0.08,1.432)
      m.box(i%2?green:'#8d6357',x+i*0.482,0.864,-3.186,0.426,0.894,0.143)
      for(let r=0;r<3;r++) m.add(round,i%2?'#bd8e49':'#dbc59a',x+0.124*r+i*0.447,1.721,-3.833+j*0.084,0.231,0.231,0.183)
    }
  }
  m.finish(root,'Yau Ma Tei Market')
  const n=new Module()
  n.box('#91877c',18.71,10.53,-7,33,20.68,6.3)
  for(let j=0;j<11;j++) {
    const x=j*2.954+3.87
    n.panel(new T.MeshLambertMaterial({map:art.shop}),x,1.68,-3.79,2.78,2.95)
    n.box(j%3?'#b45655':'#e0aa71',x,3.22,-3.14,2.94,0.139,1.5,0.364)
    for(let i=0;i<5;i++) {
      const y=5.44+i*3.188
      n.box('#3a4551',x,y,-3.79,2.74,1.92,0.16)
      n.box('#c6b8a6',x,y-1.08,-3.57,2.97,0.359,0.741)
      if((j+i)%3)n.box(steel,x-0.779,y-0.65,-3.37,0.81,0.538,0.621)
    }
  }
  n.finish(front,'Reclamation Street · opposite side')
}

function stall(root:T.Group,x:number,kind:number,rng:()=>number) {
  const m=new Module(), stock=new Module(), shutter=new Module()
  const skin=kind%2?'#3a8157':green
  m.box(skin,0,1.621,4.471,3.72,3.211,0.192)
  for(const s of sides) {
    m.box(skin,s*1.81,1.587,3.6,0.122,3.153,1.868)
    m.pipe(steel,s*1.79,2.786,2.94,0.047,1.479,1.157)
    m.box('#57886c',s*1.79,3.102,3.016,0.079,0.151,3.05)
  }
  m.box(iron,0,3.226,3.174,3.802,0.131,3.156,-0.086)
  for(let j=0;j<10;j++)m.box(skin,0,3.198+j*0.025,1.829+j*0.302,3.811,0.091,0.183)
  m.box(steel,0,2.983,2.801,2.611,0.117,0.136)
  m.box('!#fff2cc',0,2.902,2.765,2.531,0.089,0.117)
  m.box('!#ffdf9d',0,2.763,1.833,2.514,0.052,0.095)
  for (const s of sides) {
    m.pipe(steel,s*1.688,2.066,2.362,0.043,1.91)
    m.pipe(iron,s*1.227,2.623,2.471,0.029,0.637)
    m.add(round,'!#f8d684',s*1.227,2.25,2.471,0.138,0.231,0.152)
  }
  m.box(skin,0,0.457,3.092,3.398,0.879,0.944)
  m.box('#aa9980',0,0.91,3.041,3.459,0.084,1.144)
  for(let i=-1;i<=1;i++) {
    const u=1.078*i, tone=['#d94e34','#de9d39','#207068'][(i+kind+1)%3]
    m.box(tone,u,0.481,2.704,1.024,0.814,0.764)
    for(let j=0;j<3;j++) {
      m.box('#573631',u,0.221+j*0.25,2.313,0.977,0.137,0.046)
      for(let r=-4;r<=4;r++)m.box(tone,u+r*0.109,0.221+j*0.25,2.29,0.062,0.14,0.028)
    }
    m.box(tone,u,1.031,2.862,1.059,0.161,0.743)
    const palette=['#d6663f','#95bc54','#efddb6','#7d9d47','#ffab3d']
    for(let j=0;j<14;j++) {
      const p=u+(j%5-2)*0.182, y=1.154+0.144*rng(), z=2.608+(j%3)*0.22
      const tint=palette[(i+kind+1)%5]
      stock.add(round,tint,p,y,z,0.19,kind%2?0.31:0.173,0.198,rng()*0.729)
      if(kind%2)stock.box('#628449',p,y+0.161,z,0.073,0.173,0.067,0,0,0.32)
    }
    stock.box('#f9e5c4',u,1.489,3.14,0.37,0.417,0.041)
    for(const s of sides)stock.box('#98503c',u+s*0.062,1.48,3.111,0.042,0.181,0.026,0,0,s*0.21)
    for(let j=0;j<3;j++) {
      const z=3.727
      stock.pipe(steel,u,2.69,z,0.033,0.739)
      stock.box(j===0?'#d8a659':j===1?'#6f92b5':'#d8908e',u+0.131*j,2.142,z+j*0.076,0.264,0.65,0.113,0,0,j*0.07)
    }
  }
  for(let j=0;j<15;j++)shutter.box(j%3?skin:green,0,-0.102-j*0.194,2.232,3.684,0.19,0.092)
  shutter.box(iron,0,-2.932,2.221,3.717,0.105,0.121)
  m.finish(root,'Market · green stall',x,0).position.y=g
  const produce=stock.finish(root,'Market · fresh produce',x,0)
  produce.position.y=g
  const screen=shutter.finish(root,'Market · shutter',x,0)
  screen.position.y=3.214
  return (level:number)=>{
    screen.scale.y=1-0.982*level
    produce.visible=level>0.5
  }
}

function marketShift(root:T.Group,art:Art) {
  const trolley=new Module(), box=new Module(), bucket=new Module(), broom=new Module(), water=new Module()
  trolley.box('#2487ad',0,0.229,0,1.17,0.108,0.601)
  for(const s of sides) {
    trolley.pipe(steel,-0.49,0.566,s*0.237,0.044,0.839)
    for(const d of sides)trolley.pipe('#252635',d*0.38,0.098,s*0.249,0.196,0.06,half)
  }
  trolley.pipe(iron,-0.49,0.981,0,0.068,0.563,half)
  box.box('#b9633e',0,0.157,0,0.729,0.308,0.488)
  for(let i=-2;i<=2;i++) {
    box.box('#ec9b59',i*0.135,0.154,-0.254,0.068,0.314,0.024)
    for(const s of sides) box.add(round,s>0?'#9ab740':'#e18d37',i*0.134,0.362,s*0.118,0.145,0.179,0.174)
  }
  bucket.pipe('#448d9c',0,0.211,0,0.514,0.417)
  bucket.pipe('#b7e2de',0,0.419,0,0.456,0.019)
  broom.pipe('#bb8155',0,0.82,0,0.049,1.58,0.19)
  broom.box('#362836',0,0.066,-0.127,0.591,0.121,0.126)
  const wash=new T.MeshBasicMaterial({color:'#98caca',transparent:true,opacity:0.48,depthWrite:false})
  for(let j=0;j<20;j++)water.add(round,wash,Math.sin(j*9)*2,0.006,Math.cos(j*7)*0.613,0.798,0.013,0.252)
  const cart=trolley.finish(root,'Market · trolley'), goods=box.finish(root,'Market · crate')
  const pail=bucket.finish(root,'Market · bucket',14.63,1.786), mop=broom.finish(root,'Market · floor squeegee')
  const wet=water.finish(root,'Market · rinsing',18.87,1.33)
  const crew=actor(root,art,2), trader=actor(root,art,3)
  crew.mesh.name='Market · porter'; trader.mesh.name='Market · trader'
  const rng=seeded(4741)
  const stalls=Array.from({length:6},(_,i)=>stall(root,2.93+3.819*i,i,rng))
  const rainfly=new Module()
  for(let j=0;j<40;j++)rainfly.box(j%2?'#d6d7cd':'#3f87ae',0.88+j*0.585,0,-0.758,0.588,0.068,1.511,-0.15)
  const awning=rainfly.finish(root,'Market · rain cover',0,1.68)
  awning.position.y=3.276
  return (time:number,hour:number,rain:boolean,yaw:number)=>{
    const morning=hour>=5&&hour<10, trading=hour>=10&&hour<19.5, washDown=hour>=19.5&&hour<23
    const t=mod(time,38), delivery=morning||trading
    cart.visible=morning
    goods.visible=delivery
    pail.visible=mop.visible=wet.visible=washDown
    pail.position.y=wet.position.y=g
    awning.visible=rain && delivery
    stalls.forEach((set,i)=>set(smoothstep(hour,5+i*0.149,5.8+i*0.149)*(1-smoothstep(hour,19.5+i*0.246,20.22+i*0.246))))
    const angle=yaw-root.rotation.y
    if (delivery) {
      // Outbound load, hand-off under the awning, empty return, load again.
      const run=smoothstep(t,0,13)-smoothstep(t,19,32)
      const hand=smoothstep(t,13.5,15.3)
      const x=lerp(10.81,21.51,run)
      cart.position.set(x,g,1.83)
      const y=morning?0.289:0.777
      goods.position.set(lerp(x,21.51,hand),g+lerp(y,1.177,hand)+0.361*Math.sin(Math.PI*hand),1.83+0.91*hand)
      goods.visible=t<18.5 || t>36.4
      if(t>36.4)goods.position.set(x,g+y,1.83)
      goods.scale.y=0.013+0.987*(1-smoothstep(t,17.7,18.5)+smoothstep(t,36.4,37.2))
      crew(x-(morning?0.916:0.463),1.662,t<19?'right':'left',x,run>0&&run<1,g,angle)
      trader(17.71,3.943,'left',0,false,g,angle)
      return morning?'晨早卸貨':'開市補貨'
    }
    trader.hide()
    if(washDown) {
      const x=18.62+2.25*Math.cos(time*0.481)
      const sweep=Math.sin(time*4.3)
      crew(x,1.815,Math.sin(time*0.481)>0?'left':'right',x,true,g,angle)
      mop.position.set(x+0.382*sweep,g+0.021,1.777)
      mop.rotation.z=sweep*0.271
      wet.scale.x=0.79+0.23*Math.cos(time*0.723)
      return '收檔清洗'
    }
    crew.hide()
    return '休市'
  }
}

function shoppers(scene:T.Object3D,art:Art) {
  // Outward and return legs occupy separate lanes, offset under the canopies
  // in the rain. The street turns slowly enough that yaw stays camera-relative.
  const routes=[-949,-873,-786,-706,-621,-514,-394,-276,-142,-46,32,138].map((x,i)=>{
    const root=group(scene,'people',{x,z:nathanCentre(x)})
    const actors=Array.from({length:i<5?5:3},(_,j)=>{
      const draw=actor(root,art,(i+j)%4,1.58+0.057*(j%4))
      draw.mesh.name='Nathan · shopper'
      return {draw,side:(i+j)%3?1:-1,offset:j*11.67+i*1.93}
    })
    return (time:number,rain:boolean,yaw:number,night:boolean)=>{
      for(const {draw,side,offset} of actors) {
        const t=mod(time+offset,69), back=t>34.5
        if(night && offset%4>1 || t>31.2&&!back || t>65.7) {draw.hide(); continue}
        const u=(back?t-34.5:t), walk=Math.min(u,13)+Math.max(u-16,0)
        const along=(walk*1.237-17.46)*(back?-1:1)
        const z=side*((back?7.84:8.96)+(rain?0.384:0))-nathanCentre(x)+nathanCentre(x+along)
        draw.mesh.material.opacity=smoothstep(u,0,0.87)*(1-smoothstep(u,30.21,31.19))
        draw(along,z,back?'left':'right',walk*1.237,u<13||u>16,g,yaw,false,draw.mesh.material.opacity>0.49)
      }
    }
  })
  return (time:number,hour:number,rain:boolean,yaw:number)=>{
    for(const route of routes)route(time,rain,yaw,hour>=23 || hour<6)
  }
}

export function streetLife(scene:T.Object3D,art:Art) {
  approach(scene,art)
  const [,,a,b]=nathanMarket, angle=Math.atan2(a.z-b.z,b.x-a.x)
  const root=group(scene,'market',a,angle), east=group(scene,'market east',a,angle)
  marketHall(root,east,art)
  const shift=marketShift(root,art), people=shoppers(scene,art)
  return (time:number,hour:number,rain:boolean,yaw:number)=>{
    people(time,hour,rain,yaw)
    return shift(time,hour,rain,yaw)
  }
}
