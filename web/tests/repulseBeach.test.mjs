import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {advance,go,newGame} from '../src/journey.ts'
import {planWalk} from '../src/network.ts'
import {gap,local,waitPoint} from '../src/road.ts'
import {decode,encode} from '../src/save.ts'
import {repulseEnd,repulseParallel,repulsePaths,repulseRamps,repulseWalk as w,
  southStops,southWalkable,southYaw} from '../src/southLayout.ts'
import {cameraClearance} from './camera-clearance.mjs'
import {roadClearance} from './road-clearance.mjs'

const h3=waitPoint(southStops[2]),h4=waitPoint(southStops[7])

test('Repulse Bay · two steps, two slopes, an uncontrolled street and two distinct promenade paths',()=>{
  assert.equal(w.length,29)
  assert.deepEqual(repulseParallel,[w[22],w[25]])
  assert.equal(repulseEnd[0],w[28])
  assert.equal(planWalk(w[14],w[15])[0].link,undefined)
  assert(planWalk(w[28],w[23]).some(p=>gap(p,w[24])<.001))
  assert(!southWalkable(w[22].x,w[22].z,.22))
  assert(!southWalkable(w[14].x,w[14].z,w[19].y))
  for(const [from,to,signals,ramps] of [[h3,w[28],1,4],[w[28],h4,0,4],[h4,repulseEnd[2],0,5],[repulseEnd[2],h3,1,5]]){
    let g=newGame()
    Object.assign(g.p,from)
    go(g,to)
    assert.equal(g.waypoints.filter(p=>p.link==='signal').length,signals)
    assert.equal(g.waypoints.filter(p=>p.link==='ramp').length,ramps)
    for(const i of [4,5,10,11,14,15,22,25])assert(g.waypoints.some(p=>gap(p,w[i])<.001))
    let onSlope=false
    for(let n=0;n<4000&&g.phase!=='foot';n++){
      advance(g,.05)
      if(!onSlope&&g.phase==='ramp'&&g.p.y<-.5){
        g=decode(encode(g))
        onSlope=true
      }
    }
    assert(onSlope&&gap(g.p,to)<.001&&g.phase==='foot')
  }
})

async function build(scene,art){
  const update=(await import('../src/south.ts')).south(scene,art)
  return (p,yaw)=>update(0,10,false,yaw,0,0,p,false,0)
}
function skip(mesh){
  for(let p=mesh;p;p=p.parent)if(p.name.includes(' · people · '))return true
  return false
}

test('Repulse Bay · head and umbrella clearance on both sides of the stairs and both beach paths',async()=>{
  const clear=await roadClearance(build,skip)
  const volume=(r,y,h)=>new Box3(new Vector3(-r,y,-r),new Vector3(r,h,r))
  const umbrella=volume(.563,1.76,2.145),body=volume(.266,.257,2.36),step=volume(.217,.253,2.36)
  for(const path of [...repulsePaths,...repulseRamps])for(const [i,b] of path.slice(1).entries()){
    const a=path[i],yaw=Math.atan2(a.z-b.z,b.x-a.x),n=Math.ceil(gap(a,b)/.126)
    for(const offset of [0,-.89,.89,-1.18,1.18])for(let j=0;j<=n;j++){
      const q={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n,yaw}
      const p={...local(q,0,offset),y:a.y+(b.y-a.y)*j/n,yaw}
      clear(p,a.y===b.y?body:step)
      clear(p,umbrella)
    }
  }
})

test('Repulse Bay · upper road, slope landings and shore remain in view at both orbit limits',async()=>{
  const scan=await cameraClearance(build,{skip})
  for(const view of [{},{orbit:Math.PI/9},{orbit:-Math.PI/9},{rise:1.62,distance:22},{height:1.88}]){
    const hits=scan([w,repulseParallel,repulseEnd],southYaw,{stride:.8,...view})
    assert.deepEqual(hits.slice(0,3),[])
  }
})
