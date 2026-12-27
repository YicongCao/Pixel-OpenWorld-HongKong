import * as T from 'three'
import { Module,label,print,repeated,type Art } from './art'
import { lockAxis,lockPaths,lockCrossings,lockCar,lockGreen,controlled,lockRoads } from './lockhartLayout'
import { lockhartJunction } from './lockhartJunction'
import { lockhartCanal } from './lockhartCanal'
import { strip,span } from './crossHarbour'
import { car } from './coachRoadside'
import { clamp,gap,local,type Pose } from './road'
import type { Game } from './journey'

const pi=Math.PI,iron='#5f6868',kerb='#c4bfb1',sides=[-1,1],ochre='#ebb343',cream='#e6dcc5'
const roads=['Jaffe Road','Canal Road East','Lockhart Road','Canal Road West','Marsh Road',
  'Tonnochy Road','Stewart Road','Hennessy Road','Hennessy Road','Johnston Road','Thomson Road']
const finish=(m:Module,root:T.Group,name:string,p:Pose)=>m.finish(root,'Lockhart · '+name,p.x,p.z,p.yaw)

function kerbside(m:Module,p:Pose,s:number,j:number){
  const edge=local(p,0,s*4.512)
  m.box('#726b63',edge.x,.22,edge.z,.763,.042,.359,0,p.yaw)
  for(let n=-2;n<=2;n++){
    const a=local(p,n*.132,s*4.507)
    m.box('#403d3a',a.x,.246,a.z,.07,.024,.245,0,p.yaw)
  }
  if(j%4===1){
    const post=local(p,.8,s*4.544),a=local(p,.8,s*3.762)
    m.pipe(iron,post.x,3.051,post.z,.105,5.73)
    m.pipe('#70675e',post.x,.697,post.z,.201,.957)
    m.pipe('#b5aaa1',post.x,1.474,post.z,.144,.312)
    m.box(iron,a.x,5.978,a.z,.112,.131,1.686,0,p.yaw)
    const head=local(p,.8,s*3.092)
    m.box('#4a5053',head.x,5.982,head.z,.401,.193,.908,0,p.yaw)
    m.box('!#ffdda3',head.x,5.854,head.z,.321,.098,.726,0,p.yaw)
  }else if(j%5<3){
    for(const d of [-1.39,0,1.39]){
      const q=local(p,d,s*4.483)
      m.pipe('#7d8886',q.x,.734,q.z,.072,1.028)
      m.pipe('#c8c9bc',q.x,1.201,q.z,.088,.082)
    }
    for(const h of [.715,1.173])m.box('#8c9490',edge.x,h,edge.z,2.834,.068,.069,0,p.yaw)
  }
}

