import * as T from 'three'
import { Module, paint, print, seeded } from './art'
import { wireHeight } from './wanTramCar'
import { trackOffset, wanAtOffset, wanRailX, type TramStop } from './wanTramLayout'
import { islandEdge, islandLane } from './tramIsland'

const pi=Math.PI,sides=[-1,1]
const dark='#22313a',metal='#52606a',zinc='#bec6bc',cream='#eee7d6',yellow='#f3c038'
const halfGauge=.5335, green='#007552'
const bulb=new T.SphereGeometry(.5,8,5)
type Surface=string|T.Material
function bar(m:Module,s:Surface,a:number[],b:number[],w:number,h=w) {
  const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z
  m.box(s,x+dx/2,y+dy/2,z+dz/2,Math.hypot(dx,dy,dz)+.005,h,w,0,
    Math.atan2(-dz,dx),Math.atan2(dy,Math.hypot(dx,dz)))
}

// Each embedded rail has a bright head, a darker flange channel and a lip.
// Strips share vertices across the tangent changes and end flush at the cut.
function grooves(m:Module,z0:number,z1:number) {
  const points:number[]=[], colors:number[]=[]
  function rail(a:number,b:number,from:number,to:number,side:number) {
    const tone=(s:string)=>new T.Color(s).toArray()
    const bands:[number,number,number,number[]][]=[
      [-.106,.106,.009,tone('#252932')],[-.079,-.006,.026,tone('#c2bcb4')],
      [.005,.039,.016,tone('#151a23')],[.045,.063,.022,tone('#787d82')],
    ]
    const count=Math.ceil((b-a)/1.2)
    function xyz(i:number,d:number,y:number) {
      const t=i/count,z=a+(b-a)*t
      return [wanAtOffset(z,from+t*(to-from)+d*side),y,z]
    }
    for(let i=0;i<count;i++)for(const [left,right,y,c] of bands) {
      const x=side>0?left:right, w=side>0?right:left
      const A=xyz(i,x,y),B=xyz(i+1,x,y),C=xyz(i+1,w,y),D=xyz(i,w,y)
      points.push(...A,...B,...C,...A,...C,...D)
      for(let j=0;j<6;j++)colors.push(...c)
    }
  }
  for(const d of sides)for(const s of sides){
    const offset=d*trackOffset+s*halfGauge
    rail(z0,z1,offset,offset,-s)
  }
  // 242379509, the unpowered crossover near the Hennessy Road junction.
  if(z0<=97.33&&z1>97.33)for(const d of sides)
    rail(97.33,102.58,-trackOffset+d*halfGauge,trackOffset+d*halfGauge,-d)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}))
  mesh.receiveShadow=true
  m.root.add(mesh)
}

function gantry(m:Module,z:number) {
  const offset=z===44.28?5.29:4.406
  const pole=(s:number)=>wanAtOffset(z,offset*s)
  for(const s of sides) {
    const x=pole(s)
    m.pipe(metal,x,3.651,z,.153,7.298)
    m.pipe(dark,x,.736,z,.218,1.462)
    for(const y of [.101,.253,1.441,6.748,7.046])m.pipe(dark,x,y,z,.286,.091)
    for(const y of [.723,1.087])m.pipe(yellow,x,y,z,.224,.152)
    m.pipe(metal,x,.118,z,.418,.217)
    m.add(bulb,dark,x,7.311,z,.178,.172,.178)
    const clip=wanAtOffset(z,s*trackOffset)
    bar(m,dark,[x,7.048,z],[clip,6.624,z],.028)
    bar(m,metal,[x,6.731,z],[clip,6.624,z],.016)
    m.pipe(dark,clip,6.42,z,.053,.489)
    for(let i=0;i<4;i++)m.pipe(i===0?metal:'#6c4935',clip,6.494-i*.055,z,.143,.036)
    m.box('#504034',clip,wireHeight+.061,z,.106,.103,.267)
    m.box(dark,clip,wireHeight+.023,z,.097,.044,.574)
  }
  const span=wanAtOffset(z,trackOffset)-wanAtOffset(z,-trackOffset)
  m.box(dark,wanRailX(z),6.624,z,span,.03,.03)
}
const posts=[-165,-142,-110.54,-99.28,-78,-57,-41.8,-6.3,16,44.28,62.6,71,86,104]
export function permanentWay(scene:T.Group) {
  const groups:T.Group[]=[]
  const catenary=new T.MeshLambertMaterial({color:'#212736',transparent:true,opacity:.76})
  for(let z0=-174;z0<110;z0+=31) {
    const z1=Math.min(z0+31,110),m=new Module()
    grooves(m,z0,z1)
    for(const z of posts)if(z>=z0&&z<z1){
      const support=new Module()
      gantry(support,z)
      groups.push(support.finish(scene,'Tram · gantry '+z))
    }
    const steps=Math.ceil((z1-z0)/1.42)
    for(let i=0;i<steps;i++){
      const a=z0+(z1-z0)*i/steps,b=z0+(z1-z0)*(i+1)/steps
      for(const s of sides){
        const wire=(z:number)=>[wanAtOffset(z,s*trackOffset),wireHeight,z]
        bar(m,catenary,wire(a),wire(b),.034)
      }
    }
    groups.push(m.finish(scene,'Tram · tracks '+z0))
  }
  return groups
}

