import * as T from 'three'
import { actor } from './actor'
import { type Art, label, Module, paint, print, repeated, seeded, shade } from './art'
import { finish, frontGlass, gradient, windowKit } from './facade'
import { ground } from './walk'

const turn = Math.PI / 2, both = [-1,1]
const steel='#718184', chrome='#b0bfba', iron='#35404a', ink='#242632', white='#e1d8be'
const ball=new T.SphereGeometry(0.5,10,6)
const ring=new T.TorusGeometry(0.444,0.056,6,18)
const { lerp, smoothstep }=T.MathUtils

// Local origin at the shop threshold, with +Z toward the pavement.
function put(m:Module, scene:T.Object3D, name:string, x:number, z:number, yaw=0) {
  const root=m.finish(scene,'Jordan · '+name,x,z,yaw)
  root.position.y=ground
  return root
}
function materials(art:Art) {
  return {
    cream:finish('#c8b6a0','#f8ecb648',47,32), pink:finish('#c08c82','#ffead245',73,16),
    ochre:finish('#c59f76','#edd3bc51',55,16), jade:finish('#779589','#efffe042',365,16),
    chalk:finish('#cac3b7','#f8f8e948',102), tile:finish('#94a19f','#f8ffdf42',937,8),
    dark:gradient('#152738','#43636a','#212331'), warm:gradient('#5d4038','#d4a56d','#5f433a'),
    glass:frontGlass('#a8ced8'), shop:new T.MeshLambertMaterial({map:art.shop}), window:windowKit(791),
    lamp:new T.MeshBasicMaterial({color:'#bdb59c'}), rand:seeded(2026),
  }
}
type Kit = ReturnType<typeof materials>

function streets(scene:T.Object3D,art:Art,k:Kit) {
  const m=new Module()
  function surface(x:number,z:number,w:number,d:number,road=false) {
    const map=repeated(road ? art.asphalt : art.paving,w/3.3,d/3.3)
    m.panel(new T.MeshLambertMaterial({map,color:road ? '#eeeef4' : '#c4b9ad'}),
      x,road ? 0.003 : 0,z,w,d,-turn)
  }
  // Keep Nathan Road clear. Three side streets share a continuous raised
  // crossing surface and a low base beneath the foreground cutaways.
  surface(-265,-220.5,124,65)
  m.box('#7e807c',-265,-0.53,-226,145,0.56,87)
  // Eastward continuation at Cox's Road. The return is outside the walk graph.
  m.box('#797376',-260,-0.073,-260.45,118,0.136,14.99)
  for (let x=-289; x<-203; x+=8.51) {
    m.box('#65615b',x,1.36,-266.13,8.52,2.72,0.64)
    m.box(white,x,2.79,-266.13,8.52,0.14,0.8)
    m.pipe('#68513e',x,5.31,-267.1,0.46,8.64)
    for (const s of both) m.add(ball,s>0?'#364c40':'#576b42',x+s*2.11,7.92+s,-267,7.52,6.93,6.21)
  }
  surface(-298.53,-220.5,8.14,65,true)
  surface(-260.09,-198.78,68.74,5.72,true)
  surface(-222.95,-217.5,5.72,71,true)
  for (let z=-250;z<-184;z+=5.2) m.box('#e1d1ba',-298.53,0.005,z,0.104,0.003,2.19)
  for (const side of both) {
    for (const [x,z0,z1] of [[-298.53+side*4.07,-253,-188],[-222.95+side*2.86,-253,-182]]) {
      for (let z=z0+0.5;z<z1;z++) {
        const intersection=(x>-298 && x<-222) && Math.abs(z+198.78)<3.3
        if (intersection) continue
        const cross=Math.abs(z+(x<-280 ? 203.5 : 216))<1.88
        m.box(cross ? '#cb9640' : '#a49684',x,0.002,z,cross ? 0.45 : 0.192,0.012,0.975)
        if (!cross) m.box('#dbb03b',x-side*0.27,0.007,z,0.106,0.005,1)
      }
    }
    for (let j=0;j<68;j++) m.box('#a59986',-293.96+j,0.002,-198.78+side*2.86,0.978,0.012,0.172)
    m.box('#e0aa48',-260.09,0.006,-198.78+side*2.55,66.55,0.004,0.11)
  }
  for (const [x,z,w] of [[-298.53,-203.5,7.82],[-222.95,-216,5.46]]) {
    for (let j=0;j<7;j++) m.box('#dab146',x+w*(j-3)/7,0.006,z,w*0.068,0.006,3.29)
    for (const s of both) {
      const px=x+s*(w/2+(x<-280 ? 0.133 : 0.43))
      m.pipe(steel,px,1.672,z+2.13,0.11,3.34)
      m.box(iron,px,2.93,z+2.13,0.33,0.827,0.42)
      for (const d of both) m.pipe(d<0 ? '#482830' : '!#55c5a7',px-s*0.167,2.94-d*0.19,z+2.13,0.24,0.057,0,turn)
    }
  }
  // Give-way triangle and stop bars at the mouth of Tak Hing Street.
  m.box('#d7d6bc',-227.13,0.006,-198.78,0.35,0.005,4.78)
  for (const side of both) m.box('#e8e2ce',-229.13,0.006,-198.78+side*0.481,1.98,0.005,0.103,0,-side*0.5)
  m.box('#e8e2ce',-228.27,0.006,-198.78,0.121,0.005,1.96)
  for (let j=0;j<=53;j++) {
    const x=-286.6+j
    m.box('#585655',x,0.004,-195.41,0.998,0.008,0.229)
    for (let i=0;i<4;i++) m.box('#343235',x+i*0.224-0.35,0.009,-195.41,0.091,0.002,0.181)
  }
  const treeMap=art.items.clone()
  treeMap.repeat.set(657/1330,569/1182)
  treeMap.offset.set(41/1330,1-618/1182)
  const foliage=new T.MeshLambertMaterial({map:treeMap,alphaTest:0.45,side:T.DoubleSide})
  const contact=shade(art.contact)
  for (const x of [-288.4,-267.8,-255.2,-238.7]) {
    const z=-195.06
    m.panel(contact,x,0.016,z,3.9,2.3,-turn)
    m.box('#72594c',x,0.09,z,1.46,0.18,1.24)
    m.pipe('#6e4a34',x,2.86,z,0.382,5.72)
    for (const s of both) {
      m.pipe('#58473c',x+s*0.53,4.26,z,0.181,2.67,0,-0.55*s)
      m.panel(foliage,x+s*1.24,6.01,z,5.26,4.93,0.27,s*0.83)
    }
    m.panel(foliage,x,6.49,z,5.11,4.27,-1.14)
  }
  for (const [x,z] of [[-292,-201.93],[-273.6,-201.93],[-251.6,-201.93],[-232.8,-201.93],[-219.87,-238.4],[-219.87,-204.7]]) {
    m.pipe(steel,x,2.87,z,0.13,5.74)
    m.pipe(iron,x,0.56,z,0.245,1.12)
    m.pipe(steel,x,5.84,z+0.51,0.091,1.2,1.38)
    m.add(ball,iron,x,5.97,z+1.29,0.45,0.26,0.828)
    m.add(ball,k.lamp,x,5.891,z+1.29,0.406,0.216,0.721)
  }
  for (const [x,z,zh,en,angle] of [[-287,-201.93,'德 興 街','Tak Hing Street',0],
    [-219.81,-210.6,'德 成 街','Tak Shing Street',-turn],[-302.55,-189,'佐 敦 道','Jordan Road',turn]] as const) {
    m.pipe(chrome,x,1.42,z,0.092,2.84)
    m.box(iron,x,2.61,z,2.41,0.687,0.082,0,angle)
    m.panel(print(label(zh,en,'#1e2834','#f3e9cd')),x+Math.sin(angle)*0.052,2.61,
      z+Math.cos(angle)*0.052,2.29,0.606,0,angle)
  }
  put(m,scene,'Street · Tak Hing and Tak Shing',0,0)
}

