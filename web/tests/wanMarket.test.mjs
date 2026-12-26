import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3,Vector3 } from 'three'
import { build,roadClearance } from './road-clearance.mjs'
import { cameraClearance } from './camera-clearance.mjs'
import { advance,newGame,go } from '../src/journey.ts'
import { planWalk } from '../src/network.ts'
import { gap } from '../src/road.ts'
import { basement,blueHouse,crossSt,hall,leeCentre,node,on,queenAxis,queenDrive,queenFleet,
  toyShop,walkingGreen,wanMarketClear,wanMarketCrossingAt,wanMarketCrossings,wanMarketPaths,
  wanMarketPorts,wanMarketRamps,wanMarketWalkable,wanMarketYaw,wacD,wetMarket } from '../src/wanMarketLayout.ts'

const paths=[...wanMarketPaths,...wanMarketRamps,...wanMarketCrossings]
const skip=o=>/^WAC · (people|traffic)$/.test(o.name)
async function create(scene,art){
  const {wanMarket}=await import('../src/wanMarket.ts')
  const tick=wanMarket(scene,art)
  return (p,yaw)=>tick(p,yaw,13,14,1,6)
}

test('all market deck seams have support, standing clearance and continuous camera headings',async()=>{
  const clear=await roadClearance(async (scene,art)=>{
    const tick=await create(scene,art)
    tick(wetMarket,wanMarketYaw(wetMarket))
  },obj=>{
    for(let p=obj;p;p=p.parent)if(skip(p))return true
    return false
  })
  const body=new Box3(new Vector3(-.235,.101,-.235),new Vector3(.235,1.93,.235))
  const slope=new Box3(new Vector3(-.172,.214,-.172),new Vector3(.172,1.93,.172))
  for(const [line,path] of paths.entries())for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],n=Math.ceil(gap(a,b)/.16)
    let previous=wanMarketYaw(a)
    for(let j=0;j<=n;j++){
      const t=j/n,p=node(a.x+t*(b.x-a.x),a.z+t*(b.z-a.z),a.y+t*(b.y-a.y))
      const delta=wanMarketYaw(p)-previous
      assert(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<.13,JSON.stringify(p))
      previous=wanMarketYaw(p)
      if(line<wanMarketPaths.length||j===0||j===n)assert(wanMarketWalkable(p.x,p.z,p.y),JSON.stringify(p))
      clear(p,a.y===b.y?body:slope)
    }
  }
})

test('both galleries, market entrances and stall cutaways leave the hat in view',async()=>{
  const scan=await cameraClearance(create,{skip})
  for(const [distance,rise,orbit] of [[22,1.62,-Math.PI/9],[30,2.65,0],[38,3,Math.PI/9]]){
    const hits=scan(paths,wanMarketYaw,{stride:1.48,distance,rise,orbit})
    assert.deepEqual(hits.slice(0,3),[])
  }
})

test('Exit D, both escalators, toy street, market, H051 and Blue House form a playable loop',()=>{
  for(const [name,p] of wanMarketPorts){
    assert(wanMarketWalkable(p.x,p.z,p.y),name)
    assert(!wanMarketWalkable(p.x,p.z,p.y+.7),name)
  }
  assert.deepEqual(planWalk(wacD,leeCentre).filter(n=>n.link==='ramp').map(n=>n.y),[basement,.22])
  assert.deepEqual(planWalk(crossSt,wetMarket).filter(n=>n.link==='ramp').map(n=>n.y),[hall])
  const g=newGame()
  Object.assign(g.p,wacD)
  for(const dest of [leeCentre,toyShop,crossSt,wetMarket,blueHouse,wacD]){
    go(g,dest)
    for(let i=0;i<3600&&g.phase!=='foot';i++)advance(g,.05)
    assert.equal(g.error,'')
    assert.equal(g.phase,'foot')
    assert(gap(g.p,dest)<.05&&Math.abs(g.p.y-dest.y)<.01)
  }
})

test('H051 clears both directions across the island before either queue moves',()=>{
  const [a,b]=wanMarketCrossings[0]
  assert.equal(wanMarketCrossingAt(a.x,a.z),0)
  assert.equal(wanMarketCrossingAt(b.x,b.z),0)
  assert.equal(wanMarketCrossingAt(blueHouse.x,blueHouse.z),-1)
  for(const [start,end] of [[a,b],[b,a]]){
    assert.deepEqual(planWalk(start,end).map(v=>v.link),['signal'])
    for(let t=0;t<40;t+=2){
      const g=newGame()
      g.clock=t
      Object.assign(g.p,start)
      go(g,end)
      let seconds=0
      for(let j=0;j<840&&g.phase!=='foot';j++){
        advance(g,.05)
        if(g.phase!=='crossing')continue
        seconds+=.05
        assert(walkingGreen(g.clock))
        assert(wanMarketClear(g.p.x,g.p.z,g.clock))
        for(const [i] of queenFleet.entries()){
          const {u,v}=queenDrive(i,g.clock)
          assert(gap(g.p,on(queenAxis,u,v))>3.6)
        }
      }
      assert(seconds>2.97&&seconds<3.41)
      assert(gap(g.p,end)<.05)
    }
  }
})

test('sales, displays, weather and reported headcount are restored by the clock',async()=>{
  let tick,stallDay
  const scene=await build(async (s,art)=>{
    const {wanMarket}=await import('../src/wanMarket.ts')
    ;({stallDay}=await import('../src/wanMarketStalls.ts'))
    tick=wanMarket(s,art)
  })
  const group=scene.getObjectByName('WAC · people')
  const count=name=>group.children.filter(o=>o.visible&&o.name===name).length
  function sample(p,time,hour,rain=0,day=6) {
    const seen=tick(p,wanMarketYaw(p),time,hour,rain,day)
    const people=group.children.filter(o=>o.visible&&o.userData.role)
    assert.equal(seen,people.length)
    for(let i=0;i<people.length;i++){
      assert(gap(p,people[i].position)>.66)
      for(let j=0;j<i;j++)assert(gap(people[i].position,people[j].position)>.6)
    }
    return people.map(o=>[o.userData.role,o.userData.id,o.position.x,o.position.z])
  }
  const noon=sample(toyShop,20,14)
  assert(noon.some(([r])=>r==='customer')&&noon.some(([r])=>r==='vendor'))
  assert.equal(count('rain canopy'),0)
  sample(toyShop,20,14,1)
  assert(count('rain canopy')>0)
  assert.deepEqual(sample(toyShop,20,14),noon)
  assert(sample(toyShop,20,22).length<noon.length)
  const packed=scene.getObjectsByProperty('name','WAC · stall 7 toy packed')
  assert.equal(packed.length,1)
  assert(packed[0].visible)
  assert(sample(wetMarket,37,14,1).some(([role])=>role==='porter'))
  assert.equal(count('rain canopy'),0)
  assert.equal(sample(wetMarket,37,21).length,0)
  assert.equal(stallDay('fish',1,5.99,2,true).open,0)
  assert.equal(stallDay('fish',1,20.01,2,true).open,0)
  const start=stallDay('fish',1,6.05,2,true)
  const end=stallDay('fish',1,19.95,2,true)
  assert(start.open>0&&start.open<1&&!start.closing)
  assert(Math.abs(end.open-start.open)<1e-9&&end.closing)
  assert.equal(tick(node(0,0),0,1,14),0)
})
