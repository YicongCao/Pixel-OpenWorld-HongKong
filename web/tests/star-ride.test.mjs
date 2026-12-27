import assert from 'node:assert/strict'
import test from 'node:test'
import {newGame,advance,skipWait,cancel} from '../src/journey.ts'
import {startSail,sailDue,piers,landings} from '../src/starTrip.ts'
import {sailing,sailingPeriod,legSeconds,passageLength,berths} from '../src/starSailing.ts'
import {starSeats} from '../src/starVesselLayout.ts'
import {decode,encode} from '../src/save.ts'
import {gap,local} from '../src/road.ts'
import {walkable} from '../src/walk.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'

test('shuttle uses the same measured track in both directions and slows into both berths',()=>{
  assert(passageLength>441&&passageLength<449)
  let last=sailing(0)
  for(let i=1;i<=36000;i++){
    const t=i/100,s=sailing(t)
    assert(gap(last,s)<.045)
    assert(Math.abs(s.yaw-last.yaw)<.003)
    if(s.open>0)assert(s.speed===0&&gap(berths[s.origin],s)===0)
    if(t>60&&t<180)assert(gap(s,sailing(420-t))<.002)
    last=s
  }
})
for(const from of [0,1])test('miss a sailing, board, restore and land on the public concourse from '+from,()=>{
  for(let seat=0;seat<4;seat++){
    let g=newGame()
    g.clock=legSeconds*from+26.01
    assert(!startSail(g,from,seat))
    Object.assign(g.p,piers[from])
    assert(startSail(g,from,seat))
    assert.equal(g.sail.call,legSeconds*from+sailingPeriod)
    advance(g,.04)
    cancel(g)
    assert(!g.sail)
    assert(startSail(g,from,seat))
    if(seat!==2)skipWait(g)
    assert(sailDue(g.sail)-g.clock>=2.99)
    const seen=new Set(),saved=new Set()
    let prev={...g.p}
    for(let i=0;i<16000&&g.sail;i++){
      advance(g,.04)
      assert(gap(prev,g.p)<.202)
      prev={...g.p}
      const r=g.sail
      if(!r)break
      const s=sailing(g.clock)
      seen.add(r.step)
      if(r.step==='board'||r.step==='land'){
        assert(s.speed===0&&s.open===1)
        assert.equal(s.origin,r.step==='board'?from:1-from)
      }
      if(r.step==='seat'){
        const a=starSeats[seat]
        assert(gap(g.p,local(s,a.x,a.z))<1e-6)
        assert(Math.abs(g.p.y-s.y-4.06)<1e-6)
      }
      for(const t of [24,31,53,66,110,171,181,194]){
        if(g.clock<r.call+t||saved.has(t))continue
        const restored=decode(encode(g))
        assert.deepEqual(restored,g)
        g=restored
        saved.add(t)
      }
    }
    assert.equal(saved.size,8)
    assert.deepEqual([...seen],['wait','board','seat','land'])
    assert.equal(g.voyages,1)
    assert.equal(g.phase,'foot')
    assert(gap(g.p,landings[1-from])<1e-8)
    assert(walkable(g.p.x,g.p.z,g.p.y))
  }
})
test('both ferry loops connect to rail from the public pavement',()=>{
  for(const id of [61,62]){
    const g=newGame()
    assert(beginRoute(g,id,routes[id].steps.length,3))
    while(g.time<1200&&(g.itinerary.length||g.phase!=='foot')){
      advance(g,.05)
      assert(!g.error,g.error)
    }
    assert(g.time<1200&&g.rides>0&&g.voyages===1)
  }
})
test('4.4 migration retains the tram, corrupt ferry seat or call cannot restore',()=>{
  const g=newGame()
  const legacy=JSON.parse(encode(g))
  delete legacy.game.sail;delete legacy.game.voyages
  legacy.version='4.4'
  assert.deepEqual(decode(JSON.stringify(legacy)),g)
  Object.assign(g.p,piers[0])
  assert(startSail(g,0,2))
  for(const delta of [{call:54},{seat:-1},{from:1},{step:'land'}])
    assert.throws(()=>decode(encode({...g,sail:{...g.sail,...delta}})))
})

test('both public pier approaches, stairs and upper halls survive twenty return walks',()=>{
  for(const [i,start] of ['鐘樓','中環行人天橋','中環7號碼頭'].entries()){
    const wait=piers[Number(i>0)]
    let g=newGame(),restores=0
    Object.assign(g.p,wait)
    for(let k=0;k<20;k++){
      g.rain=k%2===0
      g.itinerary=[start,i?'中環7號碼頭 · 上層':'尖沙咀碼頭 · 中環線']
      let last=''
      for(let n=0;n<5600&&(g.phase!=='foot'||g.itinerary.length);n++){
        advance(g,.05)
        assert(!g.error,g.error)
        if(g.phase==='ramp'&&last!=='ramp'){
          g=decode(encode(g))
          restores++
        }
        last=g.phase
      }
      assert.equal(g.phase,'foot')
      assert(!g.itinerary.length)
      assert(gap(g.p,wait)<.01&&Math.abs(g.p.y-wait.y)<.01)
    }
    assert(restores>=40,start+' '+restores)
  }
})
