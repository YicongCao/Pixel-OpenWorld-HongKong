import * as T from 'three'
import { repulseSea, repulseLevel, repulseCut } from './repulseLand'
import { Module, type Art, paint, repeated, seeded } from './art'
import { gap, local, type Pose, type Point } from './road'
import { carriageways, turnLanes, southHeight, southStops, southPaths } from './southLayout'

const sides=[-1,1]
const crown=new T.IcosahedronGeometry(.5,0)
const boulder=new T.DodecahedronGeometry(.51,0)
const trunk=new T.CylinderGeometry(.31,.5,1,7)
export function place(scene:T.Object3D,m:Module,kind:string,title:string,p:Point,yaw=0) {
  return m.finish(scene,['South',kind,p.x.toFixed(1),p.z.toFixed(1),title].join(' · '),p.x,p.z,yaw)
}
export function tree(m:Module,x:number,y:number,z:number,n:number) {
  const h=4.47+1.34*Math.sin(n)
  m.add(trunk,'#6d5139',x,y+h/2,z,.371,h,.371)
  for(const s of sides) {
    m.add(trunk,'#6d503a',x+.438*s,y+h-.657,z,.195,1.784,.195,0,0,-s*.658)
    for(let j=0;j<3;j++)m.add(boulder,['#345c48','#498053','#779945'][j],
      x+.843*s,y+h+j*.586,z+.52*Math.cos(n+j*3),2.946-j*.394,1.813,2.762-j*.12,n,j,.196*s)
  }
}
const heading=(a:Point,b:Point)=>Math.atan2(a.z-b.z,b.x-a.x)
const height=(p:Point)=>southHeight(p.x,p.z,0)

// Road and scenery are generated from the same curves as the vehicle.
// Use an XZ bin to reject trees on the inner radius of a bend or approach.
function clearance() {
  const bins=new Map<number,Point[]>()
  for(const line of [...carriageways,...turnLanes,...southPaths]) {
    for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j],n=Math.ceil(gap(a,b)/2)
      for(let i=0;i<n;i++){
        const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
        const key=Math.floor(p.x/32)
        if(!bins.has(key))bins.set(key,[])
        bins.get(key)!.push(p)
      }
    }
  }
  return (p:Point,r:number)=>{
    for(let j=Math.floor((p.x-r)/32);j<=Math.floor((p.x+r)/32);j++)
      if(bins.get(j)?.some(q=>(q.x-p.x)**2+(q.z-p.z)**2<r*r))return false
    return true
  }
}

function ribbon(m:Module,line:Pose[],p:Point,surface:T.Material,profile:number[][]) {
  const xyz:number[]=[],uv:number[]=[],indices:number[]=[],n=profile.length
  let d=0
  for(let i=0;i<line.length;i++){
    const a=line[i]
    if(i)d+=gap(line[i-1],a)
    for(let j=0;j<n;j++){
      const [v,dy]=profile[j],q=local(a,0,v)
      xyz.push(q.x-p.x,height(q)+dy,q.z-p.z)
      uv.push(d/5.25,(v+dy)/5.25)
      if(i&&j){
        const k=i*n+j
        indices.push(k-n-1,k-1,k-n,k-n,k-1,k)
      }
    }
  }
  const form=new T.BufferGeometry()
  form.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  form.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  form.setIndex(indices)
  form.computeVertexNormals()
  const mesh=new T.Mesh(form,surface)
  mesh.receiveShadow=true
  m.root.add(mesh)
}

