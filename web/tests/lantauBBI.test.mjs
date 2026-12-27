import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Vector3} from 'three'
import {build,roadClearance} from './road-clearance.mjs'
import {driveSweep} from './drive-sweep.mjs'
import {cameraClearance} from './camera-clearance.mjs'
import {bbiAt,bbiAxis,bbiBelow,bbiEast,bbiFloor,bbiLength,bbiLifts,bbiPaths,
  bbiRamps,bbiRelative,bbiSubway,bbiWalkable,bbiWest,bbiYaw} from '../src/lantauBBILayout.ts'
import {flightPose} from '../src/flyoverService.ts'
import {resortPoint} from '../src/resortDriveLayout.ts'

async function station(scene,art){
  const {lantauBBI}=await import('../src/lantauBBI.ts')
  return lantauBBI(scene,art)
}

// Test the actual supports, including the old A21 shelter and the R8 taper.
async function interchange(scene,art){
  const tick=await station(scene,art)
  const {flyoverDeck}=await import('../src/flyoverDeck.ts')
  const {resortDriveRoad}=await import('../src/resortDriveRoad.ts')
  const {flyoverStops}=await import('../src/flyoverStops.ts')
  flyoverDeck(scene)(bbiEast,120)
  resortDriveRoad(scene)({...bbiWest,y:0},136)
  flyoverStops(scene)(bbiEast,true)
  return tick
}

function skipMovers(node){
  for(let p=node;p;p=p.parent){
    if(['BBI · sliding lift door','BBI · lift car','BBI · travellers'].includes(p.name))return true
  }
  return false
}

test('BBI platforms and covered approaches support people clear of the two carriageways',async()=>{
  const hero=new Box3(new Vector3(-.238,.267,-.238),new Vector3(.238,1.742,.238))
  const main=bbiAt(bbiAxis,bbiLength*.5,0,bbiSubway)
  assert.ok(bbiWalkable(main.x,main.z,main.y))
  assert.ok(!bbiWalkable(main.x,main.z,bbiFloor))
  for(const [above,below] of bbiLifts){
    assert.deepEqual({...above,y:bbiSubway},below)
    for(const p of [above,below]){
      assert.ok(bbiPaths.flat().some(q=>q.x===p.x&&q.y===p.y&&q.z===p.z))
    }
  }
  for(const low of [false,true]){
    const clear=await roadClearance(interchange,o=>{
      if(skipMovers(o))return true
      for(let p=o;p;p=p.parent)if(p.name===(low?'BBI · surface':'BBI · underpass'))return true
      return false
    })
    for(const path of [...bbiPaths,...bbiRamps]){
      for(let j=1;j<path.length;j++){
        const a=path[j-1],b=path[j],steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.076)
        for(let k=0;k<=steps;k++){
          const t=k/steps
          const p={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t}
          if(bbiBelow(p)!==low)continue
          if(a.y===b.y)assert.ok(bbiWalkable(p.x,p.z,p.y))
          clear(p,hero)
        }
      }
    }
    if(!low)for(let i=0;i<=85;i++)for(let j=0;j<=16;j++){
      const p=bbiAt(bbiWest,-11+17*i/85,-3.62+3.09*j/16)
      assert.ok(bbiWalkable(p.x,p.z,p.y))
      clear(p,hero)
    }
  }
})

test('Both BBI bays clear the double-deck coach, including people and bags on the platform',async()=>{
  let tick
  const scene=await build(async(scene,art)=>{tick=await interchange(scene,art)})
  const poses=[]
  for(let s=6701;s<=6900;s+=.18)poses.push({...flightPose(s),s})
  for(let s=6921;s<=7002;s+=.18)poses.push({...resortPoint(s),s})
  const sweep=driveSweep(poses,new Box3(new Vector3(-6.025,.167,-1.262),new Vector3(6.025,4.695,1.262)))
  scene.traverse(sweep.test)
  const crowd=scene.getObjectByName('BBI · travellers')
  for(const bay of [bbiEast,bbiWest]){
    const watch=bbiAt(bay,0,-1.8)
    const bags=crowd.getObjectsByProperty('name','BBI · case')
    const positions=new Set()
    for(let i=0;i<80;i++){
      const count=tick(watch,bay.yaw,i*1.367,14,0,true)
      assert.ok(count>0)
      for(const bag of bags)if(bag.visible)positions.add(bag.position.z.toFixed(2))
      crowd.updateWorldMatrix(true,true)
      crowd.traverseVisible(sweep.test)
    }
    assert.ok(positions.size>bags.length,'suitcases move with transfer passengers at both ends')
    assert.ok(tick(watch,bay.yaw,0,14,0,true)>tick(watch,bay.yaw,0,3,1,true))
  }
  assert.deepEqual(sweep.violations(),[])
})

test('BBI lift cabins follow both shafts and the camera clears each doorway and stair',async()=>{
  let tick
  const scene=await build(async(scene,art)=>{tick=await station(scene,art)})
  for(const [above,below] of bbiLifts){
    for(const t of [.13,.48,.83]){
      const p={...above,y:above.y+t*(below.y-above.y)}
      tick(p,bbiYaw(p),12.78,13,0,true)
      const cars=scene.getObjectsByProperty('name','BBI · lift car').filter(g=>g.visible)
      assert.equal(cars.length,1)
      assert.ok(cars[0].position.distanceTo(new Vector3(p.x,p.y,p.z))<.001)
      assert.ok(cars[0].children.some(c=>c.name==='BBI · moving lift wall'&&c.visible))
    }
  }
  const view=await cameraClearance(async(scene,art)=>{
    const update=await station(scene,art)
    return (p,yaw)=>update(p,yaw,12.78,14,0,true)
  })
  for(const orbit of [0,Math.PI/9,-Math.PI/9]){
    const top=bbiPaths.filter(path=>!bbiBelow(path[0]))
    const low=bbiPaths.filter(path=>bbiBelow(path[0]))
    const surface=view(top,bbiYaw,{orbit,stride:.114})
    assert.deepEqual(surface.slice(0,2),[])
    const tunnel=view([...low,...bbiRamps,...bbiLifts],bbiYaw,{orbit,stride:.114,distance:20,rise:.98})
    assert.deepEqual(tunnel.slice(0,2),[])
  }
})

test('Transfer parties walk both ways on the stairs and in the subway without overlapping',async()=>{
  let travellers
  const clear=await roadClearance(async(scene,art)=>{
    await station(scene,art)
    travellers=(await import('../src/lantauBBILife.ts')).bbiTravellers
  },skipMovers)
  const body=new Box3(new Vector3(-.194,.249,-.194),new Vector3(.194,1.54,.194))
  const directions=new Set()
  let day=0,night=0
  for(let time=0;time<120;time+=.153){
    const visible=travellers.map(at=>at(time,14)).filter(p=>p.active)
    day+=visible.length
    night+=travellers.filter(at=>at(time,3).active).length
    for(const [i,p] of visible.entries()){
      clear(p,body)
      if(!p.stair)assert.ok(bbiWalkable(p.x,p.z,p.y))
      for(const q of visible.slice(i+1))assert.ok(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)>.4)
      const {u}=bbiRelative(p,bbiAxis)
      if(p.y===bbiSubway&&p.walking&&u>8&&u<bbiLength-8){
        directions.add(Math.sign(Math.cos(p.facing-bbiAxis.yaw)))
      }
    }
  }
  assert.deepEqual(directions,new Set([-1,1]))
  assert.ok(night>0&&night<day)
})
