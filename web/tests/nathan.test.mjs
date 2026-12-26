import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { Box3, Matrix4, Scene, Texture } from 'three'
import { ground } from '../src/walk.ts'

// Stub pixels only. Use the real shop interiors, streets, atlas poses and clocks.
const hooks = registerHooks({
  resolve(id, ctx, next) { return next(/^\.\/\w+$/.test(id) ? id + '.ts' : id, ctx) },
  load(url, ctx, next) {
    if (url.endsWith('.png')) return { shortCircuit: true, format: 'module', source: "export default ''" }
    if (url.endsWith('frames.json')) return next(url, { ...ctx, importAttributes: { type: 'json' } })
    return next(url, ctx)
  },
})
const { jordan } = await import('../src/jordan.ts')
const { nathan } = await import('../src/nathan.ts')
const { haiphong } = await import('../src/haiphong.ts')
const { salisbury } = await import('../src/salisbury.ts')
const { hankow } = await import('../src/hankow.ts')
const { nathanCentre, nathanMarket, nathanCrossings, ymtC, mokE1, nathanWalkable, nathanYaw, nathanVisible } =
  await import('../src/nathanLayout.ts')
hooks.deregister()

const art = new Proxy({}, { get: () => new Texture() })
const scene = new Scene(), strip = new Scene()
const pen = new Proxy({}, { get: () => () => pen })
const original = globalThis.document
let update
try {
  globalThis.document ??= { createElement: () => ({ getContext: () => pen }) }
  for (const build of [jordan, haiphong, salisbury, hankow]) build(scene, art)
  update = nathan(strip,art)
  scene.add(strip)
  update(12,7,false,0,0)
  scene.updateMatrixWorld(true)
} finally {
  if (original === undefined) delete globalThis.document
}

// Test individual instances in local axes, including diagonally set Kansu
// Street and the old corner models. Index along the road, not by scene order.
const bins = new Map(), matrix = new Matrix4()
scene.traverseVisible(m => {
  if (!m.isInstancedMesh) return
  m.geometry.computeBoundingBox()
  for (let i=0; i<m.count; i++) {
    m.getMatrixAt(i,matrix)
    matrix.premultiply(m.matrixWorld)
    const box=m.geometry.boundingBox
    const world=box.clone().applyMatrix4(matrix)
    if(world.min.y>4.82 || world.max.y<ground+.029 || world.min.z>-90 || world.max.z< -219) continue
    const record={world,box,inv:matrix.clone().invert(),name:m.parent.name}
    for(let k=Math.floor((world.min.x-.4)/5); k<=Math.floor((world.max.x+.4)/5); k++) {
      if (!bins.has(k)) bins.set(k,[])
      bins.get(k).push(record)
    }
  }
})
const sample = new Box3()
function free(x,z,half=.28,height=2.05,depth=half) {
  sample.min.set(x-half,ground+.03,z-depth)
  sample.max.set(x+half,height,z+depth)
  for(const {world,box,inv,name} of bins.get(Math.floor(x/5)) ?? []) {
    if(sample.intersectsBox(world) && sample.clone().applyMatrix4(inv).intersectsBox(box)) {
      assert.fail(name+' obstructs '+[x,z])
    }
  }
}
function foot(x,z) {
  assert(nathanWalkable(x,z),'missing walk at '+[x,z])
  free(x,z)
}
test('Nathan Road clears both pavements and a double-deck envelope along its full length', () => {
  for(let i=-4000;i<=884;i++) {
    const x=i/4, z=nathanCentre(x)
    for(const s of [-1,1])for(const offset of [7.05,7.8,9.39])foot(x,z+offset*s)
    free(x,z,.131,4.81,5.79)
    assert.equal(nathanWalkable(x,z),nathanCrossings.some(p=>Math.abs(p-x)<=1.48))
  }
})
test('all signal crossings, four station approaches and the market branch are continuous', () => {
  assert.equal(nathanCrossings.length,18)
  for(const x of nathanCrossings)for(let z=-7.5;z<=7.5;z+=.2) {
    for(const shift of [-1.45,0,1.45])foot(x+shift,nathanCentre(x+shift)+z)
  }
  for(const {x,z} of [ymtC,mokE1,{x:61.83,z:-142.54},{x:-304.03,z:-193.36}]) {
    const c=nathanCentre(x), s=Math.sign(z-c)
    for(let j=0;j<=60;j++)foot(x,c+7.8*s+(z-c-7.8*s)*j/60)
  }
  for(let i=1;i<nathanMarket.length;i++) {
    const a=nathanMarket[i-1], b=nathanMarket[i], length=Math.hypot(b.x-a.x,b.z-a.z)
    for(let k=0;k<=400;k++)for(const d of [-1.12,0,1.12]) {
      foot(a.x+(b.x-a.x)*k/400+(b.z-a.z)*d/length,a.z+(b.z-a.z)*k/400+(a.x-b.x)*d/length)
    }
  }
  for(const [p,name] of [[ymtC,'Yau Ma Tei · C'],[mokE1,'Mong Kok · E1']]) {
    const gate=strip.getObjectByName(name)
    assert(nathanVisible(gate.parent.name,p.x,p.z,nathanYaw(p.x,p.z)))
  }
})
test('morning unloading, noon replenishment, rain covers, evening wash and staged upper lights', () => {
  const get = name => strip.getObjectByName('Market · '+name)
  const hours=[16,17.4,17.9,18.4,18.9,19.4,20]
  const counts=hours.map(h=>update(8,h,false,0,1).lit)
  assert.equal(counts[0],0)
  for(let i=1;i<counts.length;i++) assert(counts[i]>counts[i-1])
  const crew=get('porter'), trolley=get('trolley'), crate=get('crate')
  const modes=new Set()
  for(const hour of [7,12,21,1]) {
    let last, high=0, distance=0
    for(let i=0;i<=390;i++) {
      const {activity}=update(i/10,hour,true,0,+(hour===21))
      modes.add(activity)
      assert.equal(trolley.visible,hour===7)
      assert.equal(get('rain cover').visible,hour===7||hour===12)
      assert.equal(get('floor squeegee').visible,hour===21)
      assert.equal(crew.visible,hour!==1)
      if(crate.visible)high=Math.max(high,crate.position.y)
      if(!crew.visible)continue
      if(last) {
        const d=crew.position.distanceTo(last)
        assert(d<.21,activity+' discontinuity at '+i/10)
        distance+=d
      }
      last=crew.position.clone()
    }
    if (hour===7||hour===12)assert(high>1.4)
    if (hour!==1)assert(distance>18)
  }
  assert.equal(modes.size,4)
  update(7,12,false,0,0)
  assert(!get('rain cover').visible)
})