function upper(m:Module,k:Kit,w:number,n:number,skin:T.Material,modern=false) {
  const height=n*3.13, count=Math.round(w/2.949), step=w/count
  m.box(skin,0,4.47+height/2,-2.95,w,height,5.88)
  m.box('#a09685',0,4.53+height,-2.68,w+0.061,0.134,6.15)
  m.box('#9c9182',0,4.39,0.24,w,0.173,0.73)
  for (let i=0;i<count;i++) {
    const x=(i+0.5)*step-w/2
    for (let j=0; j<n; j++) {
      const y=6.07+3.13*j
      if (!modern && j<4) {
        k.window(m,x,y,step-0.42,k.rand()<0.4 ? '#a2998f' : '#4b494e',k.rand()>0.24)
        m.box('#928378',x,y+1.19,0.193,step-0.23,0.101,0.58)
      } else {
        m.panel(k.rand()<0.15 ? k.warm:k.dark,x,y,0.031,step-0.183,modern ? 2.69:1.82)
        for (const off of [-0.46,0,0.46]) m.box(iron,x+off*step,y,0.082,0.061,modern ? 2.71:1.83,0.156)
        m.box(chrome,x,y+0.57,0.084,step-0.18,0.054,0.172)
        m.box(modern ? '#5c7175' : '#cfbdad',x,y-1.413,0.201,step,0.147,0.421)
      }
    }
  }
  if (!modern) for (const side of both) {
    const x=side*(w/2-0.17)
    m.pipe('#6f665e',x,4.56+height/2,0.212,0.102,height)
    for (let j=0;j<n;j++) {
      const y=5.034+3.13*j
      m.pipe(steel,x,y,0.212,0.149,0.075)
      if (j%2===0) m.pipe('#958f80',x-side*0.42,y,0.224,0.049,0.86,0,turn)
    }
  }
}

