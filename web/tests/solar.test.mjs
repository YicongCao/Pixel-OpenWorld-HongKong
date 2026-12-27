import test from 'node:test'
import assert from 'node:assert/strict'
import {SolarLight,nightfall} from '../src/solar.ts'
import {newDay,clockFace,setHour,advanceDay} from '../src/day.ts'
import {advance,newGame,skipWait} from '../src/journey.ts'
import {encode,decode} from '../src/save.ts'

test('east dawn, western sunset, moon and rain share one periodic light',()=>{
 const a=new SolarLight(),b=new SolarLight()
 for(const wet of [0,.5,1]){
  for(let m=0;m<=1440;m++){
   a.sample(m/60,wet);b.sample((m-1)/60,wet)
   for(const vector of [a.dir,a.shadowDir])assert(Math.abs(vector.length()-1)<1e-9)
   assert(a.shadowDir.y>0)
   assert(a.direct>=0&&a.direct<=4.25&&a.energy>.8)
   assert(Math.abs(a.night-b.night)<.02&&Math.abs(a.direct-b.direct)<.22)
   for(const k of ['sky','fill','haze','ground','key']){
    for(const c of ['r','g','b'])assert(Math.abs(a[k][c]-b[k][c])<.05)
   }
   assert(Math.abs(nightfall(-24+m/60)-a.night)<1e-12)
  }
 }
 assert(a.sample(6.25,0).dir.z<-.999)
 assert(a.sample(18.25,0).dir.z>.999)
 assert(a.sample(12.25,0).dir.y>.9)
 assert(a.sample(12,1).direct<b.sample(12,0).direct*.15)
 assert.equal(a.sample(12,0).night,0)
 assert.equal(a.sample(21,0).night,1)
 assert.deepEqual(a.sample(0,1),b.sample(24,1))
})

test('midnight, fixed light, skipping to a bus and a minute per day do not change service time',()=>{
 const d=newDay()
 setHour(d,-1/60);assert.equal(clockFace(d.hour),'23:59')
 advanceDay(d,15);assert.equal(clockFace(d.hour),'00:00');assert.equal(d.day,1)
 for(const timeMode of ['normal','fixed','lapse']){
  const g=Object.assign(newGame(),{timeMode,phase:'queue',pass:4})
  const t=g.clock,h=g.hour
  skipWait(g)
  assert(g.clock>t)
  assert.equal(g.hour,timeMode==='normal'?h+(g.clock-t)/900:h)
  assert.equal(g.shop.elapsed,g.time)
 }
 for(const speed of [1,3,6]){
  const g=Object.assign(newGame(),{speed,timeMode:'lapse',rain:true})
  for(let i=0;i<1200*speed;i++)advance(g,.05)
  assert(Math.abs(g.time-speed*60)<1e-7&&Math.abs(g.hour-14)<1e-7)
  assert.equal(g.day,1)
  assert.equal(g.rainAmount,1)
 }
})
test('older city saves keep their hour, reject malformed clocks and retain new modes',()=>{
 const g=newGame()
 for(const version of ['4.1','4.2']){
  const s=JSON.parse(encode(g))
  s.version=version
  delete s.game.timeMode
  assert.deepEqual(decode(JSON.stringify(s)),g)
  s.game.timeMode='bad'
  assert.throws(()=>decode(JSON.stringify(s)))
  s.game.timeMode='fixed'
  assert.equal(decode(JSON.stringify(s)).timeMode,'fixed')
  for(const hour of [-1,24,null,'8']) {
   s.game.hour=hour
   assert.throws(()=>decode(JSON.stringify(s)))
  }
 }
})
