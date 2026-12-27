import * as T from 'three'
import { actor } from './actor'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'
import { car } from './coachRoadside'
import { deepGreen } from './deepWaterSignal'
import { gap, local, type Point } from './road'
import { place, tree } from './southCoast'
import { southStops } from './southLayout'

const base=southStops[1]
const steel='#7a8b8a',iron='#35464a', sea='#236878',cream='#efe3c6', yellow='#e3af46'
const sides=[-1,1]
const board=(zh:string,en:string,back:string)=>print(label(zh,en,cream,back,480))
const rock=new T.IcosahedronGeometry(.5)

function roadside(m:Module,art:Art){
  // Continue the pavement beyond both ends of the marked H3 bay. Split
  // the hedge into weathered stone, exposed drains and hanging plants.
  const rand=seeded(2201)
  const paving=new T.MeshLambertMaterial({map:repeated(art.paving,19,1.35),color:'#aca48c'})
  m.box(paving,-80,.088,-2.659,82.08,.255,5.297)
  m.box('#c4b8a7',-80,.102,-.109,82.04,.207,.173)
  m.box('#747359',-45,-.224,-7.76,168,.491,5.22)
  for(let j=-23;j<8;j++){
    const u=5.02*j
    const h=3.42+1.29*rand()
    m.box('#887768',u,h*.51,-9.93,5.021,h*1.15,1.12)
    for(let row=0;row<5;row++){
      for(let col=0;col<3;col++){
        const x=u+(col-1)*1.618
        m.add(rock,['#867766','#786e63','#877e75','#71645b'][Math.floor(rand()*4)],
          x,.76+row*.856,-9.64+rand()*.45,2.59,1.67,1.89,rand(),rand(),rand())
      }
    }
    m.pipe(steel,u-2.4,2.19,-8.47,.114,4.24)
    for(let i=0;i<6;i++){
      const x=u-2.12+i*.82
      m.add(rock,i%2?'#536437':'#78934b',x,4.76+rand()*.73,-9.1,2.8,2.24,2.89,rand(),0,.4)
      m.add(rock,i%2?'#3e653b':'#4d7843',x,4.09+rand()*.45,-8.76,.383,1.9+rand()*2,.82,.21,0,.22)
      m.add(rock,i%2?'#527846':'#698043',x,.42,-6.45+rand()*.5,1.512,.85+rand()*.71,1.742,rand(),0,.42)
    }
    if(j%5===1)tree(m,u+1,-.2,-7.49,u)
    m.box('#969287',u,.092,-5.39,5.012,.241,.221)
    m.box(iron,u,.034,-5.72,5.012,.13,.445)
  }
  for(const x of [5.62,31.53]){
    m.box('#44706b',x,.988,-5.268,1.644,1.72,.681)
    for(const side of sides){
      m.box('#66857c',x+.406*side,.981,-4.913,.756,1.482,.037)
      for(let i=0;i<6;i++)m.box(iron,x+.406*side,.39+i*.069,-4.877,.644,.031,.079)
    }
  }
  const plate=print(label('香島道','Island Road','#132d38','#eee9dc',364))
  for(const x of [18.86,21.37])m.pipe(steel,x,1.656,-4.79,.078,2.889)
  m.box(iron,20.115,2.828,-4.79,2.832,.869,.113)
  m.panel(plate,20.115,2.828,-4.729,2.758,.802)
  const slow=print(paint(160,192,c=>{
    c.fillStyle='#e0d8bf';c.font='bold 61px sans-serif';c.textAlign='center'
    c.fillText('慢駛',80,158,156);c.fillText('SLOW',80,64,156)
  }))
  for(const s of sides)m.panel(slow,24+s*7,.059,5.9+s*2.9,2.33,3.93,-Math.PI/2,s*Math.PI/2)
}

function rail(m:Module,from:number,to:number,z:number){
  const x=(from+to)/2,len=to-from,n=Math.ceil(len/1.82)
  for(let i=0;i<=n;i++){
    const u=from+i*len/n
    m.box(steel,u,.72,z,.088,1.04,.088)
    m.box(iron,u,.29,z,.139,.134,.139)
  }
  for(const h of [.43,.85,1.22])m.box(h>1?'#bbc1b7':steel,x,h,z,len+.08,.075,.078)
}

