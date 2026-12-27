import { circulation } from './resortCabs'
import { hireOpen, lakeOpen } from './airLakeAccess'
import { alighter } from './airLakeFlow'
import { actor } from './actor'
import { parasol } from './weather'
import { lakeBay } from './resortDriveWalk'
import { stream } from './islandLife'
import { inspirationBank,inspirationIslet } from './pennyBayLayout'
import * as T from 'three'
import { Module, paint, repeated } from './art'
import { gap, local, type Point } from './road'
import { approachWalk, carParkWalk, disAxis, disLake, driveWalk, fantasyWalk, lakeWalk,
  resortRamps, tunnelWalk } from './resortLayout'
import { type Kit, aim, bar, bead, bench, brass, chalk, stone, iron, jade, lantern, leaf,
  nameplate, navy, planter, palm, pi, rose, side, tree, walkSurface } from './resortKit'
import { createTaxi } from './taxi'

const world={x:0,z:0}
const pale='#f1e8c6',ash='#63706b',hedge='#558244'
const grass='#769c52'
function blade(m:Module,s:T.Material,x:number,z:number,w=3.5){
  m.box(rose,x,2.447,z,w+.141,.923,.182)
  for(const d of side){
    m.pipe(jade,x+d*.374*w,1.548,z,.102,2.781)
    m.pipe(brass,x+d*.374*w,2.943,z,.159,.151)
    m.panel(s,x,2.447,z+d*.096,w,.819,0,d>0?0:pi)
  }
}
function crossing(m:Module,x:number,w:number){
  m.box('#686465',x,.214,0,w,.03,5.239)
  for(let j=0;j<Math.floor(w/.725);j++)m.box(pale,x+(j+.733)*.725-w*.5,.231,0,.373,.024,4.686)
  for(const d of side)m.box('#ecca60',x,.237,d*2.229,w+.473,.012,.144)
}

// The north-west link passes several coach entrances before it bends
// towards Fantasy Road. The car park is a background, not another route.
function carPark(k:Kit){
  walkSurface(k,[...carParkWalk,{x:-1865.03,z:5565.11,y:.22}],'car park footway',5.24)
  const m=new Module()
  m.pipe('#a08873',-120,.085,90,4.893,.218)
  k.deck(m,-63.51,79.457,99,39.516,.011,true)
  for(let i=0;i<13;i++){
    const u=-84.5+4.304*i
    m.box(pale,u,.021,83.054,.097,.014,13.31)
    m.box(ash,u+1.82,.127,87.716,2.596,.179,.474)
    if(i%3===0)tree(k,m,u+2.355,91.387,k.random()*2.01+4.21)
  }
  const edge=new Module()
  for(const [u,v] of [[-49,60.972],[-61,59.141],[-76.582,56.959],[-92.427,57.498]]){
    lantern(k,edge,u,v)
    palm(edge,u+1.238,v-.247,6.547)
  }
  for(const u of [-98,-92]){
    palm(m,u,87.78,6.318)
    tree(k,m,u+2.958,88.68,5.415)
  }
  for(let i=0;i<4;i++)tree(k,m,-117+i*5.524,93.518+k.random(),2.521+k.random())
  k.place(m,'coach parking')
  k.place(edge,'coach verge',disAxis,disAxis.yaw,f=>f.v>54||f.u< -76.5)
  const [,a,b]=carParkWalk,w=new Module()
  for(const x of [13.6,23.443,32.886])crossing(w,x,6.288)
  blade(w,nameplate('← 迪欣湖','Inspiration Lake'),4.78,3.03)
  k.place(w,'coach crossings',a,aim(a,b))
  const row=new T.Group(),cab=createTaxi()
  for(let j=0;j<3;j++){
    const child=j?cab.clone():cab
    child.position.set(-46-j*6.242,.018,17.638)
    row.add(child)
  }
  row.name='DIS · taxi queue'
  row.rotation.y=disAxis.yaw
  row.position.set(disAxis.x,0,disAxis.z)
  k.root.add(row)
  k.animate(f=>{
    row.visible=Math.abs(f.u+51)<54&&Math.abs(f.v-17.64)<53
    row.children[2].visible=f.hour>8&&f.hour<19
    return 0
  })
}

function streetLight(k:Kit,m:Module,x:number,z:number,t=1){
  m.pipe(ash,x,3.818,z,.131,7.485)
  m.pipe(iron,x,.797,z,.259,1.524)
  m.pipe('#e09b3e',x,1.43,z,.274,.143)
  bar(m,ash,[x,7.511,z],[x,7.894,z+.42*t],.119)
  bar(m,ash,[x,7.894,z+.42*t],[x,8.087,z+1.344*t],.112)
  m.box(ash,x,8.113,z+1.669*t,.481,.147,.957)
  m.box(k.lamps,x,8.012,z+1.669*t,.446,.137,.89)
}
function verge(k:Kit,m:Module,x:number,z:number,w:number){
  m.box(hedge,x,.39,z,w,.749,1.482)
  for(let j=0;j<Math.ceil(w/.712);j++){
    const u=x-w/2+.696*j+.345
    m.add(leaf,['#507940','#487044','#6e913e'][j%3],u,.824,z,
      1.351,.642+.429*k.random(),1.611,0,k.random())
  }
}

