import * as T from 'three'
import { Module, repeated, seeded, type Art } from './art'
import { local, type Point } from './road'
import { stream } from './islandLife'
import { actor } from './actor'
import { flyoverAt } from './flyoverLayout'
import { streetSection } from './flyoverSection'
import { nathanCentre } from './nathanLayout'

const iron='#353943',silver='#969c9d',wood='#705343',white='#e5ded0',sides=[-1,1]
const crown=new T.DodecahedronGeometry(.5),sapling=new T.IcosahedronGeometry(.5)
const pi=Math.PI
const spot=(s:number,v:number)=>local(flyoverAt(s),0,v)
const raised=(s:number,v:number,h:number)=>({...spot(s,v),y:h})

// The two verges sample the same widening, rounded turn and grade as the
// road. Each retaining wall extends down to the independently modelled land.
function forecourts(scene:T.Object3D,art:Art){
  const brick=new T.MeshLambertMaterial({map:repeated(art.paving,1,1),color:'#bda996',side:T.DoubleSide})
  const wall=new T.MeshLambertMaterial({map:repeated(art.mosaic,1,1),color:'#a6a196',side:T.DoubleSide})
  const chunks=[12600,12744,12861,12972,13056,13170,13267,13344,13447,13565,13688,13804,13902,14008,14100]
  for(let k=0;k<chunks.length-1;k++){
    const a=chunks[k],b=chunks[k+1]
    const samples=Array.from({length:b-a+1},(_,i)=>streetSection(a+i))
    const group=new T.Group()
    for(const side of sides){
      for(const upright of [true,false]){
        const position:number[]=[],uv:number[]=[],index:number[]=[]
        for(const p of samples){
          const edge=side<0?p.left-p.paving:p.right+4.04
          const under=p.s>13447&&p.s<13902
          // The inner radius is tighter than the paved width on this
          // hairpin. Close it with a chord at the lower of the two levels.
          const clip=side>0&&p.s>=12685&&p.s<=12719
          const q=clip?streetSection(p.s<12701?12685:12719).at(edge+.34):p.at(edge+side*.027)
          const r=p.at(edge+side*(under?8.9:15.1))
          const y=under?-.019:.192,h=clip?streetSection(12719).y+.11:p.y+.174
          const i=position.length/3
          if(upright){
            position.push(q.x,h,q.z,q.x,-.42,q.z)
            uv.push(p.s/5,h/4,p.s/5,-.105)
          }else{
            position.push(q.x,y,q.z,r.x,y,r.z)
            uv.push(p.s/5,0,p.s/5,under?2:3)
          }
          if(i)index.push(i-2,i-1,i,i-1,i+1,i)
        }
        const g=new T.BufferGeometry()
        g.setAttribute('position',new T.Float32BufferAttribute(position,3))
        g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
        g.setIndex(index);g.computeVertexNormals()
        const strip=new T.Mesh(g,upright?wall:brick)
        strip.receiveShadow=true
        group.add(strip)
      }
    }
    scene.add(group)
    group.name='A21 · district paving'
    group.userData.far=182
  }
}

function foliage(m:Module,x:number,z:number,h:number,w:number,i:number){
  m.pipe(wood,x,h*.32,z,w*.083,h*.728)
  for(const s of sides)m.pipe('#5a4840',x+s*w*.101,h*.528,z,w*.052,h*.29,0,-s*.654)
  m.add(crown,i%2?'#4b724d':'#4c7144',x,h*.81,z,w*.93,w*.766,w*.9,0,.765*i)
  for(let j=0;j<4;j++){
    const u=x+w*.251*Math.cos(i+j*1.571),v=z+w*.207*Math.sin(i+j*1.571)
    m.add(j%2?crown:sapling,['#537747','#63834b','#799452','#3d6041'][j],
      u,h*(.79+.049*j),v,w*.62,w*(.462+j*.077),w*.538,.2,.663*i)
  }
}

