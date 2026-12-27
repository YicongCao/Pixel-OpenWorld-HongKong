import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {build,roadClearance} from './road-clearance.mjs'
import {cameraClearance} from './camera-clearance.mjs'
import {elementsOne,elementsTwo,elementsLift,westIndoorYaw,wekBridge} from '../src/westWalkLayout.ts'
import {gap,local} from '../src/road.ts'
import {newGame} from '../src/journey.ts'

async function show(scene,art){
  const {elementsHall}=await import('../src/elementsHall.ts')
  const g=newGame(), update=elementsHall(scene,art)
  return (p,yaw)=>{
    Object.assign(g.p,p)
    g.phase=p.y>6.22&&p.y<12.22?'lift':'foot'
    return update(g,yaw??westIndoorYaw(p)??-.25)
  }
}
const skip=node=>node.name==='ELEMENTS · guest'
const paths=[elementsOne,elementsTwo]

test('ELEMENTS · pavement, frontage and both lift thresholds',async()=>{
  for(const [i,path] of paths.entries()){
    const clear=await roadClearance(async(scene,art)=>{
      const frame=await show(scene,art)
      frame(elementsLift[i])
      scene.getObjectByName('ELEMENTS · L'+(2-i)).removeFromParent()
    },node=>skip(node)||!node.parent.visible)
    const body=new Box3(new Vector3(-.21,.09,-.21),new Vector3(.21,1.88,.21))
    for(const [j,b] of path.slice(1).entries()){
      const a=path[j],yaw=Math.atan2(a.z-b.z,b.x-a.x),n=Math.ceil(gap(a,b)/.18)
      for(let k=0;k<=n;k++)for(const v of [0,-1.41,1.41]){
        const p=local({...a,yaw},gap(a,b)*k/n,v)
        clear({...p,yaw,y:a.y},body)
      }
    }
  }
})

test('ELEMENTS · camera sights across the mall and through the full lift ride',async()=>{
  const ray=await cameraClearance(show,{skip})
  for(const [distance,rise] of [[20,.98],[28,.98],[38,.98]])for(const orbit of [0,-.35,.35]){
    const blocked=ray([...paths,elementsLift,wekBridge.slice(-2)],p=>westIndoorYaw(p)??-.25,{stride:.75,distance,rise,height:1.56,orbit})
    assert.deepEqual([...new Set(blocked.map(b=>b.name+' '+b.path+' '+b.edge))],[])
  }
})

test('ELEMENTS · only the occupied floor and its visitors take part',async()=>{
  let frame
  const scene=await build(async(scene,art)=>{frame=await show(scene,art)})
  const low=scene.getObjectByName('ELEMENTS · L1')
  const high=scene.getObjectByName('ELEMENTS · L2')
  const cabin=scene.getObjectByName('ELEMENTS · cabin')
  for(let i=0;i<=120;i++){
    const y=6.22+i/20
    const p={...elementsLift[0],y}
    frame(p)
    assert.equal(high.visible,y>=9.22)
    assert.notEqual(low.visible,high.visible)
    assert(Math.abs(cabin.position.y-y+6.22)<1e-6)
  }
  assert(frame(elementsOne[3])>0)
  assert(frame(elementsTwo[6])>0)
})