// The stage retains two carriageways on Fantasy Road. Each branch has
// a separate gap in the central planting and a marked pedestrian crossing.
function fantasy(k:Kit){
  walkSurface(k,fantasyWalk,'Fantasy Road')
  const base=fantasyWalk[1],tail=fantasyWalk[6],yaw=aim(base,tail)
  const lawn=new Module()
  lawn.box(grass,-1912,-.402,5641,228,.754,239.92)
  k.place(lawn,'plantation',world,0)
  for(let i=0;i<5;i++){
    const o=local({...base,yaw},i*39,0),m=new Module()
    for(const v of [6.657,14.718]){
      k.deck(m,19.5,v,39,7.448,.02,true)
      for(let j=0;j<6;j++)m.box(pale,j*6.5+2.75,.031,v,2.517,.012,.12)
      for(const d of side){
        m.box(pale,19.5,.031,v+3.29*d,39,.012,.109)
        m.box('#ada28e',19.5,.082,v+3.736*d,39,.198,.163)
      }
    }
    const trees=new Module(),centre=new Module()
    for(let j=0;j<6;j++){
      const u=j*6.5+2.541,t=u+i*39
      if(t>=191)continue
      if(Math.abs(t-104.105)>9&&Math.abs(t-157.903)>13){
        verge(k,m,u,10.745,6.476)
        if(j%3===0){
          streetLight(k,m,u,9.834,-1)
          palm(centre,u+1.4,10.78,7.088+k.random()*1.399)
        }
      }
      if(i>=0) {
        tree(k,trees,u,23.39+k.random()*8,6.994+k.random()*2.42)
        tree(k,trees,u+2.396,31.737+k.random()*7,8.024+k.random()*4.33)
        if(j%2)tree(k,trees,u-1.317,21.593,5.428+k.random())
      }
    }
    if(i>=0){
      for(let j=0;j<2;j++){
        const x=3.366+j*19.7,t=x+i*39
        if(Math.abs(t-104.105)>6&&Math.abs(t-157.903)>7&&t<202.5)streetLight(k,m,x,2.703)
      }
      for(let j=0;j<3;j++){
        const x=9.23+j*13.1,t=x+i*39
        if(Math.abs(t-104.105)>10&&Math.abs(t-157.903)>12&&t<196){
          verge(k,m,x,-3.829,13.098)
          if(j!==1)palm(trees,x,19.413,6.448+k.random()*2.62)
        }
      }
    }
    k.place(m,'Fantasy Road avenues',o,yaw)
    k.place(centre,'median palms',o,yaw,f=>!f.follow||gap(f.p,local({...o,yaw},19.5,10.78))>41)
    k.place(trees,'Fantasy Road trees',o,yaw,f=>!f.follow||Math.cos(f.yaw-yaw)<0||
      gap(f.p,local({...o,yaw},19.5,20))>49)
  }
  const sign=new Module()
  blade(sign,nameplate('幻想道','Fantasy Road'),8.574,2.794)
  blade(sign,nameplate('← 迪欣湖','Inspiration Lake'),84.693,2.851)
  for(const [a,b] of [[2,3],[4,5]]){
    const u=gap(base,fantasyWalk[a]),w=gap(fantasyWalk[a],fantasyWalk[b])
    crossing(sign,u+w/2,w+.593)
    sign.box(iron,u+w/2,.017,-10.24,w,.028,27.089)
    for(const s of side){
      sign.pipe(jade,u+w/2+s*(w/2+.78),.952,2.791,.176,1.667)
      sign.add(bead,'#eab025',u+w/2+s*(w/2+.78),1.928,2.791,.431,.431,.431)
    }
  }
  k.place(sign,'side road crossings',base,yaw)
  const loop=new Module(),foliage=new Module(),x=-1989.64,z=5765.134
  loop.add(new T.RingGeometry(14.18,24.527,48),'#50505a',0,.037,0,1,1,1,-pi/2)
  loop.add(new T.RingGeometry(14.18,14.342,48),pale,0,.059,0,1,1,1,-pi/2)
  for(let i=0;i<35;i++){
    const a=i*2*pi/35,c=Math.cos(a),s=Math.sin(a)
    loop.box(pale,19.341*s,.052,19.341*c,1.783,.017,.118,0,a)
    loop.add(leaf,hedge,12.926*s,.719,12.926*c,3.277,1.66,2.914,0,a)
    if(i%4===0)tree(k,foliage,9.22*s,9.22*c,4.501+k.random()*3.278)
  }
  for(let i=0;i<5;i++)palm(foliage,5.5*Math.sin(i*1.257),5.5*Math.cos(i*1.257),8.231)
  k.place(loop,'roundabout',{x,z},0)
  k.place(foliage,'roundabout trees',{x,z},0,f=>!f.follow||gap(f.p,{x,z})>34)
  const corner=new Module()
  blade(corner,nameplate('神奇道','Magic Road'),2.183,3.035)
  lantern(k,corner,9.527,3.117,1)
  k.place(corner,'Magic Road corner',fantasyWalk[7],aim(fantasyWalk[7],fantasyWalk[8]))
}

