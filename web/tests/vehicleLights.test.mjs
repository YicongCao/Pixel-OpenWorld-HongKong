import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {createBus,saloonLight} from '../src/bus.ts'
import {createKmb} from '../src/kmb.ts'
import {createTaxi} from '../src/taxi.ts'
import {motorwayLamps,vehicleLights} from '../src/vehicleLights.ts'
import {lines,vehicleAt} from '../src/transit.ts'
import {flyoverHeight} from '../src/flyoverLayout.ts'
import {resortPoint} from '../src/resortDriveLayout.ts'
import {streamPose} from '../src/flyoverFlow.ts'

function rig(){
  const scene=new Group(),lights=vehicleLights(scene)
  const [mesh]=scene.children
  assert.equal(scene.children.length,1)
  assert(mesh.geometry.isInstancedBufferGeometry&&!mesh.material.depthWrite&&mesh.material.depthTest)
  const {axis,origin,energy,style,grade}=mesh.geometry.attributes
  function read(){
    lights.finish()
    const n=mesh.geometry.instanceCount
    assert.equal(mesh.visible,n>0)
    return Array.from({length:n},(_,i)=>({
      point:new Vector3().fromBufferAttribute(origin,i),
      direction:new Vector3().fromBufferAttribute(axis,i),
      red:energy.getX(i),mode:style.getZ(i),wet:style.getW(i),length:style.getY(i),
      rise:grade.getX(i),bend:grade.getY(i),
    }))
  }
  function show(line,t,hour,wet=0){
    const v=vehicleAt(line,t)
    lights.begin(v,hour,wet)
    lights.coach(line,v,t)
    return read()
  }
  return {lights,read,show}
}

test('head and tail lenses touch each model, facing out even on a reversed route',()=>{
  const {lights,read}=rig()
  for(const [line,body] of [['h2',createBus()],['kmb',createKmb()],['a21',createBus('A21')],
    ['r8a',createBus('R8')],['r8b',createBus('R8')],['taxi',createTaxi()]]){
    const r=lines[line],t=r?r.arrivals[0]-r.offset+3:0
    const v=r?vehicleAt(line,t):{x:-5,z:7,y:0,yaw:Math.PI,pitch:0}
    lights.begin(v,21,1)
    if(r)lights.coach(line,v,t)
    else lights.taxi(v)
    body.position.set(v.x,v.y,v.z)
    body.rotation.set(0,v.yaw,v.pitch,'YXZ')
    body.updateMatrixWorld(true)
    const batch=read(),pools=batch.filter(a=>a.mode===2)
    assert.equal(pools.length,4)
    assert(pools.every(a=>a.wet===1))
    for(const {point,direction,mode} of batch){
      const p=body.worldToLocal(point.clone())
      assert(Math.abs(direction.length()-1)<.0001)
      if(mode===2){
        assert(p.x*(direction.x*Math.cos(v.yaw)-direction.z*Math.sin(v.yaw))>2)
      }else{
        const hits=new Raycaster(point,direction.negate(),0,.025).intersectObject(body,true)
        assert(hits.length,line+' missing lamp at '+p.toArray())
      }
    }
  }
})

test('daytime brakes, night running lights, parked intensity, culling and saloon glass',()=>{
  const {lights,read,show}=rig()
  const r=lines.kmb,t=r.arrivals[0]-r.offset
  assert.equal(show('kmb',t-9,13).length,0)
  assert(show('kmb',t-2,13).some(a=>a.red>.5&&a.direction.x<-.9))
  assert.equal(show('kmb',t+18,13).length,0)
  const rear=time=>show('kmb',time,21).find(a=>a.mode===0&&a.direction.x<-.9).red
  assert(rear(t+3)>2*rear(t-9))
  lights.begin({x:0,z:0},21,1)
  lights.taxi({x:125,z:0,yaw:0})
  assert.equal(read().length,0)
  const bus=createBus('A21'),set=saloonLight(bus)
  const side=bus.getObjectByName('Upper right glass').material
  const front=bus.getObjectByName('Mezzanine glass').material
  set(1,false)
  const bright=side.emissiveIntensity
  set(1,true)
  assert(side.emissiveIntensity<bright&&front.emissive.getHex()===0)
  set(0,false)
  assert.equal(side.emissiveIntensity,0)
})

test('coach and opposing motorway beams follow grades and tunnel cover suppresses rain glints',()=>{
  const {lights,read,show}=rig()
  for(const [line,s] of [['a21',6900],['r8b',7135],['a21',9820]]){
    const route=lines[line]
    let a=route.arrivals[0]-route.offset,b=route.arrivals.at(-1)-route.offset
    for(let i=0;i<34;i++){
      const t=(a+b)/2
      if(vehicleAt(line,t).s<s)a=t
      else b=t
    }
    const covered=s===9820
    const height=line==='a21'?flyoverHeight:n=>resortPoint(n).y
    const beam=show(line,a,covered?13:21,1).find(q=>q.mode===2&&q.length>5)
    assert(beam&&beam.wet===Number(!covered))
    const start=s+(line==='a21'?5.848:5.862)
    for(const t of [0,.5,1])assert(Math.abs(beam.point.y+beam.rise*t+4*t*(1-t)*beam.bend-height(start+t*beam.length)-.033)<.002)
  }
  const s=6990,v={...streamPose(s,3),s,dir:-1,speed:17}
  lights.begin(v,21,.7)
  lights.motorway(v,motorwayLamps(5.32,1.183,.467))
  const pool=read().find(a=>a.mode===2&&a.length>5)
  assert(pool.rise<0&&Math.abs(pool.point.y+pool.rise-flyoverHeight(s-5.378-pool.length)-.033)<.002)
})
