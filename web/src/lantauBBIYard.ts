import * as T from 'three'
import { Module, paint, print, seeded } from './art'
import { bbiEast, bbiWest } from './lantauBBILayout'
import { bar, cream, darkTeal, face, glaze, gold, half, ink, iron, pearl, plate,
  rail, red, shell, sides, silver, steel, sun, teal, tube, type BbiKit } from './lantauBBIKit'
import type { Pose } from './road'

const leaf=new T.IcosahedronGeometry(.5,0),rock=new T.DodecahedronGeometry(.5,0)
const greens=['#567147','#395744','#667f4d','#819252','#526b48','#4e7150']
const stones=['#686962','#827a6f','#706e68','#877f77','#966f58','#77685f','#6c6657']
const concrete='#aaa69a',asphalt='#626364'
const bevel=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})

function tree(m:Module,x:number,z:number,seed:number,y=0){
  const r=seeded(seed)
  const height=2.364+r()*3.27
  m.pipe('#604f48',x,y+height*.486,z,.184,height+.274)
  for(let j=0;j<8;j++){
    const angle=j*2.399
    const u=x+Math.cos(angle)*(.646+r()*.987),v=z+Math.sin(angle)*(.731+r()*.919)
    const h=y+height+r()*.718-j*.12
    if(j%2===0)bar(m,'#5a514a',[x,y+height*.642,z],[u,h,v],.091)
    m.add(leaf,greens[(j+seed)%greens.length],u,h,v,2.773,1.693+r()*.738,2.47,.191,angle,.117)
  }
}

// Both hillsides are cut into terraces. Keep the face below the service
// track faceted, with individual seams, exposed anchors and crest planting.
function bank(k:BbiKit,q:Pose,west:boolean){
  const wall=new Module(),mesh=new Module(),plants=new Module(),fixings=new Module()
  const r=seeded(west?30931:33013)
  const a=west?-30.33:-47.568,b=west?51.434:21.923,n=34
  const pts:number[]=[],colors:number[]=[]
  const toe=(x:number)=>{
    const phase=Math.min(1,Math.max(0,(west?x-2:-x-6)/10))
    return (west?-9.874:-10.827)-(west?4.628:7.414)*phase+.314*Math.sin(x*.251)
  }
  const pixel=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
  const face=(a:T.Vector3,b:T.Vector3,c:T.Vector3,shade:number)=>{
    const color=new T.Color(stones[Math.floor(r()*stones.length)]).multiplyScalar(shade)
    pts.push(...a.toArray(),...b.toArray(),...c.toArray())
    for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b)
  }
  let prev:T.Vector3[]=[]
  for(let i=0;i<=n;i++){
    const x=a+(b-a)*i/n,z=toe(x)
    const height=6.59+3.044*Math.cos(x*.074)+r()*1.216+(west?2.318:1.263)
    const row=[
      pixel(x,-.874,z+.211),pixel(x,.647+r()*.3,z-.473),
      pixel(x+.41-r()*.872,height*.316,z-1.127-r()*.737),
      pixel(x+.62-r()*1.341,height*.607,z-2.391-r()*.839),
      pixel(x+.43-r()*.86,height*.823,z-4.671-r()*1.127),
      pixel(x,height,z-6.614),pixel(x,height-.276,z-9.43),
      pixel(x,height*.74,z-12.931),pixel(x,-.952,z-18.73),
    ]
    if(i>0){
      for(let j=1;j<row.length;j++){
        face(prev[j-1],row[j-1],row[j],j===1?.663:.813)
        face(prev[j-1],row[j],prev[j],j===2?.772:1.033)
      }
      const lo=a+(b-a)*(i-1)/n,mid=(lo+x)*.5
      const u=toe(lo)
      bar(wall,'#736c61',[lo,.317,u+.326],[x,.317,z+.326],.423,1.131)
      bar(wall,'#ada99b',[lo,.881,u+.326],[x,.881,z+.326],.506,.184)
      bar(wall,'#776f64',[lo,1.091,u+.401],[x,1.091,z+.401],.157,.193)
      wall.box('#4a514d',mid,.437,(u+z)*.5+.545,.409,.102,.151)
      if(i%2){
        const bound=row[3],down=row[1]
        bar(fixings,'#484c45',[bound.x,bound.y,bound.z+.195],[down.x,down.y,down.z+.211],.046)
        for(let j=0;j<4;j++){
          const t=j/4
          fixings.box('#b4ad99',x,1.121+(bound.y-1.121)*t,
            down.z+(bound.z-down.z)*t+.239,.184,.192,.116,-.4)
        }
      }
      bar(fixings,silver,[prev[5].x,prev[5].y+.486,prev[5].z],
        [x,row[5].y+.486,row[5].z],.076)
      fixings.box(steel,x,row[5].y+.175,row[5].z,.077,.956,.085)
    }
    if(i%3===0)tree(plants,x,z-7.871,343+i,height-.537)
    for(let j=0;j<3;j++){
      const v=row[4+j%2]
      plants.add(leaf,greens[(j+i)%greens.length],v.x+r()-.51,v.y+.116,v.z+.316,2.584,1.727,2.716,r()*.3,r()*6)
    }
    if(i%2===0)mesh.add(rock,stones[i%stones.length],x,1.431,z-.543,2.779,2.591,1.438,.136,r()*.4)
    prev=row
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
  mesh.add(g,bevel,0,0,0,1,1,1)
  const base=west?-8.098:-12.528
  wall.box('#8c8b76',(a+b)*.5,-.376,base-5.87,b-a,.463,11.772)
  // Solid backing beyond both ends of the passenger platforms. Leave the
  // stair slot open so the lower treads remain visible from street level.
  const ground=new Module()
  for(const [x0,x1,v0,v1] of west?
    [[-36.5,-16.814,-13.044,5.89],[38.067,63.422,-13.441,12.828],[-18.481,41.229,.442,12.144]]:
    [[-49.617,-34.415,-14.83,.59],[-18.76,43.709,-13.328,-5.468],
      [14.042,43.709,-9.461,2.09],[-42.122,22.081,.471,12.517]]){
    ground.box('#868477',(x0+x1)*.5,-.294,(v0+v1)*.5,x1-x0,.268,v1-v0)
  }
  k.place(ground,q,'apron continuation','surface','keep',201)
  k.place(mesh,q,'terraced cutting','surface','solid',346)
  k.place(plants,q,'cutting crest','surface','solid',310)
  k.place(wall,q,'toe drain and berm','surface','solid',179)
  k.place(fixings,q,'rock fixings','surface','solid',93)
}

