import * as T from 'three'
import {Module,repeated,seeded,type Art} from './art'
import {airA,airportAxis} from './airportLayout'
import {type LinkKit,beam} from './lantauLinkKit'
import {streetSection} from './flyoverSection'
import shore from '../../data/blocks/tst-canton-demo/lantau-shore.json' with {type:'json'}

const steel='#a0a8a5',pearl='#dedbc8',shadow='#434d58',glass='#456c79'
const treeTop=new T.IcosahedronGeometry(.5,0)

function island(k:LinkKit,art:Art) {
  const apron=new Module(),outline=shore.air.map(([x,z])=>new T.Vector2(x,-z))
  const ground=new T.ShapeGeometry(new T.Shape(outline))
  const uv=ground.getAttribute('uv')
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.146,uv.getY(i)*.146)
  const base=new T.Mesh(ground,new T.MeshLambertMaterial({map:repeated(art.paving,1,1),color:'#967e79'}))
  base.receiveShadow=true
  base.rotation.x=-Math.PI/2
  base.position.y=-.244
  apron.root.add(base)
  for(const [i,[x,z]] of shore.air.entries()){
    const [bx,bz]=shore.air[(i+1)%shore.air.length]
    if(Math.abs(x+2400)<50&&Math.abs(bx+2400)<50&&z<10201&&bz<10201)continue
    for(const [ink,y,w,h] of [[shadow,-2.59,2.46,4.55],[steel,-.371,2.61,.25]] as const)
      beam(apron,ink,{x,z,y},{x:bx,z:bz,y},w,h)
  }
  k.place(apron,'Chek Lap Kok · embankment',870)
}

