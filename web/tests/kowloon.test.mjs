import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,book,lines,newGame} from '../src/journey.ts'
import {gap,local,middleDoor,frontDoor,waitPoint,tour,vehicleAt} from '../src/transit.ts'
import {routes,available} from '../src/packages.ts'
import {manley,ports} from '../src/harbourLayout.ts'
import {icc,grand} from '../src/cityLayout.ts'
import {decode,encode} from '../src/save.ts'
import {walkable} from '../src/walk.ts'
import {shopLandings} from '../src/haiphongLayout.ts'
import {distance,planWalk} from '../src/network.ts'
import {advanceDay,deliveryTime,newDay,setHour} from '../src/day.ts'

test('Kowloon combinations use real transfers, survive at every mode change and finish on foot',t=>{
  for(const [index,[rides,trips]] of [[1,1],[3,0],[2,1],[0,2],[0,0]].entries()){
    let g=newGame()
    if(index===4)Object.assign(g.p,waitPoint(icc))
    assert(available(g,index))
    const path=routes[index].steps
    g.itinerary=path.slice()
    let phase='',store=g.shop,entry=[],ramps=0,signals=0
    for(let i=0;i<75000;i++){
      advance(g,.05)
      assert.equal(g.error,'')
      const mode=g.rail?.phase??g.phase
      if(phase!==mode) {
        phase=mode
        if(mode==='hall')entry.push(g.rail.id)
        if(mode==='ramp')ramps++
        if(mode==='signal')signals++
        assert.deepEqual(store,g.shop)
        g=decode(encode(g))
        store=g.shop
      }
      if(['foot','approach','queue'].includes(g.phase))assert(walkable(g.p.x,g.p.z,g.p.y),JSON.stringify(g.p))
      if(g.phase==='foot' && !g.itinerary.length)break
    }
    assert.deepEqual([g.phase,g.rides,g.trips],['foot',rides,trips])
    assert(!g.rail&&!g.itinerary.length&&!g.waypoints.length)
    assert(distance(g.p,ports.get(path.at(-1)))<.01)
    assert.equal(g.shop.elapsed,g.time)
    if(index===0)assert.deepEqual(entry,['TST','MOK','TST'])
    if(index===1){
      assert.deepEqual(entry,['TST','MOK','MOK','TST','ETS','AUS'])
      assert(ramps>=1 && signals>=1)
    }
    if(index===3)assert(signals>=1)
    if(index===4)assert.equal(ramps,4)
    t.diagnostic(routes[index].title+' · '+g.time.toFixed(1)+' s · '+ramps+' changes of level')
  }
})
test('each open pole has room at both doors, a known walking exit and a return path',()=>{
  const museum=ports.get('M+ 前地')
  for(const route of [tour,lines.n2,lines.s2,lines.kmb])for(const s of route.stops){
    const arrival=local(s,middleDoor-frontDoor,-2.8)
    const next=waitPoint(s)
    for(const p of [arrival,next])assert(walkable(p.x,p.z),s.name)
    assert(planWalk(arrival,next).length>0,s.name)
    const transfer=new Map([['CTB:001476','紅磡站 D1 外'],['CTB:002570','銅鑼灣站 C'],
      ['CTB:002964','灣仔站 A5'],['CTB:001171','中環站 A']])
    const end=transfer.has(s.id)?ports.get(transfer.get(s.id)):s===icc || s.name==='西九文化區'?museum:manley
    assert(planWalk(arrival,end).length && planWalk(end,next).length,s.name)
  }
  for(const [a,b] of [[waitPoint(icc),manley],[manley,waitPoint(icc)]]){
    assert.equal(planWalk(a,b).filter(w=>w.link==='lift').length,3)
  }
  for(const i of [0,1])assert(planWalk(shopLandings[i],shopLandings[1-i]).some(p=>p.link==='signal'))
})
test('rain changes upper-deck seating only at stops and preserves time and stock through a save',()=>{
  let g=newGame()
  const i=tour.stops.indexOf(grand)
  book(g,'h2',i,i+2,0,'start')
  while(g.phase!=='seated'||vehicleAt('h2',g.clock).parked)advance(g,.05)
  g.rain=true
  for(let n=0;n<180;n++)advance(g,.05)
  assert.equal(g.rainAmount,1)
  assert.equal(g.coverProgress,0)
  while(!vehicleAt('h2',g.clock).parked)advance(g,.05)
  for(let n=0;n<40;n++)advance(g,.05)
  assert(g.coverProgress>0 && g.coverProgress<1)
  const stored=decode(encode(g))
  assert.deepEqual(stored.shop,g.shop)
  assert.equal(stored.coverProgress,g.coverProgress)
  for(let n=0;n<155;n++)advance(stored,.05)
  assert.equal(stored.coverProgress,1)
  const day=newDay()
  setHour(day,23.9)
  for(const [dt,count] of [[46,3],[1108,3],[11,2],[12,0],[69,3]]){
    advanceDay(day,dt)
    assert.equal(day.shop.stocked,count)
    assert(deliveryTime(day.shop)<112)
  }
  assert.deepEqual([day.day,day.shop.received,day.shop.packed],[1,6,3])
})

test('Nathan Road taxis share the crossing forecast and never overtake a coach through its body',async t=>{
  const {avenueTaxis}=await import('../src/nathanTraffic.ts')
  const {timetable}=await import('../src/transit.ts')
  let peak=0,nearest=Infinity
  for(let u=0;u<tour.duration;u+=.1) {
    const cabs=avenueTaxis(u)
    peak=Math.max(peak,cabs.length)
    const buses=Object.values(timetable(u))
    for(const cab of cabs)for(const bus of buses){
      const d=gap(bus,cab)
      if(d>14)continue
      nearest=Math.min(nearest,d)
      const c=Math.cos(bus.yaw),s=Math.sin(bus.yaw)
      const dx=cab.x-bus.x,dz=cab.z-bus.z
      assert(Math.abs(dx*c-dz*s)>8.9||Math.abs(dx*s+dz*c)>2.75,JSON.stringify({u,cab,bus}))
    }
  }
  assert(peak>5 && peak<=18)
  t.diagnostic('peak '+peak+' · nearest bus centre '+nearest.toFixed(2))
})