const roadLevel=(z:number)=>.1+.108*clamp((-z-423)/6)
function avenue(root:T.Group,art:Art){
  const surface=(tex:T.Texture,color:string)=>new T.MeshLambertMaterial({map:repeated(tex,1,1),color,side:T.DoubleSide})
  const road=surface(art.asphalt,'#cbc4c2'),side=surface(art.paving,'#bb9280')
  const stone=new T.MeshLambertMaterial({color:kerb,side:T.DoubleSide})
  const guide=new T.MeshLambertMaterial({color:'#c79b4e',side:T.DoubleSide})
  const ribbon=(m:Module,a:number,b:number,depth:number)=>{
    const n=Math.ceil((b-a)/2)
    const line=Array.from({length:n+1},(_,i)=>{
      const z=a+(b-a)*i/n
      return {...lockAxis(z),y:depth?0:roadLevel(z)}
    })
    if(!depth){
      strip(m,line,road,-4.32,0,4.32,0)
      return
    }
    for(const s of sides){
      strip(m,line,side,4.284*s,.219,depth*s,.219,3)
      strip(m,line,stone,4.177*s,.102,4.29*s,.218)
      strip(m,line,stone,4.29*s,.222,4.54*s,.222)
      strip(m,line,guide,5.61*s,.224,5.789*s,.224)
    }
  }
  const m=new Module()
  m.box('#79716b',1044,-.292,-328,103,.484,311)
  ribbon(m,-475,-180,0)
  // In the foreground cutaway, leave a tiled shop plinth and the drainage
  // channel in place rather than revealing the unlit block foundation.
  const apron=surface(art.paving,'#968b7e')
  for(const [a,b] of [[-449,-419],[-388,-336],[-326,-256],[-245,-202]]){
    const n=Math.ceil((b-a)/3)
    const line=Array.from({length:n+1},(_,i)=>({...lockAxis(a+(b-a)*i/n),y:0}))
    for(const s of sides){
      strip(m,line,apron,s*9.02,.181,s*22.6,.181,4)
      strip(m,line,stone,s*10.53,.221,s*10.68,.221)
    }
  }
  for(let j=0;j<57;j++){
    const p=lockAxis(-464+5*j)
    if(Math.abs(p.z+404)>9)m.box(cream,p.x,roadLevel(p.z)+.009,p.z,2.124,.013,.089,0,p.yaw)
  }
  for(const [a,b,depth=10.7] of [[-465,-417.7],[-410.713,-397.28,12],[-390.26,-335],
      [-327,-255.61],[-246.39,-200.17],[-191.83,-182]]){
    ribbon(m,a,b,depth)
    for(const s of sides){
      for(const v of [3.81,4.019]){
        const n=Math.ceil((b-a)/3.4)
        const at=(k:number)=>{
          const z=a+(b-a)*k/n
          return {...lockAxis(z,s*v),y:roadLevel(z)}
        }
        for(let i=0;i<n;i++)span(m,at(i),at(i+1),ochre,.081,.013,.008)
      }
      for(let j=0,z=a+3.41;z<b-3.1;z+=5.68,j++){
        if(z< -445||Math.abs(z+404)<9||Math.abs(z+293)<6||s<0&&[-361,-293,-222].some(t=>Math.abs(t-z)<10))continue
        kerbside(m,lockAxis(z),s,j)
      }
    }
  }
  // Rejoin the older, slightly raised Percival pavement.
  span(m,{x:1004.82,z:-467.93},lockAxis(-452,6.4),side,4.69,.161,-.08)
  const [j0,j1]=lockCrossings[0]
  const jaffe={x:(j0.x+j1.x)/2,z:(j0.z+j1.z)/2,yaw:Math.atan2(j0.z-j1.z,j1.x-j0.x)}
  const join=new Module()
  join.box(road,0,.169,1.931,5.451,.117,14.23)
  for(const s of sides){
    join.box(ochre,s*2.57,.234,1.93,.064,.006,14.192)
    for(let j=-2;j<=2;j++)join.box(cream,s*2.297,.236,j*.608,.164,.01,.243)
  }
  finish(join,root,'Jaffe kerbs',jaffe)
  m.finish(root,'Lockhart · curved carriageway')
  const asphalt=new T.MeshLambertMaterial({map:repeated(art.asphalt,3,13)})
  for(const [z,w] of [[-414.22,7.36],[-393.78,7.36],[-331,8.44],[-251,9.7],[-196,8.89]]){
    const p=lockAxis(z),n=new Module()
    n.box(asphalt,0,.013,0,w,.157,82)
    for(const s of sides){
      for(const d of sides)for(let j=0;j<2;j++)
        n.box(ochre,(w/2-.28-.193*j)*d,.103,21.5*s,.086,.013,33.19)
      for(let j=0;j<6;j++)n.box(cream,0,.108,(8.35+j*5.65)*s,.104,.017,2.71)
      for(const d of sides)n.box(side,d*(w*.5+1.88),.078,s*24.15,3.71,.263,28.34)
    }
    finish(n,root,'side road '+z,p)
  }
  // Driveway opposite the garage. Scuffs and an interrupted kerb on the
  // delivery side give the trolley a clear path under the awning.
  const bay=new Module()
  for(let i=-3;i<=3;i++)bay.box(cream,2.4+i*1.06,.117,-1.79,.554,.019,.11)
  for(const s of sides)bay.box(cream,2.4+4*s,.116,-2.978,.119,.016,2.37)
  bay.box('#998f81',0,.174,-4.17,2.39,.074,.377,-.251)
  finish(bay,root,'loading bay',lockAxis(-293))
}