function landscaping(scene:T.Object3D) {
  const rand=seeded(5771)
  for(const [a,b,v] of [
    [12570,12677,-14.3],[12703,12738,-14.4],[12757,12818,-10.95],[12829,12883,16.84],[12904,12973,17.89],
    [12970,13052,-12.886],[13019,13049,17.19],[13083,13150,17.921],[13109,13145,-12.419],
    [13186,13281,18.87],[13219,13263,-15.418],[13332,13429,-18.459],[13346,13443,20.425],
    [13478,13531,19.1],[13535,13620,20.218],[13630,13758,20.119],[13707,13770,-14.77],
    [13874,13910,21.6],[13951,13986,16.96],[13993,14018,-10.694],[14079,14091,18.77]
  ]){
    const m=new Module()
    for(let s=a;s<b;s+=7.9+rand()*6.97){
      const p=flyoverAt(s),q=local(p,0,v)
      const park=Math.abs(v)>18.17
      const y=park?-.163:.39
      m.box('#7a7068',q.x,y-.071,q.z,3.028,.497,1.589,0,p.yaw)
      m.box('#635a48',q.x,y+.074,q.z,2.947,.289,1.444,0,p.yaw)
      for(let i=0;i<4;i++){
        const r=local(p,(i-1.5)*.721,v+.1*(i%2))
        m.add(crown,i%2?'#56733c':'#75904a',r.x,y+.318,r.z,1.097,.812,1.337,.3,i*1.148)
      }
      if(rand()>.214&&!(s>=13101&&s<13118))foliage(m,q.x,q.z,4.7+rand()*3.77,park?5.468:3.24,Math.floor(rand()*24))
    }
    m.finish(scene,'A21 · planted verge').userData.far=247
  }
  for(const [a,b,v] of [[13340,13422,-36],[13526,13739,46],[12614,12668,-30],[12754,12823,-32],
    [12996,13022,-34],[13031,13047,-31],[13110,13136,56]]){
    const m=new Module()
    for(let s=a;s<b;s+=3.42){
      const p=flyoverAt(s),q=local(p,0,v)
      m.box('#56694a',q.x,-.178,q.z,4.18,.342,Math.abs(v)*.877,0,p.yaw)
      const r=local(p,0,v+(rand()-.5)*Math.abs(v)*.664)
      foliage(m,r.x,r.z,6.215+rand()*5.816,4.18+rand()*5.31,s)
    }
    m.finish(scene,'A21 · park edge').userData.far=372
  }
}

function courts(scene:T.Object3D){
  const m=new Module()
  m.box('#3e5a5d',0,.603,5.417,28.32,.857,.15)
  for(let i=-9;i<=9;i++){
    m.pipe(silver,i*1.532,1.772,5.417,.084,3.398)
    m.box('#547575',i*1.532+.391,2.413,5.417,.052,1.994,.082)
  }
  for(let k=0;k<6;k++)m.box('#607879',0,1.02+k*.486,5.417,27.716,.065,.076)
  for(const side of sides){
    const x=side*4.188
    m.box('#a35b41',x,.095,0,8.281,.265,11.84)
    m.box('#397f72',x,.245,0,6.437,.048,10.825)
    m.box(white,x,.277,0,6.409,.024,.104)
    for(const end of sides){
      m.box('#b67c57',x,.276,4.137*end,2.31,.023,2.065)
      m.box(white,x,.284,5.2*end,6.187,.027,.075)
      m.box(white,x+3.128*end,.284,0,.073,.027,10.485)
      m.pipe('#385855',x,1.457,5.238*end,.081,2.677)
      m.box(white,x,2.651,5.08*end,1.106,.679,.113)
      m.box('#c4693f',x,2.44,4.861*end,.371,.068,.411)
    }
  }
  const p=flyoverAt(13007.5),q=local(p,0,-20.281)
  m.finish(scene,'A21 · school courts',q.x,q.z,p.yaw).userData.far=134
}