// Keep a real opening in the earth rather than drawing a dark path on the
// surface. The walls share mitred corners at the two splayed landings.
function land(m:Module,outline:Point[],color:string,y:number){
  const shape=new T.Shape(outline.map(p=>new T.Vector2(p.x,-p.z)))
  m.add(new T.ShapeGeometry(shape),color,0,y,0,1,1,1,-pi/2)
}
function subway(k:Kit){
  const [a,b]=tunnelWalk,d=gap(a,b),yaw=aim(a,b)
  const path=[fantasyWalk.at(-1)!,a,b,approachWalk[0]]
  const opens=(p:Point)=>p.z<5759.1||p.z>5808.8
  const hood=new Module(),edge=new Module(),pit=new Module()
  const tiles=paint(128,128,c=>{
    c.fillStyle='#a19d87';c.fillRect(0,0,128,128)
    const bands=['#679898','#548786','#4d8884','#94b9a2','#d4c286']
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){
      const r=Math.abs((i+4)%8-4)+Math.abs(j-7)
      c.fillStyle=bands[r<=2?2:r<=3?3:r===4?4:j===12?0:1]
      if(j<3||j>11)c.fillStyle=j===2||j===12?'#c89655':'#e1d5b4'
      c.fillRect(i*8,j*8,7.7,7.7)
    }
  })
  for(const s of side){
    const wall=new Module()
    const corners=path.map((p,j)=>{
      const prev=aim(path[Math.max(0,j-1)],path[Math.max(1,j)])
      const next=aim(path[Math.min(j,2)],path[Math.min(3,j+1)])
      const heading=(prev+next)/2
      const edge=(offset:number)=>local({...p,yaw:heading},0,offset*s/Math.cos((prev-next)/2))
      return { ...edge(2.581),y:p.y,handle:edge(2.219),outer:edge(2.635) }
    })
    // A full-depth inner retaining face, cap and safety rail. The side
    // towards the camera can be cut away without removing the distant side.
    for(let j=1;j<4;j++) {
      const l=corners[j-1],r=corners[j],w=gap(l,r)
      const angle=aim(l,r),x=(l.x+r.x)/2,z=(l.z+r.z)/2
      const mat=new T.MeshLambertMaterial({map:repeated(tiles,w/3.096,1)})
      wall.box('#b9ae97',x,-1.76,z,w,4.021,.176,0,angle)
      const front=local({x,z,yaw:angle},0,-.094*s)
      wall.panel(mat,front.x,-1.676,front.z,w,3.435,0,angle+(s>0?pi:0))
      wall.box(stone,x,.269,z,w+.079,.203,.386,0,angle)
      if(j!==2){
        for(const y of [.613,1.164])bar(wall,ash,[l.x,y,l.z],[r.x,y,r.z],.093)
        for(let u=0;u<w;u+=1.712) {
          const q=local({...l,yaw:angle},u,0)
          wall.pipe(ash,q.x,.801,q.z,.082,.928)
        }
      }
      const h=j===2||s<0?pit:wall
      for(const y of [.492,.944])bar(h,'#acb9ae',[l.handle.x,l.y+y,l.handle.z],
        [r.handle.x,r.y+y,r.handle.z],.082)
      for(let i=0;i<Math.ceil(w/2.238);i++){
        const t=i/Math.ceil(w/2.238),u=T.MathUtils.lerp(l.handle.x,r.handle.x,t),
          v=T.MathUtils.lerp(l.handle.z,r.handle.z,t)
        h.pipe(ash,u,T.MathUtils.lerp(l.y,r.y,t)+.409,v,.068,1.086)
      }
    }
    if(s<0){
      // The near cut edge follows the ramp slope, so the camera can drop
      // below street level without looking through the terrain.
      const pos:number[]=[],idx:number[]=[],uv:number[]=[]
      for(const [i,p] of corners.entries()){
        const y=p.y-.135
        pos.push(p.x,y,p.z,-1814,y,p.z)
        uv.push(0,(p.z-5760)/4,26,(p.z-5760)/4)
        if(i)idx.push(i*2-2,i*2,i*2+1,i*2-2,i*2+1,i*2-1)
      }
      const lip=corners.at(-1)!
      pos.push(lip.x,.017,5808,-1814,.017,5808)
      uv.push(0,12,26,12)
      idx.push(6,8,9,6,9,7)
      const backing=new T.BufferGeometry()
      backing.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      backing.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      backing.setIndex(idx)
      backing.computeVertexNormals()
      pit.add(backing,new T.MeshLambertMaterial({map:repeated(k.art.paving,1,1),color:'#788384'}),
        0,0,0,1,1,1)
    }
    const endX=s>0?-2036:-1814
    land(wall,[...corners.map(p=>p.outer),{x:endX,z:5808},{x:endX,z:5759}],grass,-.029)
    k.place(wall,'retaining wall',world,0,f=>s>0||opens(f.p))
  }
  for(const p of [a,b])pit.pipe('#b2a991',p.x,-3.602,p.z,5.238,.322)
  const landing=approachWalk[0]
  const near=local({...landing,yaw:aim(b,landing)},0,-2.641)
  const turn=local({...landing,yaw:aim(landing,approachWalk[1])},.127,-2.628)
  land(pit,[landing,near,turn],'#b5a188',.193)
  pit.box('#374741',-1965,-4.004,5786,162,.132,77)
  k.place(pit,'subway landings',world,0)
  const label=nameplate('← 迪欣湖　　　港鐵站 →','Inspiration Lake     •     MTR',jade)
  for(let i=0;i<8;i++){
    const x=1.259+(d-2.518)*i/7
    edge.box('#8c9488',x,-.158,2.317,.184,.649,.158)
    edge.box('#f8e8c3',x,-.439,2.285,1.433,.187,.274)
    edge.box(k.lamps,x,-.471,2.115,1.321,.129,.103)
    if(i===0||i===7)edge.box(stone,x,-1.752,2.363,.351,3.547,.267)
    hood.box(stone,x,-.394,0,.139,.183,4.981)
    hood.box(k.lamps,x,-.452,.15,.116,.088,1.226)
  }
  edge.box('#325c57',d/2,-1.038,2.317,6.248,.891,.127)
  edge.panel(label,d/2,-1.038,2.235,6.094,.809,0,pi)
  edge.box('#878d7c',d/2,.057,2.382,d-1.519,.263,.348)
  for(const u of [d/2-1.456,d/2+1.456])edge.box(pale,u,-3.397,0,.119,.016,4.49)
  k.place(edge,'subway lighting and signs',a,yaw)
  k.deck(hood,d/2,-4.14,d-2.37,13.414,.046,true)
  for(const j of [-1,1]){
    const u=d/2+j*4.942
    hood.box('#d8c9a4',u,.093,-4.14,.115,.011,13.41)
    hood.box(stone,u+j*.465,.122,-4.14,.748,.172,13.41)
    for(let i=-2;i<1;i++){
      hood.box(chalk,u-2.46*j,.068,i*5,.124,.028,2.58)
      hood.pipe(iron,u+.511*j,.626,i*5,.093,.946)
    }
    for(const y of [.601,1.043])hood.box(iron,u+.511*j,y,-4.14,.094,.088,13.41)
  }
  hood.box('#799357',d/2,.136,-4.14,.68,.213,13.41)
  k.place(hood,'Magic Road deck',a,yaw,f=>opens(f.p))
  // The far carriageway and guardrail stay in frame in the cutaway.
  // A short gap at each end keeps both landings outside the deck.
  const north=new Module()
  k.deck(north,d/2,5.831,d-4.208,6.45,.043,true)
  for(const s of side){
    const u=d/2+s*(d/2-2.212)
    north.box(stone,u,.118,5.831,.265,.213,6.319)
    for(const y of [.631,1.017])north.box(ash,u,y,5.831,.095,.095,6.319)
    for(let i=0;i<4;i++)north.pipe(ash,u,.579,2.91+1.97*i,.096,.997)
    north.box(pale,u-s*.429,.057,5.831,.108,.023,6.27)
  }
  for(let i=0;i<3;i++)north.box(pale,d/2,.057,4.156+i*4.74,.121,.023,2.183)
  north.box('#535862',d/2,-.268,2.625,d-3.96,.627,.371)
  north.box(ash,d/2,.081,2.626,d-3.941,.163,.551)
  for(let i=0;i<13;i++)north.box('#365f5c',2.163+i*.824,.501,2.625,.107,1.074,.107)
  for(const y of [.528,.992])north.box(ash,d/2,y,2.625,d-3.942,.092,.073)
  streetLight(k,north,.476,7.082)
  tree(k,north,17.843,6.294,3.671)
  verge(k,north,15.821,4.413,5.217)
  tree(k,north,21.027,4.194,5.332)
  k.place(north,'upper guardrails',a,yaw)
  walkSurface(k,tunnelWalk,'subway')
  for(const ramp of resortRamps)walkSurface(k,ramp,'pedestrian ramp')
}

