import assert from 'node:assert/strict'
import { cameraClearance } from './camera-clearance.mjs'
import { newGame,go,advance } from '../src/journey.ts'
import { build,roadClearance } from './road-clearance.mjs'
import test from 'node:test'
import { Box3, Vector3 } from 'three'
import { airportPaths,airportRamps,airportWalkable,airportYaw,airA,airD,airBus,airKerb,airArrivals,
  airDepartures,airWindow,airLocal,airPoint,airportAxis } from '../src/airportLayout.ts'
import { gap } from '../src/road.ts'

// Shift the datum into the common triangle window [-9.4,17]. The stack of
// occupied decks and the complete hat then stays within [-7.2,16].
const shift=7.4
const clear=await roadClearance(async (scene,art)=>{
  const {airport}=await import('../src/airport.ts')
  const update=airport(scene,art)
  update(airA,airportYaw(airA),12)
  // Travellers and their bags move independently of the hard-surface survey.
  scene.getObjectByName('AIR · travellers').removeFromParent()
  for(const name of ['A21','A11','taxi','electric van']) {
    for(const obj of scene.getObjectsByProperty('name','AIR · '+name))obj.parent.removeFromParent()
  }
  scene.position.y=-shift
})
test('all publicly staged decks, connecting flights and landings have clear headroom and a floor',()=>{
  const body=new Box3(new Vector3(-.242,.101,-.242),new Vector3(.242,1.941,.242))
  const slope=new Box3(new Vector3(-.197,.239,-.197),new Vector3(.197,1.941,.197))
  for(const path of [...airportPaths,...airportRamps])for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],n=Math.ceil(gap(a,b)/.145)
    for(let j=0;j<=n;j++){
      const t=j/n
      const x=a.x+t*(b.x-a.x),y=a.y+t*(b.y-a.y),z=a.z+t*(b.z-a.z)
      if(a.y===b.y||!j||j===n)assert(airportWalkable(x,z,y),JSON.stringify({x,y,z}))
      clear({x,z,y:y-shift},a.y===b.y?body:slope)
    }
  }
})

test('the terminal separates the rail directions and uses explicit links between levels',()=>{
  for(const q of [airA,airD,airBus,airKerb,airArrivals,airDepartures,airWindow]){
    assert(airportWalkable(q.x,q.z,q.y))
    assert(!airportWalkable(q.x,q.z,q.y+2))
    assert(Number.isFinite(airportYaw(q)))
  }
  assert.deepEqual(airLocal(airA),{u:0,v:0})
  assert(airA.y>airD.y&&airKerb.y>airDepartures.y)
  assert.equal(airD.y,airArrivals.y)
  const game=newGame()
  Object.assign(game.p,airA)
  const loop=[[airDepartures,[18.2]],[airKerb,[21.4]],[airWindow,[18.2]],
    [airArrivals,[12.4,6.6]],[airD,[]],[airBus,[3.56,.22]],[airA,[3.56,6.6,12.4,18.2,12.4]]]
  for(const [to,levels] of loop){
    go(game,to)
    assert.deepEqual(game.waypoints.filter(n=>n.link==='ramp').map(n=>n.y),levels)
    for(let n=0;n<3200&&game.phase!=='foot';n++)advance(game,.05)
    assert.equal(game.error,'')
    assert.equal(game.phase,'foot')
    assert(gap(game.p,to)<.05&&Math.abs(game.p.y-to.y)<.01)
  }
})

test('both surface loops turn clear of the public path and only open at rest',async()=>{
  const {airportMotion}=await import('../src/airportTraffic.ts')
  const coach=new Box3(new Vector3(-6.04,.14,-1.49),new Vector3(6.09,4.68,1.49))
  const van=new Box3(new Vector3(-2.51,.119,-1.19),new Vector3(2.51,2.19,1.19))
  let doors=0,kerb=0,turned=0
  for(let n=0;n<1440;n++){
    const t=n/20
    const {busX,busZ,busYaw,busDoors,vanX,vanDoor}=airportMotion(t)
    if(busX<=130)clear({...airPoint(busX,busZ,.001-shift),yaw:airportAxis.yaw+busYaw},coach)
    if(vanX> -76&&vanX<44)clear({...airPoint(vanX,9.02,21.183-shift),yaw:airportAxis.yaw+Math.PI},van)
    if(Math.abs(busYaw-Math.PI/2)<.08)turned++
    if(busDoors>0){
      doors++
      assert(Math.abs(busX+4.91-98.31)<1e-6&&busYaw===0)
      assert.equal(airportMotion(t+36).busDoors,0)
    }
    if(vanDoor>0){
      kerb++
      assert.equal(vanX,-14)
    }
  }
  assert(doors>390&&kerb>250&&turned>1)
})

test('the white hat is visible on both sides of the cutaway at each street zoom',async()=>{
  const check=await cameraClearance(async(scene,art)=>{
    const {airport}=await import('../src/airport.ts')
    const render=airport(scene,art)
    return (p,yaw)=>render(p,yaw,8)
  },{skip:obj=>obj.name==='AIR · travellers'})
  for(const [distance,rise] of [[30,2.65],[22,1.62],[38,3]])for(const orbit of [0,-Math.PI/9,Math.PI/9]){
    const hits=check([...airportPaths,...airportRamps],airportYaw,{stride:.62,distance,rise,orbit})
    assert.equal(hits.length,0,JSON.stringify({distance,orbit,first:hits[0]}))
  }
})

test('pushback remains coupled while people, platforms and train doors use their own floors',async()=>{
  await build(async(scene,art)=>{
    const {airport}=await import('../src/airport.ts')
    const render=airport(scene,art)
    const tick=(p,t,hour=14)=>render(p,airportYaw(p),t,hour)
    const find=s=>scene.getObjectByName('AIR · '+s)
    const tug=find('tow tractor'),jet=find('pushback jet'),fixed=find('parked jet')
    const parked=fixed.position.clone(), start=jet.position.clone()
    for(const t of [0,16,48,84,117.95]){
      assert(tick(airWindow,t)>0)
      assert(tug.visible&&jet.visible&&jet.parent.visible)
      assert(Math.abs(jet.position.z-tug.position.z-14.76)<.01)
      assert.deepEqual(fixed.position,parked)
      if(t===48)assert(jet.position.z>start.z+10)
    }
    const train=scene.getObjectsByProperty('name','AIR · express').map(o=>o.parent)
    for(const p of [airA,airD]){
      tick(p,14)
      const open=train.filter(o=>o.visible)
      assert.equal(open.length,1)
      assert.equal(open[0].position.y,p.y)
      assert(Math.abs(open[0].getObjectByName('AIR · sliding door').position.x)>.8)
      tick(p,14,3)
      assert(train.every(o=>!o.visible))
    }
    for(const p of [airKerb,airBus,airArrivals,airDepartures])assert(tick(p,8)>0)
    assert.equal(tick({x:0,z:0,y:.22},8),0)
    assert(!find('passenger terminal').visible)
  })
})
