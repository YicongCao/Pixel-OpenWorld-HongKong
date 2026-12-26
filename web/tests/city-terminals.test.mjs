import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {roadClearance} from './road-clearance.mjs'
import {terminalPaths,kowD1,hokA} from '../src/cityTerminalsLayout.ts'
import {kowloonPaths,kowloonRamps,sky} from '../src/kowloonDriveLayout.ts'
import {cenWalk} from '../src/islandLayout.ts'
import {cenA} from '../src/islandRailLayout.ts'
import {airA,airD,airBus,airWindow} from '../src/airportLayout.ts'
import {disA,disLake} from '../src/resortLayout.ts'
import {planWalk,distance} from '../src/network.ts'
import {walkable} from '../src/walk.ts'
import {gap} from '../src/road.ts'
import {advance,newGame} from '../src/journey.ts'
import {stationEntry,stationExit,stationExits,nearbyEntrance} from '../src/transfer.ts'
import {chooseRail,railOptions} from '../src/rail.ts'
import {encode,decode} from '../src/save.ts'

const start=p=>{const g=newGame();Object.assign(g.p,p);return g}
const bound=(g,goal)=>{
  chooseRail(g.rail,goal)
  let transfers=0,phase
  for(let k=0;k<6000;k++){
    advance(g,.05)
    if(g.rail.phase!==phase){
      phase=g.rail.phase
      if(phase==='transfer')transfers++
      g=decode(encode(g))
    }
    if(phase==='hall'){
      assert.equal(g.rail.id,goal)
      assert.equal(transfers,Number(goal==='DIS'||g.entrance==='DIS-A'))
      return g
    }
  }
  assert.fail(goal+' never arrived')
}

test('airport has separate levels and directions even after restoring a save',()=>{
  let g=start(hokA)
  assert(stationEntry(g,'HOK-A'))
  g=bound(g,'AIR')
  assert.deepEqual(stationExits(g.rail),['AIR-A'])
  assert.deepEqual(railOptions(g.rail),[])
  assert(!stationExit(g,'AIR-D'))
  assert(stationExit(g,'AIR-A'))
  assert.equal(distance(g.p,airA),0)
  assert(!nearbyEntrance(g))
  assert(!stationEntry(g,'AIR-A')&&!stationEntry(g,'AIR-D'))
  for(const point of [airWindow,airBus,airD])assert(planWalk(g.p,point).some(p=>p.link==='ramp'))
  g=start(airD)
  assert.equal(nearbyEntrance(g),'AIR-D')
  assert(stationEntry(g,'AIR-D'))
  assert.deepEqual(stationExits(g.rail),['AIR-D'])
  assert(!stationExit(g,'AIR-A'))
  g=bound(g,'KOW')
  assert(stationExit(g,'KOW-D1'))
  assert.equal(distance(g.p,kowD1),0)
  assert.equal(g.p.y,sky)
})

test('Sunny Bay transfers survive loading in both directions and do not link distant streets',()=>{
  let g=start(kowD1)
  assert(stationEntry(g,'KOW-D1'))
  g=bound(g,'DIS')
  assert(stationExit(g,'DIS-A'))
  assert.equal(distance(g.p,disA),0)
  const path=planWalk(g.p,disLake)
  assert(path.some(p=>p.y<0))
  for(const far of [airA,airD,kowD1,hokA])assert.equal(planWalk(g.p,far).length,0)
  assert(stationEntry(g,'DIS-A'))
  g=bound(g,'HOK')
  assert(stationExit(g,'HOK-A'))
  assert.equal(distance(g.p,hokA),0)
  assert(planWalk(g.p,cenA).some(p=>p.link==='ramp'))
})

test('both rail entrances leave the existing bridge and ICC stairs clear',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    const {cityTerminals}=await import('../src/cityTerminals.ts')
    const {island}=await import('../src/island.ts')
    const {kowloonDrive}=await import('../src/kowloonDrive.ts')
    cityTerminals(scene,art)
    island(scene,art)
    kowloonDrive(scene,art)
  },mesh=>!mesh.isInstancedMesh||['KOW · case','umbrella'].includes(mesh.parent.name))
  const flat=new Box3(new Vector3(-.245,.128,-.245),new Vector3(.245,1.86,.245))
  const stair=new Box3(new Vector3(-.19,.24,-.19),new Vector3(.19,1.91,.19))
  for(const path of [...terminalPaths,cenWalk,kowloonPaths[3],kowloonRamps[0]]){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.ceil(gap(a,b)/.16)
      for(let j=0;j<=n;j++){
        const u=j/n,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,y=a.y+(b.y-a.y)*u
        if(a.y===b.y)assert(walkable(x,z,y))
        clear({x,y,z,yaw:Math.atan2(a.z-b.z,b.x-a.x)},a.y===b.y?flat:stair)
      }
    }
  }
})

test('the street camera keeps both public approaches clear at three viewing angles',async()=>{
  const {cameraClearance}=await import('./camera-clearance.mjs')
  const {islandVisible}=await import('../src/islandLayout.ts')
  const {hideICCPost,hidesTower}=await import('../src/cityTerminalsLayout.ts')
  const {streetYaw}=await import('../src/harbourLayout.ts')
  const {Group}=await import('three')
  const check=await cameraClearance(async(scene,art)=>{
    const {cityTerminals}=await import('../src/cityTerminals.ts')
    const {island}=await import('../src/island.ts')
    const {kowloonDrive}=await import('../src/kowloonDrive.ts')
    const update=cityTerminals(scene,art)
    const hk=new Group(),kow=new Group()
    scene.add(hk,kow)
    island(hk,art)
    kowloonDrive(kow,art)
    return (p,yaw)=>{
      update(p,yaw,0,12)
      hk.visible=p.x>0
      kow.visible=p.x<0
      if(hk.visible)for(const block of hk.children)
        block.visible=block.name.startsWith('Island · ')&&islandVisible(block.name,p.x,p.z,yaw,p.y)
      if(kow.visible)for(const block of kow.children)
        block.visible=block.name==='kowloon · ICC post'?!hideICCPost(p,yaw):
          !block.name.startsWith('kowloon · The Cullinan')||!hidesTower(p,yaw,block.position)
    }
  },{skip:o=>['KOW · case','umbrella'].includes(o.name)||(o.isMesh&&!o.isInstancedMesh)})
  for(const [distance,rise] of [[30,2.65],[22,1.62],[38,3]])for(const orbit of [0,Math.PI/9,-Math.PI/9]){
    const blocked=check([...terminalPaths,cenWalk.slice(4,10),kowloonPaths[0],kowloonPaths[2],kowloonRamps[0],kowloonPaths[3].slice(0,2)],p=>streetYaw(p,false),
      {distance,rise,orbit,stride:.56})
    assert.deepEqual(blocked.slice(0,2),[],JSON.stringify({distance,rise,orbit,first:blocked[0]}))
  }
})
