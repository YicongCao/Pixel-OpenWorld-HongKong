import * as T from 'three'
import { Module,label,print,repeated,seeded,type Art } from './art'
import { gap,local } from './road'
import {districtPoint as loc,heading,sspCrossings,sspGreen,sspLight,sspPaths} from './sspLayout'
import {sspFront} from './sspFront'
import {sspLife} from './sspLife'
import type {Game} from './journey'

const pi=Math.PI,sides=[-1,1],slate='#49505b',pale='#eae6d4',amber='#d7a243'
function ground(scene:T.Group,art:Art){
  const paver=new T.MeshLambertMaterial({map:repeated(art.paving,13,5.2),color:'#cec6b4'})
  const granite=new T.MeshLambertMaterial({map:repeated(art.paving,2,1.22),color:'#c59f8a'})
  const asphalt=new T.MeshLambertMaterial({map:repeated(art.asphalt,14,1.24),color:'#cacfd6'})
  const base=new Module(),r=new Module()
  base.box(paver,-1295,.093,-180.15,161,.167,84.72)
  r.box(paver,-177,.096,4.17,408,.177,93.259)
  r.box(new T.MeshLambertMaterial({map:repeated(art.paving,7,1.22),color:'#ad8572'}),-303,.148,23.844,110.85,.118,10.882)
  r.box(new T.MeshLambertMaterial({map:repeated(art.paving,7,.72),color:'#cec6b4'}),-301,.142,21.36,101.779,.148,3.647)
  for(const u of [297.126,349.4])r.box(granite,-u,.134,15.55,6.895,.157,25.89)
  function road(m:Module,x:number,z:number,d:number,w:number,yaw:number,y:number){
    m.box(asphalt,x,y-.037,z,d,.074,w,0,yaw)
    const pos=(l:number,k:number)=>local({x,z,yaw},l,k)
    for(const side of sides){
      const p=pos(0,w*.5*side)
      m.box('#9c988b',p.x,y+.016,p.z,d,.039,.133,0,yaw)
      for(const v of [.129,.283]){
        const q=pos(0,(w*.5-v)*side)
        m.box(amber,q.x,y+.022,q.z,d,.012,.063,0,yaw)
      }
    }
    if(w>5.8)for(let i=2;i<d;i+=4.44){
      const q=pos(i-d*.5,0)
      m.box(pale,q.x,y+.016,q.z,2,.02,.095,0,yaw)
    }
  }
  road(base,-1295.31,-178.59,148.38,12.33,.001,.208)
  road(base,-1295.31,-155.71,31.1,3.89,pi/2,.199)
  road(r,-179.5,-6.66,369.29,11.28,0,.208)
  road(r,-4.15,1.37,67.74,6.637,-1.553,.214)
  road(r,-14.13,6.61,17.194,3.47,pi/2,.202)
  for(const [j,i] of [7,8,9,10,11,12].entries()){
    const [a,b]=sspCrossings[i],d=gap(a,b)
    const u=[46.9,102.73,147.94,192.125,237.255,246.72][j]
    road(r,-u,17.85,36.19,d-.28,pi/2,.198)
  }
  // The two narrow islands divide the three stages outside Prince Edward.
  for(const i of [1,2]) {
    const x=-1249.31,z=(sspCrossings[i][1].z+sspCrossings[i+1][0].z)/2
    base.box('#c5c1ae',x,.195,z,8.413,.087,1.706)
    base.box(amber,x,.246,z,7.728,.017,.423)
  }
  r.box('#b8c1b1',-242,.206,8.197,4.72,.058,17.722)
  for(const [j,path] of sspPaths.entries()){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],x=.5*(a.x+b.x),z=.5*(a.z+b.z),d=gap(a,b)
      const yaw=Math.atan2(a.z-b.z,b.x-a.x)
      if(j!==13||i<3)base.box(granite,x,.202+j*.0007,z,d+.1,.048,j===6?4.035:2.963,0,yaw)
      if(d<7.45||j===13&&i>2)continue
      base.box('#b49352',x,.237,z,d-.61,.013,.289,0,yaw)
      for(let p=1.19;p<d-2;p+=4.92){
        const q=local({x:a.x,z:a.z,yaw},p,0)
        base.box('#796647',q.x,.245,q.z,.071,.011,.274,0,yaw)
      }
    }
  }
  base.finish(scene,'SSP · ground west')
  r.finish(scene,'SSP · ground north',-1364.74,-164.12,heading)
  const lights=sspCrossings.map(([a,b],i)=>{
    const m=new Module(),yaw=Math.atan2(a.z-b.z,b.x-a.x),d=gap(a,b),lamp=new T.MeshBasicMaterial()
    const n=Math.round(d/.56),signal=sspLight(i)
    if(signal)for(let j=0;j<n;j++)
      m.box(amber,(j+.5)*d/n,.252,0,.235,.015,2.879)
    for(const s of sides){
      const x=s<0?0:d,z=(i===3||i===12?-s:s)*1.944
      m.box(amber,x,.246,0,.354,.037,2.947)
      for(let j=-6;j<=6;j++)m.box('#f4c36a',x,.271,j*.207,.179,.021,.126)
      if(signal){
        m.pipe('#6c7265',x,1.773,z,.103,3.129)
        m.box(iron,x,2.719,z,.452,.91,.459)
        m.box(lamp,x-s*.242,2.728,z,.049,.406,.265)
        m.box(lamp,x,2.72,z-.242,.296,.352,.048)
        m.box(amber,x,1.376,z,.236,.317,.238)
        m.box(iron,x-s*.124,1.4,z,.036,.148,.141)
      }
    }
    m.finish(scene,'SSP · signal '+i,a.x,a.z,yaw)
    return (clock:number)=>lamp.color.set(sspGreen(i,clock)?'#62f88e':'#ff493e')
  })
  return (clock:number,wet:number)=>{
    for(const paint of lights)paint(clock)
    asphalt.color.setScalar(.605-.247*wet)
  }
}
const iron='#283038'
function fittings(scene:T.Group){
  const random=seeded(2204),leaf=new T.IcosahedronGeometry(.5,1)
  const signs=[
    [-1232.86,-200.02,pi/2,'太子道西','Prince Edward Road West'],
    [-1357.22,-170.77,.413,'界限街','Boundary Street'],[-1260.16,-172.007,0,'彌敦道','Nathan Road'],[-1304.41,-172.013,0,'運動場道','Playing Field Road'],
    [20,-.757,heading,'界限街','Boundary Street'],[54,-.683,heading,'白楊街','Poplar Street'],
    [76,-.534,heading,'長沙灣道','Cheung Sha Wan Road'],[110,-.472,heading,'楓樹街','Maple Street'],
    [157,-.562,heading,'黃竹街','Wong Chuk Street'],[198,-.492,heading,'石硤尾街','Shek Kip Mei Street'],
    [254,-.471,heading,'南昌街','Nam Cheong Street'],[256,17.873,heading,'鴨寮街','Apliu Street'],
    [302.48,18.262,heading,'北河街','Pei Ho Street'],[344.23,18.254,heading,'桂林街','Kweilin Street'],
  ] as const
  for(const [a,b,yaw,zh,en] of signs){
    const p=a>0?loc(a,b):{x:a,z:b}
    const m=new Module(),color=a===256?'#276c61':'#213942'
    for(const side of sides)m.pipe(slate,side*1.154,1.792,0,.068,3.098)
    m.box(slate,0,3.027,0,3.176,.871,.104)
    m.panel(print(label(zh,en,pale,color,488)),0,3.027,.056,3.1,.822)
    m.finish(scene,'SSP · blade '+zh,p.x,p.z,yaw)
  }
  for(const [x,z,yaw] of [[-1352.79,-186.101,0],[-1360.91,-186.191,0],[-1365.34,-155.87,heading],[-1541.61,7.06,heading]]){
    const m=new Module()
    m.box('#aba091',0,.482,0,5.88,.553,1.601)
    m.box('#76634f',0,.739,0,5.373,.107,1.36)
    for(let i=-6;i<=6;i++)m.add(leaf,i%2?'#708252':'#355e4f',i*.412,.963,0,.877,.663,.898)
    m.pipe('#7d644b',0,2.313,0,.318,3.733)
    for(let i=0;i<7;i++)m.add(leaf,i%2?'#476c4a':'#647d38',2.067*Math.sin(i),4.643+random(),1.217*Math.cos(i),3.43,2.667,2.589)
    m.finish(scene,'SSP · planter',x,z,yaw)
  }
  for(const u of [26,59,85,116,135,166,179,207,224,242]){
    const p=loc(u,-.368),m=new Module()
    if(u%2){
      m.pipe(slate,0,4.157,0,.109,8.314)
      m.box(slate,0,8.252,-.948,.106,.093,2.149)
      m.box('#eee4d6',0,8.156,-2.073,.402,.213,1.243)
      m.box('!#fbdfaa',0,8.014,-2.073,.352,.061,1.182)
      for(let j=-4;j<=4;j++){
        m.pipe(slate,j*1.203,.792,0,.054,1.235)
        if(j<4)for(const y of [.519,1.379])m.box('#959189',j*1.203+.605,y,0,1.211,.056,.056)
      }
    }else{
      m.pipe('#775b4f',0,2.081,0,.29,4.034)
      for(let i=0;i<8;i++){
        const a=i*pi/4
        m.add(leaf,['#778944','#66763b','#3d664d','#7a8749'][i%4],
          1.419*Math.sin(a),4.649+random()*1.643,1.405*Math.cos(a),2.936,2.573,2.961,random(),a,.3)
      }
      m.box('#aaa69a',0,.313,0,1.363,.244,.827)
    }
    m.finish(scene,'SSP · furniture',p.x,p.z,heading)
  }
}
export function sspStreet(top:T.Group,art:Art){
  const scene=new T.Group(),people=new T.Group()
  scene.name='Sham Shui Po'
  top.add(scene)
  const surface=ground(scene,art)
  sspFront(scene,art)
  fittings(scene)
  const life=sspLife(scene,people,art)
  const cells=scene.children.map(obj=>{
    // Cast into local boxes. A world-aligned envelope at 41 degrees covers
    // the whole station forecourt and wrongly hides both entrance canopies.
    const home=obj.position.clone(),angle=obj.rotation.y
    obj.position.set(0,0,0);obj.rotation.y=0
    const mask=new T.Box3().setFromObject(obj)
    obj.position.copy(home);obj.rotation.y=angle
    const box=new T.Box3().setFromObject(obj)
    const inverse=obj.matrixWorld.clone().invert()
    const side=obj.name.startsWith('SSP · frontage')
    mask.expandByVector(new T.Vector3(side?10.3:.46,.32,.477))
    if(side)mask.max.y+=3.8
    const fixed=obj.name.startsWith('SSP · ground')
    return {obj,box,fixed,mask,inverse}
  })
  scene.add(people)
  const point=new T.Vector3(),dir=new T.Vector3(),ray=new T.Ray(),check=new T.Ray(),hit=new T.Vector3()
  return(g:Game,yaw:number,eye?:T.Vector3)=>{
    const {x,y,z}=g.p
    scene.visible=!g.rail&&x< -1192&&x> -1678&&z> -247&&z<137
    if(!scene.visible)return 0
    point.set(x,y+1.289,z)
    if(eye)dir.subVectors(eye,point).normalize()
    else dir.set(Math.sin(yaw),.578,Math.cos(yaw)).normalize()
    ray.set(point,dir)
    for(const {obj,box,fixed,mask,inverse} of cells){
      if(fixed)continue
      const distance=box.distanceToPoint(point)
      obj.visible=distance<62
      if(!obj.visible||distance>36)continue
      check.copy(ray).applyMatrix4(inverse)
      if(mask.containsPoint(check.origin)||check.intersectBox(mask,hit)&&hit.distanceToSquared(check.origin)<34**2)obj.visible=false
    }
    surface(g.clock,g.rainAmount)
    return life(g,yaw)
  }
}
