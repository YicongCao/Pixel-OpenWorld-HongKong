import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {build,roadClearance} from './road-clearance.mjs'
import {nightStops} from '../src/eastLinksLayout.ts'
import {modyAccess,onMody,atLobby} from '../src/modyWalkLayout.ts'
import {hotelActivity,hotelDoor,hotelPeriod} from '../src/modyActivity.ts'

const yaw=nightStops[1].yaw
test('Mody · station and arcade allow an umbrella, the open lobby admits the porter and luggage',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    const {eastLinks}=await import('../src/eastLinks.ts')
    const {modyPassage}=await import('../src/modyPassage.ts')
    const {modyStreet}=await import('../src/modyStreet.ts')
    eastLinks(scene,art)
    modyPassage(scene,art)
    modyStreet(scene,art)(atLobby,yaw,6,22,1,false)
  })
  const umbrella=new Box3(new Vector3(-.61,1.42,-.61),new Vector3(.61,2.23,.61))
  const body=new Box3(new Vector3(-.245,.09,-.245),new Vector3(.245,1.88,.245))
  const check=p=>{clear(p,umbrella);clear(p,body)}
  for(const path of [[onMody(-33,-3.21),onMody(26,-3.21)],...modyAccess]){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*6)
      for(let j=0;j<=n;j++)check({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n,y:.22})
    }
  }
  const cart=new Box3(new Vector3(-.45,.046,-.47),new Vector3(.45,2.02,.47))
  const suitcase=new Box3()
  for(let k=0;k<=Math.round(hotelPeriod*20);k++){
    const t=k*.05,a=hotelActivity(t)
    function carry(q,box){
      if(!q)return
      clear({...onMody(q.u,q.v),yaw},box)
      // At this instant the sliding doors must also clear this traveller.
      if(Math.abs(q.v+12.2)<box.max.z+.065)
        assert(Math.abs(q.u+24)+box.max.x<1.48*hotelDoor(t),'door at '+t)
    }
    carry(a.guest,body)
    carry(a.porter,body)
    carry(a.leaving,body)
    carry(a.cart,cart)
    if(a.bag){
      suitcase.min.set(-.224,a.bag.lift+.046,-.152)
      suitcase.max.set(.224,a.bag.lift+1.13,.152)
      carry(a.bag,suitcase)
    }
  }
})

test('Mody · door leaves share the passenger clock, rain reflections stay local and independent of roof visibility',async()=>{
  let show
  const scene=await build(async(scene,art)=>{show=(await import('../src/modyStreet.ts')).modyStreet(scene,art)})
  const group=scene.getObjectByName('Mody · street')
  const mall=scene.getObjectByName('Mody · Tsim Sha Tsui Centre')
  const puddles=group.getObjectByName('Mody · light')
  const uniforms=puddles.material.uniforms
  const leaves=[-1,1].map(side=>group.getObjectByName('Mody · lobby door '+side))
  mall.visible=false
  show(atLobby,yaw,0,12,0,false)
  assert(!puddles.visible)
  for(let k=0;k<=Math.round(hotelPeriod*20);k++){
    const t=k*.05
    show(atLobby,yaw,t,22,.84,false)
    const gap=leaves[1].position.x-leaves[0].position.x-1.48
    assert(Math.abs(gap-2.96*hotelDoor(t))<.001)
    assert(gap>=-.001&&gap<2.961)
  }
  assert(puddles.visible&&uniforms.wet.value===.84&&uniforms.night.value>.98)
  assert(!mall.visible)
  const empire=group.getObjectByName('Mody · Empire Centre')
  assert(empire.visible)
  show(onMody(51,-15),yaw-Math.PI/2,6,12,0,false)
  assert(!empire.visible)
  show(onMody(51,-15),yaw-Math.PI/2,6,12,0,true)
  assert(empire.visible)
  show(atLobby,yaw,6,11,0,true)
  assert(!puddles.visible)
  show({x:0,z:0},0,0,22,1,false)
  assert(!group.visible)
})
