import { test } from 'node:test'
import assert from 'node:assert/strict'
import index from '../../data/blocks/tst-canton-demo/network-index.json' with {type:'json'}
import facts from '../../data/blocks/tst-canton-demo/sightseeing.json' with {type:'json'}
import { calendar,schedule,regulars } from '../src/calendar.ts'
import { directory,search,matches } from '../src/directory.ts'
import { routes,available } from '../src/packages.ts'
import { beginRoute,breakPoints,onward,resumeRoute } from '../src/leisure.ts'
import { advance,book,newGame,requestStop } from '../src/journey.ts'
import { lines,services,timetable,tour,afterRun,waitPoint,local,gap,stopUse } from '../src/transit.ts'
import { setHour } from '../src/day.ts'
import { decode,encode } from '../src/save.ts'
import { southCrossings } from '../src/southLayout.ts'
import { planWalk } from '../src/network.ts'
import { manley,ports } from '../src/harbourLayout.ts'
import { walkable } from '../src/walk.ts'

test('lookup preserves variants, pick-up flags, branches and the two airport fare systems',()=>{
  const buses=directory(index,'bus'),rail=directory(index,'mtr'),local=directory(index,'lrt')
  assert.deepEqual([buses.length,rail.length,local.length],[2366,24,22])
  assert.equal(Object.keys(index.busPoles).length,4493)
  assert.equal(buses.reduce((v,p)=>v+p.points.length,0),56138)
  assert.equal(search(buses,'H1').length,2)
  assert.equal(search(buses,'H1').filter(p=>p.play==='h1').length,1)
  assert(search(buses,'尖沙咀码头').some(p=>p.play==='n2'))
  assert(search(buses,'13364').some(p=>p.play==='kmb'))
  assert.equal(new Set(search(rail,'HOK').flatMap(r=>r.points.filter(p=>p.name==='香港').map(p=>p.key))).size,2)
  assert.equal(search(rail,'EAL').length,4)
  assert(search(local,'三聖').some(p=>p.number==='505'))
  assert.equal(search(rail,'ISL').filter(r=>r.points.some(p=>p.name==='銅鑼灣'&&p.active)).length,2)
  assert.equal(search(rail,'迪士尼').length,2)
  assert(!local.some(p=>p.points.some(s=>s.active)))
  assert.equal(new Set(buses.flatMap(b=>b.sections??[])).size,services.length)
  for(const r of buses.filter(b=>b.play)){
    const route=lines[r.play]
    const active=r.points.filter(p=>p.active)
    const linked=r.sections.flatMap(key=>lines[key].stops)
    assert.equal(active.length,linked.length)
    const first=matches[r.detail.split(' ')[1]+'-'+r.detail.split(' ')[3]][1]
    if(!r.play.startsWith('h')){
      assert.deepEqual(linked.map(s=>s.id.split(':').at(-1)),active.map(s=>s.key))
      continue
    }
    if(r.play!=='h2'){
      const pattern=facts.directions[r.number+'-outbound'].ctbToTdSeq
      for(const [i,stop] of route.stops.entries()){
        const dest=first+i
        assert(pattern.some(([p,n])=>n===dest&&stop.id==='CTB:'+p)||
          facts.directions[r.number+'-inbound'].ctbToTdSeq.some(([p,n])=>n===dest&&stop.id==='CTB:'+p),stop.id)
      }
    }
    assert.deepEqual(active.map(p=>p.use),active.map((_,i)=>{
      const {board,alight}=stopUse(route,i)
      return !board?'只落':!alight?'只上':''
    }))
  }
})

function finish(state,until=(g)=>!g.itinerary.length&&g.phase==='foot'){
  let g=state,mode='',i=0
  for(;i<84000;i++){
    advance(g,.05)
    assert(!g.error,g.error)
    const key=g.rail?.phase??g.phase
    if(key!==mode){mode=key;g=decode(encode(g))}
    if(until(g))return g
  }
  throw new Error('Stranded '+[g.phase,g.trips,g.rides,g.line,g.itinerary[0],g.p.x,g.p.z])
}