function hennessy(root:T.Group,art:Art){
  const m=new Module()
  const paving=new T.MeshLambertMaterial({map:repeated(art.paving,2,4),color:'#bf9f88'})
  const asphalt=new T.MeshLambertMaterial({map:repeated(art.asphalt,4,9)})
  m.box('#706660',1090,-.253,-179,60,.36,118)
  m.box(asphalt,1093.81,.007,-208,14.62,.163,60.27)
  m.box(asphalt,1107.51,.022,-178.44,15.25,.132,19.42)
  m.box(asphalt,1105.81,.018,-129,26.41,.134,6.746)
  m.box(paving,1102.822,.057,-144.627,18.783,.29,24.734)
  m.box(paving,1102.822,.057,-120.51,18.783,.29,10.09)
  m.box(paving,1076.64,.098,-189.74,19.897,.238,6.814)
  for(const [x,z,w,d] of [[1093.79,-189,3.39,13.11],[1102.544,-185.438,4.85,9.9],[1101.24,-173.09,4.819,7.08]]){
    m.box(kerb,x,.142,z,w,.139,d)
    m.box(paving,x,.209,z,w-.254,.029,d-.265)
  }
  for(const [x,z] of [[1093.82,-193.32],[1093.8,-185.99],[1102.13,-192.22]]){
    m.pipe('#7a7971',x,.626,z,.154,.84)
    m.box('#424344',x,1.016,z,.642,.95,.358)
    m.box(ochre,x,1.043,z+.187,.523,.777,.044)
    m.box('#22728d',x,1.075,z+.221,.467,.46,.023)
    m.box(cream,x,1.091,z+.236,.089,.369,.024,0,0,-.83)
  }
  for(const d of sides){
    for(let j=0;j<8;j++)m.box(cream,1093.75+3.716*d,.093,-200.57-j*4.667,.103,.008,1.89)
    for(let j=0;j<2;j++)m.box(ochre,1093.75+d*(6.792-.193*j),.097,-216,.082,.012,42.13)
  }
  const path=lockPaths.at(-1)!
  for(let a=0;a<path.length-1;a++){
    const w=a===3?4.354:4.507
    span(m,path[a],path[a+1],paving,w,.174,-.086)
    const x=(path[a].x+path[a+1].x)/2-1.382
    const u=path[a],v=path[a+1]
    if(a>=2)m.box('#cc9e4b',x,.224,(u.z+v.z)/2,.163,.009,gap(u,v),0,Math.atan2(v.x-u.x,v.z-u.z))
  }
  m.box(paving,1116.991,.106,-135.67,5.28,.194,8.272)
  m.box(paving,1117.204,.107,-124.387,10.951,.191,2.67)
  for(let j=0;j<2;j++){
    m.box(ochre,1104.267,.099,-131.879+j*.191,21.213,.011,.08)
    m.box(ochre,1104.267,.099,-126.12-j*.191,21.213,.011,.08)
  }
  m.finish(root,'Lockhart · Hennessy islands')
}

