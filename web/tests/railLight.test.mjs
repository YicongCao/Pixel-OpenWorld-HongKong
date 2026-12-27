import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {Scene,Texture} from 'three'
import {SolarLight} from '../src/solar.ts'
import {advance,newGame} from '../src/journey.ts'
import {beginRoute} from '../src/leisure.ts'
import {routes} from '../src/packages.ts'

// Build the real metro model without loading bitmap files or a canvas backend.
async function withMetro(fn) {
  const hooks=registerHooks({
    resolve(id,ctx,next){return next(/^\.\/\w+$/.test(id)?id+'.ts':id,ctx)},
    load(url,ctx,next){
      if(url.endsWith('.png'))return {shortCircuit:true,format:'module',source:"export default ''"}
      if(url.endsWith('.json'))return next(url,{...ctx,importAttributes:{type:'json'}})
      return next(url,ctx)
    },
  })
  const pen=new Proxy({},{get:()=>()=>pen})
  const saved=Object.getOwnPropertyDescriptor(globalThis,'document')
  try{
    globalThis.document??={createElement:()=>({getContext:()=>pen})}
    const {railView}=await import('../src/railView.ts')
    const scene=new Scene(),show=railView(scene,new Proxy({},{get:()=>new Texture()}))
    fn(scene,show)
  }finally{
    hooks.deregister()
    if(saved)Object.defineProperty(globalThis,'document',saved)
    else delete globalThis.document
  }
}

function trip(index,seconds){
  const g=newGame()
  assert(beginRoute(g,index,routes[index].steps.length,0))
  for(let i=0;i<Math.round(seconds*20);i++)advance(g,.05)
  assert.equal(g.rail.phase,'seated')
  return g.rail
}

test('AEL, TCL and DRL exterior light is isolated from the train, stations and both tunnels',()=>withMetro((scene,show)=>{
  const root=scene.getObjectByName('Airport railway landscape')
  const tunnel=scene.getObjectByName('Running tunnel')
  const bore=scene.getObjectByName('Rail · headland tunnel')
  const sun=new SolarLight()
  const interior=()=>{
    const sample=[]
    function record(obj){
      if(obj===root)return
      if(obj.isLight)sample.push(obj.color.getHex(),obj.intensity)
      if(obj.material?.color)sample.push(obj.material.color.getHex())
      obj.children.forEach(record)
    }
    record(scene)
    record(bore)
    return sample
  }
  for(const [index,time,scenery] of [[25,244.65,'Kowloon towers'],[25,262.6,'suspension span'],
    [25,268.35,'airfield'],[30,324.6,'channel'],[30,368.9,'landscape berms']]){
    const r=trip(index,time)
    show(r,sun.sample(14,0))
    assert(root.visible&&!tunnel.visible)
    const exterior=root.getObjectByName('Rail · '+scenery)
    assert(exterior.visible)
    const surface=exterior.children.find(m=>m.material?.isMeshLambertMaterial)
    const day=surface.material.color.clone(),fixed=interior()
    assert(fixed.length>45)
    show(r,sun.sample(22,0))
    assert(surface.material.color.r<day.r*.3)
    assert.deepEqual(interior(),fixed)
    show(r,sun.sample(22,1))
    assert(surface.material.color.r<day.r*.07)
    show(r)
    assert(surface.material.color.equals(day))
    assert.deepEqual(interior(),fixed)
  }
  const underground=trip(25,222)
  show(underground,sun.sample(22,0))
  assert(!root.visible&&tunnel.visible)
  const fixed=interior()
  show(underground,sun.sample(14,0))
  assert.deepEqual(interior(),fixed)
}))