const lakeAxis={...disLake,yaw:aim(disLake,approachWalk.at(-2)!)}
const fromLake=(p:Point)=>{
  const c=Math.cos(lakeAxis.yaw),s=Math.sin(lakeAxis.yaw),x=p.x-disLake.x,z=p.z-disLake.z
  return {u:x*c-z*s,v:x*s+z*c}
}
const blue='#6b9cab',white='#eee9d8',roofGrey='#465769'
function gable(m:Module,u:number,v:number,h:number,w:number,d:number,rise:number){
  for(const s of side){
    const angle=Math.atan2(rise,d/2)*s
    const span=Math.hypot(d/2,rise)
    m.box(roofGrey,u,h+rise/2,v+s*d*.25,w,.166,span,angle)
    m.box(white,u,h-.033,v+s*d/2,w+.178,.255,.158)
    for(let x=0;x<w;x+=.36)m.box('#597080',u+x-w/2,h+rise/2+.069,
      v+s*d*.25,.049,.062,span,angle)
    for(const t of side){
      const x=u+t*w/2
      m.box(white,x,h+rise/2,v+s*d/4,.218,.242,span+.089,angle)
      m.box(white,x,h,v,.174,.194,d)
      for(let j=1;j<=6;j++){
        const height=rise*(7-j)/7
        m.box(white,x,h+height/2,v+j*s*d/14,.091,height,.082)
      }
    }
  }
  m.box(white,u,h+rise,v,w+.185,.166,.188)
}
function bungalow(k:Kit,u:number,v:number,w:number,d:number,lanternTower=false){
  const m=new Module()
  m.box(blue,u,1.747,v,w,3.494,d)
  m.box('#ae9f8b',u,.422,v,w+.104,.519,d+.126)
  gable(m,u,v,3.668,w+.982,d+.836,1.594)
  for(const s of side){
    const x=u+s*w/2,z=v+s*d/2
    for(let j=0;j<14;j++){
      m.box('#547a8a',x+.012*s,.872+j*.195,v,.032,.023,d)
      m.box('#547a8a',u,.872+j*.195,z+.012*s,w,.023,.032)
    }
    for(const t of side)m.box(white,x,1.861,v+t*d/2,.184,3.506,.189)
    for(let j=-1;j<=1;j++){
      const a=v+j*d*.27,b=x+s*.074
      const door=s>0&&j===0
      m.box(white,b,door?1.578:2.028,a,.134,door?2.728:1.682,1.663)
      m.box('#264657',b+s*.081,door?1.588:2.028,a,.069,door?2.559:1.479,1.441)
      for(const t of side){
        m.box('#739197',b+s*.122,2.077,a+t*.365,.034,1.306,.64)
        m.box(white,b+s*.15,2.092+t*.323,a,.051,.071,1.487)
      }
      m.box(white,b+s*.131,2.115,a,.047,1.417,.093)
      if(door)m.box(brass,b+.164,1.384,a+.58,.213,.336,.064)
      else m.box(white,b+.06*s,1.191,a,.285,.139,1.798)
    }
    if(w>7)for(let i=-1;i<=1;i++){
      const x=u+2.309*i
      m.box(white,x,2.051,z+s*.051,1.963,1.87,.164)
      m.box('#345769',x,2.051,z+s*.156,1.753,1.655,.077)
      m.box(white,x,2.051,z+s*.2,.115,1.812,.058)
      for(const t of side)m.box(white,x,2.081+t*.359,z+s*.2,1.884,.093,.058)
    }
  }
  if(lanternTower){
    m.box(blue,u,5.331,v,3.269,1.247,3.334)
    gable(m,u,v,6.819,3.878,3.894,.904)
    for(const s of side){
      m.box(white,u,5.903,v+1.69*s,3.478,.19,.203)
      for(let j=0;j<6;j++){
        m.box(white,u-1.616+j*.636,6.364,v+s*1.652,.124,.97,.124)
        m.box(white,u+1.623*s,6.364,v-1.624+j*.64,.124,.97,.124)
      }
    }
  }
  const location=local(lakeAxis,u,v)
  k.place(m,'blue clapboard lodge',disLake,lakeAxis.yaw,f=>{
    const {u:x,v:y}=fromLake(f.p)
    return x>u-2||Math.abs(y-v)>d*.5+7.409||gap(f.p,location)>27
  })
}