function pool(scene:T.Object3D){
  const m=new Module()
  m.box('#a49c8b',0,.024,0,38.51,.513,31.024)
  for(const s of sides){
    const x=s*7.194
    m.box('#498e9e',x,.277,0,11.43,.316,22.159)
    for(let i=-3;i<=3;i++)m.box('#fbeabf',x+i*1.536,.463,0,.058,.054,21.732)
    for(const j of sides){
      m.box(white,x,.561,j*11.173,11.889,.418,.49)
      for(let i=-3;i<=3;i++)m.box('#2a667e',x+i*1.536,.759,j*11.2,.49,.479,.627)
    }
  }
  for(let j=0;j<7;j++)m.box(j%2?'#c88652':'#bc8257',-13.913-j*.702,.41+j*.423,0,.833,.621,21.352)
  for(let i=-2;i<=2;i++)m.box(silver,-18.113,2.548,i*5.93,.327,4.846,.311)
  m.box('#a4bdc4',-14.949,5.258,0,8.119,.248,25.224,0,0,.118)
  m.finish(scene,'A21 · Sham Shui Po pool',-1687,352,.721).userData.far=255
}

function park(scene:T.Object3D,art:Art){
  const m=new Module(),posts=new Module()
  m.box('#b27b5d',0,.109,0,26.21,.486,17.211)
  m.box('#498274',0,.353,0,23.371,.064,14.393)
  for(const s of sides){
    m.box(white,s*11.083,.398,0,.133,.024,13.582)
    m.box(white,0,.399,s*6.774,22.236,.021,.096)
    m.box(iron,0,4.357,s*8.165,25.446,.084,.107)
    for(let i=-4;i<=4;i++)posts.pipe('#355753',i*3.152,2.291,s*8.11,.089,4.326)
    for(const t of sides)m.pipe(white,s*11.119,1.37,t*1.574,.095,2.07)
    m.box(white,s*11.119,2.415,0,.105,.089,3.224)
    for(let i=-4;i<=4;i++)m.box('#d7d2b8',s*11.49,1.475,i*.348,.029,2.092,.027,0,0,.296*s)
  }
  m.box(white,0,.399,0,.087,.033,13.586)
  for(let j=0;j<20;j++){
    const a=j*pi/10
    m.box(white,2.3*Math.sin(a),.398,2.3*Math.cos(a),.741,.025,.096,0,a)
  }
  const pitch=m.finish(scene,'A21 · Tung Chau Street Park',-1368,175,-.118)
  pitch.userData.far=284
  posts.finish(scene,'A21 · football nets',-1368,175,-.118).userData.far=111
  const game=new T.Group()
  pitch.add(game)
  game.name='A21 · kickabout'
  const ball=new T.Mesh(new T.IcosahedronGeometry(.141,1),new T.MeshLambertMaterial({color:white}))
  game.add(ball)
  const players=Array.from({length:4},(_,i)=>actor(game,art,i,1.623))
  return (p:Point,yaw:number,t:number,hour:number,rain:number)=>{
    game.visible=hour>=7&&hour<21.5&&rain<.54&&Math.hypot(p.x+1368,p.z-175)<95
    if(!game.visible)return
    const u=t*.517%4,i=Math.floor(u),d=u-i
    const point=(k:number)=>({x:k%2?6.337:-6.337,z:(k%4<2?-1:1)*(3.281+.747*Math.sin(t*1.713+k))})
    for(const [j,person] of players.entries()){
      const {x,z}=point(j)
      person(x+Math.sign(x)*.434,z,x>0?'left':'right',t*1.34,true,.402,yaw+.118)
    }
    const a=point(i),b=point(i+1)
    const k=T.MathUtils.smoothstep(d,0,.893)
    ball.position.set(a.x+(b.x-a.x)*k,.545+1.272*k*(1-k),a.z+(b.z-a.z)*k)
  }
}

