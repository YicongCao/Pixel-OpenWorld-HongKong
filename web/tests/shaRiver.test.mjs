import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Raycaster, Vector3 } from 'three'
import { build, roadClearance } from './road-clearance.mjs'
import { advance, go, newGame } from '../src/journey.ts'
import { planWalk } from '../src/network.ts'
import { gap, local } from '../src/road.ts'
import { decode, encode } from '../src/save.ts'
import { shaTinAxis, shaTinPark, shtA3 } from '../src/shaTinLayout.ts'
import { riverUV, shaRiverPaths, shaRiverPorts, shaRiverRamps, shaRiverWalkable, shaRiverYaw } from '../src/shaRiverLayout.ts'

const [near,crown,far]=shaRiverPorts.map(([,p])=>p)
const grades=[2.96,4.91,2.96,.22]
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t})

test('A3 and both banks reconnect via four separate grades, including a mid-flight save',()=>{
  const g=newGame()
  Object.assign(g.p,shtA3)
  for(const [stop,expected] of [[near,[3.4,6.6,.22]],[crown,grades.slice(0,2)],[far,grades.slice(2)],
                               [shaTinPark,grades],[far,grades],[shtA3,[...grades,6.6,3.4,6.6]]]){
    go(g,stop)
    assert.deepEqual(g.waypoints.filter(p=>p.link==='ramp').map(p=>p.y),expected)
    let save=false
    for(let i=0;i<2400&&g.phase!=='foot';i++){
      const p={...g.p}
      advance(g,.05)
      assert(Math.hypot(gap(g.p,p),g.p.y-p.y)<.18)
      if(g.phase==='ramp'&&!save){
        Object.assign(g,decode(encode(g)))
        save=true
      }
    }
    assert(save&&gap(g.p,stop)<1e-6&&g.p.y===stop.y&&g.phase==='foot'&&!g.error)
  }
  for(const [a,b] of shaRiverRamps){
    for(const end of [a,b])assert(shaRiverWalkable(end.x,end.z,end.y))
    for(const f of [.05,.5,.95]){
      const p=mix(a,b,f)
      for(const level of [.22,2.96,4.91])assert(!shaRiverWalkable(p.x,p.z,level))
    }
  }
  // No connection to the cycleway beneath the west abutment.
  const below=local(shaTinAxis,181.087,13.38)
  assert(!shaRiverWalkable(below.x,below.z))
  assert(shaRiverWalkable(below.x,below.z,2.96))
  assert.deepEqual(planWalk(below,far),[])
})

function* samples(){
  for(const path of [...shaRiverPaths,...shaRiverRamps]){
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],n=Math.ceil(gap(a,b)/.61)
      for(let i=0;i<=n;i++)yield mix(a,b,i/n)
    }
  }
}

test('Riverside landings and stairs support the white hat and stay clear in the walking camera',async()=>{
  let update
  const scene=await build(async (s,art)=>{
    const {shaTin}=await import('../src/shaTin.ts')
    update=shaTin(s,art)
    update(shaTinPark,shaRiverYaw(shaTinPark))
  })
  const down=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,2.16)
  const eye=new Raycaster(new Vector3(),new Vector3(),0,36)
  const tilt=25*Math.PI/180
  for(const p of samples()){
    const {x,y,z}=p,yaw=shaRiverYaw(p)
    assert(Number.isFinite(yaw))
    update(p,yaw,7,14,false,1)
    const solids=[]
    scene.traverseVisible(o=>{
      if(o.isInstancedMesh&&o.material.depthWrite&&/^Sha Tin · (?!cycleway|double scull|satchel)/.test(o.parent.name))
        solids.push(o)
    })
    down.ray.origin.set(x,y+2,z)
    const floor=down.intersectObjects(solids,false)[0]
    const here=JSON.stringify(riverUV(p))
    assert(floor&&Math.abs(floor.distance-2)<.081,'floor '+here+' '+floor?.distance)
    eye.ray.origin.set(x,y+1.16,z)
    eye.ray.direction.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt))
    const hidden=eye.intersectObjects(solids,false)[0]
    assert(!hidden,'view '+here+' '+hidden?.object.parent.name)
  }
})

test('Schoolmates, joggers and bicycle follow separate levels, weather and weekday schedules',async()=>{
  let life
  const clear=await roadClearance(async(s,art)=>{
    const {shaTin}=await import('../src/shaTin.ts')
    shaTin(s,art)(shaTinPark,shaRiverYaw(shaTinPark))
    life=await import('../src/shaRiverLife.ts')
  },o=>!o.isInstancedMesh||!/^Sha Tin · (eleven|riverside|lamp|globe|park)/.test(o.parent.name))
  const {riverShift:shift,afterClass,riversideRun,eveningWalk,cyclePose}=life
  assert(shift(7.2,0,false).jog&&!shift(7.2,0,true).jog)
  assert(shift(16,1,true).school&&!shift(16,6,false).school)
  assert(shift(19,6,true).evening&&!shift(22,6,true).evening)
  assert(!shift(17,5,true).cycle&&shift(17,5,false).cycle)
  assert(afterClass(20,true,0).move&&!afterClass(20,false,0).move)
  const person=new Box3(new Vector3(-.31,.11,-.28),new Vector3(.31,1.84,.28))
  const cycle=new Box3(new Vector3(-.4,.11,-.894),new Vector3(.4,2.04,.894))
  const at=(p,body)=>p&&clear({...local(shaTinAxis,p.u,p.v),yaw:shaTinAxis.yaw,y:.22},body)
  for(let i=0;i<260;i++){
    const t=i*.25
    at(riversideRun(t,0),person)
    for(const k of [0,1]){
      at(afterClass(t,false,k),person)
      at(eveningWalk(t,false,k),person)
    }
    at(cyclePose(i*.13),cycle)
  }
})