function recreationCentre(k:Kit) {
  const m=new Module(),roof=new Module(),portico=new Module(),lower=new Module()
  // Street side gable. The public through-path runs between the rows of
  // columns. Roof, front arch and side buildings cut away independently.
  gable(roof,8.714,0,4.332,10.854,6.343,1.495)
  const panel=nameplate('迪欣湖活動中心','Inspiration Lake Recreation Centre',navy)
  portico.box(white,14.403,3.982,0,.231,1.193,5.412)
  portico.panel(panel,14.536,3.997,0,5.191,1.018,0,pi/2)
  for(let j=0;j<14;j++) {
    const pos=(i:number)=>[14.409,4.57+.388*Math.sin(pi*i/14),-2.671+i*5.342/14]
    bar(portico,white,pos(j),pos(j+1),.179,.134)
    portico.box(white,14.4,4.693+.392*Math.sin(pi*j/14),-2.671+j*5.342/14,.097,.633,.067)
  }
  for(const s of side) {
    const z=s*2.66
    for(let j=0;j<=4;j++) {
      const x=3.971+j*2.531
      m.box('#b4a693',x,.792,z,.638,1.123,.643)
      m.box(white,x,2.766,z,.311,3.178,.311)
      for(const [y,w] of [[.319,.77],[1.247,.729],[1.367,.556],[3.783,.46],[3.962,.602]]) {
        m.box(white,x,y,z,w,.158,w)
      }
      bar(m,white,[x,3.454,z],[x,4.196,z-.811*s],.128)
      roof.box(white,x,4.171,0,.182,.141,5.664)
      if(j%2===0){
        m.box(iron,x+.209,3.133,z,.361,.087,.088)
        m.box(k.lamps,x+.481,3.111,z,.259,.41,.269)
        m.add(new T.ConeGeometry(.276,.177,4),white,x+.481,3.39,z,1,1,1,0,.785)
      }
    }
    m.box(white,8.79,4.168,z,10.631,.328,.314)
    planter(k,lower,8.629,z+.87*s,10.898)
  }
  k.deck(lower,9.911,0,16.109,11.637,.193)
  for(let j=0;j<4;j++)for(const s of side){
    const w=5.207-j*.519
    for(const x of [14.12,17.077]){
      m.box(j%2?stone:'#bc9677',x,.226+j*.001,s*w*.5,w,.009,.201)
      m.box(j%2?stone:'#bc9677',x+w*.5*s,.227+j*.001,0,.201,.009,w)
    }
  }
  k.place(lower,'colonnade court',disLake,lakeAxis.yaw)
  k.place(m,'recreation centre colonnade',disLake,lakeAxis.yaw,f=>fromLake(f.p).u>9.78)
  k.place(roof,'entry arcade canopy',disLake,lakeAxis.yaw,f=>fromLake(f.p).u>12.56)
  k.place(portico,'recreation centre plaque',disLake,lakeAxis.yaw,f=>fromLake(f.p).u>12.66)
  bungalow(k,8.45,8.337,8.177,7.428)
  bungalow(k,7.025,20.39,6.098,6.317,true)
  bungalow(k,7.305,-8.875,6.103,7.718)
}

function driveGarden(k:Kit){
  const m=new Module(),gate=new Module()
  // Keep the two branches distinct: a walk beneath the trees on the
  // street side of the court, and the lake entrance under the canopy.
  k.deck(m,22.74,19.816,11.572,3.52,.194)
  for(const u of [19.194,23.041,26.886])bench(m,u,19.368,-1)
  for(let i=0;i<6;i++){
    const u=18.183+i*2.311
    planter(k,m,u,21.517,2.246)
    if(i%2===0)tree(k,m,u,22.194,4.173+i*.34)
  }
  for(const u of [21.7,26.2,30.7]){
    verge(k,m,u,8.316,4.429)
    m.box(ash,u,.112,6.979,4.538,.272,.228)
  }
  for(const u of [17.276,28.574])lantern(k,m,u,19.568,1)
  // A paved rest area at the edge of the staged walk, short of the
  // driveway. Its seats look back along the covered entrance.
  k.deck(m,27.67,12.278,7.112,4.415,.191)
  for(const u of [25.065,27.684,30.303]){
    planter(k,m,u,10.313,2.548)
    m.box(stone,u,.162,11.057,2.59,.172,.136)
  }
  for(const v of [11.773,13.908])m.box(stone,31.238,.151,v,.144,.164,2.248)
  for(const v of [11.46,13.387]){
    m.pipe(jade,31.236,.832,v,.166,1.396)
    m.pipe(brass,31.236,1.562,v,.215,.14)
  }
  for(const y of [.781,1.345])m.box(jade,31.235,y,12.429,.093,.115,1.921)
  for(const [u,v] of [[18.41,28.18],[23.71,27.54],[29.27,26.149],[32.83,25.87],[35.63,22.19]]){
    tree(k,m,u,v,u>29?2.71+k.random()*.74:4.321+k.random()*2.591)
    verge(k,m,u,v+.61,5.219)
  }
  k.place(m,'Inspiration Drive · verge',disLake,lakeAxis.yaw)
  const hours=nameplate('09:00 – 19:00','迪欣湖活動中心',navy)
  for(const s of side){
    gate.box(jade,13.716,1.067,2.173*s,.269,1.703,.243)
    gate.box(brass,13.716,1.926,2.173*s,.318,.081,.287)
    gate.box(navy,13.861,1.506,2.173*s,.156,.682,.916)
    gate.panel(hours,13.946,1.506,2.173*s,.864,.489,0,pi/2)
  }
  const base=k.place(gate,'lake opening hours',disLake,lakeAxis.yaw)
  const leaves=side.map(s=>{
    const m=new Module()
    for(const y of [.449,1.398])m.box(jade,0,y,-1.079*s,.109,.081,2.098)
    for(let i=0;i<10;i++){
      const v=-(.134+i*.217)*s
      m.pipe(jade,0,.946,v,.054,1.126)
      m.add(bead,brass,0,1.523,v,.111,.116,.111)
    }
    const door=m.finish(base,'lake leaf',13.694,2.173*s)
    return (open:boolean)=>{door.rotation.y=open?s*pi/2:0}
  })
  k.animate(f=>{
    const {u,v}=fromLake(f.p)
    // Never close across an outbound visitor still inside the threshold.
    const open=lakeOpen(f.hour)||u>7&&u<14.29&&Math.abs(v)<2
    for(const move of leaves)move(open)
    return 0
  })
}