function roads(scene:T.Object3D,art:Art) {
  const asphalt=new T.MeshLambertMaterial({map:repeated(art.asphalt,1,1),side:T.DoubleSide})
  const earth=new T.MeshLambertMaterial({color:'#666054',side:T.DoubleSide})
  const green=new T.MeshLambertMaterial({color:'#677649',side:T.DoubleSide})
  const free=clearance(),random=seeded(1801)
  const paths=[...carriageways,...turnLanes]
  for(const [idx,path] of paths.entries()){
    const oneWay=idx>=carriageways.length,w=oneWay?4.286:5.91
    const dy=.008+idx*.00062
    for(let i=0;i<path.length-1;i+=38) {
      const line=path.slice(i,i+39),mid=line[Math.floor(line.length/2)]
      const m=new Module()
      ribbon(m,line,mid,asphalt,[[-w,dy],[0,dy],[w,dy]])
      if(!oneWay) {
        ribbon(m,line,mid,earth,[[-8.4,-17],[-8.4,-.048],[8.4,-.048],[8.4,-17]])
        if(height(mid)>1.64)for(const s of sides)
          ribbon(m,line,mid,green,[[s*8.405,-.169],[s*11.9,-4],[s*15,-15.4]])
      }
      for(let j=1;j<line.length;j++) {
        const a=line[j-1],b=line[j],len=gap(a,b),angle=heading(a,b)
        const bar=(v:number,h:number,c:string,thick:number,d:number)=>{
          const q=local(a,0,v),r=local(b,0,v),y=height(q),dz=height(r)-y
          m.box(c,(q.x+r.x)*.5-mid.x,y+dz*.5+h,(q.z+r.z)*.5-mid.z,
            gap(q,r)+.026,thick,d,0,heading(q,r),Math.atan2(dz,gap(q,r)))
        }
        if(!oneWay&&(j+i)%4<2)bar(0,.041,'#e9e2c4',.016,.116)
        if(oneWay)continue
        const occupied=southStops.some(s=>gap(s,a)<54)
        for(const s of sides) {
          bar(s*5.59,.038,'#e0cc95',.019,.095)
          if(occupied||[0,8,9,11,13].includes(idx))continue
          const roadSide=local(a,0,s*6.52)
          if(!free(roadSide,6.1))continue
          const y=height(roadSide),x=roadSide.x-mid.x,z=roadSide.z-mid.z
          bar(6.51*s,.736,'#84979b',.203,.134)
          if(j%2===0)m.box('#60696b',x,y+.347,z,.141,.87,.141)
          if((j+i)%21===4){
            m.pipe('#939fa2',x,y+3.063,z,.12,6.47)
            m.box('#536063',x,y+6.19,z,.298,.212,1.016,0,angle)
            m.box('!#fbe6ae',x,y+6.081,z,.203,.053,.94,0,angle)
          }
          const coast=s===1&&idx>=3&&idx<=7
          if(random()*(coast?42:6)<len) {
            const t=local(a,0,s*(9.8+random()*2.2))
            if(free(t,9.37))tree(m,t.x-mid.x,height(t)-1.2,t.z-mid.z,random()*6.3)
          }
          if(coast){
            const v=11.784+.77*Math.sin(j)
            const q=local(a,0,v)
            const u=q.x-mid.x,w=q.z-mid.z,h=height(q)
            if(free(q,10)){
              const r=1.746+.631*Math.sin(q.z*.43)
              m.add(boulder,(j+i)%2?'#7c7960':'#9a8c6b',u,h-3.486,w,2.481*r,5.082,2.187*r,.077,angle)
              if(j%3===1)m.add(crown,'#608643',u,h-.267,w,3.493,2.089,2.537,0,angle)
            }
          }
          if((i+j)%7||coast)continue
          const q=local(a,0,s*(25+random()*12))
          if(free(q,26)) {
            const scale=16+random()*14
            m.add(boulder,random()<.4?'#627e45':'#34694e',q.x-mid.x,height(q)-3,q.z-mid.z,scale,scale*1.31,scale,0,angle)
            for(let k=0;k<6;k++)m.add(crown,k%2?'#508443':'#638c44',q.x-mid.x+Math.sin(k)*8,
              height(q)+scale*.346,q.z-mid.z+Math.cos(k)*8,11,8,12,k,.12)
          }
        }
      }
      place(scene,m,'road',oneWay?'return lane':'coastal road',mid)
    }
  }
}

