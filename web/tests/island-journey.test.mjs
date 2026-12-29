import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,book,lines,newGame,seats} from '../src/journey.ts'
import {decode,encode} from '../src/save.ts'
import {ports,manley} from '../src/harbourLayout.ts'
import {routes,available} from '../src/packages.ts'
import {nextPaths,nextRamps,newPlaces} from '../src/islandNetwork.ts'
import {planWalk,distance} from '../src/network.ts'
import {tunnelAmount,crossStops} from '../src/crossHarbourLayout.ts'
import {walkable} from '../src/walk.ts'
import {edgeOf} from '../src/rail.ts'
import {vehicleAt,tour,eastTst,waitPoint,stopUse,validRide,local} from '../src/transit.ts'

const index=tour.stops.indexOf(eastTst)
test('H2 direction obeys all pick-up and drop-off restrictions',()=>{
  assert.equal(tour.stops.length,13)
  assert.deepEqual(tour.stops.slice(index+1),crossStops)
  assert.deepEqual(tour.stops.map((_,i)=>{
    const use=stopUse(tour,i)
    return 2*Number(use.board)+Number(use.alight)
  }),[2,3,3,3,3,3,3,3,3,3,3,3,1])
  for(let i=-1;i<=13;i++)for(let j=-1;j<=13;j++){
    const allowed=i>=0&&j>i&&j<=12
    assert.equal(validRide(tour,i,j),allowed)
    const g=newGame()
    book(g,'h2',i,j,0,'start')
    assert.equal(g.phase,allowed?'queue':'foot')
  }
})
test('one open seat traverses both portals, without entering the tunnel on the Kowloon slip road',t=>{
  const g=newGame()
  book(g,'h2',index,tour.stops.indexOf(crossStops[3]),1,'start')
  const pass=g.pass
  g.rain=true
  let depth=0,covered=0,maxPitch=0,previous
  const order=[],stops=[]
  for(let i=0;i<15000 && !g.trips;i++){
    advance(g,.05)
    if(g.phase!=='seated')continue
    const v=vehicleAt('h2',g.clock)
    const cover=tunnelAmount(g.p.x,g.p.z)
    const zone=cover===1?'tube':cover>0?v.x<360?'entry':'exit':v.index>9 && v.x>864||v.index>10?'island':'kowloon'
    if(order.at(-1)!==zone)order.push(zone)
    if(cover>.99)covered+=.05
    if(v.parked && stops.at(-1)!==v.index)stops.push(v.index)
    depth=Math.min(depth,v.y)
    maxPitch=Math.max(maxPitch,Math.abs(v.pitch))
    assert.equal(g.pass,pass)
    assert.equal(g.seat,1)
    const s=seats[g.seat],target=local(v,s.x,s.z)
    assert(distance(g.p,{...target,y:v.y+2.91+s.x*Math.sin(v.pitch)})<.001)
    if(previous)assert(distance(g.p,previous)<.57)
    previous={...g.p}
    if(i%317===0)assert.deepEqual(decode(encode(g)),g)
  }
  assert.equal(g.trips,1)
  assert.equal(g.phase,'foot')
  assert.deepEqual(stops,[8,9,10,11,12])
  assert.deepEqual(order,['kowloon','entry','tube','exit','island'])
  assert(depth< -9 && covered>80 && maxPitch<.08 && maxPitch>.04)
  t.diagnostic('bore '+covered.toFixed(1)+' s, minimum y '+depth.toFixed(2)+', grade '+(100*Math.tan(maxPitch)).toFixed(1)+'%')
})
test('each island and Hung Hom landing has two-way paths within its own precinct',()=>{
  const groups=[
    ['紅磡站 D1 外','海底隧道巴士轉乘站'],
    ['波斯富街','伊利莎伯大廈','銅鑼灣站 C'],
    ['香港會議展覽中心','會展港灣道入口','柯布連道天橋','灣仔站 A5'],
    ['中環碼頭 - 天星小輪','中環7號碼頭','中環行人天橋','國際金融中心平台','中環站 A'],
    ['金鐘站 A','添馬公園'],
  ]
  for(const group of groups)for(const name of group)for(const other of group){
    const path=planWalk(ports.get(name),ports.get(other))
    assert(path.length,name+' → '+other)
    assert(distance(path.at(-1),ports.get(other))<.01)
  }
  // Nathan Road and the Salisbury footbridge meet the original Canton network.
  // Every other new district still needs a transfer across the water or a rail ride.
  const direct=new Set(['運動場道','界限街','長沙灣道','黃竹街','南昌街','鴨寮街','深水埗站 A2 外','北河街','桂林街','深水埗站 C2 外','亞皆老街天橋','旺角東站 B 外','弼街','花園街排檔','太子站 B2 外','紅磡站 D1 外','海底隧道巴士轉乘站','海隧轉乘站 · 往尖沙咀','科學館徑','暢運道天橋',
    '九龍站 D1','圓方中庭','尖沙咀東 · 麼地道','星光大道站','尖東站 · 往天星碼頭','香港文化中心站',
    '旺角站 D3','惠豐中心','旺角站 E2','銀行中心廣場','西洋菜南街','山東街','女人街',
    '龍豐 Mall','NB 1906','旺角電腦中心','波鞋街','THE FOREST','空中花園'])
  for(const [name,p] of newPlaces){
    assert(walkable(p.x,p.z,p.y),JSON.stringify(p))
    assert.equal(!!planWalk(p,manley).length,direct.has(name),name)
  }
  for(const [a,b] of nextRamps){
    assert.equal(planWalk(a,b).filter(q=>q.link==='ramp').length,1)
    assert.equal(planWalk(b,a).filter(q=>q.link==='ramp').length,1)
  }
  for(const path of nextPaths)for(const [i,q] of path.slice(1).entries()){
    const p=path[i]
    for(let d=0;d<=1;d+=.01)
      assert(walkable(p.x+(q.x-p.x)*d,p.z+(q.z-p.z)*d,p.y),JSON.stringify({p,q,d}))
  }
})
test('ride across, return by rail and cross again via both paid interchanges in the same city',t=>{
  let g=newGame()
  const paid=new Set(),services=new Set()
  for(const i of [5,6,7,8,9,10]){
    const r=routes[i]
    if(i>=7){
      g=newGame()
      const s=[3,2,1].map(j=>crossStops[j])[i-7]
      Object.assign(g.p,s?waitPoint(s):r.start)
    }
    assert(available(g,i))
    g.itinerary=r.steps.slice()
    const then=g.time
    let previous='',n=0
    for(;n<42000;n++){
      advance(g,.05)
      assert.equal(g.error,'')
      if(g.phase==='foot'&&!g.itinerary.length)break
      const m=g.rail?.phase??g.phase
      if(m!==previous) {
        g=decode(encode(g))
        previous=m
      }
      if(g.rail?.phase==='transfer') {
        assert(g.rail.paid)
        paid.add(g.rail.id)
      }
      if(g.rail?.phase==='seated')services.add(edgeOf(g.rail).line)
      if(['approach','foot','queue'].includes(m))assert(walkable(g.p.x,g.p.z,g.p.y))
    }
    assert(n<42000 && g.time>then)
    assert(distance(g.p,manley)<.05)
    if(i===6)assert.deepEqual([g.rides,g.trips],[4,2])
    t.diagnostic(r.title+' · '+(n*.05).toFixed(1)+' s excluding express waits')
  }
  assert.deepEqual([...paid],['ADM','CEN'])
  assert.deepEqual([...services].sort(),['ISL','TWL'])
  assert.equal(lines.h2,tour)
})
