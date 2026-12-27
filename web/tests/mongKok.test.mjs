import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { cameraClearance } from './camera-clearance.mjs'
import { build, roadClearance } from './road-clearance.mjs'
import {
  mokE2, mongKokPaths, mongKokRamps, mongKokCrossings, mongKokPorts, mongKokYaw,
  mongKokWalkable, mongKokClear, mongKokCrossingAt,
} from '../src/mongKokLayout.ts'
import { nathanVisible, nathanYaw } from '../src/nathanLayout.ts'
import { gap } from '../src/road.ts'

const paths=[...mongKokPaths,...mongKokRamps,...mongKokCrossings]
const step=(a,b,k)=>({
  x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,y:(a.y??.22)*(1-k)+(b.y??.22)*k,
})

test('Mong Kok links preserve both stair landings, the market aisle and safe traffic windows',()=>{
  const seen=new Set([mokE2])
  for(let i=0;i<paths.length;i++)for(const path of paths)if(path.some(p=>seen.has(p)))for(const p of path)seen.add(p)
  for(const [name,p] of mongKokPorts)assert.ok(seen.has(p),name)
  for(const [i,[a,b]] of mongKokCrossings.entries()){
    const m=step(a,b,.5)
    assert.equal(mongKokCrossingAt(m.x,m.z),i)
    for(const p of [a,b])assert.equal(mongKokCrossingAt(p.x,p.z),-1)
    for(const [s,t] of [[a,b],[b,a]]){
      const n=Math.ceil(gap(s,t)/3.45*10)
      let consecutive=0
      for(let sec=0;sec<70;sec+=.5){
        let free=true
        for(let j=0;j<=n;j++){
          const p=step(s,t,j/n)
          if(!mongKokClear(p.x,p.z,sec+j/10,.67)){free=false;break}
        }
        consecutive=free?0:consecutive+.5
        assert.ok(consecutive<8,'blocked crossing '+i)
      }
    }
  }
  for(const [,b] of mongKokRamps)assert.ok(!mongKokWalkable(b.x,b.z))
})

async function district(scene,art){
  const {nathan}=await import('../src/nathan.ts')
  const {mongKok}=await import('../src/mongKok.ts')
  const group=scene.clone(false)
  scene.add(group)
  nathan(group,art)
  const update=mongKok(scene,art)
  return (p,yaw)=>{
    for(const obj of group.children){
      obj.visible=Math.abs(+obj.name.split(' · ')[2]-p.x)<59&&nathanVisible(obj.name,p.x,p.z,yaw)
    }
    return update(p,yaw,83,18,false,5)
  }
}
function actors(obj){
  for(let p=obj;p;p=p.parent)if(/traffic|pedestrians|White hat|street life|people/i.test(p.name))return true
  return false
}

test('Mong Kok has deck support and headroom through both Nathan cut-ins and the two escalators',async()=>{
  const body=new Box3(new Vector3(-.184,.24,-.184),new Vector3(.184,1.972,.184))
  const clear=await roadClearance(district,mesh=>{
    if(actors(mesh))return true
    for(let p=mesh;p;p=p.parent)if(p.name.startsWith('Nathan · ')&&+p.name.split(' · ')[2]>-869)return true
    return false
  })
  for(const path of paths)for(let e=1;e<path.length;e++){
    const a=path[e-1],b=path[e],n=Math.ceil(gap(a,b)/.27)
    for(let i=0;i<=n;i++){
      const p=step(a,b,i/n)
      assert.ok(mongKokWalkable(p.x,p.z,p.y),JSON.stringify(p))
      clear(p,body)
    }
  }
})

test('Mong Kok hat and torso stay in view at standard, close and wide angles',async()=>{
  const inspect=await cameraClearance(district,{skip:actors})
  for(const [distance,rise] of [[27,2.65],[20,1.62],[36,3]]) for(const orbit of [0,Math.PI/9,-Math.PI/9]) for(const height of [1.05,1.56]){
    const hits=inspect(paths,p=>mongKokYaw(p)??nathanYaw(p.x,p.z),{stride:.91,distance,orbit,rise,height})
    assert.deepEqual(hits.slice(0,3),[],JSON.stringify([distance,hits.length,[...new Set(hits.map(x=>x.name))]]))
  }
})

test('canvases, clerks, visitors respond to opening, rain and time',async()=>{
  let update
  const scene=await build(async (group,art)=>{
    const {mongKok}=await import('../src/mongKok.ts')
    update=mongKok(group,art)
  })
  const p=mongKokPorts.find(([name])=>name==='女人街')[1]
  const covered=scene.getObjectByName('Tung Choi · folded')
  const run=(hour,rain=false,day=0)=>update(p,mongKokYaw(p),141,hour,rain,day)
  const morning=run(8)
  const tables=scene.getObjectByName('Tung Choi · tables')
  assert(!covered.visible&&!tables.visible)
  run(12.05)
  assert(covered.visible&&tables.visible)
  const evening=run(18,false,6)
  assert.equal(covered.visible,false)
  assert.ok(evening>morning&&evening>run(18,true,6))
  assert.equal(update({x:0,z:0},0,20,12,false,3),0)
})

test('only the J ramp, waterfront lift and Austin subway switch out the surface',async()=>{
  const {harbourBelow,jTop,jLower,southLift,liftBottom}=await import('../src/harbourLayout.ts')
  const {austinCross,austinPath}=await import('../src/austinLayout.ts')
  const {unpaidPath}=await import('../src/unpaidLayout.ts')
  const {nextRamps}=await import('../src/islandNetwork.ts')
  const {kowloonRamps}=await import('../src/kowloonDriveLayout.ts')
  const {bbiLifts}=await import('../src/lantauBBILayout.ts')
  const {wanLift}=await import('../src/wanChaiLayout.ts')
  for(let j=0;j<=40;j++){
    for(const [a,b] of [[jTop,jLower],austinCross])assert(harbourBelow(step(a,b,j/40),'ramp'))
    assert(harbourBelow(step(southLift,liftBottom,j/40),'lift'))
    for(const [a,b] of [...nextRamps,...kowloonRamps])assert(!harbourBelow(step(a,b,j/40),'ramp'))
    for(const [a,b] of [...bbiLifts,wanLift])assert(!harbourBelow(step(a,b,j/40),'lift'))
  }
  for(const p of [...austinPath.slice(0,4),...unpaidPath,liftBottom,jLower]){
    assert(harbourBelow(p,'foot'),JSON.stringify(p))
    assert(!harbourBelow({...p,y:.22},'foot'))
  }
})