function loading(scene:T.Object3D,art:Art){
  const m=new Module()
  for(const s of sides){
    m.pipe(iron,s*.376,.398,0,.311,.156,0,pi/2)
    m.pipe(iron,s*.376,.398,.847,.311,.156,0,pi/2)
    m.pipe(silver,s*.353,.824,-.12,.057,1.068,-.24)
  }
  m.box('#376b84',0,.588,.392,.96,.122,1.38)
  m.box(silver,0,1.358,-.245,.779,.047,.054)
  for(let i=0;i<3;i++){
    m.box('#b68154',0,.799+i*.356,.433,.698,.346,.783)
    m.box('#e3c394',.092,.799+i*.356,.827,.113,.35,.036)
  }
  const cart=m.finish(scene,'A21 · receiving trolley')
  const worker=actor(cart,art,2,1.712)
  const luggage=new Module()
  for(const s of sides){
    luggage.pipe(iron,s*.276,.313,0,.151,.092,0,pi/2)
    luggage.pipe(iron,s*.276,.313,.716,.151,.092,0,pi/2)
    luggage.pipe('#bea36e',s*.313,.907,.017,.039,1.134)
    luggage.pipe('#bea36e',s*.313,1.474,.379,.04,.816,pi/2)
    luggage.pipe('#bea36e',s*.313,.907,.765,.042,1.134)
  }
  luggage.box('#903339',0,.489,.366,.73,.148,.965)
  for(const s of sides){
    luggage.box(s<0?'#5d4441':'#516a72',s*.167,.85,.44,.29,.67,.443)
    luggage.box(gold,s*.167,1.219,.44,.109,.075,.2)
  }
  const lobby=spot(14052.25,-9.967)
  luggage.finish(scene,'A21 · hotel baggage',lobby.x,lobby.z,flyoverAt(14052).yaw).userData.far=90
  const walk=(s:number,v:number)=>raised(s,v,.215)
  const crowds=[
    [12903,-8.674,12929,6,'AquaMarine'],
    [12839,16.291,12895,8,'Hoi Lai'],
    [13067,16.741,13124,7,'Hoi Tat'],
    [13082,-9.17,13125,5,'School boundary'],
    [13942,16.391,13976,3,'Prince Edward'],
    [14047,-8.659,14083,5,'Hotel'],
  ] as const
  const traders=(points:Point[],n:number,name:string)=>{
    const anchor=points[1]
    const flow=stream(scene,art,'A21 · '+name,points,n,0)
    const group=scene.children.at(-1)!
    group.name='A21 · pedestrians · '+name
    group.userData.far=95
    return {anchor,group,n,flow}
  }
  const foot=crowds.map(([a,v,b,n,name])=>traders([walk(a,v),walk((a+b)/2,v),walk(b,v)],n,name))
  for(const [x0,x1,side,n] of [[-1044,-1006,-1,8],[-1044,-1006,1,5],[-1179,-1143,-1,7]]){
    const path=[x0,(x0+x1)/2,x1].map(x=>({x,z:nathanCentre(x)+side*10.68,y:.218}))
    foot.push(traders(path,n,side>0?'Nathan west':x0< -1100?'Pioneer':'Argyle Centre'))
  }
  return (p:Point,yaw:number,time:number,hour:number,rain:number)=>{
    const busy=hour>7.2&&hour<9.3||hour>15.8&&hour<19.8
    let count=0
    for(const {anchor,group,n,flow} of foot){
      group.visible=Math.hypot(p.x-anchor.x,p.z-anchor.z)<92
      if(group.visible)count+=flow(time,busy?n:hour>22||hour<6?1:n-2,rain>.3,yaw,n%2===1,1.11,p)
    }
    const angle=time*.129,u=12887+10.586*Math.sin(angle)
    const q=spot(u,17.925)
    cart.position.set(q.x,0,q.z)
    cart.rotation.y=flyoverAt(u).yaw+Math.sign(Math.cos(angle))*pi*.5
    cart.visible=hour>=6.6&&hour<=17.8&&Math.hypot(p.x-q.x,p.z-q.z)<84
    if(cart.visible)worker(0,-.747,Math.sin(cart.rotation.y-yaw)>0?'right':'left',u,true,.218,yaw-cart.rotation.y)
    return count
  }
}

const gold='#bd9c6e'
export function districtLife(scene:T.Object3D,art:Art){
  forecourts(scene,art);landscaping(scene);pool(scene);courts(scene)
  const kick=park(scene,art),street=loading(scene,art)
  return (p:Point,yaw:number,t:number,hour:number,rain:number)=>{
    kick(p,yaw,t,hour,rain)
    street(p,yaw,t,hour,rain)
  }
}
