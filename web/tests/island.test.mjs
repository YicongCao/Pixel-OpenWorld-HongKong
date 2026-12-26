import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { Box3, Matrix4, Scene, Texture, Vector3 } from 'three'
import { islandPaths, islandRamps, islandWalkable } from '../src/islandLayout.ts'
import { crossRoad, crossStops } from '../src/crossHarbourLayout.ts'
import { gap, local } from '../src/road.ts'
import { ground } from '../src/walk.ts'

// Keep the real decks, stairs, station entrances and dynamic actor positions.
const hooks = registerHooks({
  resolve(id, ctx, next) { return next(/^\.\/\w+$/.test(id) ? id + '.ts' : id, ctx) },
  load(url, ctx, next) {
    if (url.endsWith('.png')) return { shortCircuit: true, format: 'module', source: "export default ''" }
    if (url.endsWith('frames.json')) return next(url, { ...ctx, importAttributes: { type: 'json' } })
    return next(url, ctx)
  },
})
const { island }=await import('../src/island.ts')
const { islandEntrances }=await import('../src/islandRail.ts')
const { foreshore }=await import('../src/foreshore.ts')
hooks.deregister()
const art=new Proxy({},{get:()=>new Texture()})
const pen=new Proxy({},{get:()=>()=>pen})
const scene=new Scene()
const before=globalThis.document
let update
try {
  globalThis.document??={createElement:()=>({getContext:()=>pen})}
  update=island(scene,art)
  islandEntrances(scene,art)
  foreshore(scene,art)
  scene.updateMatrixWorld(true)
} finally {
  if(before===undefined)delete globalThis.document
}

const bins=new Map(),mtx=new Matrix4()
scene.traverseVisible(m=>{
  if(!m.isInstancedMesh||m.parent.name==='umbrella'||m.parent.name.includes('counterflow'))return
  m.geometry.computeBoundingBox()
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,mtx)
    mtx.premultiply(m.matrixWorld)
    const box=m.geometry.boundingBox
    const world=box.clone().applyMatrix4(mtx)
    if(world.min.y>13||world.max.y<.036)continue
    const item={world,box,inv:mtx.clone().invert(),name:m.parent.name}
    for(let j=Math.floor((world.min.x-.3)/4);j<=Math.floor((world.max.x+.3)/4);j++){
      if(!bins.has(j))bins.set(j,[])
      bins.get(j).push(item)
    }
  }
})
const sample=new Box3(),failures=new Map()
function clear(x,z,y,height=2.03,step=.08,radius=.263){
  sample.min.set(x-radius,y+step,z-radius)
  sample.max.set(x+radius,y+height,z+radius)
  for(const {world,box,inv,name} of bins.get(Math.floor(x/4))??[]){
    if(sample.intersectsBox(world)&&sample.clone().applyMatrix4(inv).intersectsBox(box)){
      if(!failures.has(name))failures.set(name,[x,z,y,world.min,world.max])
    }
  }
}
function finish(){
  const list=[...failures.entries()]
  failures.clear()
  assert.equal(list.length,0,JSON.stringify(list))
}

test('all three stops clear both doors and queue lanes, including the terminal',()=>{
  for(const s of crossStops.slice(1))for(let i=-136;i<=120;i++){
    const u=i/4
    for(const v of [-3.32,-3.10,-2.64,-2.4,-1.18,-.77,-.56,0]){
      const {x,z}=local(s,u,v)
      if(v<-.76&&Math.hypot(u-1.6,v+.56)>.37||u>=-7.5&&u<=.6&&v<-.37)assert(islandWalkable(x,z))
      clear(x,z,ground)
    }
  }
  finish()
})
test('no island buildings or bridge piers intersect the double-decker road envelope',()=>{
  for(const road of crossRoad.slice(1))for(let i=1;i<road.length;i++){
    const a=road[i-1],b=road[i]
    const n=Math.ceil(gap(a,b)/.35)
    for(let j=0;j<=n;j++) {
      const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n,yaw:Math.atan2(a.z-b.z,b.x-a.x)}
      for(let k=-11;k<=11;k++){
        const {x,z}=local(p,0,k*.5)
        clear(x,z,0,4.91,.04,.25)
      }
    }
  }
  finish()
})
test('the kerb, footbridges, shopping terrace and every stair transition have headroom',()=>{
  for(const path of [...islandPaths,...islandRamps])for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],n=Math.ceil(gap(a,b)*4)
    const slope=a.y!==b.y
    for(let j=0;j<=n;j++)for(const v of [-1,0,1]){
      const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n,yaw:Math.atan2(a.z-b.z,b.x-a.x)}
      const y=(a.y??ground)+((b.y??ground)-(a.y??ground))*j/n
      const {x,z}=local(p,0,v)
      if(!slope&&v===0){
        assert(islandWalkable(x,z,y),[x,z,y].join(','))
        const foot=new Vector3(x,y-.11,z)
        assert(bins.get(Math.floor(x/4))?.some(({world,box,inv})=>
          world.containsPoint(foot)&&box.containsPoint(foot.clone().applyMatrix4(inv))),
          'missing deck at '+[x,z,y])
      }
      clear(x,z,y,2.018,.397)
    }
  }
  finish()
})

test('event days and rain redistribute visitors, lunch and the evening ferry build separate queues',()=>{
  const actors=[]
  scene.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.name)actors.push(m)})
  const count=label=>actors.filter(m=>m.name===label&&m.visible&&m.material.opacity>.5).length
  const measure=(hour,rain=false,day=0)=>{
    const {event,crowd}=update(6,hour,rain,0,hour>=17.5?1:0,day)
    return {event,crowd,bridge:count('exhibition · bridge'),kerb:count('exhibition · kerb'),
      lunch:count('Central · lunch'),pier:count('Central · waiting for ferry')}
  }
  const lunch=measure(12),rush=measure(18),wet=measure(18,true),quiet=measure(18,false,2)
  assert(lunch.lunch>rush.lunch&&rush.pier>lunch.pier)
  assert(!quiet.event&&rush.event&&rush.crowd>quiet.crowd)
  assert(wet.bridge>rush.bridge&&wet.kerb<rush.kerb)
  for(let i=0;i<160;i++){
    update(i*.5,18,true,0,1)
    scene.updateMatrixWorld(true)
    for(const m of actors)if(m.visible&&m.material.opacity>.5){
      const p=m.matrixWorld.elements
      clear(p[12],p[14],p[13]-m.scale.y/2-.015,1.77,.35,.12)
    }
  }
  finish()
})