// Layout from the photographed 45E sign. White top panel, green lower
// register and a small redrawn double-deck pictogram, independent of banners.
function marker(stop:TramStop) {
  const {id,name,en,dir}=stop
  return print(paint(288,296,c=>{
    c.fillStyle='#10151a';c.fillRect(0,0,288,296)
    c.fillStyle='#fffef9';c.fillRect(6,6,276,284)
    c.fillStyle='#131822';c.textBaseline='middle'
    c.font='700 38px "PingFang HK",sans-serif';c.fillText(name,18,39,252)
    c.font='bold 25px sans-serif';c.fillText(en,19,80,251)
    c.fillStyle=green;c.fillRect(6,107,276,183)
    c.fillStyle='#fffef9';c.font='bold 43px sans-serif';c.fillText(id,17,141,96)
    c.font='bold 23px "PingFang HK",sans-serif';c.fillText(dir<0?'東行':'西行',16,244)
    c.font='bold 16px sans-serif';c.fillText(dir<0?'Eastbound':'Westbound',16,269)
    c.beginPath();c.arc(194,197,76,0,pi*2);c.fill()
    c.fillStyle=green;c.fillRect(164,147,60,99);c.fillRect(178,140,32,9)
    c.fillRect(171,244,46,31)
    for(let i=0;i<=24;i++)c.fillRect(193-Math.round(i*.33),144-i,4,2)
    c.fillStyle='#fffef9'
    for(let i=0;i<3;i++)for(const y of [157,198])c.fillRect(169+17*i,y,14,19)
    c.fillRect(183,184,22,7)
    c.beginPath();c.arc(194,232,5,0,pi*2);c.fill()
  }))
}

function fascia(stop:TramStop){
  return print(paint(512,96,c=>{
    c.fillStyle=green;c.fillRect(0,0,512,96)
    c.fillStyle='#fdfdf7';c.font='bold 58px sans-serif';c.fillText(stop.id,14,68,132)
    c.fillRect(157,12,2,72)
    c.font='bold 48px "PingFang HK",sans-serif';c.fillText(stop.name,184,51,308)
    c.font='bold 28px sans-serif';c.fillText(stop.en,186,84,313)
  }))
}

// Original noncommercial lightbox paintings. Stylised city, fruit and sea.
function lightbox(i:number) {
  const r=seeded(119+i)
  return print(paint(256,160,c=>{
    const rect=(x:number,y:number,w:number,h:number,ink:string)=>{
      c.fillStyle=ink;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
    }
    const disk=(x:number,y:number,b:number,ink:string)=>{
      c.fillStyle=ink;c.beginPath();c.arc(x,y,b,0,pi*2);c.fill()
    }
    if(i===0){
      rect(0,0,256,160,'#d98064');disk(82,68,44,'#ffe6a8')
      for(let j=0;j<3;j++)for(let x=-8;x<256;x+=8){
        const h=20+r()*35+(j===0?32:0)+Math.sin(x*.02+j)*17
        rect(x,130-h,8+r()*17,h,['#9a505d','#583756','#282e48'][j])
        if(j===0||r()<.41)continue
        for(let y=134-h;y<124;y+=6)if(r()<.5)rect(x+3,y,4,2,'#ffbf6e')
      }
      rect(0,130,256,30,'#544b69')
      for(let j=0;j<69;j++)rect(r()*256,131+27*r(),r()*18,2,j%3?'#df8065':'#f4b26e')
    }else if(i===1){
      rect(0,0,256,160,'#efd8a7')
      for(let j=0;j<22;j++){
        const x=r()*256,y=r()*160
        disk(x,y,20+r()*25,'#48755d')
        disk(x+13,y+23,27,'#ad402d');disk(x+17,y+19,25,'#ee8538');disk(x+20,y+5,5,'#fbd464')
      }
    }else{
      rect(0,0,256,160,'#48abbb')
      disk(176,63,38,'#f6d69b')
      for(let j=0;j<4;j++)for(let x=0;x<256;x++)
        rect(x,87+j*18+Math.sin(.084*x+j)*7,1,101,['#197583','#6acdc7','#2f8e9a','#235b78'][j])
      for(let j=0;j<4;j++){
        const x=41+r()*82,y=17+r()*47
        for(let k=-13;k<=13;k++)rect(x+k,y-8*Math.sin(Math.abs(k)*.174),1,4,cream)
      }
    }
  }))
}

