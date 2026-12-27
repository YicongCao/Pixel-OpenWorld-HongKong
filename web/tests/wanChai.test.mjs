import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3,Vector3,Raycaster } from 'three'
import { cameraClearance } from './camera-clearance.mjs'
import { build,roadClearance } from './road-clearance.mjs'
import { wanPaths,wanRamps,wanLift,wanCrossings,wanPorts,railSurface } from '../src/wanChaiLayout.ts'
import { wacWalk,islandVisible } from '../src/islandLayout.ts'
import { nextYaw } from '../src/islandNetwork.ts'
import { walkable } from '../src/walk.ts'
import { planWalk } from '../src/network.ts'
import { gap } from '../src/road.ts'
import { advance,newGame,go } from '../src/journey.ts'
import { encode,decode } from '../src/save.ts'
import { wanTramState,wanPedGreen } from '../src/wanTramLayout.ts'

const approachesWithLift=[...wanPaths,...wanRamps,wanLift,...wanCrossings,wacWalk.slice(-3)]
const approaches=[...wanPaths,...wanRamps,...wanCrossings,wacWalk.slice(-3)]
async function district(scene,art) {
  const {wanChai}=await import('../src/wanChai.ts')
  const {island}=await import('../src/island.ts')
  const {islandEntrances}=await import('../src/islandRail.ts')
  const group=scene.clone(false),doors=scene.clone(false)
  scene.add(group,doors)
  island(group,art)
  islandEntrances(doors,art)
  const tick=wanChai(scene,art)
  return (p,yaw)=>{
    for(const q of group.children)q.visible=islandVisible(q.name,p.x,p.z,yaw,p.y)
    for(const q of doors.children)q.visible=q.name==='MTR · WAC-A5'&&p.y>=6
    tick(p,yaw,16.2,14,true,6)
  }
}
function skip(obj){
  for(let p=obj;p;p=p.parent){
    if(p.name.startsWith('Island · ')){
      const [,,x,z]=p.name.split(' · ')
      if(+x<1010||Math.abs(+z)>150)return true
    }
    if(/people|pedestrians|umbrella|passengers|travelers|White hat|Tram · (car|east|west)|moving combs/i.test(p.name))return true
  }
  return false
}
test('Wan Chai approaches have a supported unobstructed path past the lift, stairwells and tram tracks',async()=>{
  const body=new Box3(new Vector3(-.18,.25,-.18),new Vector3(.18,1.97,.18))
  const clear=await roadClearance(district,skip)
  for(const path of approaches)for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j],n=Math.ceil(gap(a,b)/.318)
    for(let i=0;i<=n;i++){
      const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
      const y=wanCrossings.includes(path)?railSurface(x,z):(a.y??.22)+((b.y??.22)-(a.y??.22))*t
      // The lift cabin is generated at G. Inspect its moving floor separately.
      if(y>5.9&&gap({x,z},wanLift[1])<1.32)continue
      clear({x,y,z},body)
    }
  }
})
test('Wan Chai ground and bridge camera coverage including the A3 and A5 entrances',async()=>{
  const check=await cameraClearance(district,{skip})
  for(const [distance,rise] of [[30,2.65],[22,1.62],[38,3]])for(const orbit of [0,Math.PI/9,-Math.PI/9]){
    const hits=check(approachesWithLift,nextYaw,{stride:1.1,distance,rise,orbit,height:1.56})
    assert.deepEqual(hits.slice(0,2),[],JSON.stringify([distance,hits.length,[...new Set(hits.map(x=>x.name))]]))
  }
})
test('four tram crossings are bidirectional and wait for both tracks through a full circuit',()=>{
  for(const arm of wanCrossings)for(const [a,b] of [arm,arm.toReversed()]){
    assert.deepEqual(planWalk(a,b).map(v=>v.link),['signal'])
    for(let t=0;t<90;t+=4.5){
      let g=newGame(),saved=false
      g.clock=t
      Object.assign(g.p,a)
      go(g,b)
      for(let i=0;i<20*80&&g.phase!=='foot';i++){
        advance(g,.05)
        if(g.phase!=='crossing')continue
        assert(wanPedGreen(a.z,g.clock))
        if(!saved&&gap(g.p,b)<8){g=decode(encode(g));saved=true}
        for(const tram of Object.values(wanTramState(g.clock))){
          const dx=g.p.x-tram.x,dz=g.p.z-tram.z
          assert(Math.abs(dx*Math.cos(tram.yaw)-dz*Math.sin(tram.yaw))>5||
            Math.abs(dx*Math.sin(tram.yaw)+dz*Math.cos(tram.yaw))>1.43)
        }
      }
      assert(saved&&g.phase==='foot'&&gap(g.p,b)<.001)
    }
  }
})
test('all Johnston Road waypoints connect to the old bridge and preserve the separate lift levels',()=>{
  const start=wacWalk.at(-1)
  for(const [k,p] of wanPorts){
    assert(walkable(p.x,p.z,p.y),k)
    for(const [a,b] of [[start,p],[p,start]])assert(planWalk(a,b).length,k)
  }
  for(const [a,b] of [wanLift,wanLift.toReversed()])assert.deepEqual(planWalk(a,b).map(s=>s.link),['lift'])
})

