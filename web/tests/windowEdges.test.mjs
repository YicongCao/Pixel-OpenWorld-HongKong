import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Matrix4,Vector3} from 'three'
import {OBB} from 'three/addons/math/OBB.js'
import {build} from './road-clearance.mjs'
import {airBlocks,serviceRoads,edgePlots} from '../src/windowLayout.ts'
import {quays,launchAt,harbourRuns} from '../src/quayLayout.ts'
import {lines,coach} from '../src/transit.ts'
import {onFairway,passageLength} from '../src/starSailing.ts'
import {centralPaths,centralRamps} from '../src/starCentralLayout.ts'
import {tstPaths,tstRamps} from '../src/starTstLayout.ts'
import {islandPaths} from '../src/islandLayout.ts'
import {gap} from '../src/road.ts'

const grid=new Map()
function cells({min,max},visit){
  for(let x=Math.floor(min.x/16);x<=Math.floor(max.x/16);x++)
    for(let z=Math.floor(min.z/16);z<=Math.floor(max.z/16);z++)visit(x*10000+z)
}
const scene=await build(async root=>{
  const {quay}=await import('../src/quay.ts')
  const {windowRoadside}=await import('../src/windowRoadside.ts')
  const harbour=quay(root),update=windowRoadside(root)
  for(let i=0;i<2;i++){
    harbour({p:{x:265,z:77},clock:0},.8)
    for(const z of [10391,9251,5670,606])update({x:-2100,z},18)
  }
})
const pose=new Matrix4()
scene.traverse(mesh=>{
  if(!mesh.isInstancedMesh||mesh.parent.name.startsWith('Harbour · '))return
  mesh.geometry.computeBoundingBox()
  for(let index=0;index<mesh.count;index++){
    mesh.getMatrixAt(index,pose)
    pose.premultiply(mesh.matrixWorld)
    assert(pose.determinant()>0&&pose.elements.every(Number.isFinite),mesh.parent.name)
    const bounds=mesh.geometry.boundingBox.clone().applyMatrix4(pose)
    const obstacle={bounds,body:new OBB().fromBox3(mesh.geometry.boundingBox).applyMatrix4(pose),name:mesh.parent.name}
    cells(bounds,k=>{
      if(!grid.has(k))grid.set(k,[])
      grid.get(k).push(obstacle)
    })
  }
})
function envelope(min,max){
  const bounds=new Box3(new Vector3(...min),new Vector3(...max))
  const broad=new Box3(),body=new OBB()
  return ({x,y=.22,z,yaw=0})=>{
    pose.makeRotationY(yaw).setPosition(x,y,z)
    broad.copy(bounds).applyMatrix4(pose)
    body.rotation.identity()
    body.fromBox3(bounds).applyMatrix4(pose)
    cells(broad,k=>{
      for(const part of grid.get(k)??[]){
        if(broad.intersectsBox(part.bounds)&&body.intersectsOBB(part.body)){
          assert.fail(part.name+' intrudes at '+[x,y,z]+' obstacle '+part.bounds.min.toArray())
        }
      }
    })
  }
}

test('both lazy regions are built once with disjoint piers and terminal scenery',()=>{
  assert.equal(airBlocks.length,28)
  assert.equal(scene.getObjectsByProperty('name','Harbour City · 1444260598').length,1)
  assert.equal(scene.getObjectsByProperty('name','Airport · 591620470').length,1)
  assert(serviceRoads.length>100)
  assert.deepEqual(new Set(edgePlots().map(v=>v.style)),new Set(['city','garden','yard']))
  for(const p of quays){
    assert(p.span>80&&p.width>5)
    for(const q of quays)if(p!==q)assert(Math.abs(p.frame.x-q.frame.x)>p.width/2+q.width/2+15)
  }
})
test('A21 and both R8 directions retain coach clearance beside the new scenery',()=>{
  const sweep=envelope([-5.99,.21,-1.28],[5.99,4.42,1.28])
  for(const s of [lines.a21,lines.r8a,lines.r8b])for(let t=s.legs[1].start;t<s.legs.at(-2).end;t+=.045)sweep(coach(s,t))
})
test('both ferry approaches, gangways and public paths stay clear',()=>{
  const ship=envelope([-18.15,-1.21,-4.31],[18.15,9,4.31])
  for(let d=0;d<passageLength;d+=.3)ship({...onFairway(d),y:0})
  const person=envelope([-.27,.06,-.27],[.27,1.84,.27])
  for(const path of [...tstPaths,...centralPaths,...tstRamps,...centralRamps,...islandPaths])
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],n=Math.ceil(gap(a,b)*4)
      for(let i=0;i<=n;i++){
        const f=i/n
        person({x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,y:(a.y??.22)*(1-f)+(b.y??.22)*f})
      }
    }
})

test('red sails and workboats keep separate channels at any phase, independent of time skips',()=>{
  const arcs=[Array.from({length:449},(_,i)=>onFairway(passageLength*i/448))]
  for(const [i,{period}]of harbourRuns.entries()){
    const launch=i===0?envelope([-13.6,-1.2,-4.4],[15.1,24,4.4]):
      envelope([-10.91,-.91,-3.56],[10.91,10.86,3.56])
    const path=Array.from({length:900},(_,j)=>launchAt(i,period*j/900))
    for(const p of path){
      launch({...p,y:-.69})
      for(const other of arcs)for(const q of other)assert(gap(p,q)>(i===0?70:36))
    }
    arcs.push(path)
  }
})
