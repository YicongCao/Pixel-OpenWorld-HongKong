import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from './road-clearance.mjs'
import { harbourSections } from '../src/harbourGardensLayout.ts'
import { lockAxis } from '../src/lockhartLayout.ts'
import { local } from '../src/road.ts'

test('Harbour Road, Causeway Bay and Central switch their actual frontage materials with the sun',async()=>{
  let change,coast
  const scene=await build(async(scene,art)=>{
    const { island }=await import('../src/island.ts')
    const { foreshore }=await import('../src/foreshore.ts')
    change=island(scene,art)
    coast=foreshore(scene,art)
  })
  const at=(dusk)=>{
    change(48,dusk?20:14,false,-1.656,dusk)
    coast({x:794.5,z:278.5},48,-1.82,false,false,dusk)
  }
  const select=(group,material)=>{
    let found
    scene.traverse(o=>{
      if(o.parent?.name.endsWith(group)&&o.material?.name===material)found=o.material
    })
    assert.ok(found,group+' · '+material)
    return found
  }
  const plaza=select('Central Plaza','Island · lobby')
  const window=select('伊 利 莎 伯 大 廈','Island · display')
  const trees=select('trees 966','Island · paving light')
  const walkers=()=>{
    let count=0
    scene.traverseVisible(o=>{if(o.name==='Promenade · evening walk')count++})
    return count
  }
  at(0)
  assert.equal(trees.opacity,0)
  const daylight=plaza.emissiveIntensity
  at(.5)
  const sunset=plaza.emissiveIntensity
  at(1)
  assert.ok(plaza.emissiveIntensity>sunset&&sunset>daylight)
  assert.ok(window.emissiveIntensity>.6&&trees.opacity>.1)
  assert.ok(walkers()>0,'the whole park must not empty at sunset')
  coast({x:570.8,z:499.4},60,-2.37,false,false,1)
  assert.ok(walkers()>0,'evening ferry connections')
  at(0)
  assert.equal(plaza.emissiveIntensity,daylight)
  assert.equal(trees.opacity,0)
})

test('the rear courts keep clear of the north row of Lockhart Road shops',()=>{
  const courts=harbourSections.filter(q=>q.kind==='court')
  assert.ok(courts.length)
  for(const q of courts){
    for(const u of [-q.width/2,0,q.width/2]){
      const p=local(q,u,-q.depth/2)
      const kerb=lockAxis(p.z,6.4)
      assert.ok(kerb.x-p.x>18,'keep the full depth of the Lockhart Road lots')
    }
  }
})