function b1(scene:T.Object3D,k:Kit) {
  const m=new Module()
  // Trim only the west return to keep Nathan Road's southbound pavement
  // clear. The lift and its connection to the Tak Hing Street forecourt stay put.
  const floors=new Module()
  upper(floors,k,17.4,6,k.cream)
  floors.finish(m.root,'New Lucky House · upper',3,0)
  m.box(steel,3,2.21,-3.91,17.4,4.41,3.86)
  for (const side of both) {
    const x=side<0 ? -3.43 : 6.43, w=side<0 ? 4.45 : 10.45
    for (const [y,h,c] of [[0.621,1.24,k.cream],[1.936,1.39,'#68a53b'],[3.401,1.54,'#c9cdc3']] as const) {
      m.box(c,x,y,-0.7,w,h,1.48)
    }
    m.box(chrome,x,1.255,0.078,w,0.071,0.082)
    m.box(steel,side*1.141,1.901,0.126,0.191,3.81,0.221)
    m.box('#6ba332',side*1.078,1.851,-0.99,0.105,1.75,1.97)
    m.box(k.tile,side*1.078,0.59,-0.99,0.105,1.18,1.97)
    m.pipe(chrome,side*0.992,1.062,-0.99,0.044,1.83,turn)
    for (let i=0;i<(side<0?3:6);i++) m.box('#9eaa9a',side*(1.39+1.79*i),2.06,0.062,0.017,3.96,0.032)
  }
  m.box('#132733',0,3.399,0.204,3.86,0.743,0.19)
  m.box(steel,3,3.991,0.156,17.4,0.32,1.59)
  m.box('#9a9c98',0,0.08,0.133,2.08,0.16,0.31)
  m.box('#d0c6b4',0,0.161,-0.91,2.08,0.322,1.86)
  m.box('#b7bfbb',0,1.624,-1.868,2.044,2.64,0.097)
  m.box(iron,0,1.62,-1.811,0.034,2.61,0.011)
  m.box('#252232',0,2.857,-1.752,1.55,0.199,0.119)
  m.box('!#79f0ac',0,2.857,-1.689,0.493,0.072,0.013)
  const logo=print(paint(128,128,c=>{
    c.fillStyle='#b81b39'; c.beginPath(); c.arc(64,64,63,0,Math.PI*2); c.fill()
    c.strokeStyle='#fff'; c.lineWidth=8; c.lineCap='round'
    c.beginPath(); c.moveTo(64,18); c.lineTo(64,110); c.stroke()
    for (const s of both) {
      c.beginPath(); c.moveTo(25,64+s*37)
      c.bezierCurveTo(25,64-s*12,103,64-s*12,103,64+s*37); c.stroke()
    }
  }))
  m.panel(logo,-1.518,3.397,0.315,0.58,0.58)
  m.panel(print(label('佐 敦 站','Jordan Station','#ffeed6')),0.273,3.399,0.318,2.522,0.691)
  m.box('#1f3340',-1.943,3.24,0.68,0.171,0.678,0.752)
  for (const d of both) m.panel(logo,-1.943+d*0.093,3.24,0.68,0.58,0.58,0,turn*d)
  m.panel(print(label('B1','','#f5f2e8','#152531',139)),1.734,2.201,0.091,0.67,0.607)
  m.box('#575f61',0,0.002,1.91,2.53,0.004,0.78)
  for(let i=0;i<11;i++)for(let j=0;j<3;j++) m.pipe('#b0ac9d',-1.11+i*0.222,0.006,1.69+0.221*j,0.054,0.004)
  put(m,scene,'B1 · New Lucky House',-306.22,-193.36,turn)
}

