import assert from 'node:assert/strict'
import test from 'node:test'
import { build } from './road-clearance.mjs'
import { cameraClearance } from './camera-clearance.mjs'
import { mongKokPaths, mongKokRamps, mongKokPorts, mongKokYaw } from '../src/mongKokLayout.ts'

const shop=mongKokPorts.find(([name])=>name==='龍豐 Mall')[1]
const landing=mongKokRamps[0][1]
const spray='Nelson · gutter spray'
const shutters='Nelson · rolling shutters'

test('Nelson Street shutters follow branch hours across the week and resume rain without a time jump',async()=>{
  let open,update
  const scene=await build(async(group,art)=>{
    open=(await import('../src/mongKokShops.ts')).lungFungOpen
    update=(await import('../src/mongKok.ts')).mongKok(group,art)
  })
  const stock=scene.getObjectByName('Nelson · shelves'),front=stock.parent
  const gate=front.getObjectByName(shutters),rain=front.getObjectByName(spray)
  const run=(hour,day=0,wet=false,t=12,p=shop)=>update(p,mongKokYaw(p),t,hour,wet,day)
  for(let day=0;day<14;day++){
    const end=day%7<4?23:23.5
    assert(!open(9.49,day)&&open(9.5,day)&&open(end-.01,day)&&!open(end,day))
    run(8,day)
    const full=gate.children[0].count
    assert(gate.visible&&!stock.visible&&gate.position.y===0)
    run(9.5,day)
    assert(front.visible&&stock.visible&&!gate.visible)
    run(end+.055,day)
    assert(gate.visible&&gate.position.y>0&&gate.children[0].count<full)
    run(end+.2,day)
    assert(!stock.visible&&gate.children[0].count===full)
  }
  run(20,4,true)
  const drops=rain.children[0].instanceMatrix.array
  const saved=drops.slice()
  assert(rain.visible)
  run(20,4,true,12.2)
  assert.notDeepEqual(drops,saved)
  run(20)
  assert(!rain.visible)
  run(20,4,true)
  assert.deepEqual(drops,saved)
  const sign=scene.getObjectByName('THE FOREST · Nelson').getObjectByName('THE FOREST · billboard')
  const upper=scene.getObjectByName('THE FOREST · first floor')
  assert(sign.visible)
  run(20,4,true,12,landing)
  assert(!sign.visible&&upper.getObjectByName(spray).visible&&!upper.getObjectByName(shutters).visible)
  run(8,4,false,12,landing)
  assert(!upper.getObjectByName(spray).visible&&upper.getObjectByName(shutters).visible)
})

test('shop and upper entrances leave a clear camera line in evening rain and before opening',async()=>{
  let wet=false
  const inspect=await cameraClearance(async(group,art)=>{
    const update=(await import('../src/mongKok.ts')).mongKok(group,art)
    return (p,yaw)=>update(p,yaw,31,wet?20:8,wet,4)
  },{skip:mesh=>{
    for(let o=mesh;o;o=o.parent)if(/traffic|pedestrians|White hat|street life|people/i.test(o.name))return true
    return false
  }})
  const paths=[...mongKokPaths.filter(path=>path.includes(shop)||path.some(p=>p.y>.22)),...mongKokRamps]
  for(wet of [true,false])for(const orbit of [0,Math.PI/9,-Math.PI/9]){
    const hits=inspect(paths,mongKokYaw,{distance:27,rise:2.65,height:1.56,orbit,stride:.45})
    assert.deepEqual(hits.slice(0,3),[])
  }
})

test('Sino Centre and Grand Plaza share the wet canopy and stop spray in dry weather',async()=>{
  let update
  const scene=await build(async(group,art)=>{
    update=(await import('../src/nathan.ts')).nathan(group,art)
  })
  for(const wet of [false,true,false]){
    update(31,20,wet,0,1)
    for(const name of ['Sino Centre','Grand Plaza']){
      assert.equal(scene.getObjectByName(name+' · entrance').getObjectByName(spray).visible,wet)
    }
  }
})
