import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Matrix4, Vector3 } from 'three'
import { build, roadClearance } from './road-clearance.mjs'
import { newGame } from '../src/journey.ts'
import { gap, local } from '../src/road.ts'
import { lockAxis, junctionCar, lockCar, lockCrossings, lockGreen, lockPhase } from '../src/lockhartLayout.ts'
import { crossing, refuge, delivery, deliveryPeriod, meet, roadY, takeaway } from '../src/lockhartActivity.ts'

const close=(x,y)=>assert(Math.abs(x-y)<.0001,x+' differs from '+y)
const distance=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v,a.y!=null&&b.y!=null?a.y-b.y:0)
const apart=(a,b,d)=>{ if(a&&b)assert(distance(a,b)>d,JSON.stringify([a,b])) }

test('Lockhart · van, cart and clerk share the bundle. Only people enter the walking lane',()=>{
  assert.deepEqual(delivery(0,1),delivery(deliveryPeriod,1))
  const onCart=delivery(16,1),stored=delivery(29,0)
  close(onCart.parcel.u,onCart.cart.u)
  close(onCart.parcel.v,onCart.cart.v)
  close(onCart.parcel.y,roadY+.29)
  close(stored.parcel.y,.532)
  close(stored.parcel.u,.72)
  close(stored.parcel.v,-1.14)
  assert(delivery(8,1).passer.v<delivery(8,0).passer.v)
  assert.equal(delivery(8,1).open,0)
  assert.equal(delivery(3,1).open,1)
  for(let n=0;n<2400;n++){
    const s=delivery(n/20,1),next=delivery((n+1)/20,1)
    assert(s.cart.v-.36>4.72&&s.cart.v+.36<7)
    assert(s.porter.v>4.98&&s.porter.u<.46)
    apart(s.passer,s.clerk,1.5)
    assert(distance(s.cart,next.cart)<.07&&distance(s.porter,next.porter)<.164)
    if(s.t>10.5&&s.t<14)assert.equal(s.shutter,1)
    if(s.t>20&&s.t<26)assert(distance(s.clerk,s.parcel)<.5)
    if(next.t>s.t)assert(distance(s.parcel,next.parcel)<.09)
    else assert(s.parcel.alpha===0&&s.shutter===0)
  }
})

test('Lockhart · collect meals in order, fold umbrellas and leave together after work',()=>{
  const first=takeaway(9.2,1,true),second=takeaway(18.8,1,true)
  assert(!takeaway(8,1,false).second)
  assert.equal(first.a+first.b,0)
  assert.equal(first.second.move,false)
  assert(!second.first&&!second.bagA)
  for(const [p,b] of [[first.first,first.bagA],[second.second,second.bagB]])assert(distance(p,b)<.43)
  assert(meet(12,1).friend.u>meet(12,1).worker.u)
  assert.equal(meet(18,1).a+meet(18,1).b,2)
  assert(!meet(25,0).friend&&!meet(25,0).worker)
  for(const rain of [0,.5,1])for(let j=0;j<640;j++){
    const t=j/20,s=takeaway(t,rain,true),p=meet(t,rain)
    apart(s.first,s.second,1.3)
    for(const q of [s.first,s.second])apart(s.staff,q,.78)
    apart(p.worker,p.friend,1.34)
    for(const q of [s.staff,s.first,s.second,p.worker,p.friend]){
      if(!q)continue
      assert(q.v>=-1.2&&q.v<3&&Math.abs(q.u)<8)
      if(q.v<.4)assert(Math.abs(q.u)<1.35)
    }
  }
})

test('Lockhart · Marsh, Tonnochy and Stewart follow the actual red and green phases',()=>{
  for(const i of [4,5,6]){
    const len=gap(...lockCrossings[i]),start=28-lockPhase(i,0)
    for(const j of [0,1]){
      const waiting=crossing(i,start-.001,j)
      assert(waiting.u<0&&!waiting.move)
      assert(distance(waiting,crossing(i,start+.001,j))<.001)
      assert(crossing(i,start+6,j).u>1)
      for(let k=0;k<560;k++){
        const t=k/20,p=crossing(i,t,j)
        if(!p)continue
        const next=crossing(i,t+.05,j)
        if(next)assert(distance(p,next)<.09)
        if(p.u>0&&p.u<len){
          assert(lockGreen(i,t))
          assert(Math.abs(p.v)>.69&&Math.abs(p.v)<.95)
        }
        if(!j)apart(p,crossing(i,t,1),1.39)
      }
    }
  }
})

// Bounds in each shop's axes, avoiding the inflated world AABB on a curve.
function bounds(part) {
  const box=new Box3(),local=new Matrix4(),item=new Matrix4(),sample=new Box3()
  part.updateMatrix()
  part.traverse(mesh=>{
    if(!mesh.isInstancedMesh||!mesh.material.depthWrite)return
    mesh.geometry.computeBoundingBox()
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,local)
      item.multiplyMatrices(part.matrix,local)
      box.union(sample.copy(mesh.geometry.boundingBox).applyMatrix4(item))
    }
  })
  return box
}