function neighbourhood(scene:T.Object3D,k:Kit) {
  const seven=print(paint(144,144,c=>{
    c.fillStyle='#007860'; c.fillRect(0,0,144,144)
    c.fillStyle='#faf6ea'; c.fillRect(12,12,120,120)
    c.fillStyle='#f08424'; c.fillRect(25,21,93,21)
    c.fillStyle='#c72b20'; c.beginPath(); c.moveTo(118,21); c.lineTo(118,45)
    c.lineTo(83,95); c.lineTo(83,123); c.lineTo(56,123); c.lineTo(56,89); c.fill()
    c.fillStyle='#fff'; c.fillRect(16,69,112,22)
    c.fillStyle='#00674b'; c.font='900 24px sans-serif'; c.fillText('ELEVEN',21,89,102)
  }))
  // Older tenement windows and drains give way to taller offices and arcades.
  // Missing tenant records get a lobby, shutters or an unlettered display.
  function block(side:string,x:number,z:number,yaw:number,w:number,skin:T.Material,n:number,
    title='',en='',type:'sash'|'modern'|'corner'|'shop'='sash') {
    const m=new Module(), modern=type==='modern', retail=type==='shop'
    upper(m,k,w,n,skin,modern)
    const count=Math.max(2,Math.round(w/3.59)), step=w/count
    const rim=modern ? '#304c55' : retail ? '#356a58' : type==='corner' ? '#56545a' : '#774842'
    m.box('#3e3635',0,2.21,-3.601,w,4.4,3.58)
    m.box('#a19180',0,0.025,-0.97,w,0.05,2.07)
    m.box(rim,0,3.904,-0.36,w,0.974,1.21)
    m.box(iron,0,3.277,0.296,w,0.199,1.34)
    m.box(chrome,0,3.363,0.948,w,0.052,0.124)
    if (title) m.panel(print(label(title,en,'#faf0cf','',480)),0,3.924,0.253,Math.min(4.9,w-0.48),0.836)
    if (retail) {
      for (const [j,color] of ['#00775c','#edead9','#c32919','#e26e26'].entries()) {
        m.box(color,0,3.52+0.226*j,0.281,w,0.23,0.079)
      }
      m.panel(seven,0,3.937,0.342,1.29,1.29)
      m.box(iron,2.104,5.312,0.842,0.21,1.16,1.36)
      for (const s of both) m.panel(seven,2.104+s*0.116,5.312,0.842,1.125,1.125,0,s*turn)
    }
    for (let i=0;i<count;i++) {
      const u=(i+0.5)*step-w/2, door=i===Math.floor(count/2)
      m.box(modern ? chrome : '#867d73',u-step/2+0.106,1.63,-0.65,0.207,3.261,1.69)
      m.box(k.lamp,u,3.161,0.672,0.827,0.037,0.184)
      if (!door && !modern && !retail && i%3===0) {
        m.box('#78756d',u,1.61,-0.118,step-0.264,3.21,0.137)
        for (let j=0;j<20;j++) m.box('#b1a697',u,0.13+0.153*j,-0.046,step-0.27,0.065,0.072,0.47)
        continue
      }
      m.panel(door ? k.warm : k.shop,u,1.612,-1.731,step-0.23,3.149)
      m.panel(k.glass,u,1.592,door ? -0.552 : 0.014,step-0.195,3.104)
      if (door) {
        for (const s of both) {
          m.box(iron,u+s*0.042,1.604,-0.463,0.069,3.167,0.132)
          m.box('#e4b161',u+s*0.216,1.212,-0.322,0.047,0.666,0.098)
        }
        m.box('#71584e',u,0.059,-0.151,step-0.2,0.038,0.652)
      } else if (retail) {
        for (let j=0;j<4;j++) {
          m.box('#d9ded8',u,0.47+j*0.407,-0.521,step-0.38,0.065,0.623)
          for (let b=-5;b<=5;b++) {
            const tint=['#e37c42','#62959e','#d04832','#516152','#efcb67'][(Math.floor(b*0.5)+j+8)%5]
            m.pipe(tint,u+b*0.214,0.649+0.407*j,-0.354,0.165,0.297)
          }
        }
      } else {
        m.box(rim,u,0.426,-0.53,step-0.258,0.764,0.77)
        m.box(white,u,0.842,-0.53,step-0.265,0.08,0.772)
        for (const s of both) {
          m.box('#ce9a64',u+s*0.434,1.071,-0.641,0.551,0.344,0.247)
          m.add(ring,'#b79f63',u+s*0.434,1.27,-0.641,0.292,0.235,0.769)
        }
      }
    }
    for (const s of both) {
      m.box(skin,s*(w/2-0.112),2.01,-0.77,0.212,4.02,1.92)
      m.box('#4c4e54',s*(w/2-0.063),4.046,0.191,0.103,0.166,0.858)
    }
    if (type==='corner') {
      const blade=print(label('新 馬 可 勃 羅','別 墅     客 房','#ff984c','#113831',540))
      m.box('#2f6451',w/2-0.392,5.342,1.83,0.22,1.46,3.55)
      for (const s of both) {
        m.panel(blade,w/2-0.392+s*0.119,5.342,1.83,3.45,1.36,0,s*turn)
        m.pipe('#5d5949',w/2-0.392,5.342+s*0.83,1.67,0.066,3.54,turn)
      }
    }
    put(m,scene,side+' · '+(en || type)+' '+x+' '+z,x,z,yaw)
  }
  block('B1',-306.22,-219.04,turn,27.96,k.chalk,5,'高 基 大 廈','KO KIE BUILDING')
  block('West',-285.44,-192.29,Math.PI,16.26,k.cream,6,'立 信 大 廈','NATIONAL COURT')
  block('West',-268.28,-192.29,Math.PI,18.06,k.jade,5)
  block('West',-244.84,-192.29,Math.PI,28.82,k.ochre,7,'恆 豐 中 心','PRUDENTIAL CENTRE','modern')
  block('East',-289.37,-205.87,0,9.48,k.pink,5,'嘉 信 樓','KA SHUN HOUSE')
  block('East',-281.62,-205.87,0,5.79,k.tile,6,'德 成 軒','CITY 18','modern')
  block('East',-276.98,-205.87,0,3.49,k.cream,4)
  block('East',-270.18,-205.87,0,10.07,k.jade,6,'','','shop')
  block('East',-261.81,-205.87,0,6.61,k.ochre,6,'寶 來 大 廈','POLLOCK BUILDING')
  block('East',-254.66,-205.87,0,7.54,k.tile,6,'瑜 意','ZENDO HOUSE','modern')
  block('East',-245.78,-205.87,0,9.82,k.pink,5,'富 麗 閣','FORTUNE COURT')
  block('East',-235.31,-205.87,0,11.03,k.chalk,4,'','','corner')
  block('North',-229.86,-190.93,turn,12.44,k.ochre,7,'恆 豐 酒 店','PRUDENTIAL HOTEL','modern')
  block('North',-229.86,-208.76,turn,5.74,k.chalk,4,'','','shop')
  block('North',-229.86,-219.87,turn,16.48,k.cream,4)
  block('North',-229.86,-244.16,turn,14.54,k.tile,5,'富 裕 臺','FORTUNE TERRACE')
  const yard=new Module()
  upper(yard,k,26.81,4,k.ochre)
  yard.box(k.cream,0,2.08,-0.661,26.76,4.16,1.29)
  yard.box('#877160',0,0.469,-0.033,26.76,0.938,0.231)
  for (let i=-4;i<=4;i++) {
    const x=2.921*i
    yard.box(iron,x,2.88,0.011,2.53,1.23,0.181)
    for(let j=-3;j<=3;j++) yard.box('#ad9a83',x+j*0.32,2.88,0.108,0.05,1.23,0.091)
  }
  yard.box('#a2b0aa',0,1.65,0.24,5.97,3.3,0.237)
  for(let i=-13;i<=13;i++) yard.box(steel,i*0.207,1.65,0.39,0.046,3.3,0.096)
  yard.panel(print(label('德 信 學 校','TAK SUN SCHOOL','#ffe7aa','#533632',512)),0,3.78,0.411,5.98,1.026)
  put(yard,scene,'South · Tak Sun School',-215.98,-202.02,-turn)
  block('South',-215.98,-242.09,-turn,15.77,k.cream,5)
}