test('both ends of the lift and every cabin height support the rider',async()=>{
  let tick
  const scene=await build(async(group,art)=>{tick=await district(group,art)})
  const cage=scene.getObjectByName('WAC · lift cabin')
  for(let i=0;i<=38;i++){
    const p={...wanLift[0],y:.22+i*6.38/38}
    tick(p,nextYaw(p))
    scene.updateMatrixWorld(true)
    assert(cage.visible&&Math.abs(cage.position.y-p.y)<.001)
    const ray=new Raycaster(new Vector3(p.x,p.y+.18,p.z),new Vector3(0,-1,0),0,.215)
    assert(ray.intersectObject(cage,true).length)
  }
})

import { basketPlay,footballPlay,pitchSeconds,practiceSeconds,bounceTime,netTime,onCourt,busy } from '../src/southornPlay.ts'
import { wanMarketRamps,wanMarketPorts,leeGallery } from '../src/wanMarketLayout.ts'
import { routes,available } from '../src/packages.ts'
import { beginRoute } from '../src/leisure.ts'
import { manley,ports } from '../src/harbourLayout.ts'

test('the basketball crosses the rim, rebounds off the floor and returns to the shooter',()=>{
  const net=basketPlay(netTime),bounce=basketPlay(bounceTime)
  assert(Math.abs(net.x-5.259)<1e-4&&Math.abs(net.y-2.796)<1e-4)
  assert(Math.abs(bounce.y-.149)<1e-4&&basketPlay(bounceTime+.03).y>bounce.y)
  for(let j=1;j<=700;j++){
    const dt=practiceSeconds/700,t=dt*j
    const p=basketPlay(t),prev=basketPlay(t-dt)
    assert(Math.abs(p.x-prev.x)<dt*6&&Math.abs(p.y-prev.y)<dt*10)
    assert(p.y>=.149&&p.y<4.6&&Math.abs(p.x)<5.34)
    assert(Math.abs(p.shooterX-prev.shooterX)<.022&&Math.abs(p.catcher-prev.catcher)<.022)
  }
  for(let j=1;j<=2000;j++){
    const dt=pitchSeconds/2000,t=dt*j
    const a=footballPlay(t),b=footballPlay(t-dt)
    assert(gap(a,b)<.089&&a.y>=.159&&Math.abs(a.x)<14&&Math.abs(a.z)<6)
    a.team.forEach((p,i)=>assert(gap(p,b.team[i])<.036))
  }
  assert(!onCourt(5,false)&&onCourt(17,false)&&!onCourt(17,true))
  assert(!busy(13,2)&&busy(17,2)&&busy(13,5))
})

test('no regional surface over Exit D, including both ends of both escalators',async()=>{
  const check=await cameraClearance(async(group,art)=>{
    const {harbourDrive}=await import('../src/harbourDrive.ts')
    const render=harbourDrive(group,art),g=newGame()
    return (p,yaw)=>{
      Object.assign(g.p,p)
      render(g,yaw,0,46,false)
    }
  },{skip})
  const routes=[[wanMarketPorts[0][1],wanMarketRamps[0][0]],...wanMarketRamps.slice(0,2),leeGallery]
  const below=routes.map(path=>path.map(p=>p.y<0?p:{x:p.x,z:p.z,y:.09}))
  for(const orbit of [0,-Math.PI/9,Math.PI/9]){
    const hits=check(below,nextYaw,{distance:20,rise:.98,stride:.41,height:1.512,orbit})
    assert.deepEqual(hits.slice(0,1),[])
  }
})