// Simplified shore ring. The road, promenade, beach sand and the end of the
// pier are separate meshes. The last span at Blake Pier is wholly over water.
export const shore=[
  [2282,495],[2761,495],[2812,124],[2767,18],[2755,-85],[2761,-191],
  [2768,-309],[2766,-342],[2800,-369],[2834,-396],[2865,-420],[2911,-422],[2934,-379],
  [2968,-352],[3009,-353],[3057,-358],[3138,-393],[3241,-444],[3256,-519],
  [3259,-589],[3221,-613],...repulseCut,[3254,-795],
  [3271,-859],[3364,-897],[3420,-916],[3475,-852],[3555,-825],[3611,-838],
  [3684,-894],[3732,-929],[3837,-954],[3901,-976],[3979,-931],[4041,-909],
  [4101,-891],[4226,-911],[4388,-938],[4432,-1077],[4335,-1113],
  [4271,-1142],[4247,-1168],[4231,-1192],[4259,-1211],[4298,-1213],
  [4300,-1234],[4287,-1239],[4266,-1244],[4255,-1258],[4259,-1272],
  [4279,-1303],[4338,-1320],[4409,-1377],[4519,-1394],[4701,-1429],
  [4733,-1938],[2320,-1941],
]
function terrain(scene:T.Object3D) {
  const shape=new T.Shape(shore.map(([x,z])=>new T.Vector2(x,-z)))
  const land=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshLambertMaterial({color:'#7b8255'}))
  land.rotation.x=-Math.PI/2
  land.position.y=-.173
  land.receiveShadow=true
  const water=new T.Mesh(repulseSea(),new T.MeshLambertMaterial({color:'#39848c'}))
  water.rotation.x=-Math.PI/2
  water.position.set(3475,-.816,-643)
  const base=new T.Group()
  base.name='South · terrain'
  base.add(land,water)
  scene.add(base)
  const rand=seeded(713)
  for(let i=1;i<shore.length-1;i++){
    const a=shore[i-1],b=shore[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.96)
    const p={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2}
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
    if(repulseCut.includes(a)||repulseCut.includes(b))continue
    const beach=(p.x>2771&&p.x<2865||p.x>3191&&p.x<3223&&p.z<-652)
    const m=new Module()
    if(!beach)m.box('#9b8466',0,-.61,0,n*2.96,.82,1.053)
    for(let j=0;j<n;j++) {
      const x=(j/n-.5)*n*2.96
      if(!beach)m.add(boulder,j%3?'#706b57':'#978875',x,-.637,rand()*1.1,3.437,.93,2.587,0,rand())
      for(let k=0;k<5;k++)m.box(k%2?'#74b4ac':'#a4c0b9',x,-.789,2.64+rand()*66,.49+rand()*4.21,.018,.051+rand()*.246)
    }
    place(scene,m,'shore','wavelets',p,yaw)
  }
}

function hills(scene:T.Object3D) {
  const rand=seeded(640)
  const free=clearance()
  for(const [x,z] of [[2452,47],[2601,115],[2648,-155],[2650,-310],[2772,-548],
    [2898,-565],[3069,-512],[3042,-694],[3140,-921],[3324,-1012],
    [3570,-1010],[3807,-1124],[4006,-1238],[4112,-1421],[4366,-1179],[4418,-1272],
    [4153,-1137],[4104,-1204],[4369,-1486],[4216,-1523],[4381,-1692],[4520,-1658],[3306,-280],[3530,-598]]){
    const m=new Module()
    for(let i=0;i<27;i++) {
      const u=rand()*153-76,v=rand()*151-73,scale=26+rand()*62
      if(!free({x:x+u,z:z+v},scale*.57+12))continue
      m.add(crown,['#445d46','#4a774d','#697b48'][i%3],u,-.16,v,scale,scale*1.62,scale,0,rand()*6)
    }
    place(scene,m,'hill','wooded slopes',{x,z})
  }
}