function facilities(k:BbiKit,q:Pose,west:boolean){
  const toilet=new Module(),m=new Module()
  const x=west?36.435:-26.31,z=west?-7.941:-16.179
  toilet.box('#356375',x,1.523,z,2.265,2.743,1.912)
  toilet.box('#cacbc2',x,2.963,z,2.454,.188,2.185)
  for(const d of sides)toilet.box(rail,x+d*1.123,1.523,z+.895,.082,2.706,.233)
  toilet.box(ink,x,1.333,z+1.002,1.381,2.179,.109)
  toilet.box('#618c8b',x,1.342,z+1.063,1.16,2.092,.089)
  toilet.box(steel,x+.315,1.251,z+1.154,.251,.059,.052)
  toilet.box(white,x-.342,1.783,z+1.12,.219,.271,.038)
  for(let j=0;j<3;j++)toilet.box(shell,x,2.152+.073*j,z+1.14,.84,.027,.046)
  face(toilet,plate('洗手間','Toilet',teal,pearl,204),x,2.664,z+1.081,1.46,.448)
  toilet.box(concrete,x,.032,z,2.612,.374,2.604)
  k.place(toilet,q,'public convenience')
  const gap=west?-7.146:-7.004
  for(const [j,u] of (west?[-11.208,-2.432,3.764]:[-8.077,-1.413,8.927]).entries()){
    m.box('#596269',u,.821,gap,1.373,1.376,.657)
    m.box(concrete,u,1.556,gap,1.543,.146,.781)
    m.box(steel,u,.827,gap+.337,1.344,1.255,.074)
    for(let i=0;i<5;i++)m.box(iron,u,.399+i*.093,gap+.384,1.093,.043,.047)
    m.box(j%2?gold:red,u+.36,1.174,gap+.391,.206,.147,.026)
    m.box(ink,u-.051,1.134,gap+.373,.016,.576,.064)
  }
  const a=west?-15.461:-11.331,b=west?8.372:10.472
  const n=Math.ceil((b-a)/2.44)
  for(let j=0;j<=n;j++){
    const u=a+(b-a)*j/n
    m.pipe(steel,u,.531,gap-.691,.087,1.421)
  }
  for(const y of [.427,.888,1.232])m.box(steel,(a+b)*.5,y,gap-.691,b-a,.079,.067)
  k.place(m,q,'utility cabinets and service rail')
}
const white='#ebe9dc'

function adminBlock(k:BbiKit){
  const m=new Module(),detail=new Module()
  const q={x:-2956.863,z:5436.05,yaw:1.918}
  // Administration office at the former toll plaza and the attached wing.
  for(const [j,[u,z,width,depth,h]] of [[0,0,32.811,7.319,10.411],[-20.982,-6.721,15.261,8.16,8.66]].entries()){
    m.box('#b9b7aa',u,h*.492,z,width,h,depth)
    m.box(steel,u,h+.04,z,width+.261,.364,depth+.36)
    m.box('#e2dfcf',u,h+.262,z,width+.502,.149,depth+.469)
    const front=z+depth*.5
    for(let i=0;i<(j?3:4);i++){
      const y=1.381+i*2.491
      m.box('#4b6773',u,y,front+.041,width-.913,1.315,.178)
      m.box('#728992',u,y+.366,front+.119,width-1.154,.391,.076)
      m.box(steel,u,y-.688,front+.168,width-.604,.157,.345)
      m.box('#74939c',u-width*.5,y,z,.135,1.219,depth-.813)
    }
    for(let x=.321;x<width;x+=1.96){
      detail.box(rail,u-.5*width+x,h*.51,front+.176,.118,h*.96,.166)
    }
    for(let i=0;i<3;i++){
      m.box('#828d8b',u-4.262+3.464*i,h+.757,z,2.571,.853,2.037)
      m.pipe(iron,u-4.27+3.464*i,h+1.271,z,1.412,.222)
    }
    if(!j){
      face(detail,plate('大嶼山收費廣場行政大樓','Lantau Toll Plaza Administration Building',darkTeal,cream,741),
        -1.656,3.057,front+.303,8.073,1.018)
      m.box(glaze,-1.663,1.319,front+.367,4.568,2.475,.593)
      m.box(rail,-1.677,2.48,front+.471,5.536,.234,1.023)
      for(const s of sides)m.box(pearl,-1.662+s*.513,1.312,front+.677,.053,2.336,.056)
    }
  }
  k.place(m,q,'administration building','surface','solid',386)
  k.place(detail,q,'administration office frontage','surface','solid',134)
}

