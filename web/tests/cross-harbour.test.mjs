import assert from 'node:assert/strict'
import { roadClearance } from './road-clearance.mjs'
import test from 'node:test'
import { Box3, Vector3 } from 'three'
import { crossStops, crossPaths, crossRamps, crossPorts, crossWalkable, tunnelAmount } from '../src/crossHarbourLayout.ts'
import { coach, gap, tour, waitPoint } from '../src/transit.ts'
import { ground } from '../src/walk.ts'

const clear=await roadClearance(async (scene,art)=>{
  const { crossHarbour }=await import('../src/crossHarbour.ts')
  crossHarbour(scene,art)
})

test('H2 clears all new turns and the tunnel, never dipping below the road in Hung Hom',()=>{
  const ix=tour.stops.findIndex(s=>s.id===crossStops[0].id)
  assert.deepEqual(tour.stops.slice(ix,ix+4).map(s=>s.id),crossStops.map(s=>s.id))
  const body=new Box3(new Vector3(-6,.126,-1.29),new Vector3(6,4.62,1.29))
  let deepest=0
  for(let t=tour.legs[ix].start;t<tour.legs[ix+4].end;t+=.05) {
    const p=coach(tour,t)
    if (p.index===ix && p.z>-368)continue
    if (p.index===ix) assert.equal(p.y,0)
    deepest=Math.min(deepest,p.y)
    clear(p,body,p.pitch)
  }
  assert.equal(deepest,-9.2)
})

test('the interchange pavement connects to the exterior of D1 by stairs and footbridge',()=>{
  const body=new Box3(new Vector3(-.24,.09,-.24),new Vector3(.24,1.91,.24))
  const steps=new Box3(new Vector3(-.19,.24,-.19),new Vector3(.19,1.91,.19))
  assert.deepEqual(crossPorts[0][1],waitPoint(crossStops[0]))
  for(const line of [...crossPaths,...crossRamps]) for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],n=Math.ceil(gap(a,b)/.14)
    const up=(b.y??ground)-(a.y??ground)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=(a.y??ground)+up*j/n
      if(!up || j===0 || j===n)assert(crossWalkable(x,z,y),'unexpected barrier at '+[x,y,z])
      clear({x,z,y},up?steps:body)
    }
  }
  const gate=crossPorts[1][1]
  assert(!crossWalkable(gate.x,gate.z,ground))
  assert.equal(tunnelAmount(gate.x,gate.z),0)
})
