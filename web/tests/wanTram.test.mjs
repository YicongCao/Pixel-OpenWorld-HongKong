import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from 'three'
import { gap, local } from '../src/road.ts'
import {
  halfWheelbase, trackOffset, tramCrossings, tramDoor, tramDwell, tramPeriod, tramPose, tramRiders,
  tramStops, wanAtOffset, wanCanCross, wanPedGreen, wanRailSlope, wanRailX, wanTramState,
} from '../src/wanTramLayout.ts'
import { build, roadClearance } from './road-clearance.mjs'

const envelope=(u,v,bottom,top)=>new Box3(new Vector3(-u,bottom,-v),new Vector3(u,top,v))
const step=.05

test('Johnston Road · two services, door interlock and crossing windows share one clock',()=>{
  const visits={east:[],west:[]},seen=new Map(),bells={east:0,west:0}
  const windows=tramCrossings.map(z=>({z,start:null,count:0}))
  const prev=wanTramState(-step)
  for(let i=0;i<2*tramPeriod/step;i++){
    const time=i*step,cars=wanTramState(time)
    for(const [k,p] of Object.entries(cars)){
      const old=prev[k]
      if(time<tramPeriod&&p.stop&&p.stop!==old.stop)visits[k].push(p.stop)
      if(time<tramPeriod&&p.bell>.35&&old.bell<=.35)bells[k]++
      if(p.stop){
        assert.ok(p.dwell>=0&&p.dwell<=tramDwell&&p.speed===0)
        const island=tramStops.find(s=>s.id===p.stop)
        assert.equal(gap(island,p),0)
        for(const z of tramCrossings)assert.ok(Math.abs(z-p.z)>7.1)
        if(p.doors===1)seen.set(p.stop,(seen.get(p.stop)??0)+1)
      }else assert.equal(p.doors,0)
      if(p.cycle===old.cycle){
        assert.ok((p.z-old.z)*p.dir>=-1e-9)
        assert.ok(gap(p,old)<7*step)
        assert.ok(Math.abs(p.speed-old.speed)<2.2*step)
      }
      prev[k]=p
    }
    for(const win of windows){
      const z=win.z
      if(wanPedGreen(z,time)){
        for(const p of Object.values(cars))assert.ok(Math.abs(p.z-z)>7.1)
        if(!wanPedGreen(z,time-step))win.start=time
      }else if(win.start!==null){
        assert.ok(time-win.start>=8-step)
        win.count++;win.start=null
      }
      if(wanCanCross(z,time,5.4))for(let j=0;j<=9;j++)assert.ok(wanPedGreen(z,time+j*.6))
    }
  }
  assert.deepEqual(visits,{east:['41E','43E','45E'],west:['56W','58W']})
  assert.deepEqual(bells,{east:12,west:8})
  for(const s of tramStops)assert.ok(seen.get(s.id)*step>=13.7)
  for(const win of windows)assert.ok(win.count>=2)
  assert.equal(wanPedGreen(0,0),false)
})

test('Johnston Road · wheel treads and overhead contact follow both reverse curves',async()=>{
  let tick
  const scene=await build(async(scene,art)=>{
    const {wanTram}=await import('../src/wanTram.ts')
    tick=wanTram(scene,art)
  })
  const contacts=scene.getObjectsByProperty('name','Tram · contact shoe')
  assert.equal(contacts.length,2)
  const q=new Vector3()
  for(let i=0;i<tramPeriod/.125;i++){
    const t=i*.125
    for(const [j,p] of Object.values(wanTramState(t)).entries()){
      assert.ok(tick(p,p.yaw,t,18,true,2)>0)
      contacts[j].getWorldPosition(q)
      assert.ok(Math.abs(q.x-wanAtOffset(q.z,p.dir*trackOffset))<.005)
      assert.ok(Math.abs(q.y+.096-6.16)<.002)
      for(const axle of [-halfWheelbase,halfWheelbase])for(const side of [-1,1]){
        const pt=local(p,axle,side*.5335)
        const dx=pt.x-wanAtOffset(pt.z,p.dir*(trackOffset-side*.5335))
        assert.ok(Math.abs(dx)/Math.hypot(1,wanRailSlope(pt.z))<.016)
      }
    }
  }
  assert.equal(tick({x:0,z:0},0,0,13,false,0),0)
})

test('Johnston Road · complete body sweep, four unobstructed crossings, rain queue and rider continuity',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    const {wanTram}=await import('../src/wanTram.ts')
    const road=new Mesh(new PlaneGeometry(104,294),new MeshBasicMaterial())
    road.position.set(1120,0,-32);road.rotation.x=-Math.PI/2
    scene.add(road)
    wanTram(scene,art)
  },mesh=>!mesh.parent.isScene&&!/^Tram · (tracks|island)/.test(mesh.parent.name))
  const car=envelope(4.45,1.04,.075,4.93)
  for(const d of [-1,1])for(let i=0;i<=1440;i++)clear({...tramPose(-169+274*i/1440,d),y:0},car)
  for(const z of tramCrossings)clear({x:wanRailX(z),z,y:0},envelope(5.63,2.15,.041,2.443))

  let last=tramRiders(-step)
  const person=envelope(.236,.236,.047,1.734)
  for(let i=0;i<tramPeriod/step;i++){
    const t=i*step,cars=wanTramState(t),people=tramRiders(t,cars)
    for(const [j,q] of people.entries()){
      for(let k=j+1;k<people.length;k++)assert.ok(gap(q,people[k])>.77)
      // Match by identity across the transfer from car to island. The
      // incoming vehicle first appears at a cut beyond the playable street.
      if(q.z<101&&q.z> -165)assert.ok(last.some((r,k)=>k%2===j%2&&r.row===q.row&&gap(q,r)<step*7.55))
      if(q.v<=-1.14)clear(q,person)
      if(q.umbrella>.01)clear(q,envelope(.47*q.umbrella,.47*q.umbrella,1.831,2.106))
      if(q.v> -1.29&&q.v< -.67){
        const p=j<10?(tramStops[Math.floor(j/2)].dir<0?cars.east:cars.west):j===10||j===11?cars.east:cars.west
        assert.equal(p.doors,1)
        assert.ok(gap(local(p,j<10?tramDoor:-tramDoor,q.v),q)<.004)
      }
    }
    last=people
  }
})

test('Johnston Road · actual open door leaves, turnstile and fare box clear the aisle',async()=>{
  const pose=tramStops[0]
  const clear=await roadClearance(async(scene,art)=>{
    const {tramCar}=await import('../src/wanTramCar.ts')
    const shell=new Group();scene.add(shell)
    tramCar(shell,art,-1,new MeshBasicMaterial())({...pose,doors:1},0,true)
  },mesh=>!mesh.isInstancedMesh)
  const body=envelope(.218,.218,.05,1.736)
  for(let i=0;i<tramPeriod/step;i++){
    const t=i*step,car=wanTramState(t).east
    if(car.leg>1||car.stop&&car.stop!=='41E')continue
    const people=tramRiders(t)
    for(const q of [people[0],people[1],people[10],people[11]])if(q.v>-.96)
      clear({...local(pose,q.u,q.v),y:.431,yaw:pose.yaw},body)
  }
})