test('Lockhart · assembled van, sill, boards, opposite traffic and player visibility',async()=>{
  let update
  const scene=await build(async(scene,art)=>{
    const { lockhartLife }=await import('../src/lockhartLife.ts')
    update=lockhartLife(scene,art)
  })
  const g=newGame(),get=name=>scene.getObjectByName('Lockhart · '+name)
  const shop=lockAxis(-293,-9)
  function visit(z,hour,t,rain=1,u=-3.6){
    const at=lockAxis(z,-6.4)
    Object.assign(g.p,local(at,u,0),{y:.22})
    Object.assign(g,{hour,time:t,clock:t,rainAmount:rain})
    return update(g,at.yaw)
  }
  assert(visit(-293,7,16)>=2)
  const van=bounds(get('kerbside goods van')),bed=bounds(get('flatbed'))
  const boards=()=>bounds(get('bound boards'))
  close(van.min.y,roadY)
  close(bed.min.y,roadY)
  assert(Math.min(van.min.z,bed.min.z)>4.72)
  assert(van.max.z<7.2&&van.min.x>bed.max.x)
  assert(Math.abs(boards().min.y-.39)<.01)
  assert(bounds(get('roller shutter')).min.y>2)
  visit(-293,7,28)
  close(bounds(get('roller shutter')).min.y,roadY+.734)
  assert(Math.abs(boards().min.y-bounds(get('receiving bench')).max.y)<.01)
  for(let k=0;k<450;k++){
    const car=lockCar(0,k/10)
    const dx=car.x-shop.x,dz=car.z-shop.z
    if(Math.abs(dx*Math.cos(shop.yaw)-dz*Math.sin(shop.yaw))<11)
      assert(dx*Math.sin(shop.yaw)+dz*Math.cos(shop.yaw)>van.max.z+2)
  }
  visit(-293,7,22,1,0)
  assert(!get('bound boards').visible)
  assert(visit(-361,12,9)>=3)
  assert(!get('goods receipt').visible)
  assert(visit(-222,18,11)>=2)
  let calls=0
  scene.traverseVisible(m=>{if(m.isMesh)calls++})
  assert(calls<=30)
  assert.equal(visit(-222,1,11),0)
  visit(-222,18,11)
  g.p.y=-8.1
  assert.equal(update(g,0),0)
  assert(!get('daily life').visible)
})

test('Lockhart · check the moving loads and umbrellas against real aprons, doorways and signal posts',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    const {lockhartStreet}=await import('../src/lockhartStreet.ts')
    const {lockhartFront}=await import('../src/lockhartFront.ts')
    lockhartStreet(scene,art)
    lockhartFront(scene,art)
  })
  const box=(w,d,h,bottom=.055)=>new Box3(new Vector3(-w,bottom,-d),new Vector3(w,h,d))
  const body=box(.26,.23,1.78),canopy=box(.56,.56,2.09,1.76),cart=box(.65,.354,.44)
  const check=(at,p,b=body,y=.22)=>{
    if(p&&p.alpha!==0)clear({...local(at,p.u,p.v),y,yaw:at.yaw},b)
  }
  const [shop,lunch,office]=[-293,-361,-222].map(z=>lockAxis(z,-9))
  for(let step=0;step<440;step++){
    const t=step/10
    const a=delivery(t,1),b=takeaway(t,1,true),c=meet(t,1)
    check(shop,a.porter,body,roadY)
    check(shop,a.cart,cart,roadY)
    const y=a.parcel.v>4.76?roadY:.22
    check(shop,a.parcel,box(.411,.25,a.parcel.y-y+.35,a.parcel.y-y),y)
    for(const p of [a.clerk,a.passer])check(shop,p)
    for(const p of [b.first,b.second,b.staff])check(lunch,p)
    for(const p of [c.friend,c.worker])check(office,p)
    for(const i of [4,5,6]){
      const [start,end]=lockCrossings[i]
      const at={...start,yaw:Math.atan2(start.z-end.z,end.x-start.x)}
      for(const j of [0,1]){
        const p=crossing(i,t,j)
        check(at,p)
        if(p)check(at,{u:p.u-.18,v:p.v+.212},canopy)
      }
    }
  }
})

test('Hennessy · refuge walkers wait on the island and finish each arm on green',()=>{
  for(let j=0;j<2;j++)for(let k=0;k<5600;k++){
    const t=k/100,p=refuge(t,j)
    if(!p)continue
    if(p.u>0&&p.u<6.16||p.u>9.42&&p.u<15.56)assert(lockGreen(7,t))
    for(let i=0;i<4;i++){
      const c=junctionCar(i,t)
      assert(Math.abs(1086+p.u-c.x)>1.27||Math.abs(-189+p.v-c.z)>2.67)
    }
  }
})
