import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3,Vector3 } from 'three'
import { build,roadClearance } from './road-clearance.mjs'
import { cameraClearance } from './camera-clearance.mjs'
import { local,gap } from '../src/road.ts'
import { islandVisible,islandYaw,islandRamps,cenWalk,pier7 } from '../src/islandLayout.ts'
import { starBeam,starBoard } from '../src/starVesselLayout.ts'
import {
  centralBoard,centralBerth,centralDoor,centralExit,centralGate,centralHinge,centralLobby,
  centralPaths,centralRamps,centralSide,centralWait,centralWalkable,centralYaw,pierUV
} from '../src/starCentralLayout.ts'

const interpolate=(a,b,t)=>({
  x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:(a.y??.22)*(1-t)+(b.y??.22)*t,
})
const routes=[...centralPaths,...centralRamps,centralBoard,centralExit]
function skip(mesh){
  for(let p=mesh;p;p=p.parent){
    if(/counterflow|people|passengers|umbrella|White hat/i.test(p.name))return true
    if(p.name.startsWith('Island · ')&&+p.name.split(' · ')[2]>600)return true
  }
  return false
}
async function district(scene,art){
  const {island}=await import('../src/island.ts')
  const {starCentral}=await import('../src/starCentral.ts')
  const {foreshore}=await import('../src/foreshore.ts')
  const street=scene.clone(false)
  scene.add(street)
  island(street,art)
  const coast=foreshore(scene,art),dock=starCentral(scene,art)
  const set=(p,yaw)=>{
    for(const obj of street.children)if(obj.name.startsWith('Island · ')){
      obj.visible=islandVisible(obj.name,p.x,p.z,yaw,p.y)
    }
    coast(p,44,yaw,false)
    dock(p,yaw,44,18,true,1)
  }
  set(centralWait,centralYaw(centralWait))
  return set
}

test('Central Pier 7 connects its public stairs but reserves the shore ramp for a moored ship',()=>{
  assert(centralPaths[0].includes(pier7)&&centralPaths[1].includes(cenWalk[0]))
  for(const pair of centralRamps)for(const p of pair)assert(centralPaths.flat().includes(p))
  for(const p of [centralWait,centralLobby])assert(centralPaths.flat().includes(p))
  for(const p of [centralGate,centralHinge,centralDoor])assert(!centralWalkable(p.x,p.z,p.y))
  assert.equal(centralBoard[0],centralWait)
  assert.equal(centralBoard.at(-1),centralExit[0])
  assert.equal(centralExit.at(-1),centralLobby)
  const door=starBoard(centralSide)
  assert.equal(door.z,-starBeam/2)
  assert(gap(local(centralBerth,door.x,door.z),centralDoor)<1e-5)
  assert.equal(centralDoor.y,2.95)
  assert(Math.abs(pierUV(centralHinge).v-pierUV(centralDoor).v)<1e-5)
})

test('apron, fare gates, both stair flights, exit lane and lowered ramp have support and headroom',async()=>{
  const clear=await roadClearance(district,skip)
  const body=new Box3(new Vector3(-.212,.285,-.212),new Vector3(.212,2.029,.212))
  for(const path of [...routes,islandRamps[1]])for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],n=Math.ceil(gap(a,b)/.18)
    const yaw=Math.atan2(a.z-b.z,b.x-a.x)
    for(let j=0;j<=n;j++){
      const p=interpolate(a,b,j/n)
      if(centralPaths.includes(path))assert(centralWalkable(p.x,p.z,p.y))
      const reach=path===centralPaths[3]&&i===3?.5:.9
      for(const offset of [-reach,0,reach]){
        const q={...p,...local({...p,yaw},0,offset),yaw}
        clear(q,body)
      }
    }
  }
})

test('Central upper landing, gangway and ticket lane do not hide the white hat or torso',async()=>{
  const inspect=await cameraClearance(district,{skip})
  for(const orbit of [0,Math.PI/9,-Math.PI/9])for(const height of [1.05,1.56]){
    const hits=inspect(routes,p=>centralYaw(p)??islandYaw(p),{stride:.45,height,distance:28,orbit})
    assert.deepEqual(hits.slice(0,2),[],JSON.stringify([orbit,height,hits.length,[...new Set(hits.map(h=>h.name))]]))
  }
})

test('the upper gates stay closed while the ramp is lifting, with the open end flush to the ship',async()=>{
  let set
  const scene=await build(async(group,art)=>{
    const {starCentral}=await import('../src/starCentral.ts')
    set=starCentral(group,art)
  })
  const ramp=scene.getObjectByName('Central Star · gangway')
  const gate=scene.getObjectByName('Central Star · sliding gate')
  const v=gate.position.z
  const update=(open,hour=14)=>set(centralWait,0,36,hour,false,open)
  for(const t of [0,.24,.63,.82]){
    update(t)
    assert.equal(gate.position.z,v)
  }
  assert(update(1)>0)
  assert(Math.abs(gate.position.z-v)>1.4)
  scene.updateMatrixWorld(true)
  const end=ramp.localToWorld(new Vector3(-Math.hypot(gap(centralHinge,centralDoor),.67),0,0))
  assert(gap(end,centralDoor)<.001&&Math.abs(end.y-centralDoor.y)<.001)
  assert.equal(update(0,2),0)
  assert.equal(gate.position.z,v)
})

test('both sailings clear the sea wall, neighbouring piers and stowed approach bridge',async()=>{
  const {sailing,sailingPeriod}=await import('../src/starSailing.ts')
  const clear=await roadClearance(async(scene,art)=>{
    const {starCentral}=await import('../src/starCentral.ts')
    const {foreshore}=await import('../src/foreshore.ts')
    foreshore(scene,art)
    starCentral(scene,art)(centralWait,0,0,18,false,0)
  },skip)
  // The deck support ray lands on the sea surface. Include both fenders
  // and the mast, but exclude that surface from the collision envelope.
  const hull=new Box3(new Vector3(-18.25,-.03,-4.48),new Vector3(18.25,10.86,4.48))
  let samples=0
  for(let i=0;i<10*sailingPeriod;i++){
    const p=sailing(i/10)
    if(p.z<340||p.docked&&p.age>.01)continue
    clear({...p,y:-.65},hull)
    samples++
  }
  assert(samples>500)
})