test('all extended plans end at the stated destination, without stranded links',t=>{
  for(const [i,r] of routes.entries()){
    if(i<11)continue
    let g=newGame()
    Object.assign(g.p,r.start)
    assert(available(g,i),r.title)
    const points=breakPoints(r.steps)
    assert.equal(points.get(r.steps.length),r.steps.at(-1))
    assert(beginRoute(g,i,r.steps.length,2))
    g=finish(g)
    assert.equal(g.phase,'foot')
    assert(gap(g.p,ports.get(r.steps.at(-1)))<.02,r.title)
    assert(walkable(g.p.x,g.p.z,g.p.y))
    t.diagnostic(r.title+' · '+g.rides+' rail, '+g.trips+' bus')
  }
  const g=newGame()
  assert(available(g,19)) // the Mody walk now reaches Hung Hom
  assert(!beginRoute(g,18,routes[18].steps.length,2))
  assert(!beginRoute(g,11,2,2))
  assert(beginRoute(g,11,7,2))
  const atPark=finish(g)
  assert(gap(atPark.p,ports.get('沙田公園'))<.02)
  assert(!beginRoute(atPark,17,routes[17].steps.length,-1))
})
test('append another trip only at a connected endpoint and retain the choice through a save',()=>{
  const g=newGame()
  assert(!beginRoute(g,11,7,0,12))
  assert(!beginRoute(g,14,routes[14].steps.length,0,21))
  assert(beginRoute(g,23,routes[23].steps.length,1,12))
  assert.equal(g.hour,12)
  const done=finish(decode(encode(g)))
  assert(gap(manley,done.p)<.03)
  assert.deepEqual([done.rides,done.trips,done.lastPlan],[2,3,23])
  assert(done.hour>18)
})
test('bell, leave at each intermediate stop, change the hour, reload and catch the next departure',()=>{
  for(const line of services){
    const r=lines[line],last=r.stops.length-1
    if(last<2)continue
    for(let i=1;i<last;i++){
      let g=newGame()
      book(g,line,i-1,last,0,'start')
      g=finish(g,q=>q.phase==='seated')
      const pass=g.pass
      requestStop(g)
      requestStop(g)
      assert.equal(g.to,last)
      requestStop(g)
      g=finish(g)
      assert.equal(g.to,i)
      assert.equal(g.phase,'foot')
      assert(onward(g),r.stops[i].name)
      setHour(g,18)
      g=decode(encode(g))
      assert(resumeRoute(g))
      assert(!resumeRoute(g))
      g=finish(g,q=>q.phase==='seated')
      assert(g.pass>pass)
      assert.deepEqual([g.from,g.to,g.seat,g.line],[i,last,0,line])
    }
  }
})
test('only marked crossings join opposite sides and all doors lead back to the pole',()=>{
  for(const [a,b] of southCrossings)for(const [p,q] of [[a,b],[b,a]])
    assert.equal(planWalk(p,q).filter(p=>p.link==='signal').length,1)
  for(const route of Object.values(lines))for(const s of route.stops){
    const a=waitPoint(s),b=local(s,-4.35,-2.8)
    assert(planWalk(a,b).length&&planWalk(b,a).length,s.name)
  }
  const deep=waitPoint(lines.h3.stops[1]),back=waitPoint(lines.h4.stops[3])
  for(const [a,b] of [[deep,back],[back,deep]])assert.equal(planWalk(a,b).filter(q=>q.link==='signal').length,1)
  assert(!planWalk(waitPoint(lines.h3.stops[0]),manley).length)
})
test('shared poles have non-overlapping service windows even across midnight',()=>{
  for(let t=0;t<tour.duration;t+=.18){
    const fleet=timetable(t)
    for(const [i,a] of services.entries())for(const b of services.slice(i+1)){
      const p=fleet[a],q=fleet[b]
      if(afterRun(p)||afterRun(q)||Math.abs(p.y-q.y)>4.6)continue
      if(gap(p,q)>12.7)continue
      const dx=p.x-q.x,dz=p.z-q.z
      const separate=[p,q].some(({yaw})=>{
        const c=Math.cos(yaw),s=Math.sin(yaw)
        return Math.abs(dx*c-dz*s)>11.92||Math.abs(dx*s+dz*c)>2.47
      })
      assert(separate,[t,a,b,p.x,p.z,q.x,q.z].join(','))
    }
  }
})
test('rain closes play then the tables are wiped, restocked and visited before play resumes',()=>{
  const g=newGame()
  assert.equal(calendar(g).fair,false)
  g.day=5
  assert.equal(calendar(g).fans,12)
  g.rain=true
  assert(!calendar(g).playing&&!calendar(g).tables)
  Object.assign(g,{rain:false,recovering:true,weatherSince:0})
  for(const [weatherSince,errands] of [[0,'cover'],[5,'clean'],[14,'restock'],[24,'stall']]){
    g.weatherSince=weatherSince
    const state=calendar(decode(encode(g)))
    assert.equal(state.errands,errands)
    assert.equal(state.playing,weatherSince>=19)
  }
  g.weatherSince=32
  assert.equal(calendar(g).marketVisitors,17)
  for(const [i,r] of regulars.entries()){
    const at=hour=>schedule({...g,hour})[i]
    assert.deepEqual([at(4).phase,at(r.start-.04).phase,at(13).phase,at(r.end+.7).phase,at(23).phase],['home','walk','work','supper','home'])
    assert.equal(at(4).x,at(23).x)
    assert.equal(at(r.end+.7).x,r.after)
  }
})