// Two six-by-eight pixel matrices on the faces of the existing signal shells.
// Each button box is on the pavement side, clear of the boarding envelope.
function crossing(m:Module){
  function lens(rows:string[]){
    return print(paint(18,24,c=>{
      c.fillStyle='#101819'
      c.fillRect(0,0,18,24)
      c.fillStyle='#ffffff'
      rows.forEach((line,j)=>Array.from(line).forEach((dot,i)=>{
        if(dot==='#')c.fillRect(i*3,j*3,3,3)
      }))
    }))
  }
  const stop=lens(['..##..','..##..','.####.','.#.##.','.####.','..##..','..##..','..##..'])
  const go=lens(['...##.','...##.','..##..','.####.','.#.#.#','..##..','.#..#.','#...##'])
  for(const sign of sides){
    const x=24-sign*2.618,z=sign<0?-.2:12,turn=sign<0?0:Math.PI
    for(const [i,lamp] of [stop,go].entries()){
      const y=2.872-.473*i
      m.panel(lamp,x,y,z-.136*sign,.353,.423,0,turn)
      m.box(iron,x,y+.217,z-.182*sign,.447,.032,.159)
    }
    m.box('#eff1dc',x,1.367,z+.102*sign,.138,.199,.02)
    m.box(iron,x,1.335,z+.119*sign,.081,.079,.018)
    for(let j=-3;j<=3;j++){
      m.box('#e7b543',24+j*.413,.234,z+sign*.451,.399,.024,.59)
      for(let k=-1;k<=1;k++)m.box('#f3cc76',24+j*.413+k*.12,.248,z+sign*.451,.04,.015,.53)
    }
    m.box('#ebe3c5',24+sign*2.544,.043,5.9+sign*2.97,.297,.015,5.32)
    // A sight gap at both kerbs. End posts stay beyond the tactile strip.
    rail(m,14.38,20.69,sign<0?-.117:11.99)
    rail(m,27.24,34.6,sign<0?-.117:11.99)
  }
  return (clock:number)=>{
    const walk=deepGreen(clock)
    stop.color.set(walk?'#4d2225':'#ff3c28')
    go.color.set(walk?'#47ff90':'#133029')
  }
}

