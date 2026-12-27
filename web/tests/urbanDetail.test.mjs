import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Matrix4, PerspectiveCamera, Scene, Vector3 } from 'three'
import { nathanCentre } from '../src/nathanLayout.ts'
import { skyline } from '../src/skyline.ts'
import { SolarLight } from '../src/solar.ts'
import { newGame } from '../src/journey.ts'
import { build } from './road-clearance.mjs'

let update, sample
const street=await build(async (scene,art)=>{
  update=(await import('../src/urbanDetail.ts')).urbanDetail(scene,art)
  sample=await import('../src/urbanLife.ts')
})
const main=street.getObjectByName('Urban · street life')
const returns=main.children.filter(o=>o.name.startsWith('Nathan · ')&&!o.name.includes('delivery'))

test('street mouths · transformed low masonry, signposts and lamps leave existing routes clear',()=>{
  const matrix=new Matrix4(), box=new Box3()
  const corridors=[
    [-175,-5.52,205,-.52], [141-3.18,-23.52,141+3.18,-4],
    [26.0655-2.61,-19.51,26.0655+2.61,-4],[24.74,-26,27.39,-19.51],
  ].map(([x,z,end,far])=>new Box3(new Vector3(x,.33,z),new Vector3(end,2.54,far)))
  let low=0
  assert(returns.length>=30)
  for(const part of main.children.filter(o=>returns.includes(o)||o.name.startsWith('Canton · '))){
    part.traverse(o=>{
      if(!o.isInstancedMesh||!o.material.depthWrite)return
      o.geometry.computeBoundingBox()
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,matrix)
        matrix.premultiply(o.matrixWorld)
        assert(matrix.determinant()>0&&matrix.elements.every(Number.isFinite))
        box.copy(o.geometry.boundingBox).applyMatrix4(matrix)
        if(box.min.y>2.54||box.max.y<.33)continue
        low++
        if(returns.includes(part)){
          for(const x of [box.min.x,box.max.x]){
            const z=nathanCentre(x)
            assert(box.min.z>z+9.72||box.max.z<z-9.72,part.name)
          }
        }else for(const route of corridors)assert(!route.intersectsBox(box),
          o.parent.name+' '+JSON.stringify(box))
      }
    })
  }
  assert(low>1000)
})

test('two-minute check · trolley, shift change, parcels, wet weather, night closing',()=>{
  const {serviceAt,meetingAt}=sample
  assert.deepEqual(serviceAt(48,14,0),serviceAt(0,14,0))
  assert.deepEqual(meetingAt(37,18,1,6),meetingAt(0,18,1,6))
  assert(serviceAt(10,14,1).z<serviceAt(10,14,0).z)
  const transfer=serviceAt(30,14,0)
  assert(Math.abs(transfer.toteX-139.93)<1e-6&&transfer.toteZ===-25.25&&transfer.toteY===.71)
  assert.equal(meetingAt(9,14,1,6).umbrella,0)
  assert.equal(meetingAt(3,14,1,6).umbrella,1)
  assert.equal(meetingAt(24,18,0,6).partner,true)
  assert.equal(meetingAt(24,14,0,6).partner,false)
  const g=newGame(),eye=new Vector3(141,19,12)
  Object.assign(g.p,{x:141,z:-18})
  for(const [hour,rain] of [[14,0],[18,0],[21,1],[2,0]]){
    Object.assign(g,{hour,rainAmount:rain})
    let last=serviceAt(0,hour,rain)
    for(let i=0;i<=1200;i++){
      const t=i/10, s=serviceAt(t,hour,rain),q=meetingAt(t,hour,rain,9.26)
      g.time=t
      const count=update(g,0,eye)
      assert(hour===2?count===0:count>0)
      assert.equal(main.getObjectByName('Peking · linen trolley').visible,hour===14)
      assert.equal(main.getObjectByName('Peking · floor squeegee').visible,hour===18||hour===21)
      assert(q.a>=0&&q.b-q.a>=1.12-1e-6)
      assert(Math.hypot(s.z-last.z,s.toteX-last.toteX,s.toteY-last.toteY)<.19)
      assert(s.z<=-17.35&&s.porterZ<s.z-.88)
      last=s
    }
  }
  Object.assign(g.p,{x:-543,z:nathanCentre(-543)+7.8})
  g.hour=14
  assert(update(g,Math.PI,eye)>0)
  const visible=returns.filter(part=>part.visible)
  assert(visible.length>0&&visible.length<=4)
  g.p.y=-8.1
  assert.equal(update(g,0,eye),0)
  assert(!main.visible)
})

test('harbour · one fixed distant shell for both shores, gated near the harbour',()=>{
  const scene=new Scene(), camera=new PerspectiveCamera(), light=new SolarLight()
  const draw=skyline(scene), towers=scene.getObjectByName('Victoria Harbour · distant towers')
  const {geometry,material}=towers
  assert(geometry.index.count>3000&&geometry.index.count<180000)
  assert(geometry.attributes.position.array.every(Number.isFinite))
  assert.equal(geometry.groups.length,0)
  for(const [x,z,hour,rain,visible] of [[278,95,14,0,true],[524,447,21,1,true],
    [0,5516,14,0,false],[4200,-1130,18,0,false],[0,0,5,1,true]]){
    camera.position.set(x,6,z)
    light.sample(hour,rain)
    draw(camera,light.night,undefined,light)
    assert.equal(towers.visible,visible)
    assert.equal(towers.geometry,geometry)
    assert.equal(material.uniforms.wet.value,light.wet)
    assert.equal(material.uniforms.hour.value,hour)
    assert.equal(material.uniforms.night.value,light.night)
  }
})