test('six Wan Chai itineraries complete after repeated saves, across both shores and three levels',()=>{
  for(let i=38;i<=43;i++){
    let g=newGame()
    if(!available(g,i))Object.assign(g.p,routes[i].start)
    assert(beginRoute(g,i,routes[i].steps.length,0))
    for(let n=0;n<60000;n++){
      if(n%300===0)g=decode(encode(g))
      advance(g,.05)
      assert(!g.error)
      if(!g.rail&&['foot','approach'].includes(g.phase))assert(walkable(g.p.x,g.p.z,g.p.y))
      if(!g.itinerary.length&&g.phase==='foot')break
    }
    assert(g.phase==='foot'&&!g.rail&&!g.itinerary.length)
    assert(gap(g.p,i===39?ports.get('灣仔站 D'):manley)<.02)
    assert.deepEqual([g.trips,g.rides],[[0,2],[0,0],[0,1],[1,1],[0,3],[0,2]][i-38])
  }
})

import { cellWidth,cellHeight,anchor,clips,kits,views,courtPixels,atlasWidth } from '../src/courtAtlas.ts'
test('each court animation frame fits a padded cell and grounds the supporting foot',()=>{
  const pixels=courtPixels()
  for(const [i,frame] of clips.entries())for(let j=0;j<kits.length*views.length;j++){
    let bottom=0,area=0
    for(let y=0;y<cellHeight;y++)for(let x=0;x<cellWidth;x++){
      const alpha=pixels[4*((j*cellHeight+y)*atlasWidth+i*cellWidth+x)+3]
      if(!alpha)continue
      assert(alpha===255&&x>=2&&x<cellWidth-2&&y>=2&&y<cellHeight-2,frame)
      area++
      bottom=y
    }
    assert.equal(bottom,anchor[1]-1,frame)
    assert(area>300&&area<1100,frame)
  }
})

test('the external tram camera can see the carriage from both sides of Southorn',async()=>{
  let frame,look,pose
  const scene=await build(async(root,art)=>{
    const {wanChai}=await import('../src/wanChai.ts')
    const {tramLens}=await import('../src/tramLens.ts')
    const {tramVehicle}=await import('../src/tramRide.ts')
    frame=wanChai(root,art);look=tramLens;pose=tramVehicle
  })
  const {PerspectiveCamera}=await import('three')
  const {tramDue,tramLeave}=await import('../src/tramRide.ts')
  const eye=new PerspectiveCamera(32,16/9,.08,180)
  const ray=new Raycaster(),target=new Vector3()
  const blocked=[]
  for(const [from,to] of [[0,2],[3,4]]){
    const r={from,to,cycle:0,step:'seat',upper:true}
    for(let t=tramDue(r)+15;t<tramLeave(r)-5.3;t+=.75){
      const car=pose(r,t)
      for(const turn of [0,-1,1]){
        const inside=look(eye,r,t,2,turn)
        assert(!inside)
        const p={x:car.x+Math.cos(car.yaw)*.885+Math.sin(car.yaw)*.588,
          z:car.z-Math.sin(car.yaw)*.885+Math.cos(car.yaw)*.588,y:2.988}
        frame(p,eye.rotation.y,t,18.82,false,5,undefined,r,inside)
        const meshes=[]
        scene.traverseVisible(o=>{
          if(o.isMesh&&o.material.depthWrite&&!o.material.transparent&&!skip(o))meshes.push(o)
        })
        target.set(car.x,2.21,car.z).sub(eye.position)
        ray.far=target.length()-4
        ray.set(eye.position,target.normalize())
        const [hit]=ray.intersectObjects(meshes,false)
        if(hit)blocked.push([from,t,turn,hit.object.parent.name])
      }
    }
  }
  assert.deepEqual(blocked.slice(0,4),[],JSON.stringify([blocked.length,[...new Set(blocked.map(v=>v[3]))]]))
})
