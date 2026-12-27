import { fantasyGarden } from './resortGarden'
import * as T from 'three'
import source from '../../data/blocks/tst-canton-demo/resort-verges.json' with {type:'json'}
import { Module,seeded } from './art'
import { type Kit,aim,bar,iron,jade,leaf,nameplate,palm,side,tree } from './resortKit'
import { fantasyWalk } from './resortLayout'
import { resortPoint } from './resortDriveLayout'
import { gap,local,type Point } from './road'
import { servicesDepot } from './resortDepot'

const world={x:0,z:0},steel='#5b666b',mark='#f0e6cc'
const foliage=new T.IcosahedronGeometry(.5)
const crown=['#325348','#405c41','#4a6335','#435644','#638244','#345c44','#507b4a']
const bark='#725a41'
const lakeHeading=-Math.PI/2
function within(a:Point,ring:number[][]){
  let inside=false
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[u,v]=ring[i]
    if((z>a.z)!==(v>a.z)&&a.x<(u-x)*(a.z-z)/(v-z)+x)inside=!inside
  }
  return inside
}
function canopy(m:Module,x:number,z:number,h:number,rand:()=>number){
  m.pipe(bark,x,h*.36,z,.062*h,h*.78)
  const tone=Math.floor(rand()*crown.length)
  for(let j=0;j<3;j++){
    const d=h*(.62+rand()*.302),theta=j*2.076+h
    m.add(foliage,crown[(tone+j)%crown.length],x+.184*h*Math.sin(theta),h*(.61+.145*j),z+.183*h*Math.cos(theta),
      d,d*(.726+j*.103),d,0,theta)
  }
}
function fringe(k:Kit){
  const rand=seeded(318582)
  // Keep the two R8 approaches, the footway and the service yards open.
  // The far ridge uses canopy clusters. A few foreground specimens have
  // separate boles, forks and a lower layer of palms.
  const corridor:Point[]=[]
  for(const [a,b] of [[0,658],[8375,9159]])for(let u=a;u<b;u+=6)corridor.push(resortPoint(u))
  const wooded=source.trees.map(a=>a.xz)
  for(let x0=-2020;x0< -1690;x0+=66)for(let z0=5290;z0<5980;z0+=69){
    const m=new Module()
    let count=0
    for(let j=0;j<91;j++){
      const x=x0+66*rand(),z=z0+69*rand()
      if(x> -1822&&z>5442&&z<5576||x< -1973&&z>5670||x< -1887&&z>5770&&z<5869)continue
      if(x> -1888&&z>5576&&z<5720||x> -1935&&x< -1830&&z>5712&&z<5791)continue
      if(x> -1840&&z<5445&&x< -1749||z<5415&&x> -1880&&x< -1811)continue
      if(z>5450&&z<5680&&x> -1890&&x< -1810)continue
      if(z>5796&&z<5910&&Math.abs(z-.77*(x+1942)-5810)<16)continue
      const h=6+rand()*10
      const wood=wooded.some(ring=>within({x,z},ring))
      if(!wood&&!(x< -1878&&z<5541||z>5880||x> -1770&&z<5430))continue
      if(corridor.some(q=>(x-q.x)**2+(z-q.z)**2<(h*.64+8)**2))continue
      canopy(m,x,z,h,rand)
      count++
    }
    if(count){
      const p={x:x0+33,z:z0+34}
      const group=k.place(m,'woodland '+x0+' '+z0,world,0,f=>gap(f.p,p)>(f.follow||f.p.y<1.5?74:0))
      group.traverse(o=>o.castShadow=false)
    }
  }
  const m=new Module()
  for(let j=0;j<55;j++){
    const z=5253+rand()*216,x=-2010+rand()*89
    m.add(leaf,j%3?'#4a6749':'#618255',x,1,z,61+rand()*13,14+rand()*32,50+rand()*31,.1,rand())
  }
  for(let j=0;j<54;j++)canopy(m,-1926+rand()*37,5350+rand()*185,7+rand()*10,rand)
  k.place(m,'Fantasy Road outer slope',world,0)
}