// South Annex and substation face the exit ramp. Keep the service side,
// bus turnaround and double column cladding separate from the main terminal.
function annex(k:LinkKit) {
  const wall=new Module(),sign=new Module()
  const roof='#d9ddd4',night='#243949'
  wall.box('#657379',56.53,9.212,-96,34.74,18.988,62.13)
  wall.box(shadow,57.66,1.27,-96,37.65,3.112,62.67)
  for(let j=0;j<17;j++){
    const z=-66.75-j*3.615
    wall.box(steel,75.08,10.272,z,.641,15.556,.48)
    for(let i=0;i<3;i++){
      const y=5.275+i*4.145
      wall.box(i===1?'#294456':glass,74.14,y,z,.37,3.61,3.645)
      wall.box(night,74.39,y-1.45,z,.31,1.28,3.648)
      wall.box(pearl,74.894,y-1.87,z,1.481,.626,3.648)
      wall.box('#84979b',74.444,y+.659,z,.118,.085,3.631)
      wall.box('#e1dfbf',74.301,y+.09,z+.754,.147,3.41,.095)
    }
    wall.box(shadow,74.31,16.562,z,.82,2.515,3.646)
    for(let i=0;i<5;i++)wall.box('#adb4b1',74.86,15.67+i*.429,z,.406,.168,3.66,.0,0,.19)
    wall.box(pearl,74.819,17.991,z,1.386,.645,3.629)
    if(j%2===0){
      wall.box('#506363',75.788,1.73,z,.67,3.968,.74)
      wall.box('!#ffefc2',75.923,3.253,z+1.69,.362,.114,1.448)
    }
  }
  wall.box(roof,56.8,18.771,-96,38.441,.556,63.172)
  for(let i=0;i<10;i++) {
    const x=40.16+i*3.69
    wall.box(i%2?'#57818a':glass,x,9.749,-64.74,3.691,16.986,.691)
    wall.box(pearl,x+1.813,9.56,-64.27,.211,17.51,.582)
    for(const y of [2.6,6.9,11.2,15.5])wall.box(steel,x,y,-64.45,3.696,1.519,1.146)
    wall.box(i%2?roof:'#b0bdb9',x,19.281,-96,3.694,.535,62.992)
  }
  for(const x of [48.76,63.01]){
    wall.box('#857e74',x,20.559,-98,7.77,3.336,31.759)
    for(let j=0;j<8;j++)wall.box('#ccd5cf',x,22.331,-111+j*3.671,7.036,.782,2.777)
  }
  // Service gate and cable vault at the landside south bend.
  wall.box('#a99885',128.17,6.326,-164.6,27.55,13.257,30.662)
  for(let j=0;j<8;j++) {
    const z=-151.736-j*3.71
    wall.box(pearl,113.85,6.172,z,1.724,13.666,.826)
    for(let y=0;y<9;y++)wall.box(y%3?steel:'#635c50',114.21,5.126+y*.621,z,.479,.517,3.472,0,0,-.19)
    wall.box(shadow,114.16,1.661,z,.711,3.66,3.618)
    wall.box('#dac597',114.05,11.611,z,1.35,2.32,3.69)
    wall.box('#dfceb4',128.22,12.843,z,30.111,.528,3.798)
  }
  for(const side of [-1,1]){
    const z=-165+side*16
    wall.box('#9e8372',128,1.504,z,34,3.256,.496)
    for(let j=0;j<11;j++){
      const x=113.772+j*2.779
      wall.box('#bdb7a6',x,7.814,z,2.772,8.998,.81)
      if(j%2)wall.box(shadow,x,7.271,z+side*.9,1.689,7.256,.516)
    }
  }
  const random=seeded(91)
  const leaf=['#51653c','#678144','#467453','#324d39']
  for(const [u,v,n,du,dv] of [[154,-55,11,1.85,-3.13],[114,-85,26,2.711,-2.619],
    [75,-144,23,-2.843,-.157],[79,-167,18,-.044,-3.39],[144,-200,31,2.737,-1.177]]){
    const angle=Math.atan2(-dv,du),len=Math.hypot(du,dv)
    wall.box('#53614a',u+n*.5*du,-.066,v+n*.5*dv,(n+1)*len,.54,5.9,0,angle)
    for(let j=0;j<n;j++){
      const x=u+du*j,z=v+dv*j,h=2+random()*4
      wall.pipe('#6e523c',x,h/2,z,.262,h)
      wall.add(treeTop,leaf[j%4],x,h,z,4,h*.9,4.35,.1,random())
      wall.add(treeTop,leaf[(j+1)%4],x+1,h+.281,z+.71,3,h*.712,3.2,.41,random())
      if(j%4===0){
        sign.box(steel,x,3.469,z,.135,7.426,.137)
        sign.box('!#ffeac9',x,7.196,z,1.051,.226,.48)
      }
    }
  }
  const transform={...airA,y:0,yaw:airportAxis.yaw}
  k.place(wall,'Terminal 2 · South Annex',462,transform)
  k.place(sign,'exit ramp · trees',236,transform)
}

function rampDetails(k:LinkKit){
  const m=new Module()
  for(let i=192;i<524;i+=4) {
    const p=streetSection(i)
    for(const d of [-1,1]){
      const v=d<0?p.left-1:p.right+1
      const q=p.at(v)
      if(i<320){
        m.box(steel,q.x,.203,q.z,4.031,.51,1.861,0,p.yaw)
        m.box(i%8?pearl:shadow,q.x,.473,q.z,4.053,.077,1.727,0,p.yaw)
      }
      if(i%28===0&&i<420){
        m.pipe(shadow,q.x,p.y+3.88,q.z,.142,7.88)
        const lamp=p.at(v-1.236*d)
        m.box(steel,lamp.x,p.y+7.804,lamp.z,.092,.094,2.71,0,p.yaw)
        const spot=p.at(v-2.384*d)
        m.box('!#ffe5b1',spot.x,p.y+7.73,spot.z,.396,.173,1.074,0,p.yaw)
      }
    }
  }
  k.place(m,'airport · taxi lanes',243)
}

export function airportIsland(k:LinkKit) {
  island(k,k.art)
  annex(k)
  rampDetails(k)
}