type Person=ReturnType<typeof actor>
type Key=[second:number,x:number,z:number]
function customer(root:T.Object3D,art:Art,index:number,role:string) {
  const draw=actor(root,art,index%4,1.61+(index*7%20)*0.01,0)
  draw.mesh.name='Jordan · '+role
  draw.mesh.material.color.set(['#f9d6cd','#f3fff6','#f7e4c3','#d0e5ff','#e4cfed'][index%5])
  return draw
}
function follow(draw:Person,track:Key[],t:number,yaw:number,seat=false,facing=1) {
  let distance=0
  for (let i=1;i<track.length;i++) {
    const [a,x,z]=track[i-1], [b,u,v]=track[i], d=Math.hypot(u-x,v-z)
    if (t>b && i<track.length-1) { distance+=d; continue }
    const k=T.MathUtils.clamp((t-a)/(b-a),0,1)
    const right=d<0.001 ? facing : (u-x)*Math.cos(yaw)-(v-z)*Math.sin(yaw)
    draw(lerp(x,u,k),lerp(z,v,k),right<0 ? 'left' : 'right',distance+d*k,d>0 && !seat,
      seat ? 0.492 : 0,yaw,seat)
    return
  }
}

function cafe(scene:T.Object3D,art:Art,k:Kit) {
  const m=new Module(), warm = new T.MeshBasicMaterial()
  upper(m,k,8.78,4,k.cream)
  m.box('#242931',0,2.16,-4.39,8.72,4.32,1.11)
  m.box('#775446',0,-0.08,-2.06,8.74,0.16,4.12)
  for (const s of both) {
    m.box(k.tile,s*3.88,2.11,-1.83,1.01,4.22,4)
    m.box('#1c2227',s*3.34,1.651,-0.07,0.155,3.303,0.314)
    for(let i=0;i<6;i++) m.box(iron,s*2.99,3.799+i*0.054,0.28,0.503,0.041,0.09,0.463)
  }
  m.box(k.chalk,0,3.881,-0.38,8.79,1.19,1.24)
  m.panel(print(label('CAFE REVOL','','#f2dab0','',486)),0,3.562,0.259,2.55,0.41)
  const mark=print(paint(128,128,c=>{
    c.strokeStyle='#f2dfc6'; c.lineWidth=6
    c.beginPath(); c.arc(64,64,57,0,Math.PI*2); c.stroke()
    c.beginPath(); c.moveTo(20,46); c.lineTo(108,46); c.lineTo(69,81)
    c.lineTo(69,99); c.lineTo(92,99); c.lineTo(36,99); c.stroke()
    c.beginPath(); c.moveTo(18,65); c.lineTo(100,65); c.lineTo(100,31); c.lineTo(46,31); c.lineTo(46,84); c.stroke()
  }))
  m.panel(mark,0,4.043,0.259,0.576,0.576)
  for (const x of [-1.18,0.38,1.86]) m.box(ink,x,1.671,0.031,0.092,3.3,0.119)
  for (const y of [1.23,2.5,3.18]) m.box(ink,1.08,y,0.031,4.58,0.102,0.105)
  m.panel(k.glass,1.08,2.19,0.049,4.53,1.861)
  m.box(k.cream,1.08,0.556,-0.169,4.53,1.112,0.411)
  // Abstract copper foliage around a cup on the concrete spandrel.
  const mural=print(paint(384,96,c=>{
    c.strokeStyle='#704b33'; c.lineWidth=2
    const rand=seeded(382)
    for (const s of both) for (let i=0;i<61;i++) {
      const x=192+s*(53+rand()*116), y=rand()*75
      c.beginPath(); c.moveTo(192+s*111,95); c.quadraticCurveTo(192+s*80,y+11,x,y); c.stroke()
      c.fillStyle=['#985532','#cca347','#d09b70'][i%3]
      c.fillRect(x,y,4+rand()*4,5)
    }
    c.fillStyle='#b17744'; c.fillRect(177,38,29,33)
    c.strokeRect(169,29,46,44)
  }))
  m.panel(mural,1.08,0.56,0.043,4.46,1.029)
  m.box('#66422b',1.159,0.529,-1.12,3.71,1.06,0.823)
  m.box('#c69b6e',1.159,1.08,-1.12,3.79,0.118,0.91)
  m.box(steel,2.47,1.437,-1.18,0.82,0.563,0.62)
  for (let i=0;i<7;i++) {
    m.pipe('#edd4b1',1.31+i*0.241,1.271,-0.778,0.149,0.263)
    m.pipe(white,1.31+i*0.241,1.403,-0.778,0.169,0.031)
  }
  for (const x of [-2.08,-0.44,1.28,2.77]) {
    m.pipe(ink,x,2.959,-1.64,0.021,0.868)
    m.add(ball,warm,x,2.476,-1.64,0.314,0.328,0.314)
    m.box('#c39a6b',x,1.873,-3.706,1.69,0.082,0.26)
    for (let j=0;j<5;j++) m.pipe('#8f603e',x+j*0.201-0.57,2.083,-3.681,0.146,0.336)
  }
  for (const s of both) m.box('#8c593e',-2.932+s*0.303,0.689,0.333,0.079,1.41,0.078,-0.17)
  m.box('#b4805b',-2.932,0.823,0.337,0.736,0.941,0.061,-0.17)
  m.box('#293334',-2.932,0.824,0.383,0.649,0.828,0.051,-0.17)
  for(let i=0;i<7;i++) m.box('#c8bfa1',-2.935,0.518+0.093*i,0.476-i*0.016,0.53-i%3*0.065,0.017,0.01)
  const root=put(m,scene,'North · Cafe Revol',-229.86,-232.5,turn)
  const clerk=customer(root,art,1,'barista'), patron=customer(root,art,2,'takeaway')
  const wrap=new Module()
  wrap.box('#b97e49',0,0,0,0.416,0.433,0.223)
  wrap.box('#efcda1',0,0.186,0,0.452,0.053,0.252)
  wrap.add(ring,'#5e3b2c',0,0.229,0,0.241,0.259,0.56)
  wrap.panel(mark,0,0,0.119,0.22,0.216)
  const bag=wrap.finish(root,'Order · paper bag')
  const wait:Key[]=[[0,6.87,0.907],[7.4,-2.064,0.907],[9,-2.064,-1.063],
    [10.16,-1.026,-1.08],[17.79,-1.026,-1.08],[18.74,-2.04,-1.08],
    [20.3,-2.04,0.907],[26,-8.58,0.907]]
  const prep:Key[]=[[0,1.643,-2.24],[9.2,1.643,-2.24],[12.7,2.43,-2.07],[14.94,0.028,-2.06],
    [17.51,0.028,-2.06],[19.03,1.643,-2.24]]
  return (time:number,yaw:number,dusk:number)=>{
    const t=(time+11)%33
    warm.color.setRGB(1,0.755,0.372).multiplyScalar(1-0.87*smoothstep(dusk,0.43,0.88))
    if (dusk>0.78) { clerk.hide(); patron.hide(); bag.visible=false; return 0 }
    const angle=yaw-turn
    follow(clerk,prep,t,angle,false,-1)
    if (t<26) follow(patron,wait,t,angle)
    else patron.hide()
    const lift=smoothstep(t,14.85,16.26)
    bag.visible=t>11 && t<26
    bag.position.set(lerp(clerk.mesh.position.x-0.19,patron.mesh.position.x+0.251,lift),
      1.269-0.39*lift+0.24*Math.sin(lift*Math.PI),lerp(-1.59,patron.mesh.position.z+0.119,lift))
    return Number(t>=9 && t<19.06)
  }
}

