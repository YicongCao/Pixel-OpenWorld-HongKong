import * as T from 'three'
import { Module, seeded } from './art'
import { dropoff, link, path2, routeGrade, upper, type UV } from './hzmbLayout'
import { bar, blue, edge, half, ink, ivory, lamp, night, pale, placard, sides,
  sign, steel, yellow, type Paint, type PortKit, type XYZ } from './hzmbKit'
import type { Pose } from './road'

type Trace=ReturnType<typeof path2>
const pathPoint=(p:Pose,y:number):XYZ=>[p.x,y,p.z]
const concrete='#b5b5ae',kerb='#858e91',asphalt='#4c5056',tile='#b8b4a8'
const mark='#e3dfcc',smoke='#75828a'

function rim(q:Trace,a:number,b:number,v:number,y:number,w:number,h:number,color:Paint,m:Module,steps=4){
  const n=Math.max(1,Math.ceil((b-a)/steps))
  for(let i=0;i<n;i++){
    const x=q.at(a+(b-a)*i/n,v),z=q.at(a+(b-a)*(i+1)/n,v)
    bar(m,color,pathPoint(x,y),pathPoint(z,y),w,h)
  }
}

// A ribbon with separate soffit, edge and running-surface normals keeps the
// concrete continuous around the two tight bends of the viaduct.
function slab(m:Module,q:Trace,a:number,b:number,left:number,right:number,
  level:(x:number)=>number,thickness:number,tone:string,side:string,step=2.45){
  const points:number[]=[],tri:number[]=[],rgb:number[]=[]
  const top=new T.Color(tone),outside=new T.Color(side),bottom=outside.clone().multiplyScalar(.742)
  function face(l:XYZ,r:XYZ,x:XYZ,y:XYZ,c:T.Color){
    const i=points.length/3
    points.push(...l,...r,...x,...y)
    for(let j=0;j<4;j++)rgb.push(c.r,c.g,c.b)
    tri.push(i,i+1,i+2,i+2,i+1,i+3)
  }
  function sample(s:number){
    const y=level(q.at(s).x)
    const l=q.at(s,left),r=q.at(s,right)
    return [pathPoint(l,y),pathPoint(r,y),pathPoint(l,y-thickness),pathPoint(r,y-thickness)]
  }
  const n=Math.max(2,Math.ceil((b-a)/step))
  let [l,r,bl,br]=sample(a)
  for(let i=1;i<=n;i++){
    const [x,y,u,v]=sample(a+(b-a)*i/n)
    face(l,r,x,y,top)
    face(r,br,y,v,outside)
    face(bl,l,u,x,outside)
    face(br,bl,v,u,bottom)
    l=x;r=y;bl=u;br=v
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(tri);g.computeVertexNormals()
  m.add(g,deck,0,0,0,1,1,1)
}
const deck=new T.MeshLambertMaterial({vertexColors:true})

function column(m:Module,p:Pose,y:number,width:number,level=0){
  const height=y-level
  m.box(kerb,p.x,level+.324,p.z,2.284,.78,width*.376,0,p.yaw)
  m.box('#aeaea6',p.x,level+height*.5,p.z,1.807,height,width*.256,0,p.yaw)
  m.box('#8b9393',p.x,y-.211,p.z,2.19,.456,width*.811,0,p.yaw)
  m.box(concrete,p.x,y-.464,p.z,2.22,.418,width*.711,0,p.yaw)
  m.box(concrete,p.x,y-.792,p.z,2.193,.271,width*.518,0,p.yaw)
  for(const s of sides){
    const x=p.x+Math.sin(p.yaw)*s*width*.275,z=p.z+Math.cos(p.yaw)*s*width*.275
    m.box(ink,x,y+.049,z,.82,.206,.518,0,p.yaw)
  }
}

function standard(m:Module,p:Pose,y:number,s:number){
  const {x,z,yaw}=p
  const u=Math.sin(yaw)*s,v=Math.cos(yaw)*s
  m.pipe(steel,x,y+2.572,z,.128,5.151)
  m.pipe(pale,x,y+.436,z,.211,.897)
  bar(m,ivory,[x,y+5.094,z],[x+.752*u,y+5.307,z+.752*v],.091)
  m.box(steel,x+u,y+5.353,z+v,.254,.146,.762,0,yaw)
  m.box(lamp,x+u,y+5.285,z+v,.24,.048,.672,0,yaw)
}

function shunFai(k:PortKit){
  const q=dropoff
  const start=16.31
  const n=Math.ceil(q.total/17.86)
  for(let i=0;i<n;i++){
    const a=q.total*i/n,b=q.total*(i+1)/n
    const m=new Module()
    slab(m,q,a,b,-4.243,4.255,()=>upper,.486,asphalt,concrete)
    for(const s of sides){
      rim(q,a,b,2.514*s,upper-.654,1.567,.548,'#898f90',m,2.714)
      rim(q,a,b,4.218*s,upper+.264,.285,.601,concrete,m,2.71)
      rim(q,a,b,4.218*s,upper+.716,.08,.054,edge,m)
      rim(q,a,b,3.711*s,upper+.019,.111,.021,mark,m)
      for(let j=0;j<5;j++){
        const p=q.at(a+(b-a)*j/5,4.218*s)
        m.box(steel,p.x,upper+.597,p.z,.057,.262,.061)
      }
    }
    for(let j=0;j<3;j++)rim(q,a+(b-a)*j/3,a+(b-a)*(j+.47)/3,0,upper+.019,.124,.023,mark,m)
    const p=q.at(a)
    if(Math.abs(p.z)>54&&i%2===0)standard(m,q.at(a,-4.152),upper,1)
    k.place(m,'Shun Fai Road deck '+i,413,'overhead')
  }
  // The east end passes above the A21. The forward and return lanes pass
  // through one clear span. No pier is placed inside that span.
  const axis=(x:number,z:number,yaw=0)=>({x,z,yaw})
  const supports=[
    axis(-34.21,-70.44),axis(-12.33,-70.17),
    axis(11.838,-69.98),axis(31.44,-60.062,-1.176),axis(33.51,-41.92,-half),
    axis(33.51,-21.761,-half),axis(33.51,-12.18,-half),axis(33.51,25.93,-half),
    axis(33.5,42.21,-half),axis(23.924,54.337,-2.671),axis(3.895,55.12),
    axis(-14.378,54.98),axis(-34.546,56.19),axis(-63.681,38.491,-half),
    axis(-63.707,15.104,-half),axis(-63.71,-6.16,-half),axis(-63.737,-28.954,-half),
    axis(-63.676,-47.654,-half),
  ]
  for(const [i,p] of supports.entries()){
    const m=new Module()
    column(m,p,upper-1.197,8.27,-.231)
    k.place(m,'elevated deck pier '+i,326)
  }
  const arrow=sign('出境大堂','Departures',blue)
  const gantry=new Module(),p=q.at(start)
  const x=p.x,z=p.z
  for(const s of sides)gantry.box(steel,x,upper+2.607,z+s*4.212,.156,5.293,.164)
  gantry.box(steel,x,upper+5.186,z,.189,.311,8.489)
  placard(gantry,arrow,x-.19,upper+5.216,z,5.329,1.459,-half,night)
  k.place(gantry,'drop-off signs',176)
  const joint=new Module()
  const b=path2([[33.55,-67.927],[39.45,-57.528],[40,-48.53],[39.952,39.42],
    [39.636,49.5],[38.027,54.07],[33.94,56.272],[28.19,56.364],[22.268,55.73]])
  slab(joint,b,0,b.total,-3.254,3.418,()=>upper+.028,.736,'#5e6465',concrete)
  rim(b,0,b.total,-3.112,upper+.221,.225,.458,edge,joint)
  k.place(joint,'departures parallel apron',318,'overhead')
}

function upperDropoff(k:PortKit){
  const departure=sign('出境','Departures',blue)
  for(let i=0;i<4;i++){
    const z=-45.8+i*20.56
    const m=new Module()
    m.box('#9b9e98',46.67,upper-.263,z+10.26,7.162,.463,20.546)
    m.box(tile,46.613,upper-.016,z+10.26,7.233,.148,20.526)
    m.box(ink,46.629,upper-.654,z+10.26,5.196,.375,20.56)
    for(let j=0;j<15;j++)m.box('#817e70',46.66,upper+.068,z+j*1.364,7.253,.028,.031)
    m.box(yellow,43.403,upper+.073,z+10.26,.123,.044,20.475)
    m.box(edge,43.207,upper+.484,z+10.26,.137,.091,20.553)
    for(let j=0;j<7;j++)m.box(steel,43.207,upper+.445,z+j*2.89,.067,.794,.071)
    const door=[-34.78,-17.28,.856,21.291][i]
    m.box(ivory,50.734,upper-.068,door,2.557,.286,5.637)
    m.box(stoneBand,46.666,upper+.081,door,6.97,.036,.476)
    for(const s of sides) {
      m.box(steel,50.073,upper+.681,door+s*3.331,.057,1.197,.058)
      m.box(edge,50.073,upper+1.215,door+s*3.891,.083,.081,1.167)
    }
    const signpost=43.852
    m.box(steel,signpost,upper+1.741,door,.141,3.231,.139)
    placard(m,departure,signpost,upper+3.447,door,3.064,.852,-half,steel)
    k.place(m,'upper drop-off forecourt '+i,208)
  }
}
const stoneBand='#d4b65b'

export function portRoads(k:PortKit){
  shunFai(k)
  upperDropoff(k)
  airportApproach(k)
  openRoads(k)
}


// The Hong Kong Link Road crosses the airport-side approach before dividing
// into the inspection lanes north of the terminal. Its western viaduct is
// the bridge visible from this location, not a replica of the offshore towers.
function airportApproach(k:PortKit){
  const r=seeded(481),q=link
  const count=Math.ceil(q.total/56)
  const decks=Array.from({length:count},()=>new Module())
  const deckAt=(d:number)=>decks[Math.min(count-1,Math.floor(count*d/q.total))]
  for(const s of sides){
    for(const [i,m] of decks.entries()){
      const from=q.total*i/count,to=q.total*(i+1)/count
      slab(m,q,from,to,-3.236+s*3.778,3.236+s*3.778,routeGrade,.852,asphalt,concrete,5.3)
    }
    for(let j=0;j<q.total-3;j+=5.8){
      const a=q.at(j,3.778*s),b=q.at(j+2.758,3.778*s)
      bar(deckAt(j),mark,pathPoint(a,routeGrade(a.x)+.027),pathPoint(b,routeGrade(b.x)+.027),.079,.041)
    }
    for(let j=0;j<q.total;j+=5.2){
      const a=q.at(j,6.919*s),b=q.at(Math.min(q.total,j+5.214),6.919*s)
      bar(deckAt(j),concrete,pathPoint(a,routeGrade(a.x)+.237),pathPoint(b,routeGrade(b.x)+.237),.183,.539)
    }
    for(let j=7.408;j<q.total;j+=23.9){
      const bearing=j>147&&j<156?142.5:j>171&&j<181?184.9:j
      const p=q.at(bearing,3.78*s)
      column(deckAt(j),p,routeGrade(p.x)-1.021,6.118,-4.15)
      if(s===1&&r()>.17)standard(deckAt(j),q.at(j,.39),routeGrade(q.at(j).x),1)
    }
  }
  decks.forEach((m,i)=>k.place(m,'Hong Kong Link Road viaducts '+i,678,'overhead'))
  const west=path2([[-484.11,-415.76],[-457.34,-417.22],[-430.486,-415.445],
    [-412.13,-410.921],[-391.293,-403.172],[-347.848,-389.04],[-325.162,-378.717],
    [-309.229,-368.531],[-291.05,-352.143],[-277.516,-337.627],[-259.825,-300.663],[-241,-267]])
  const grade=(u:number)=>12.48*Math.min(1,Math.max(0,(u+481)/218))
  for(let i=0;i<4;i++){
    const m=new Module(),a=west.total*i/4,b=west.total*(i+1)/4
    for(const s of sides){
      slab(m,west,a,b,3.778*s-3.236,3.778*s+3.236,grade,.852,asphalt,concrete,6)
      for(let j=0;j<12;j++){
        const f=a+(b-a)*j/12,to=a+(b-a)*(j+1)/12
        const p=west.at(f,6.919*s),q=west.at(to,6.919*s)
        bar(m,concrete,pathPoint(p,grade(p.x)+.237),pathPoint(q,grade(q.x)+.237),.183,.539)
        if(j%4===2){
          const bearing=west.at(f,3.778*s)
          column(m,bearing,grade(bearing.x)-1.021,6.118,-4.15)
        }
      }
    }
    k.place(m,'airport-side bridge landing '+i,548,'overhead')
  }
  const south=new Module()
  // The pedestrian connection and transit link in layer 2 are kept above
  // the local road system with independent bearings and supports.
  const sky=path2([[-108.9,-393.3],[-101.13,-362.05],[-78.24,-362.29],[-71.74,-361.76],[-70.57,-357.85],[-53.99,-147.7],
    [-48.31,-108.12],[-39.76,-91.57],[-32.48,-86.32],[-22.98,-84.21],[52.77,-84.21],[72.367,-86.346]])
  slab(south,sky,0,sky.total,-3.25,3.25,()=>13.791,.917,'#697579','#a9b4b9')
  rim(sky,0,sky.total,0,14.332,6.202,.826,'#acc8cb',south,5.2)
  rim(sky,0,sky.total,0,16.914,6.483,.214,ivory,south,5.22)
  for(const s of sides){
    rim(sky,0,sky.total,s*3.032,15.773,.117,2.12,'#618697',south,5.22)
    rim(sky,0,sky.total,s*3.162,15.219,.161,.088,edge,south,5.22)
  }
  rim(sky,0,sky.total,0,14.887,6.33,.237,ivory,south,5.2)
  for(let i=9.55;i<sky.total;i+=24.784) {
    const p=sky.at(i)
    if(Math.abs(p.z+124)>15)column(south,p,12.718,6.28,-4.25)
    for(const s of sides){
      const q=sky.at(i,s*3.041)
      south.box(steel,q.x,15.252,q.z,.206,3.275,.208)
    }
  }
  k.place(south,'airport-side elevated connection',586)
  const block=new Module()
  block.box('#596e7b',71.415,10.31,-77.01,29.024,16.425,22.971)
  block.box('#475869',71.244,12.237,-64.094,18.323,11.154,4.263)
  block.box(ivory,71.483,18.468,-77.113,30.416,.765,24.124)
  block.box(concrete,71.554,4.313,-77.126,29.618,1.973,23.714)
  for(const s of sides){
    const z=-77.01+11.534*s
    for(let j=0;j<3;j++){
      block.box('#37576a',71.488,7.193+j*4.111,z,29.225,2.972,.217)
      block.box(edge,71.488,8.331+j*4.111,z+.09*s,29.815,.172,.814)
    }
    for(let j=-4;j<=4;j++){
      const x=71.463+j*3.27
      block.box(edge,x,11.366,z+.122*s,.146,13.702,.292)
      if(j%3===0)block.box(concrete,x,2.093,z-s*2.142,1.133,4.649,1.232)
    }
  }
  k.place(block,'Airportcity Link port-side annex',514)
}

function openRoads(k:PortKit){
  // Ancillary streets and inspection queues remain on their own levels.
  // The A21 carriageway, its kerb and the platform belong to the service.
  const m=new Module()
  const lines:[UV[],number][]=[
    [[[61.334,-64.117],[67.105,-83.718],[86.776,-91.386],[200.481,-90.518],
      [228.906,-87.217],[258.915,-71.046],[274.108,-37.22],[275.283,54.31],[268.992,101.95],
      [245.118,121.431],[210.196,131.07],[102.348,130.716]],6.203],
    [[[102.02,130.76],[54.11,135.716],[-8.129,148.34],[-51.057,160.084],
      [-18.438,175.451],[45.9,203.965],[94.735,205.39],[235.916,205.164],
      [266.442,189.758],[282.171,152.822],[291.88,73.631],[297.065,-1.619],[299.751,-76.745],
      [288.331,-103.684],[266.017,-118.419],[227.74,-129.036],[154.62,-127.955]],5.947],
    [[[-66.274,156.326],[-43.22,248.018],[-49.828,311.471],[96.921,262.234],[177.341,341.622],
      [256.112,310.926],[278.092,307.74],[292.294,70.325]],7.608],
    [[[-19.673,68.174],[-12.145,115.748],[27.056,111.962],[64.138,93.821],[96.551,90.203],
      [164.121,93.114],[213.164,92.021]],3.465],
  ]
  for(const [points,w] of lines){
    const q=path2(points)
    slab(m,q,0,q.total,-w,w,()=>-.069,.159,asphalt,kerb,5.674)
    for(const s of sides)rim(q,0,q.total,(w-.269)*s,-.056,.059,.022,smoke,m,6.71)
    for(let j=0;j<q.total-3;j+=6.428){
      const p=q.at(j)
      m.box(mark,p.x,-.047,p.z,3.63,.022,.097,0,p.yaw)
      if(j%26<6.54)standard(m,q.at(j,w+.315),-.063,-1)
    }
  }
  k.place(m,'inspection queues and perimeter ring',614,'never')
}