function hatchback(m:Module,x:number,z:number,c:string,d:number){
  m.box(iron,x,.25,z,1.77,.293,4.324)
  m.box(c,x,.686,z,1.915,.661,4.411)
  m.box('#334651',x,1.145,z-d*.213,1.729,.633,2.713)
  m.box(c,x,1.479,z-d*.278,1.753,.139,2.491)
  for(const s of side){
    m.box(c,x+s*.852,1.172,z,.088,.615,.133)
    m.box('#e44836',x+s*.617,.717,z-2.214*d,.45,.183,.09)
    m.box('#ffebd5',x+s*.593,.717,z+2.197*d,.541,.147,.088)
    for(const sign of side)m.box('#253038',x+s*.887,.283,z+sign*1.438,.254,.502,.574)
  }
  m.box('#e5c84d',x,.587,z-d*2.221,.49,.184,.064)
}
function parks(k:Kit){
  const rand=seeded(157475259)
  const vehicles=['#676c76','#b75342','#eeeeea','#44667f','#617372','#e6c778','#dddace','#c3c9c9']
  for(const item of source.carParks){
    if(item.id===157475290)continue
    const m=new Module()
    const points=item.xz
    const x0=Math.min(...points.map(p=>p[0])),x1=Math.max(...points.map(p=>p[0]))
    const z0=Math.min(...points.map(p=>p[1])),z1=Math.max(...points.map(p=>p[1]))
    for(let z=z0+5;z<z1-2;z+=17.2)for(let x=x0+2;x<x1-2;x+=2.746){
      if(!within({x,z},points))continue
      m.box('#767577',x,-.025,z,2.748,.082,17.21)
      for(const s of side){
        const v=z+3.039*s
        m.box(mark,x-1.32,.025,v,.083,.011,5.5)
        if(rand()<.54)hatchback(m,x,v,vehicles[Math.floor(rand()*vehicles.length)],s)
        m.box(steel,x,.079,z+s*.469,1.707,.112,.221)
      }
    }
    const block=k.place(m,'parking '+item.id,world,0)
    block.traverse(o=>o.castShadow=false)
  }
  const line=new Module()
  for(let i=0;i<9;i++){
    const x=i*4.31
    line.box('#f3e5d6',x,.028,0,.097,.014,14.11)
    if([2,4,7].includes(i))continue
    const tone=['#e8e0c9','#556f7b','#bd8962'][i%3]
    line.box(iron,x+1.977,.766,0,2.611,1.287,11.777)
    line.box(tone,x+1.977,1.314,0,2.547,1.844,11.824)
    line.box('#243b47',x+1.977,2.56,0,2.59,1.223,11.798)
    line.box(tone,x+1.977,3.236,0,2.56,.224,11.789)
    line.box('#ced1cc',x+1.977,3.447,.272,1.711,.256,4.32)
    for(const s of side){
      for(let j=0;j<9;j++)line.box(steel,x+1.977+1.296*s,2.547,j*1.326-5.33,.063,1.207,.108)
      for(const v of [-3.428,3.797])line.box(iron,x+1.977+1.181*s,.502,v,.431,1.001,1.05)
    }
  }
  k.place(line,'coach bays',{x:-1832,z:5588},-.38)
}