// A kitchen runner delivers a pot and seafood, then carries the empty dishes
// back through the aisle. Each couple takes the next vacant table.
function service(root:T.Object3D,art:Art,side:number) {
  const pair=[side,-side].map((s,i)=>{
    const guest=customer(root,art,side>0 ? 2+i : i,'waiting diner')
    const x=side*3.94+s*0.937
    const q=side*(2.53+i*1.11)
    const path:Key[]=[[0,side*(9.63+i),1.08],[6.3,q,1.08],[11.63+i*1.23,q,1.08],
      [13.25+i*1.23,0.39*side,1.08],[15.21+i*1.23,0.39*side,-0.461],
      [18.02+i*1.49,x,-0.467],[18.95+i*1.49,x,-1.51],
      [49.74+(1-i)*1.36,x,-1.51],[50.89+(1-i)*1.36,x,-0.46],
      [53.71+(1-i)*1.69,0.44*side,-0.46],[54.93+(1-i)*1.69,0.44*side,1.08],
      [62.87+(1-i)*1.69,10.4*side,1.08]]
    return {guest,path,s,sit:18.95+i*1.49,rise:49.74+(1-i)*1.36}
  })
  const worker=customer(root,art,side>0 ? 1 : 3,'server')
  const route:Key[]=[[0,side*0.661,-3.92],[21.37,side*0.661,-3.92],
    [24.46,side*3.94,-2.57],[26.48,side*3.94,-2.57],[29.65,side*0.661,-3.92],
    [45.49,side*0.661,-3.92],[48.67,side*3.94,-2.57],[50.45,side*3.94,-2.57],
    [53.97,side*0.661,-3.92],[65,side*0.661,-3.92]]
  const tray=new Module()
  tray.box('#6b3531',0,0,0,1.16,0.059,0.69)
  tray.pipe('#414041',-0.225,0.169,0,0.571,0.269)
  tray.pipe('#ebd7b3',-0.225,0.306,0,0.516,0.026)
  tray.add(ring,chrome,-0.225,0.329,0,0.574,0.577,0.605,turn)
  for (const d of both) tray.box(iron,-0.225,0.246,0.325*d,0.189,0.058,0.132)
  tray.pipe(white,0.303,0.063,0,0.421,0.057)
  const platter=tray.finish(root,'Table service')
  const crab=new Module()
  crab.add(ball,'#d75928',0,0,0,0.265,0.198,0.212)
  for (const d of both) for (let j=0;j<4;j++) {
    crab.box('#df6e3d',d*0.137,0.016,0.083-j*0.061,0.183,0.051,0.034,0,d*(j-2)*0.29)
  }
  const catchOfDay=crab.finish(platter,'Seafood',0.311,0)
  catchOfDay.position.y=0.184
  const steam=new Module()
  const mist=new T.MeshBasicMaterial({color:'#fff4e0',transparent:true,opacity:0.38,depthWrite:false})
  for (let i=0;i<7;i++) steam.add(ball,mist,Math.cos(i*2.6)*0.12,i*0.097,Math.sin(i)*0.1,0.134,0.233,0.108)
  const vapor=steam.finish(platter,'Steam',-0.21,0)
  return (t:number,yaw:number,open:boolean)=>{
    follow(worker,route,t,yaw,false,-side)
    let occupied=0
    for (const {guest,path,s,sit,rise} of pair) {
      if (!open || t>=path.at(-1)![0]) { guest.hide(); continue }
      const seated=t>=sit && t<rise
      if (seated) occupied++
      follow(guest,path,t,yaw,seated,-s)
    }
    const present=smoothstep(t,24.53,26.17)-smoothstep(t,48.69,50.21)
    platter.visible=open && t>21.37 && t<53.97
    platter.position.set(lerp(worker.mesh.position.x,3.94*side,present),1.124-0.264*present+Math.sin(present*Math.PI)*0.12,
      lerp(worker.mesh.position.z+0.39,-1.51,present))
    catchOfDay.visible=t<44.48
    vapor.visible=t>25.1 && t<46.37
    vapor.position.y=0.39+(t*0.43%0.45)
    mist.opacity=0.37*Math.sin(Math.PI*(t*0.43%0.45)/0.45)
    return occupied
  }
}