export function coastRoad(scene:T.Object3D,art:Art) {
  terrain(scene)
  roads(scene,art)
  hills(scene)
  const waves=new T.MeshBasicMaterial({map:repeated(paint(96,96,c=>{
    const rand=seeded(247)
    for(let j=0;j<69;j++){
      c.fillStyle=j%4?'#b2decd':'#205770'
      c.fillRect(rand()*96,rand()*96,rand()*14,1)
    }
  }),77,76),transparent:true,opacity:.348,depthWrite:false})
  const sea=new T.Mesh(repulseSea(),waves)
  sea.rotation.x=-Math.PI/2
  sea.position.set(3475,-.801,-643)
  scene.add(sea)
  return (t:number)=>waves.map!.offset.set(Math.sin(t*.282)*.047,t*.012)
}

// Low fishing craft and sailboats occupy the bay, not the walking deck.
// One mesh batch per mooring group. Small roll and heave move with the wash.
export function boats(scene:T.Object3D){
  const anchors=[
    [2808,-338,1.88],[2845,-367,2.45],[2874,-385,1.79],
    [3264,-712,-.357],[3262,-682,.419],[3251,-649,1.99],
    [3023,-314,-1.18],[3095,-333,-2.1],[3570,-789,.543],[3592,-814,.99],
    [2704,-318,.411],[2805,-214,1.294],[2766,-172,.41],[3754,-904,-.77],
    [4306,-1294,.27],[4317,-1279,.486],[4301,-1261,2.81],[4336,-1256,-1.159],
  ]
  const bottom=new T.CylinderGeometry(.64,.422,1,8)
  const ring=new T.TorusGeometry(.146,.047,5,12)
  const fleet=anchors.map(([x,z,yaw],i)=>{
    const fishing=i%3!==1,m=new Module(),white='#e9ddbc'
    const color=['#22737c','#ae4733','#345d72'][i%3]
    m.add(bottom,color,0,-.692,0,6.376,.917,2.057)
    m.add(bottom,white,0,-.196,0,6.683,.231,2.163)
    m.add(bottom,'#714f36',0,-.041,0,6.523,.148,2.095)
    m.box('#d5bb8c',0,.018,0,6.144,.107,1.967)
    for(const s of sides){
      m.box(white,0,.459,s*1.031,5.276,.088,.079)
      for(let j=-2;j<=2;j++)m.pipe('#a3adaf',j*1.127,.213,s*1.033,.072,.474)
      for(let j=-1;j<=1;j++)m.add(ring,'#242c32',j*1.923,-.19,s*1.182,1,1,1)
      m.box('#89c2b9',0,-.753,1.647*s,4.616,.119,.083)
    }
    if(fishing) {
      m.box('#835c40',-.459,.723,0,2.942,1.417,1.656)
      for(let j=-1;j<=1;j++)m.box('#2d4b55',-.402+j*.885,.988,0,.764,.621,1.732)
      m.box(white,-.491,1.548,0,3.312,.189,2.021)
      m.box('#2e7462',-2.446,1.484,0,1.442,.147,1.779)
      m.pipe('#46454b',.36,2.507,0,.043,2.216)
      m.pipe('!#ffe4b0',.36,3.719,0,.162,.314)
      for(const s of sides)m.pipe('#745234',-2.926,.739,s*.815,.076,1.451)
    }else{
      m.pipe('#d6ded4',-.25,4.12,0,.093,8.336)
      const shape=new T.Shape()
      shape.moveTo(0,0);shape.lineTo(3,0);shape.lineTo(0,7.226)
      const sail=new T.ShapeGeometry(shape)
      const material=new T.MeshLambertMaterial({color:white,side:T.DoubleSide})
      m.add(sail,material,-.123,.973,0,1,1,1)
      m.add(sail,material,-.343,.949,0,.852,.807,1,0,Math.PI)
      m.box(color,1.34,.914,0,3.03,.127,.118)
    }
    return place(scene,m,'sea','mooring',{x,z},yaw)
  })
  return (time:number)=>{
    for(const [j,hull] of fleet.entries())if(hull.visible){
      const phase=time*1.37+j*2.28
      hull.position.y=repulseLevel(hull.position.x,hull.position.z)+.047*Math.cos(phase)
      hull.rotation.x=.038*Math.sin(phase)
    }
  }
}