function crossings(root:T.Group){
  const lamps:{i:number,red:T.Group,green:T.Group}[]=[]
  for(const [i,[a,b]] of lockCrossings.entries()){
    const on=controlled(i),l=gap(a,b),yaw=Math.atan2(a.z-b.z,b.x-a.x)
    const m=new Module(),p={x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw}
    // Jaffe Road reuses the existing podium floor at Percival Street.
    if(i!==0)m.box(i===2?'#605e5d':'#686567',0,.048,0,l+.28,.12,3.586)
    for(const s of sides){
      if(on){
        const n=Math.ceil(l/.756)
        for(let j=1;j<n;j++)m.box('#f1c352',j*l/n-l/2,.12,s*.977,.316,.017,.75)
        const q=local(p,s*l/2,i===8?-2.146:2.146*s)
        const frame={...q,yaw:yaw-s*pi/2},pole=new Module()
        pole.pipe(iron,0,1.786,0,.132,3.181)
        pole.box('#242d32',0,2.753,.082,.538,1.073,.373)
        pole.box('#2c3131',0,3.282,.253,.582,.068,.628)
        pole.box(ochre,0,1.246,.103,.19,.269,.214)
        pole.box('#333637',0,1.247,.219,.126,.17,.034)
        finish(pole,root,'push button '+i,frame)
        const light=(green:boolean)=>{
          const k=new Module(),h=green?2.524:2.99,col=green?'!#45fd92':'!#ff573b'
          k.box(col,0,h+.121,.279,.081,.075,.026)
          k.box(col,0,h,.279,.094,.128,.026)
          for(const d of sides)k.box(col,d*(green?.068:.032),h-.111,.279,.045,.148,.021,0,0,green?d*.526:0)
          return finish(k,root,'signal '+i,frame)
        }
        lamps.push({i,green:light(true),red:light(false)})
      }else if(i!==0&&i!==2){
        for(let j=-2;j<=2;j++)m.box(cream,s*(l/2-1.19),.119,j*.582,.225,.019,.311)
      }
    }
    if(i>0&&i!==8){
      const x=i===10?l*.5+.16:-l*.5-.51,z=i===1?-2.31:i===2?2.316:i<7?-2.334:i===7?-2.583:i===10?3.317:2.266
      m.pipe(iron,x,1.921,z,.094,3.42)
      const angle=i===2?-pi/2:i===7?-.38:i===9?.06:i===10?-1.26:.035
      m.box('#665e54',x,3.432,z,2.81,.835,.107,0,angle)
      m.panel(print(label(lockRoads[i],roads[i],'#25262b','#e6dbc7',448),'#c3bfba'),x+Math.sin(angle)*.067,3.432,z+Math.cos(angle)*.067,2.722,.764,0,angle)
    }
    finish(m,root,'crossing '+i,p)
  }
  return (t:number)=>{
    for(const {i,red,green} of lamps){
      green.visible=lockGreen(i,t)
      red.visible=!green.visible
    }
  }
}

export function lockhartStreet(top:T.Group,art:Art){
  const root=new T.Group()
  root.name='Lockhart Road'
  top.add(root)
  avenue(root,art)
  hennessy(root,art)
  const canal=lockhartCanal(root,art),lights=crossings(root),corner=lockhartJunction(root,art)
  const cars=Array.from({length:5},(_,i)=>{
    const m=new Module()
    car(m,{x:0,z:0,yaw:0},.113,i)
    if(i===0){
      m.box('#d5d5c9',0,1.487,0,2.743,.136,1.62)
      m.box('!#ffd99e',.382,1.662,0,.536,.176,.34)
    }
    return m.finish(root,'Lockhart · traffic')
  })
  return (g:Game,eye?:T.Vector3)=>{
    const {x,z}=g.p
    root.visible=x>892&&x<1244&&z< -58&&z> -560&&!g.rail
    if(!root.visible)return
    corner(g)
    lights(g.clock)
    canal(g.p,g.clock,eye)
    for(const [i,o] of cars.entries()){
      const p=lockCar(i,g.clock)
      o.position.set(p.x,roadLevel(p.z)-.10,p.z)
      o.rotation.y=p.yaw
      o.visible=gap(p,g.p)<86
    }
  }
}