function hotpot(scene:T.Object3D,art:Art,k:Kit) {
  const m=new Module(), yellow=new T.MeshBasicMaterial(), lights=new T.MeshBasicMaterial()
  const mahogany='#6e2e30'
  upper(m,k,18.78,6,k.pink)
  m.box('#402a27',0,2.24,-5.28,18.71,4.48,0.19)
  m.box('#a07c5c',0,-0.087,-2.61,18.71,0.175,5.23)
  m.box(yellow,0,3.899,0.06,18.54,1.113,0.57)
  m.box('#984331',0,3.297,0.054,18.71,0.126,0.639)
  m.box(mahogany,0,0.537,-4.76,18.67,1.07,0.86)
  m.box(white,0,1.08,-4.74,18.69,0.074,0.94)
  for (let i=0;i<19;i++) {
    const x=i-9
    m.pipe(lights,x,3.213,0.271,0.144,0.062)
    m.box(steel,x,1.41,-4.881,0.71,0.531,0.323)
    m.box('#e7c997',x,1.699,-4.861,0.744,0.064,0.328)
    m.box(i%2 ? '#e5b25f' : '#bc533b',x,2.218,-5.061,0.916,0.666,0.061)
    for (let j=0;j<4;j++) m.box('#60382b',x,2.07+j*0.112,-5.02,0.69-j*0.053,0.032,0.029)
  }
  for (const s of both) {
    m.pipe('#efe3ba',s*0.555,3.902,0.412,1.062,0.11,turn)
    m.panel(print(label(s<0?'鍋':'心','','#3e281d','',119)),s*0.555,3.903,0.477,0.88,0.88)
    m.panel(print(label('粥 底 海 鮮 火 鍋','','#ffdf95','#25624b',594)),4.73*s,3.901,0.35,5.71,0.733)
    m.box(k.cream,s*9.17,1.645,-2.51,0.46,3.28,5.3)
    m.box(iron,s*1.36,1.658,-0.064,0.14,3.316,0.23)
    m.box(mahogany,s*5.13,0.261,-0.064,7.53,0.521,0.219)
    m.panel(k.glass,s*5.13,1.889,0.052,7.53,2.717)
    const posters=print(paint(124,320,c=>{
      c.fillStyle='#922e25'; c.fillRect(0,0,124,320)
      c.fillStyle='#f4de9e'; c.font='bold 23px sans-serif'
      c.fillText('粥底火鍋',12,26,100)
      for(let n=0;n<3;n++) {
        c.fillStyle='#edd7a3'; c.beginPath();c.arc(62,78+n*95,42,0,Math.PI*2);c.fill()
        for(let j=0;j<31;j++) {
          c.fillStyle=['#417048','#e09638','#802c21','#f9f4d2'][j%4]
          c.fillRect(59+Math.cos(j)*k.rand()*31,72+n*95+Math.sin(j)*k.rand()*31,9,8)
        }
      }
    }))
    m.panel(posters,s*8.32,1.729,0.101,1.21,2.79)
    for(const x of [2.01,5.81,7.63]) m.box('#62312b',s*x,1.643,0.025,0.091,3.286,0.16)
    m.pipe(iron,s*3.94,0.412,-1.51,0.154,0.821)
    m.box('#b4784a',s*3.94,0.791,-1.51,1.493,0.122,1.226)
    m.pipe(iron,s*3.94,2.889,-1.51,0.025,0.822)
    m.add(ball,'#b04a35',s*3.94,2.466,-1.51,0.674,0.368,0.674)
    m.pipe(lights,s*3.94,2.403,-1.51,0.638,0.088)
    for(const sd of both) {
      const x=s*3.94+sd*0.937
      m.box('#94483e',x,0.449,-1.51,0.618,0.078,0.612)
      m.box(mahogany,x+sd*0.292,0.664,-1.51,0.064,0.678,0.528)
      for (const off of both) m.box(iron,x,0.218,-1.51+off*0.216,0.404,0.419,0.068)
      m.pipe(white,x-sd*0.461,0.901,-1.919,0.203,0.108)
      m.box(iron,x-sd*0.397,0.887,-1.097,0.024,0.027,0.37)
    }
    // Closed shelving between the dining bay and the service return.
    for (let j=0;j<4;j++) {
      m.box('#60302e',s*7.65,0.43+j*0.473,-1.31,1.56,0.08,0.67)
      for (let b=-2;b<=2;b++) m.pipe(j%2 ? white:'#964022',s*7.65+b*0.257,
        0.619+j*0.473,-1.31,0.166,0.28)
    }
  }
  const root=put(m,scene,'South · Hong Yuen Court · hotpot',-215.98,-224.84,-turn)
  const tables=both.map(s=>service(root,art,s))
  return (time:number,yaw:number,dusk:number)=>{
    const on=smoothstep(dusk,0.26,0.63)
    yellow.color.setRGB(1,0.542,0.058).multiplyScalar(0.63+0.52*on)
    lights.color.setRGB(1,0.728,0.313).multiplyScalar(0.097+1.16*on)
    return tables.reduce((count,table,i)=>count+table((time+28+i*34)%68,yaw+turn,dusk>0.36),0)
  }
}