function forecourt(k:Kit){
  const m=new Module()
  const bank=[[-2011.8,5821.56],[-2012.45,5824.29],[-2019.23,5840],[-2025.32,5854.18],
    [-2031.12,5860.16],[-2051.55,5857.88],[-2064,5862],[-2068,5922],[-1810,5922],[-1810,5807],
    [-2015,5807],[-2015,5816]]
  land(m,bank.map(([x,z])=>({x,z})),grass,-.036)
  for(let i=0;i<4;i++){
    tree(k,m,-1994+i*3.482,5800.64,5.82+1.186*k.random())
    tree(k,m,-1999.092+i*2.89,5821.416,1.53+k.random()*.49)
  }
  k.place(m,'lakeshore embankment',world,0)
  const square=new Module()
  square.add(new T.RingGeometry(3.464,8.373,42),'#706860',26.871,.041,-3.516,1,1,1,-pi/2)
  for(let i=0;i<18;i++){
    const a=i*pi/9,x=26.871+2.641*Math.cos(a),z=-3.516+2.641*Math.sin(a)
    square.add(leaf,i%2?hedge:'#779b42',x,.491,z,1.516,.914,1.825)
    square.add(leaf,i%3?'#eccd69':'#b64656',x,.91,z,.537,.413,.671)
  }
  tree(k,square,26.871,-3.516,3.131)
  blade(square,nameplate('迪欣路','Inspiration Drive'),19.738,-14.075)
  for(const [u,v] of [[14,-15.917],[5.27,-26],[14.103,16.904],[12.071,26.86],[15.21,21.8],[19,-42.47]]){
    tree(k,square,u,v,Math.abs(v)>15?3.42:4.052+k.random()*1.065)
    verge(k,square,u,v+1.799,4.938)
  }
  lantern(k,square,21.433,-13.885)
  lantern(k,square,15.499,-4.31)
  lantern(k,square,13.008,4.441)
  lantern(k,square,20.617,-41.121)
  bench(square,13.641,-20.188)
  bench(square,10.189,-24.731)
  k.place(square,'Inspiration Drive',disLake,lakeAxis.yaw)
  walkSurface(k,approachWalk.slice(0,3),'lake entrance')
  walkSurface(k,approachWalk.slice(3),'lake entrance')
  walkSurface(k,[...driveWalk,{x:-1991.88,z:5860.69,y:.22}],'outer recreation centre path',3.74)
  walkSurface(k,lakeBay,'Inspiration Lake bus queue',3.59)
  const bar=new Module(),[a,b]=approachWalk.slice(2,4)
  const w=gap(a,b)
  bar.box('#656061',w/2,.195,0,w+3.18,.039,4.35)
  for(let j=0;j<18;j++)bar.box(chalk,1.49+j*(w-2.98)/17,.221,0,.272,.012,4.27)
  k.place(bar,'lake crossing',a,aim(a,b))
  // The map continues around the lake beyond this playable fragment.
  // Carry the sidewalk and its opposite tree lines out of the camera cone.
  const point=(x:number,z:number)=>({x,z,y:.22})
  walkSurface(k,[point(-2023.25,5793.13),point(-2019.88,5798.28),point(-2012.6,5809.38),
    ...lakeWalk,point(-2034.91,5870.86),point(-2047.45,5872.1),point(-2054.72,5878.9)],'shore walk')
  const garden=new Module()
  for(const [u,v,r] of [[-8.783,34.428,8.45],[-11.427,39.724,5.717],
    [-26.641,33.281,6.673],[-10.284,-28.969,7.773],[-22.718,-24.55,6.241],[-34.108,-33.388,6.292]]){
    tree(k,garden,u,v,r)
    verge(k,garden,u,v+2.688,5.517)
  }
  for(const s of side){
    for(let i=0;i<50;i++){
      const v=s>0?29.398+6.124*k.random():-22.41-5.608*k.random()
      const u=-8.141-i*.341
      garden.add(leaf,['#618441','#476636','#8d9d4b'][i%3],u,.416,v,1.661,1.166,2.228,0,k.random())
    }
  }
  bench(garden,-6.461,27.48)
  lantern(k,garden,-4.199,26.118,1)
  lantern(k,garden,-6.838,-22.749,1)
  for(const v of [6.232,10.118,-6.229,-9.679])planter(k,garden,v>0?12.481:13.978,v,2.214)
  k.deck(garden,11.06,.601,9.971,23.629,.189)
  k.deck(garden,2.373,.341,2.147,36.878,.203)
  k.place(garden,'shore gardens',disLake,lakeAxis.yaw)

  recreationCentre(k)
  driveGarden(k)
}