function refuge(m:Module,stop:TramStop) {
  const {rear,front}=stop, u=(front-rear)/2, w=front+rear
  const bare=stop.id==='58W',back=stop.id==='41E'||stop.id==='45E'
  const width=-1.1645-islandEdge,centre=islandEdge+width/2
  m.box('#7d7972',u,.108,centre,w,.211,width)
  m.box('#b3afa3',u,.21,centre,w-.038,.02,width-.004)
  for(let x=-rear+.62;x<front-.12;x+=.674)
    m.box('#86867c',x,.221,centre,.017,.004,width-.04)
  for(const v of [-1.672,-2.163,-2.653,-3.144])m.box('#86867c',u,.221,v,w-.06,.004,.015)
  m.box('#cfc8b7',u,.149,-1.181,w,.142,.152)
  m.box(yellow,u,.226,-1.315,w-.112,.011,.089)
  m.box(yellow,u,.226,-1.439,w-.112,.011,.048)

  // Leave the pedestrian entrance at the end facing the crossing. At
  // Swatow there is a kerbside boarding area instead of a fifth crossing.
  const lo=-rear+(back?1.47:.5),hi=front-(back?.5:bare?2.26:1.47)
  const n=Math.ceil((hi-lo)/1.42),rail=islandEdge+.092
  for(let i=0;i<=n;i++){
    const x=lo+(hi-lo)*i/n
    m.pipe(metal,x,.763,rail,.054,1.092)
    m.box(dark,x,.258,rail,.206,.076,.139)
    if(i===0||i===n)for(const y of [.711,1.154])m.pipe(yellow,x,y,rail,.062,.148)
  }
  for(const y of [.56,.906,1.289])m.pipe(metal,(lo+hi)/2,y,rail,.051,hi-lo,0,pi/2)
  if(bare){
    const apron=(islandEdge-5.37)/2
    m.box('#91887b',0,.108,apron,11,.211,5.37+islandEdge)
    m.box('#b4a99a',0,.21,apron,10.98,.02,5.37+islandEdge)
    for(let i=-8;i<=8;i++)m.box('#847d74',i*.634,.221,apron,.015,.005,5.34+islandEdge)
    m.box('#d2b374',4.624,.224,-4.036,.429,.009,2.502)
    for(const k of [-1,0,1])m.box('#967751',4.624+.117*k,.231,-4.036,.037,.007,2.502)
  }else{
    const edge=back?-rear:front,d=back?1:-1
    m.box('#efd8ae',edge+d*.069,.225,islandLane,.106,.011,1.484)
    m.box('#c69f50',edge+d*.362,.225,islandLane,.395,.011,1.294)
    for(let j=-4;j<=4;j++)m.box('#966c38',edge+d*.362,.232,islandLane+.144*j,.253,.008,.034)
  }

  const x=-rear+(stop.id==='41E'?.657:.326),v=back?-1.526:-2.287
  m.pipe('#44444a',x,.289,v,.446,.146)
  m.pipe(yellow,x,.697,v,.297,.761)
  for(const y of [.453,.811])m.pipe(cream,x,y,v,.307,.12)
  m.pipe(cream,x,1.176,v,.495,.177,0,pi/2)
  m.pipe('!#235ba5',x-.1,1.176,v,.448,.036,0,pi/2)
  m.box('!#fff3cd',x-.123,1.176,v,.014,.307,.047,-.78)
  m.box('!#fff3cd',x-.123,1.091,v-.036,.014,.055,.192)
  m.box('!#fff3cd',x-.123,1.152,v-.107,.014,.16,.064)
  if(stop.id==='56W'){
    const x=-rear+.956,v=-2.968
    m.pipe(metal,x,.474,v,.398,.516)
    m.pipe('#e68a32',x,.793,v,.411,.581)
    m.add(bulb,'#e59039',x,1.053,v,.419,.32,.419)
    m.box(dark,x,1.051,v+.178,.233,.116,.036)
  }
}