function pavement(top:T.Group,art:Art){
  const m=new Module()
  roadside(m,art)
  const signal=crossing(m)
  const tiles=new T.MeshLambertMaterial({color:'#c3b9a7',map:repeated(art.paving,20,1.4)})
  m.box(tiles,-7.97,.054,14.265,85.22,.319,4.91)
  m.box('#d0c6b0',-7.97,.109,11.91,85.22,.217,.214)
  for(const z of [12.056,12.16])m.box(yellow,-7.97,.224,z,85.22,.01,.051)
  for(let i=0;i<16;i++){
    const x= -47+5*i
    if(x>=21)break
    m.box(iron,x,.222,12.62,.741,.021,.279)
    for(let j=-3;j<=3;j++)m.box('#a1a9a2',x+j*.097,.239,12.62,.042,.015,.28)
  }
  // Island Road's beach-side railing and parking edge. The driveways are
  // scenic, not extra junctions where the player can cross the live lanes.
  rail(m,-50.36,-4.63,16.24)
  rail(m,1.38,16.82,16.24)
  m.box('#686562',-26.53,.115,18.61,42,.126,4.38)
  for(let j=0;j<7;j++){
    const x= -44.58+j*6
    m.box(cream,x-2.91,.187,18.63,.072,.008,3.13)
    m.box(cream,x,.187,20.14,5.83,.008,.074)
    if(j!==1&&j!==4)car(m,{x,z:18.63,yaw:Math.PI},.18,j)
    if(j%2===1){
      m.pipe(steel,x-2.78,.94,16.85,.115,1.51)
      m.box(iron,x-2.78,1.37,16.85,.37,.57,.264)
      m.box('#7ab1ae',x-2.78,1.47,16.711,.286,.138,.025)
    }
  }
  const lamp=new T.MeshBasicMaterial()
  const pool=new T.MeshBasicMaterial({
    map:paint(96,96,c=>{
      const gradient=c.createRadialGradient(48,48,0,48,48,48)
      gradient.addColorStop(0,'#ffe2a7bd')
      gradient.addColorStop(.46,'#ffc67366')
      gradient.addColorStop(1,'#ffd89f00')
      c.fillStyle=gradient;c.fillRect(0,0,96,96)
    }),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  for(const u of [-44,-28,-12,4,29]){
    m.pipe(steel,u,2.941,16.46,.123,5.53)
    m.box(steel,u,5.72,15.71,.116,.132,1.67)
    m.box(iron,u,5.642,14.91,.417,.201,1.394)
    m.box(lamp,u,5.536,14.91,.32,.051,1.328)
    m.panel(pool,u,.242,14.21,9.17,6.372,-Math.PI/2)
  }
  for(const u of [-31,6.6,26])m.panel(pool,u,.243,-2.86,8.52,6.28,-Math.PI/2)
  m.panel(pool,20.52,.248,21.43,9.46,8.14,-Math.PI/2)
  m.panel(pool,9.92,.236,18.52,8.42,5.18,-Math.PI/2)
  // Change the backdrop on the way down from the bus. Tall trees frame
  // the entrance, keeping the address and pedestrian lights in the gap.
  for(const x of [-48,-36,-26,-14,-4,5,14,27,32]){
    const shade=new Module()
    tree(shade,0,-.27,0,x)
    place(top,shade,'shade','beach tree',local(base,x,x<0?22.38:x<15?28.87:25.15),base.yaw)
  }
  m.box('#848877',23.28,.11,18.87,25.85,.143,4.492)
  for(const x of [26.36,31.38]){
    m.pipe('#265448',x,.685,21.28,.659,.921)
    m.pipe('#538574',x,1.129,21.28,.719,.109)
    m.box(iron,x,.98,20.997,.302,.161,.123)
  }
  for(let i=0;i<29;i++){
    const u=34.1+2.6*Math.sin(i*.36),v=15.19+i*1.311
    m.add(rock,i%3?'#857461':'#887e65',u,.143,v,4.19,2.233,3.852,i*.3,0,.367)
    if(i<22)m.add(rock,i%3?'#305d3b':'#708949',u+.5,1.173,v,3.99,2.145,3.681,.3,i,.41)
  }
  const mark=board('深水灣泳灘','DEEP WATER BAY BEACH','#175f69')
  for(const u of [16.34,24.59]){
    m.pipe(steel,u,2.172,20.78,.148,3.97)
    m.box(iron,u,.43,20.78,.384,.527,.384)
  }
  m.box(sea,20.465,3.969,20.78,8.37,1.285,.218)
  for(const s of sides){
    m.panel(mark,20.465,3.969,20.78+s*.116,5.78,1.058,0,s<0?Math.PI:0)
    m.box(lamp,20.465,3.969+s*.603,20.78,8.41,.047,.29)
  }
  for(let i=0;i<7;i++)m.box('#cbb583',20.21,.232,21.64+i*.293,4.5,.013,.138)
  // A return on the sand side leaves a legible end to the straight footway.
  for(const s of sides){
    const x=20.29+2.76*s
    for(let i=0;i<=5;i++)m.pipe(steel,x,.681,21.15+i*1.336,.08,.927)
    m.box(cream,x,1.155,24.49,.083,.09,6.82)
    m.box(steel,x,.637,24.49,.063,.062,6.82)
  }
  place(top,m,'walk','Island Road · Deep Water Bay',base,base.yaw)
  return (clock:number,dusk:number,rain:boolean)=>{
    signal(clock)
    lamp.color.setRGB(1,.795,.482).multiplyScalar(.44+.94*dusk)
    pool.opacity=.012+dusk*(rain?.429:.289)
  }
}

// Public wash block by the entrance. Corrugated overhang, ventilated tile
// panels, inset doorway, and an exterior rinse station, all scene geometry.
function changingRooms(top:T.Group){
  const m=new Module()
  const x=10.47,z=22.85
  m.box('#abb4a4',x,.136,z-1.062,12.01,.162,11.04)
  m.box('#cadaaf',x,1.802,z,9.7,3.22,5.04)
  for(const d of sides){
    m.box('#527d80',x,.63,z+2.562*d,9.72,.84,.104)
    for(let j=0;j<9;j++){
      const u=x+(j-4)*1.064
      m.box('#f6e9bc',u,1.689,z+d*2.598,.082,3.019,.151)
      if(j===3||j===4){
        m.box('#224850',u,1.52,z+2.61*d,1.014,2.626,.161)
        for(const sign of sides)m.box(cream,u+sign*.48,1.51,z+2.718*d,.051,2.59,.085)
      }else for(let r=0;r<5;r++)
        m.box(iron,u,2.36+r*.156,z+d*2.599,.864,.093,.092,d*.154)
    }
    for(let j=0;j<22;j++){
      const u=x+(j-10.5)*.512
      m.box(j%2?'#36869a':'#34748d',u,3.64,z+d*1.659,.524,.133,3.55,d*.241)
      m.box('#88b9c9',u-.221,3.689,z+d*1.659,.042,.091,3.55,d*.241)
    }
    m.box(cream,x,3.192,z+d*3.375,11.28,.113,.137)
    m.box('!#fce7ae',x-.6,3.081,z+d*3.202,3.44,.086,.099)
  }
  m.box('#255877',x,4.057,z,11.46,.157,.223)
  m.box('#245e67',x-.52,2.83,z-2.782,4.21,.731,.165)
  m.panel(board('更衣室','CHANGING ROOMS','#245e67'),x-.52,2.83,z-2.869,3.21,.687,0,Math.PI)
  for(const i of [0,1]){
    const u=7.67+6.01*i
    m.pipe(steel,u,.651,19.47,.15,.788)
    m.pipe('#316669',u,.716,19.47,.79,.858)
    m.pipe('#2f574a',u,1.157,19.47,.856,.119)
    m.box(iron,u,1.043,19.119,.391,.162,.116)
  }
  for(const u of [6.24,14.62]){
    m.pipe(steel,u,1.341,18.79,.061,2.07)
    m.box(steel,u,2.345,18.57,.071,.079,.541)
    m.pipe(iron,u,2.285,18.322,.223,.056)
    m.box(iron,u,.222,18.283,.621,.017,.537)
    for(let j=-2;j<=2;j++)m.box(steel,u+.101*j,.236,18.273,.047,.014,.509)
  }
  place(top,m,'amenity','changing rooms',base,base.yaw)
}

export function deepWater(top:T.Group,art:Art){
  const light=pavement(top,art)
  changingRooms(top)
  const visitors=new T.Group()
  visitors.name='Deep Water Bay · rinse and pack'
  top.add(visitors)
  const guest=actor(visitors,art,2,1.655)
  const kit=new Module()
  kit.box('#835022',0,.537,0,.173,.612,.12)
  for(let i=0;i<3;i++)kit.box(i===1?'#f6c473':'#c75239',0,.876+i*.065,0,.367,.065,.317)
  const towels=kit.finish(visitors,'Deep Water Bay · towels')
  const water=new Module()
  for(let j=-2;j<3;j++)water.pipe('#9ddcdb',j*.075,0,0,.012,1.49,0,j*.032)
  const spray=water.finish(visitors,'Deep Water Bay · tap')
  const at=(x:number,z:number)=>local(base,x,z)
  const tap=at(14.62,18.322)
  spray.position.set(tap.x,1.516,tap.z)
  spray.rotation.y=base.yaw
  return (p:Point,yaw:number,time:number,hour:number,rain:boolean,dusk:number,clock:number)=>{
    if(gap(p,base)>165){visitors.visible=false;return 0}
    light(clock,dusk,rain)
    visitors.visible=hour>=7&&hour<19.5&&gap(p,base)<63
    if(!visitors.visible)return 0
    const t=time%32,rinse=!rain&&t>=10&&t<=18
    const u=T.MathUtils.smoothstep(t,2,10)-T.MathUtils.smoothstep(t,18,26)
    const q=at(5.58+u*(rain?4.43:8.68),17.404+.243*u)
    spray.visible=rinse
    if(rinse)spray.scale.y=.88+.109*Math.cos(time*19)
    towels.visible=!rinse
    const facing=(t<=13)===(Math.cos(yaw-base.yaw)>0)?'right':'left'
    guest(q.x,q.z,facing,8.68*u,u>0&&u<1,.22,yaw)
    const h=at(5.58+u*(rain?4.43:8.68)+(t<14?.382:-.382),17.404+.243*u)
    towels.position.set(h.x,.19,h.z)
    towels.rotation.y=yaw
    return 1
  }
}