// The blue hire craft sit in pairs alongside a timber pontoon. Their
// seats, pedal wells and handholds are separate solids. The splash of
// reflected light under the hull rises and falls with each boat.
function smallCraft(k:Kit,u:number,v:number,hull:string){
  const m=new Module()
  m.add(bead,'#123e59',0,.06,0,2.911,.683,1.829)
  m.add(bead,hull,0,.197,0,2.948,.717,1.866)
  m.box(hull,0,.402,0,2.253,.283,1.663)
  m.box('#3689ab',0,.526,0,.101,.111,1.669)
  for(const s of side){
    const z=s*.411
    m.add(bead,hull,0,.479,.811*s,2.577,.427,.294)
    for(const t of side){
      const x=t*.627
      m.add(bead,'#194668',x,.511,z,.987,.17,.625)
      m.box('#456578',x-.221,.607,z,.058,.154,.191)
      m.box(iron,x-.161,.607,z,.128,.093,.084)
      m.add(bead,white,x+.457,.734,z,.203,.687,.669,0,0,-.212)
      for(const j of side)m.box('#5d88a2',x+.541,.779,z+j*.185,.067,.079,.063)
    }
    m.box(ash,-1.126,.384,s*.641,.185,.071,.299)
  }
  m.box('#c6d8d9',-1.428,.212,0,.072,.06,.498)
  const q=local(lakeAxis,u,v)
  const boat=k.place(m,'pedal boat',q,lakeAxis.yaw,f=>gap(f.p,q)<47)
  const phase=k.random()*pi*2
  k.animate(f=>{
    if(boat.visible){
      const wave=f.time*1.414+phase
      boat.position.y=-.431+.052*Math.sin(wave)
      boat.rotation.z=.034*Math.cos(wave)
      boat.rotation.x=.036*Math.sin(wave+.648)
    }
    return 0
  })
}
// Blue four-wheel hire cycles are parked between the lakeside rail and
// walking lane. The canopies roll back on fair days after closing.
function cycleRack(k:Kit,v:number,count:number){
  const m=new Module(),shade=new Module(),tire=new T.TorusGeometry(.249,.037,6,16)
  const tube='#2f598c',fabric='#335da3'
  for(let n=0;n<count;n++){
    const u=2.551*n
    for(const s of side){
      const z=.514*s
      for(const t of side){
        const x=u+.671*t
        m.add(tire,'#222d2b',x,.504,z,1,1,1)
        m.pipe(ash,x,.504,z,.107,.171,pi/2)
        for(let i=0;i<6;i++)m.box('#bbc8cc',x,.504,z,.45,.015,.015,0,0,i*pi/6)
        m.box(ash,x,.829,z,.481,.039,.134)
        m.pipe(tube,x,.504,0,.073,1.047,pi/2)
      }
      m.box(tube,u,.496,z*.738,1.616,.087,.073)
      bar(m,tube,[u-.693,.531,z*.738],[u-.527,1.309,z*.738],.049)
      bar(m,tube,[u+.716,.532,z*.738],[u+.411,1.189,z*.738],.069)
      bar(m,ash,[u-.717,.79,z*.714],[u-.807,2.11,z*.745],.033)
      bar(m,ash,[u+.623,.82,z*.714],[u+.71,2.11,z*.745],.033)
      m.box(tube,u-.241,1.092,z*.738,.621,.054,.063)
      m.pipe(k.lamps,u+.869,.871,z*.72,.156,.082,0,pi/2)
    }
    m.box(iron,u-.292,.895,0,.411,.119,.919)
    m.box(iron,u-.496,1.213,0,.085,.241,.961,0,0,.119)
    m.box(tube,u+.661,.924,0,.333,.246,.681)
    for(let i=-5;i<=5;i++)m.box(ash,u+.831,.924,i*.058,.011,.151,.026)
    m.box(iron,u+.419,1.163,0,.059,.066,.543)
    for(let i=0;i<2;i++){
      m.box(iron,u+.117,.704,.344-i*.671,.178,.073,.156)
      m.box(tube,u+.07,.641,.308-i*.626,.041,.218,.082)
    }
    for(let j=0;j<3;j++)shade.box(j===1?'#3d70b6':fabric,u,0,.392*(j-1),1.939,.069,.405,.129*(j-1))
    shade.box(fabric,u-.971,-.057,0,.037,.155,1.204)
    shade.box(fabric,u+.971,-.057,0,.037,.155,1.204)
  }
  const q=local(lakeAxis,-2.672,v)
  const row=k.place(m,'hire cycles',q,lakeAxis.yaw-pi/2)
  const canopies=shade.finish(row,'cycle canopies')
  canopies.position.y=2.136
  k.animate(f=>{
    canopies.scale.z=hireOpen(f.hour,f.rain)?.991:.31
    return 0
  })
}

function jetty(k:Kit) {
  const deck=new Module(),rope='#8a8b81'
  for(const [u,v,w,d] of [[-6.162,-.811,4.795,5.03],[-9.59,-1.331,2.01,15.342],
    [-15.06,-1.337,8.913,1.834]]){
    deck.box(iron,u,-.193,v,w,.456,d)
    const n=Math.ceil(w/.243)
    for(let j=0;j<n;j++)deck.box(j%4?'#b09f86':'#c6ae8c',u-w/2+(j+.5)*w/n,.057,v,w/n-.014,.071,d)
    for(const s of side){
      deck.box(ash,u,.044,v+d*.5*s,w+.117,.124,.097)
      for(const t of side){
        const x=u+w*.485*s,z=v+d*.489*t
        deck.pipe(white,x,.304,z,.166,1.406)
        deck.pipe(ash,x,.91,z,.218,.15)
        deck.add(bead,white,x,1.023,z,.166,.085,.166)
      }
    }
  }
  for(let j=0;j<3;j++)for(const s of side){
    const x=-12.153-j*3.066,z=-1.337+s*2.384
    deck.pipe(ash,x,.213,-1.337+.85*s,.109,.276)
    bar(deck,rope,[x,.221,-1.337+s*.861],[x-.162,.011,z-.819*s],.034)
    smallCraft(k,x,z,j%2?'#22a1d0':'#1685c1')
  }
  for(const v of [-7.323,-5.221,2.814,4.913])smallCraft(k,-6.947,v,'#127bb4')
  // An independent shore railing follows the path and opens at the pier.
  for(const [start,end] of [[-17,-2.841],[1.416,17.572]]){
    const l=end-start
    for(const y of [.592,.949,1.301])deck.box('#cbd3cc',-3.382,y,start+l/2,.087,.091,l)
    for(let j=0;j<=10;j++){
      const z=start+j*l/10
      deck.pipe(white,-3.382,.721,z,.145,1.32)
      deck.pipe(ash,-3.382,.318,z,.235,.316)
      if(j===2||j===8){
        deck.pipe(white,-3.382,1.946,z,.156,3.553)
        deck.pipe(ash,-3.382,3.63,z,.376,.134)
        deck.add(bead,k.lamps,-3.382,3.929,z,.409,.621,.409)
        deck.pipe(ash,-3.382,4.272,z,.516,.107)
      }
    }
  }
  deck.box('#beb294',-3.169,.034,.58,3.351,.343,35.83)
  for(const s of side){
    for(let i=0;i<53;i++){
      const a=2.38*i,x=s>0?-5.253-i*.21:-5.716-i*.341
      const z=s>0?Math.min(27.789,16.55+.291*i):Math.max(-20.459,-16.835-.237*i)
      const w=k.random()*1.033+.472
      deck.add(leaf,['#938676','#ab9e8b','#bfb490'][i%3],
        x+.617*Math.cos(a),-.224,z+Math.sin(a),w,w*.813,w*.78,.13,a)
    }
  }
  k.place(deck,'boat landing',disLake,lakeAxis.yaw)
}
function water(k:Kit){
  const m=new Module(),ripples=paint(128,128,c=>{
    c.fillStyle='#458788';c.fillRect(0,0,128,128)
    for(let j=0;j<380;j++){
      c.fillStyle=['#316e72','#599694','#3e7e80','#90b7a5','#66968f'][j%5]
      c.fillRect(Math.floor(k.random()*128),Math.floor(k.random()*128),1,2+Math.floor(k.random()*9))
    }
  })
  const map=repeated(ripples,1,1)
  const waves=new T.MeshPhongMaterial({map,shininess:19,specular:'#40746a'})
  // Match the original landing in local metres but keep the full mapped
  // shoreline visible from both bridges and the west approach.
  const bank=(path:number[][])=>path.map(([x,z])=>{
    const q=fromLake({x,z})
    return new T.Vector2(q.u,-q.v)
  })
  const island=bank(inspirationIslet)
  const outline=new T.Shape(bank(inspirationBank))
  outline.holes.push(new T.Path(island))
  const basin=new T.ShapeGeometry(outline),uv=basin.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/11.02,uv.getY(i)/16.23)
  m.add(basin,waves,0,-.404,0,1,1,1,-pi/2)
  const jets=new Module()
  for(let i=0;i<95;i++){
    const t=k.random()*pi*2,r=.132+k.random()*.935,h=4.093+k.random()*6.4
    jets.add(leaf,i%2?'#b9ddd7':'#ecf3dd',Math.sin(t)*r,h/2,Math.cos(t)*r,.129,h,.153)
    jets.add(leaf,white,Math.sin(t)*r*1.5,h+.324,Math.cos(t)*r*1.5,.143,.307,.143)
  }
  const mist=k.place(jets,'fountain',local(lakeAxis,-29.463,-7.6),lakeAxis.yaw)
  for(let i=0;i<5;i++)m.add(new T.RingGeometry(1.84+i*.314,1.87+i*.314,32),
    '#b1ccb9',-29.463,-.377,-7.6,1,1,1,-pi/2)
  const ledge=new T.ExtrudeGeometry(new T.Shape(island),{depth:1.641,bevelEnabled:false})
  m.add(ledge,hedge,0,-1.308,0,1,1,1,-pi/2)
  for(let j=0;j<17;j++) {
    const a=j*2.391,r=2.819+j*.403
    const loc=fromLake({x:-2137.7+r*Math.cos(a),z:5789.12+r*.727*Math.sin(a)})
    m.add(leaf,hedge,loc.u,.626,loc.v,4.426,2.98,5.681,.18,j)
    if(j%2===0)tree(k,m,loc.u,loc.v,k.random()*4.812+5.369)
  }
  const lake=k.place(m,'Inspiration Lake',disLake,lakeAxis.yaw)
  k.animate(f=>{
    if(lake.visible)map.offset.x=(f.time*.022)%1
    mist.visible=lake.visible&&lakeOpen(f.hour)
    mist.scale.y=.859+.221*Math.sin(f.time*1.528)
    return 0
  })
  jetty(k)
  cycleRack(k,-11.122,2)
  cycleRack(k,11.735,1)
}