function canopy(m:Module,s:TramStop,lights:T.Material,posters:T.Material[]) {
  const w=s.id==='45E'?8.749:Math.min(s.front+s.rear-2.317,10.038),u=(s.front-s.rear)/2
  const span=(w-.742)/3,v=-2.213
  m.box(metal,u,2.852,v,w,.092,1.899)
  m.box('#d6d6ca',u,2.924,v,w+.037,.078,1.917)
  for(let i=0;i<10;i++)m.box(zinc,u,2.971,v+(i-4.5)*.192,w,.025,.043)
  for(const d of sides) {
    m.box(cream,u,2.89,v+d*.962,w,.177,.059)
    m.box(metal,u,2.953,v+d*.985,w,.022,.025)
    m.box(zinc,u+d*.5*w,2.881,v,.062,.193,1.983)
  }
  for(let i=0;i<=3;i++) {
    const x=u+(i-1.5)*span
    m.box(dark,x,1.523,-2.933,.102,2.648,.147)
    m.box(metal,x,.327,-2.933,.224,.212,.237)
    m.box(dark,x,2.752,v,.109,.123,1.881)
    m.box(metal,x,2.586,-2.507,.085,.084,.885,-.394)
    if(i===3)continue
    const a=x+span/2
    if(s.dir<0)m.box(lights,a,2.797,-1.631,span-.432,.031,.102)
    if(i!==1 && s.id!=='45E')continue
    m.box(dark,a,1.522,-2.963,span-.146,1.687,.126)
    const art=posters[s.id==='45E'?i:s.id==='56W'?1:s.id==='43E'?2:0]
    for(const d of sides)
      m.panel(art,a,1.522,-2.963+d*.068,span-.281,1.532,0,d>0?0:pi)
  }
  return {x:u-w*.5+.419,y:2.979}
}

export function platforms(scene:T.Group,stops:TramStop[],lights:T.Material) {
  const posters=[0,1,2].map(lightbox)
  return stops.flatMap(s=>{
    const m=new Module(),platform=new Module()
    refuge(platform,s)
    // 58W had no back panel or canopy in the 2023 site evidence.
    const bare=s.id==='58W'
    const {x,y}=bare?{x:-1.632,y:2.662}:canopy(m,s,lights,posters)
    const board=marker(s),strip=fascia(s),v=bare?-2.953:-2.146
    if(bare){
      m.pipe(dark,x,1.746,v,.096,3.021)
      m.pipe(metal,x+2.341,1.421,v,.068,2.402)
    }else for(const d of sides) {
      m.box(metal,x,y+.016,v+d*.289,.228,.033,.174)
      m.box(dark,x,y+.143,v+d*.289,.047,.284,.051)
    }
    m.box(dark,x,y+.669,v,.072,1.018,.991)
    for(const d of sides)m.panel(board,x+.041*d,y+.669,v,.982,1.009,0,d*pi/2)
    // The fascia has its own pair of uprights. Cutting away a wide roof
    // shouldn't remove the name while the player is waiting at either door.
    const sign=bare?m:new Module()
    const sx=bare?x+1.251:(s.front-s.rear)/2,sy=bare?2.507:2.563,sv=bare?v:-3.093
    if(!bare)for(const d of sides)sign.pipe(metal,sx+d*.986,1.291,sv,.054,2.153)
    sign.box(dark,sx,sy,sv,2.348,.461,.096)
    for(const d of sides)sign.panel(strip,sx,sy,sv+d*.053,2.311,.429,0,d>0?0:pi)
    // Expand only the outer side. Queuing passengers keep their distance to
    // the car doors and a second aisle passes behind them under the shelter.
    const shift=islandEdge+3.22
    const finish=(part:Module,name:string)=>part.finish(scene,'Tram · island canopy '+name+s.id,
      s.x+shift*Math.sin(s.yaw),s.z+shift*Math.cos(s.yaw),s.yaw)
    const groups=[platform.finish(scene,'Tram · island '+s.id,s.x,s.z,s.yaw),finish(m,'')]
    if(!bare)groups.push(finish(sign,'sign '))
    return groups
  })
}