function laneEnds(k:Kit){
  const o=fantasyWalk[1],yaw=aim(o,fantasyWalk[6]),m=new Module()
  // A single sealed surface under the splayed taxi lanes avoids an
  // artificial patch of lawn right across the coach entrance.
  m.box('#56555e',-37,-.059,10.94,74,.167,18.331)
  for(const v of [6.657,14.718]){
    for(let i=0;i<9;i++)m.box(mark,-6.5*i-3.25,.031,v,2.832,.01,.116)
    for(const d of side)m.box(mark,-26,.031,v+3.38*d,52,.01,.126)
  }
  for(let i=0;i<7;i++){
    const x=-7.03*i-4
    m.box('#909181',x,.189,10.643,6.994,.357,.807)
    m.box('#526f44',x,.512,10.643,7.03,.712,.745)
    if(i%2)palm(m,x,10.643,7.856)
  }
  k.place(m,'Fantasy Road taxi turn',o,yaw)
  const join=new Module()
  for(const street of source.streets.filter(v=>[467478824,715034756,197290021,31890249,1311245993,160663211].includes(v.id))){
    const road=street.xz.map(([x,z])=>({x,z}))
    for(let i=0;i<road.length-1;i++){
      const a=road[i],b=road[i+1],route=street.id
      if(route===197290021&&(a.x< -1939||b.x< -1939)||route===31890249&&(a.x< -1956||b.x< -1956))continue
      const heading=aim(a,b),x=(a.x+b.x)/2,z=(a.z+b.z)/2,w=gap(a,b)
      const sideRoad=route===1311245993||route===160663211
      join.box('#666167',x,-.058,z,w+.275,.136,sideRoad?6.477:8.073,0,heading)
      for(let j=2;j<w-1;j+=6.77){
        const p=local({...a,yaw:heading},j,0)
        join.box(mark,p.x,.015,p.z,2.219,.008,.117,0,heading)
      }
    }
  }
  k.place(join,'Fantasy Road and Magic Road',world,0)
}
function lakeside(k:Kit){
  const m=new Module(),rand=seeded(164315189)
  // A planted centre, low granite kerbs and a public shelter. The opening
  // where the queue spills out is wide enough for the outside rear corner.
  m.pipe('#b3a88d',-1958.02,.081,5846.55,10.336,.181)
  m.pipe('#597742',-1958.02,.21,5846.55,9.948,.169)
  for(let j=0;j<24;j++){
    const a=Math.PI*j/12,d=3.493+rand()*.628
    const x=-1958.02+Math.cos(a)*d,z=5846.55+Math.sin(a)*d
    m.add(leaf,'#70904a',x,.77,z,1.452,1.056,1.773,.1,j)
    m.add(leaf,j%4?'#ebbd67':'#c76152',x,.967,z,.992,.792,1.106)
  }
  const island=new Module()
  for(let j=0;j<3;j++)palm(island,-1958.02+Math.sin(j*2.094)*2,5846.55+Math.cos(j*2.094)*2,7.73+rand()*2.84)
  for(const d of side){
    m.box('#a5a88b',-1958.02+d*3.492,.091,5834.75,.218,.234,16.131)
    for(let j=0;j<28;j++){
      const z=5826.86+j*.583
      m.add(leaf,j%2?'#527840':'#729347',-1958.02+d*2.994,.519,z,1.082,1.115,1.372,0,j)
    }
  }
  for(let j=0;j<5;j++)tree(k,island,-1958.02,5826.97+j*3.285,4.394+rand()*2.245)
  for(let j=0;j<38;j++){
    const x=-1936+rand()*36,z=5876+rand()*23
    canopy(m,x,z,5.49+rand()*3,rand)
  }
  for(let i=0;i<25;i++){
    const x=-1967.2+i*2.394
    m.add(leaf,i%2?'#426436':'#608149',x,1.072,5865.41,4.193,2.41,3.028,0,i)
    if(i%2===0)canopy(m,x,5875.86,5.344+rand()*2.467,rand)
  }
  m.box('#646562',-1931,.012,5838.8,19.651,.142,31.47)
  for(let j=0;j<9;j++){
    const v=5825.427+j*2.943
    m.box(mark,-1935.47,.091,v,6.289,.013,.084)
    if(j%4!==0){
      m.box(iron,-1935.338,.413,v+1.42,4.524,.583,1.894)
      m.box(j%2?'#d9d5ca':'#516574',-1935.338,.822,v+1.42,4.551,.612,1.881)
      m.box('#324554',-1935.108,1.247,v+1.42,2.98,.67,1.814)
      m.box('#dddcd7',-1935.108,1.605,v+1.42,2.898,.145,1.891)
    }
  }
  const bayPalms=new Module()
  for(const v of [5827,5836,5845,5853])palm(bayPalms,-1940.71,v,7.541+rand()*1.725)
  const o={x:-1947.87,z:5837.54}
  // The approaching passenger looks towards the car park. While waiting,
  // the camera turns to face the bay across the planted turning island.
  k.place(island,'turning circle trees',world,0,f=>f.p.y>1.58&&!f.follow||gap(f.p,o)>36)
  k.place(bayPalms,'car park palms',world,0,f=>f.p.y>1.58&&!f.follow||gap(f.p,o)>33||Math.sin(f.yaw)<0)
  k.place(m,'Inspiration Drive garden',world,0)
  const sign=new Module(),shade=new Module()
  const stop=nameplate('迪欣湖活動中心','Inspiration Lake Recreation Centre',jade)
  const to=nameplate('R8','青嶼幹線　迪士尼樂園','#bb342c')
  sign.pipe(steel,1.67,1.953,-.579,.116,3.479)
  sign.panel(to,1.67,2.796,-.505,1.201,.894)
  sign.panel(to,1.67,2.796,-.656,1.201,.894,0,Math.PI)
  sign.box('#dfc99e',1.67,2.796,-.582,1.224,.916,.124)
  sign.box('#ebbb48',1.67,1.248,-.582,.143,.424,.143)
  for(let i=0;i<4;i++){
    const u=-.482-i*2.622
    shade.pipe(jade,u,1.724,-3.423,.153,3.117)
    shade.pipe('#d4a558',u,1.421,-3.423,.183,.186)
    shade.box(jade,u,3.293,-2.026,.149,.136,3.525)
    bar(shade,iron,[u,2.509,-3.423],[u,3.206,-2.467],.096)
    if(i===3)continue
    const a=u-1.312
    shade.box('#77a294',a,3.406,-2.026,2.64,.138,3.612,-.058)
    shade.box('#ece2cb',a,3.415,-.227,2.644,.234,.115)
    shade.box(k.lamps,a,3.276,-.764,1.276,.072,.137)
    if(i===1)shade.panel(stop,a,2.366,-3.351,4.732,.883)
    if(i>0)for(let n=0;n<3;n++)sign.box('#a7734f',a,.756,-3.148+n*.138,2.277,.116,.129)
    if(i>0)for(const d of side)sign.box(steel,a+d*.816,.467,-3,.147,.572,.441)
  }
  k.place(sign,'R8 lake pole',o,lakeHeading)
  k.place(shade,'R8 lake shelter',o,lakeHeading,f=>f.p.y>1.58||gap(f.p,o)>16||Math.sin(f.yaw)<-.7)
}
export function resortVerges(k:Kit){
  fringe(k)
  parks(k)
  laneEnds(k)
  fantasyGarden(k)
  lakeside(k)
  servicesDepot(k)
}
