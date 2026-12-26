import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {Raycaster,Scene,Texture,Vector3} from 'three'
import {shaTinPaths,shaTinPark,shaTinWalkable,shaTinYaw,shtA3} from '../src/shaTinLayout.ts'
import {planWalk} from '../src/network.ts'

test('A3 reaches the river and returns via the arena and civic terrace',()=>{
  for(const [from,to,levels] of [[shtA3,shaTinPark,[3.4,6.6,.22]],[shaTinPark,shtA3,[6.6,3.4,6.6]]]){
    const route=planWalk(from,to)
    assert.deepEqual(route.filter(n=>n.link==='ramp').map(n=>n.y),levels)
    assert.equal(route.at(-1).x,to.x)
  }
  for(const {x,z,y} of shaTinPaths.flat()){
    assert(shaTinWalkable(x,z,y))
    assert(!shaTinWalkable(x,z,y+1))
  }
})

test('Sha Tin stairs, sight lines and dry weekend activity stay independent of the rail model',async t=>{
  const hooks=registerHooks({
    resolve(id,ctx,next){return next(/^\.\/\w+$/.test(id)?id+'.ts':id,ctx)},
    load(url,ctx,next){
      if(url.endsWith('.png'))return {shortCircuit:true,format:'module',source:"export default ''"}
      if(url.endsWith('frames.json'))return next(url,{...ctx,importAttributes:{type:'json'}})
      return next(url,ctx)
    },
  })
  t.after(()=>{hooks.deregister();delete globalThis.document})
  const pen=new Proxy({},{get:()=>()=>pen})
  globalThis.document={createElement:()=>({getContext:()=>pen})}
  const {shaTin}=await import('../src/shaTin.ts')
  const scene=new Scene(),update=shaTin(scene,new Proxy({},{get:()=>new Texture()}))
  const active=(rain,day,hour=12)=>{
    const count=update(shtA3,0,188.7,hour,rain,day)
    const rows=scene.getObjectsByProperty('name','Sha Tin · double scull')
    const craft=scene.getObjectByName('Sha Tin · pottery tables')
    return [count,rows.filter(o=>o.visible).length,craft.visible]
  }
  const night=active(false,6,23),weekday=active(false,3),wet=active(true,6),sun=active(false,6)
  assert.deepEqual([night,weekday,wet,sun].map(a=>a.slice(1)),[[0,false],[1,false],[0,false],[2,true]])
  assert(sun[0]>weekday[0]&&weekday[0]>wet[0]&&wet[0]>night[0])
  scene.updateMatrixWorld()
  const solids=[]
  scene.traverseVisible(o=>{if(o.isInstancedMesh&&o.parent.name.startsWith('Sha Tin · '))solids.push(o)})
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,2.16)
  const sight=new Raycaster(new Vector3(),new Vector3(),0,27)
  const path=shaTinPaths.flat()
  for(const [i,b] of path.entries()){
    if(!i)continue
    const a=path[i-1],steps=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.71)
    for(let j=0;j<=steps;j++){
      const f=j/steps,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,z=a.z+(b.z-a.z)*f
      ray.ray.origin.set(x,y+2,z)
      const floor=ray.intersectObjects(solids,false)[0]
      assert(floor&&Math.abs(floor.distance-2)<.081,'clearance '+[i,j,x,y,z,floor?.distance])
      const angle=25*Math.PI/180,yaw=shaTinYaw({x,z})
      sight.ray.origin.set(x,y+1.16,z)
      sight.ray.direction.set(Math.sin(yaw)*Math.cos(angle),Math.sin(angle),Math.cos(yaw)*Math.cos(angle))
      const hidden=sight.intersectObjects(solids,false)[0]
      assert(!hidden,'view at '+[i,j,x,y,z,hidden?.object.parent.name])
    }
  }
  assert.equal(update({x:0,z:0},0),0)
  assert(!scene.children[0].visible)
})