function storedBuses(k:BbiKit){
  const q=bbiWest,m=new Module(),deck=new Module(),fence=new Module()
  const windows='#263544',rubber='#181f27',blue='#2472a1'
  deck.box(asphalt,-6.94,-.322,12.525,45.536,.538,11.719)
  for(let i=0;i<10;i++){
    const u=-27.16+i*4.276
    deck.box(white,u,-.038,16,2.65,.021,.097)
  }
  for(const v of [8.043,11.913,15.798]){
    deck.box('#ddd9c9',-8.34,-.036,v,38.162,.022,.104)
  }
  for(const [i,[x,z]] of [[-19.34,9.976],[-5.429,9.976],[-13.069,13.865],[.871,13.865]].entries()){
    const colour=i===1?'#c6a768':sun
    const side=1.243
    m.box(colour,x,1.181,z,11.18,1.834,2.469)
    m.box(ink,x-.027,3.064,z,11.144,2.081,2.432)
    m.box(pearl,x,4.188,z,11.24,.172,2.448)
    m.box(silver,x-3.34,4.321,z,3.22,.183,1.617)
    m.box(windows,x+5.559,1.639,z,.136,1.288,2.365)
    m.box(windows,x+5.578,3.346,z,.134,1.118,2.39)
    for(const s of sides){
      const v=z+s*side
      m.box(i===1?red:colour,x,2.438,v,11.146,.684,.054)
      m.box(i===1?red:blue,x,.441,v,11.158,.321,.066)
      m.box(red,x,.726,v,11.154,.176,.073)
      for(let j=-4;j<=4;j++){
        m.box('#395060',x+1.204*j,3.499,v,1.126,1.056,.041)
        m.box(windows,x+1.204*j,1.649,v,1.103,1.077,.023)
      }
      for(const u of [-3.673,-2.271,3.388]){
        m.pipe(rubber,x+u,.421,v,.986,.118,half)
        m.pipe(steel,x+u,.421,v+.073*s,.552,.044,half)
      }
      m.box('#d9d088',x+5.6,.651,z+.874*s,.06,.11,.239)
    }
  }
  const wire=paint(32,32,c=>{
    c.strokeStyle='#8c9895';c.lineWidth=1.45
    c.beginPath()
    for(const a of [-32,0,32]){
      c.moveTo(a,0);c.lineTo(a+32,32)
      c.moveTo(a,0);c.lineTo(a-32,32)
    }
    c.stroke()
  })
  wire.wrapS=wire.wrapT=T.RepeatWrapping;wire.repeat.set(174,9)
  const grid=print(wire)
  for(const [z,len,x] of [[7.226,41.161,-6.619],[18.928,27.421,-11.061]]){
    const n=Math.round(len/2.435)
    fence.panel(grid,x,1.592,z,len,2.323)
    fence.box(steel,x,.208,z,len,.436,.28)
    for(const h of [.476,1.483,2.737])fence.box(silver,x,h,z,len,.08,.077)
    for(let j=0;j<=n;j++){
      const u=x+len*(j/n-.5)
      fence.box(iron,u,1.531,z,.082,2.786,.086)
      bar(fence,steel,[u,2.86,z],[u,3.179,z-.163],.072)
    }
  }
  for(const x of [-24.528,-9.383,6.654]){
    deck.pipe(steel,x,4.764,16.384,.162,9.588)
    deck.box(iron,x,9.528,16.381,.769,.184,2.964)
    for(const s of sides)deck.box(tube,x,9.44,16.384+s*1.102,.619,.083,.636)
  }
  k.place(m,q,'Citybus parked fleet','surface','solid',225)
  k.place(deck,q,'storage yard and floodlights','surface','solid',241)
  k.place(fence,q,'wire enclosure','surface','solid',126)
}

export function bbiYard(k:BbiKit){
  for(const west of [false,true]){
    const q=west?bbiWest:bbiEast
    bank(k,q,west)
    facilities(k,q,west)
  }
  adminBlock(k)
  storedBuses(k)
}
