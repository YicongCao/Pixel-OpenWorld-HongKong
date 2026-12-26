import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3,Vector3 } from 'three'
import { cameraClearance } from './camera-clearance.mjs'
import { roadClearance } from './road-clearance.mjs'
import { argylePaths,argyleWalkable,argyleYaw } from '../src/argyleLayout.ts'
import { mongKokPaths,mongKokCrossings,mongKokRamps,mongKokYaw } from '../src/mongKokLayout.ts'
import { nathanVisible,nathanYaw } from '../src/nathanLayout.ts'
import { gap } from '../src/road.ts'

async function district(scene,art){
  const {nathan}=await import('../src/nathan.ts')
  const {mongKok}=await import('../src/mongKok.ts')
  const {argyle}=await import('../src/argyle.ts')
  const group=scene.clone(false)
  scene.add(group)
  nathan(group,art)
  const mk=mongKok(scene,art), syc=argyle(scene,art)
  return (p,yaw)=>{
    for(const obj of group.children){
      obj.visible=Math.abs(+obj.name.split(' · ')[2]-p.x)<59&&nathanVisible(obj.name,p.x,p.z,yaw)
    }
    mk(p,yaw,61,18,false,6)
    syc(p,yaw,61,18,false,6)
  }
}

function actors(obj){
  for(let p=obj;p;p=p.parent){
    if(/traffic|pedestrians|White hat|street life|people/i.test(p.name))return true
    if(p.name.startsWith('Nathan · ')&&+p.name.split(' · ')[2]>-869)return true
  }
  return false
}

test('both Argyle approaches have continuous ground and room for a walker',async()=>{
  const body=new Box3(new Vector3(-.194,.24,-.194),new Vector3(.194,1.972,.194))
  const clear=await roadClearance(district,actors)
  for(const path of argylePaths)for(let e=1;e<path.length;e++){
    const a=path[e-1],b=path[e],n=Math.ceil(gap(a,b)/.236)
    for(let i=0;i<=n;i++){
      const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n,y:.22}
      assert.ok(argyleWalkable(p.x,p.z,p.y),JSON.stringify(p))
      clear(p,body)
    }
  }
})

test('no opaque wall covers the torso or hat on the way to D3 and Wai Fung Plaza',async()=>{
  const inspect=await cameraClearance(district,{skip:actors})
  const paths=[...argylePaths,...mongKokPaths,...mongKokRamps,...mongKokCrossings]
  for(const [distance,rise] of [[27,2.65],[20,1.62],[36,3]])for(const orbit of [0,Math.PI/9,-Math.PI/9]){
    for(const height of [1.56,1.05]){
      const hits=inspect(height===1.56?paths:argylePaths,p=>argyleYaw(p)??mongKokYaw(p)??nathanYaw(p.x,p.z),
        {stride:.94,distance,orbit,rise,height})
      assert.deepEqual(hits.slice(0,3),[],JSON.stringify([distance,hits.length,[...new Set(hits.map(x=>x.name))]]))
    }
  }
})