function neighbours(scene:T.Object3D,art:Art) {
  const root=put(new Module(),scene,'Street · residents',0,0)
  const people=Array.from({length:10},(_,i)=>{
    const draw=customer(root,art,i,'neighbour')
    draw.mesh.material.alphaTest=0.025
    draw.mesh.material.alphaHash=true
    // One stream from B1 to the convenience store, a different return
    // lane towards the station. A pause to collect a bag advances no gait.
    const outbound=i%2===0
    const track:Key[]=outbound ? [
      [0,-304.96,-193.34],[7.11,-304.96,-202.92],[17.2,-291.37,-202.92],
      [33.11,-270.74,-202.92],[35.36,-270.74,-205.03],[41.28,-270.74,-205.03],
      [43.15,-269.16,-202.92],[70.72,-231.16,-202.92],[74.41,-227.5,-205.58],
    ]:[
      [0,-230.87,-204.19],[23.61,-262.75,-204.19],[54.7,-303.75,-204.19],
      [62.82,-303.75,-193.41],
    ]
    const bag=outbound ? new Module() : null
    bag?.box('#dacfaa',0,0,0,0.39,0.41,0.211)
    bag?.box('#4d8360',0,0.032,0.11,0.37,0.139,0.02)
    bag?.add(ring,white,0,0.243,0,0.21,0.246,0.454)
    return {draw,track,bag:bag?.finish(root,'Collection bag'),offset:i*8.57}
  })
  return (time:number,yaw:number)=>{
    for(const {draw,track,bag,offset} of people) {
      const t=(time+offset)%86, end=track.at(-1)![0]
      if(t>end) { draw.hide(); if(bag) bag.visible=false; continue }
      draw.mesh.material.opacity=smoothstep(t,0,1)*(1-smoothstep(t,end-1.55,end))
      follow(draw,track,t,yaw)
      if(bag) {
        bag.visible=t>40.62 && t<end-0.86
        bag.position.set(draw.mesh.position.x+0.22,0.461,draw.mesh.position.z+0.102)
        bag.rotation.z=0.14*Math.sin(t*5.1)
      }
    }
  }
}

export function jordan(scene:T.Object3D,art:Art) {
  const k=materials(art)
  streets(scene,art,k)
  neighbourhood(scene,k)
  b1(scene,k)
  const coffee=cafe(scene,art,k), supper=hotpot(scene,art,k), crowd=neighbours(scene,art)
  return (time:number,yaw:number,dusk:number)=>{
    k.lamp.color.setRGB(1,0.748,0.347).multiplyScalar(0.41+0.79*smoothstep(dusk,0.39,0.78))
    crowd(time,yaw)
    const diners=coffee(time,yaw,dusk)+supper(time,yaw,dusk)
    return {diners}
  }
}