function visitors(k:Kit){
  for(const [title,path,n,returning] of [
    ['station bus link',carParkWalk,7,false],
    ['walking to the lake',fantasyWalk.slice(0,6),7,false],
    ['returning to the train',fantasyWalk.slice(4),5,true],
    ['underpass',tunnelWalk,2,false],
    ['arrival walk',approachWalk.slice(3),6,false],
    ['leaving the lake',approachWalk.slice(3),4,true],
    ['Inspiration Drive',driveWalk,3,true],
    ['shore walk',lakeWalk,6,false],['shore return',lakeWalk,4,true],
  ] as const) {
    const draw=stream(k.root,k.art,title,path,n,returning?-1:1)
    const origin=path[Math.floor(path.length/2)]
    k.animate(f=>{
      const lake=path===lakeWalk||path.at(-1)===disLake
      const active=(lake?lakeOpen(f.hour):f.hour>7.3&&f.hour<20.1)&&gap(f.p,origin)<113
      const crowds=(f.day%7<5?.65:1)*(f.rain?.53:1)*(f.hour>16.81&&!returning?.61:1)
      return draw(f.time,active?Math.round(n*crowds):0,f.rain&&path!==tunnelWalk,f.yaw,returning,1.56,f.p)
    })
  }
  const pair=new T.Group(),origin=lakeBay[6]
  pair.name='Island · people · R8 · Inspiration Drive'
  pair.position.set(origin.x,0,origin.z)
  k.root.add(pair)
  // People waiting under the trees get up as the two walkers arrive.
  const waiting=actor(pair,k.art,2,1.704),at=local(lakeAxis,23.041,19.224)
  k.animate(f=>{
    if(f.rain||f.hour<7.5||f.hour>=19.5||gap(f.p,at)>49){waiting.hide();return 0}
    const child=alighter(f.clock,1)
    const rise=child?T.MathUtils.smoothstep(child.dist,125,129)*(1-T.MathUtils.smoothstep(child.dist,135,138)):0
    const q=local(lakeAxis,23.041,19.224-rise*.573)
    waiting(q.x-origin.x,q.z-origin.z,'right',rise,rise>0&&rise<1,.22+.479*(1-rise),f.yaw,rise<.42)
    return 1
  })
  for(const i of [0,1]){
    const visitor=actor(pair,k.art,0,1.691),shade=parasol(i)
    visitor.mesh.material.alphaHash=true
    visitor.mesh.material.alphaTest=.024
    shade.name='umbrella'
    shade.scale.setScalar(.816)
    pair.add(shade)
    k.animate(f=>{
      const p=alighter(f.clock,i)
      const dist=p?gap(f.p,p):Infinity
      shade.visible=false
      visitor.hide()
      if(!p||dist>51)return 0
      const x=p.x-origin.x,z=p.z-origin.z
      const alpha=p.alpha*T.MathUtils.smoothstep(dist,.604,1.361)
      const right=p.dx*Math.cos(f.yaw)-p.dz*Math.sin(f.yaw)>0
      visitor.shift(p.row)
      visitor.mesh.material.opacity=alpha
      visitor(x,z,right?'right':'left',p.dist,true,.22,f.yaw,false,alpha>.46)
      shade.visible=f.rain&&alpha>.59&&p.dist>21
      shade.position.set(x,2.21,z)
      return Number(alpha>.46)
    })
  }
}

export function inspiration(k:Kit){
  carPark(k)
  fantasy(k)
  subway(k)
  forecourt(k)
  water(k)
  circulation(k)
  visitors(k)
}
