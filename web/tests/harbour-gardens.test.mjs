import { test } from 'node:test'
import assert from 'node:assert/strict'
import { harbourSections } from '../src/harbourGardensLayout.ts'
import { shoreRoad } from '../src/expoTraffic.ts'
import { expoPaths,expoStairs,expoCrossings,expoSlopes } from '../src/expoLayout.ts'
import { admiraltyPaths,admiraltyRamps } from '../src/admiraltyLayout.ts'
import { islandVisible,islandPaths,islandRamps } from '../src/islandLayout.ts'
import { centralPaths,centralRamps } from '../src/starCentralLayout.ts'
import { gap } from '../src/road.ts'

test('H2 frames the far pavement throughout the convention centre approach',()=>{
  const name='Island · wall · 912.0 · -52.0 · HKCEC'
  for (let m=500;m<583;m++){
    const q=shoreRoad.at(m)
    assert.equal(islandVisible(name,q.x,q.z,q.yaw,2.9),false)
    assert.equal(islandVisible(name,q.x,q.z,q.yaw+Math.PI,2.9),true)
  }
})

function clearance(q,p){
  const x=p.x-q.x,z=p.z-q.z,c=Math.cos(q.yaw),s=Math.sin(q.yaw)
  return Math.hypot(Math.max(0,Math.abs(x*c-z*s)-q.width/2),Math.max(0,Math.abs(x*s+z*c)-q.depth/2))
}

test('garden footprints clear both H2 lanes and the existing paths, ramps and crossings',()=>{
  const paths=[...expoPaths,...expoStairs,...expoCrossings,...expoSlopes,...admiraltyPaths,...admiraltyRamps,
    ...islandPaths,...islandRamps,...centralPaths,...centralRamps]
  const samples=paths.flatMap(line=>line.slice(1).flatMap((b,i)=>{
    const a=line[i],n=Math.ceil(gap(a,b)/.25)
    return Array.from({length:n+1},(_,j)=>({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}))
  }))
  const road=Array.from({length:Math.floor(shoreRoad.length*4)},(_,i)=>shoreRoad.at(i*.25))
  for(const q of harbourSections){
    const lanes=Math.min(...road.map(p=>clearance(q,p)))
    const paths=Math.min(...samples.map(p=>clearance(q,p)))
    assert.ok(lanes>6.25&&paths>2.5,`m ${q.metres}, carriageway ${lanes}, path ${paths}`)
  }
})
