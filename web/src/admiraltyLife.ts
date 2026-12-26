import * as T from 'three'
import { actor } from './actor'
import { type Art, Module } from './art'
import { admiraltyPaths } from './admiraltyLayout'
import { stream } from './islandLife'
import { type Point } from './road'

// Four through lanes underneath the pedestrian span. The clipped ends are
// outside the walking view. This is scenery, not a new boardable service.
function harcourt(scene:T.Object3D) {
  const cars=new Module()
  const palette=['#b4bbbd','#1d3037','#ddd5c7','#a83432','#445864','#314256','#8b9897']
  for(let i=0;i<16;i++) {
    const color=palette[i%palette.length], van=i%5===1, cab=i%7===3
    // One geometry batch per fleet. Offsets are applied in road coordinates.
    cars.box(color,0,.619,0,4.44,.729,1.781)
    cars.box('#35454f',-.091,1.165,0,2.706,.569,1.646)
    cars.box(cab?'#dbd6cf':color,-.147,1.482,0,2.582,.108,1.678)
    for(const s of [-1,1]){
      cars.box('#20212c',1.437*s,.341,0,.591,.683,1.845)
      cars.box('#868a84',1.437*s,.331,0,.304,.313,1.883)
      cars.box('!#fff2b9',2.231,.664,s*.619,.067,.163,.438)
      cars.box('!#ef5239',-2.235,.681,s*.613,.064,.168,.353)
      cars.box(color,-.196,1.197,s*.832,.198,.589,.073)
    }
    cars.box('#ded19f',-2.246,.487,0,.038,.144,.479)
    cars.box(van?color:cab?'#fce8a8':color,van?-1.138:-.239,van?1.52:1.57,0,
      van?2.251:.38,van?1.118:cab?.187:.074,van?1.765:.437)
  }
  const root=cars.finish(scene,'Admiralty · Harcourt traffic',914,313,.917)
  const batches=root.children.map(o=>{
    const mesh=o as T.InstancedMesh
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.boundingSphere=new T.Sphere(new T.Vector3(),68)
    const matrices=Array.from({length:mesh.count},(_,j)=>{
      const m=new T.Matrix4()
      mesh.getMatrixAt(j,m)
      return m
    })
    return {mesh,matrices}
  })
  const move=new T.Matrix4(),item=new T.Matrix4()
  return (time:number,late:boolean)=>{
    for(let i=0;i<16;i++){
      const side=i%2?1:-1,outer=i%4>=2
      const u=((time*(outer?9.1:11.8)+Math.floor(i/4)*31+(i%4)*11)%124)-62
      move.makeRotationY(side===1?0:Math.PI).setPosition(side*u,late&&!outer?-5:.229,-side*(outer?4.78:1.762))
      for(const {mesh,matrices} of batches){
        const span=matrices.length/16
        for(let j=i*span;j<(i+1)*span;j++) mesh.setMatrixAt(j,item.multiplyMatrices(move,matrices[j]))
        mesh.instanceMatrix.needsUpdate=true
      }
    }
  }
}

export function admiraltyLife(scene:T.Object3D,art:Art) {
  const activity=new T.Group(),picnic=new T.Group()
  scene.add(activity)
  activity.add(picnic)
  const people=admiraltyPaths.flat()
  const towardPark=stream(activity,art,'Tamar · visitors',people,10,-1)
  const towardStation=stream(activity,art,'Admiralty · office',people,11,1)
  const traffic=harcourt(activity)
  const mats=new Module()
  const groups=[[852.62,301.2],[843.7,277.18],[832.424,286.6],[826.642,268.6],[857.1,289.81]]
  const pairs=groups.map(([x,z],i)=>{
    const linen=['#a96d59','#47838b','#b9794f','#bc9a6b','#436d9c'][i]
    mats.box(linen,x,.213,z,2.568,.026,1.985)
    for(const side of [-1,1]) {
      mats.box('#efe7d1',x+1.09*side,.229,z,.085,.009,1.978)
      mats.box('#efe7d1',x,.229,z+.823*side,2.557,.009,.077)
      mats.pipe('#efe5cd',x+.165*side,.31,z-.145,.113,.164)
    }
    mats.box('#bd904e',x,.394,z+.472,.483,.336,.319)
    mats.box('#8b6849',x,.545,z+.472,.492,.061,.332)
    return [actor(picnic,art,i%4,1.597),actor(picnic,art,(i+2)%4,1.68)]
  })
  mats.finish(picnic,'Tamar · picnics')
  return (p:Point,yaw:number,time:number,hour:number,rain:boolean)=>{
    activity.visible=p.x>753&&p.x<1025&&p.z>185&&p.z<410
    if(!activity.visible)return 0
    const late=hour<6||hour>=23
    const rush=hour>=7&&hour<10||hour>=17&&hour<20
    traffic(time,late)
    const a=towardPark(time,late?1:rain?3:rush?8:6,rain,yaw)
    const b=towardStation(time,late?2:rush?11:5,rain,yaw,true)
    picnic.visible=!rain&&hour>=9&&hour<19.5
    if(picnic.visible) for(const [i,pair] of pairs.entries()) {
      const [x,z]=groups[i]
      pair[0](x-.617,z-.24,'left',0,false,.247,yaw,true,false)
      pair[1](x+.634,z+.268,Math.sin(time*.45+i)>.91?'left':'right',0,false,.247,yaw,true,false)
    }
    return a+b+(picnic.visible?pairs.length*2:0)
  }
}
