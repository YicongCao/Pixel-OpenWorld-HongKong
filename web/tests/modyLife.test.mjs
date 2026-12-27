import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Vector3} from 'three'
import {build,roadClearance} from './road-clearance.mjs'
import {newGame} from '../src/journey.ts'
import {hotelActivity,hotelPeriod,shopping,stopActivity,transfers} from '../src/modyActivity.ts'
import {modySound} from '../src/modySound.ts'
import {atLobby,modyStairs,modyWalkable,onMody} from '../src/modyWalkLayout.ts'
import {lines,vehicleAt} from '../src/transit.ts'
import {decode,encode} from '../src/save.ts'

test('Mody · greeting follows the actual vehicle and keeps the boarding lane free',()=>{
  for(const code of ['h1','h2k']){
    const line=lines[code]
    for(let i=-480;i<360;i++){
      const t=line.arrivals[1]-line.offset+i/20+line.duration*2
      const bus=vehicleAt(code,t)
      const q=stopActivity(code,t,20)
      assert.equal(q.stopped,bus.index===1&&bus.parked)
      if(q.friend)assert(q.friend.v< -4&&q.friend.u< -5.4)
      if(q.meeting===1)assert(bus.doors===1&&q.friend&&!q.friend.move)
      if(code==='h2k')assert(!stopActivity(code,t,14).friend)
    }
  }
})

test('Mody · case clears the playable threshold and moves onto the trolley without a jump',()=>{
  let last,loaded=false
  for(let i=0;i<hotelPeriod*20;i++){
    const a=hotelActivity(i/20)
    if(a.bag){
      const {u,v,lift}=a.bag
      assert(Math.hypot(u+24,Math.max(0,-9.9-v))>.61)
      if(last)assert(Math.hypot(u-last.u,v-last.v,lift-last.lift)<.16)
      if(a.load===1){
        assert.deepEqual(a.bag,{...a.cart,lift:.27})
        loaded=true
      }
    }
    last=a.bag
  }
  assert(loaded)
})

test('Mody · both transfer lanes use the real bridge, stair treads, pavement and shop arcade',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    ;(await import('../src/eastLinks.ts')).eastLinks(scene,art)
    ;(await import('../src/modyPassage.ts')).modyPassage(scene,art)
    ;(await import('../src/modyStreet.ts')).modyStreet(scene,art)
  })
  const foot=new Box3(new Vector3(-.205,.092,-.205),new Vector3(.205,1.86,.205))
  const stairs=new Box3(new Vector3(-.19,.25,-.19),new Vector3(.19,1.86,.19))
  for(const route of transfers){
    const seen=new Set()
    for(let t=0;t<lines.h1.duration/6;t+=.12){
      const q=route(t,0)
      if(!q)continue
      const {u:x,v:z,y}=q
      if(q.y===.22||q.y===6.44){
        assert(modyWalkable(x,z,y),'off path '+[x,z,y])
        seen.add(y)
      }else{
        const [bottom,top]=modyStairs.find(([a])=>Math.abs(x-a.x)<1.15)
        assert(Math.abs(y-bottom.y-(z-bottom.z)*(top.y-bottom.y)/(top.z-bottom.z))<1e-5)
        seen.add(bottom.x)
      }
      clear({x,y,z},q.y>.22&&q.y<6.44?stairs:foot)
    }
    assert.equal(seen.size,4)
  }
  for(let t=0;t<47;t+=.12)for(const i of [0,1]){
    const q=shopping(t,i)
    if(q)clear(onMody(q.u,q.v),foot)
  }
})

test('Mody · repeatable lobby, rain-only folding, single drop, pause and view changes',async()=>{
  let show
  const scene=await build(async(scene,art)=>{show=(await import('../src/modyLife.ts')).modyLife(scene,art)})
  const g=newGame(),yaw=lines.h2k.stops[1].yaw
  Object.assign(g.p,atLobby)
  const handle=scene.getObjectByName('Mody · handle').parent
  const cues=[]
  const master={context:{createStereoPanner:()=>({pan:{},connect(){}})}}
  const emit=modySound(master,(node,hz,level)=>{
    assert(Math.abs(node.pan.value)<=1&&level>0)
    cues.push(hz)
  })
  for(const wet of [0,1]){
    g.rainAmount=wet
    cues.length=0
    for(let i=0;i<hotelPeriod*20;i++){
      g.time=i/20
      g.clock=380+g.time
      const frame=show(g,yaw)
      const {modyScene}=frame
      if(i===220){
        assert.equal(handle.visible,!!wet)
        assert.deepEqual(frame,show(decode(encode(g)),yaw))
      }
      const input={listener:g.p,clock:g.clock,seat:'street',modyScene}
      emit(input,!!i)
      const before=cues.length
      emit(input,true)
      assert.equal(cues.length,before)
    }
    assert.equal(cues.filter(k=>k===1190).length,wet*2)
    assert.equal(cues.filter(k=>k===173).length,1)
    assert(cues.filter(k=>k===362).length>20)
  }
  Object.assign(g.p,lines.h1.stops[1])
  assert.equal(show(g,yaw).modyScene.stop,'h1')
  Object.assign(g.p,{x:0,z:0})
  assert.deepEqual(show(g,yaw),{modyCrowd:0,modyScene:null})
  assert(scene.children.every(child=>!child.visible))
})
