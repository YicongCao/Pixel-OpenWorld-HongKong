import {taiPorts} from './taiWaiLayout.ts'
import {ports} from './harbourLayout.ts'
import {planWalk,distance,type Node} from './network.ts'
import {walkable} from './walk.ts'
import {lines,validRide,waitPoint,local,middleDoor,frontDoor,type Line} from './transit.ts'
import {busLeg} from './packages.ts'
import {portals} from './transfer.ts'
import {planFor} from './railRoutes.ts'
import {landings,piers,sailLeg,sailNames} from './starTrip.ts'
import {tramIslands} from './tramIsland.ts'
import {openTram,tramLeg,tramNames} from './tramRide.ts'

export type Choice='deck'|'shore'|'few'|'rain'

// A district is a connected piece of the walking network, not a bounding
// box. The Hung Hom footbridge now connects both platforms to Kowloon.
type Place={p:Node,area:string}
type Ride={from:Place,to:Place,steps:string[],mode:'bus'|'rail'|'tram'|'ship',cost:number,transfer?:boolean}
const destinations=new Map<string,Place>()
function offer(area:string,...names:string[]){
  for(const name of names)destinations.set(name,{p:ports.get(name)!,area})
}
offer('kowloon','文利大廈','草地球場邊','天星碼頭','鐘樓','女人街','M+ 前地','藝術公園',
  '香港故宮文化博物館','圓方中庭','尖沙咀東 · 麼地道','海濱長廊','文化中心','油麻地街市','空中花園')
offer('kowloon','科學館徑','暢運道天橋','紅磡站 D1 外')
offer('kowloon','亞皆老街天橋','旺角東站 B 外','弼街','花園街排檔','太子站 B2 外')
offer('repulse','淺水灣海灘道','淺水灣泳灘入口','淺水灣泳灘','麗海堤岸路')
offer('kowloon','運動場道','界限街','長沙灣道','黃竹街','南昌街','鴨寮街','深水埗站 A2 外','北河街','桂林街','深水埗站 C2 外')
offer('deep','深水灣泳灘')
offer('wan','畢打街','雪廠街','遮打道','遮打花園','紅棉路天橋','金鐘道天橋','德立街','添馬街','夏慤道天橋')
offer('wan','中環行人天橋','國際金融中心平台','中環7號碼頭')
offer('wan','藍屋','修頓看台','利東街','灣仔街市','會展港灣道入口')
offer('wan','波斯富街','駱克道','堅拿道天橋底','馬師道','杜老誌道','史釗域道','譚臣道','菲林明道')
offer('wan','港灣道天橋','分域碼頭街','龍合街安全島','立法會道','添馬公園平台','金鐘海濱','添馬公園')
offer('sht','沙田公園','城門河畔','瀝源橋','大涌橋路河畔',...taiPorts.map(([name])=>name))
offer('stanley','赤柱市場','卜公碼頭')
offer('resort','迪欣湖','迪欣湖活動中心入口','迪欣路林蔭徑','神奇道行人隧道')
offer('airport','T1 觀景窗','T1 接機大堂 B','T1 抵港大堂','機場巴士總站')
export const places=[...destinations.keys()]

const rides:Ride[]=[]
// Use the same station entrances and paid interchanges as chooseRail.
// J's street marker is above its entrance, and Airport A only sets down.
const railArea:Record<string,string>={AIR:'airport',DIS:'resort',CEN:'wan',HOK:'wan',
  SHT:'sht',WAC:'wan',CAB:'wan',ADM:'wan',HUH:'kowloon',OCP:'ocean'}
const gates=Object.entries(portals).map(([id,{station,point,name}])=>({
  id,station,p:point,area:railArea[station]??'kowloon',
  stop:id==='J'?'行人隧道':id==='HUH-D1'||id==='MKK-B'?name+' 外':name,
}))
for(const from of gates)for(const to of gates){
  if(from.id==='AIR-A'||to.id==='AIR-D')continue
  const path=planFor(from.station,to.station)
  if(path)rides.push({from,to,mode:'rail',steps:[from.stop,'@'+from.id,'>'+to.station,'^'+to.id],
    cost:100+34*path.legs.length+(path.via?58:0),transfer:!!path.via})
}

function bus(line:Line,areas:string[]){
  const service=lines[line]
  const stops=service.stops.map((s,i)=>({
    board:{p:waitPoint(s),area:areas[i]},exit:{p:local(s,middleDoor-frontDoor,-2.8),area:areas[i]},
  }))
  for(const [a,origin] of stops.entries())for(const [b,target] of stops.entries()){
    if(!validRide(service,a,b))continue
    rides.push({from:origin.board,to:target.exit,mode:'bus',
      steps:[busLeg(line,service.stops[a],service.stops[b])],
      cost:92+.68*(service.arrivals[b]-service.arrivals[a])})
  }
}
const kowloon='kowloon'
bus('h2',[...Array(10).fill(kowloon),'wan','wan','wan'])
bus('h1',[kowloon,kowloon,kowloon,kowloon])
for(const line of ['n2','s2','kmb'] as const)bus(line,lines[line].stops.map(()=>kowloon))
bus('h3',['ocean','deep','repulse','stanley','stanley','prison','stanley'])
bus('h4',['stanley','stanley','repulse','deep','ocean'])
bus('a21',['airport','border','link','a21-3','a21-4','a21-5',kowloon,kowloon])
bus('r8a',['resort','resort','link'])
bus('r8b',['link','resort','resort'])
for(const [i,p] of piers.entries()){
  rides.push({from:{p,area:i?'wan':kowloon},to:{p:landings[1-i],area:i?kowloon:'wan'},
    mode:'ship',steps:[sailNames[i],sailLeg(i)],cost:185})
}
for(const [a,stop] of tramIslands.entries())for(const [b,end] of tramIslands.entries()){
  if(openTram(a,b))rides.push({from:{p:stop.wait,area:'wan'},to:{p:end.exit,area:'wan'},
    mode:'tram',steps:[tramNames[a],tramLeg(a,b)],cost:54+23*(b-a)})
}

const transfers=new Map<string,Ride[]>()
for(const ride of rides){
  if(!transfers.has(ride.from.area))transfers.set(ride.from.area,[])
  transfers.get(ride.from.area)!.push(ride)
}
const anchors=[...new Set([...destinations.values(),...rides.map(r=>r.from)])]
const cache=new WeakMap<Node,WeakMap<Node,number>>()
function walk(a:Node,b:Node){
  let row=cache.get(a)
  if(!row){row=new WeakMap();cache.set(a,row)}
  const old=row.get(b)
  if(old!==undefined)return old
  const path=planWalk(a,b)
  const length=path.length?path.reduce((n,p,i)=>n+distance(i?path[i-1]:a,p),0):Infinity
  row.set(b,length)
  return length
}

// Lazy shortest path. A straight-line estimate only orders candidates.
// Check each winning walk against the actual graph, then search again if
// its cost rose. Disconnected or vertically coincident paths cost infinity.
function route(start:Place,end:Place,choice:Choice){
  const byFoot=choice==='rain'?3.6:choice==='few'?.78:1
  const fare=(r:Ride)=>{
    if(choice==='few')return r.cost+1050+(r.transfer?370:0)
    if(choice==='rain')return r.cost+(r.mode==='rail'?0:82)
    if(r.mode==='ship')return 32
    if(choice==='deck'&&r.mode!=='rail')return r.cost*.66
    return r.cost
  }
  type Path={cost:number,rides:Ride[]}
  for(;;){
    const queue=new Map<Place,Path>([[start,{cost:0,rides:[]}]])
    const done=new Set<Place>()
    const estimate=(a:Place,b:Place)=>byFoot*(cache.get(a.p)?.get(b.p)??distance(a.p,b.p))
    let best:Path={cost:Infinity,rides:[]}
    while(queue.size){
      let current:Place|undefined,least=best.cost
      for(const [p,path] of queue)if(path.cost<least){current=p;least=path.cost}
      if(!current)break
      const prev=queue.get(current)!
      queue.delete(current)
      done.add(current)
      if(current.area===end.area){
        const cost=least+estimate(current,end)
        if(cost<best.cost)best={cost,rides:prev.rides}
      }
      for(const r of transfers.get(current.area)??[]){
        if(done.has(r.to))continue
        const cost=least+estimate(current,r.from)+fare(r)
        if(cost<best.cost&&cost<(queue.get(r.to)?.cost??Infinity))queue.set(r.to,{cost,rides:[...prev.rides,r]})
      }
    }
    if(!Number.isFinite(best.cost))return
    let actual=0,here=start
    for(const ride of best.rides){
      actual+=byFoot*walk(here.p,ride.from.p)+fare(ride)
      here=ride.to
    }
    actual+=byFoot*walk(here.p,end.p)
    if(actual<=best.cost+1e-6)return best.rides.flatMap(r=>r.steps)
  }
}

// If walking via the player adds at most a pavement's width to a scenic
// segment, join it there. Work backwards so a shared stretch is only walked
// once. Use the walking graph: a bridge above the path does not count.
function promenade(p:Node,...path:string[]){
  for(let i=path.length-1;i>0;i--){
    const a=ports.get(path[i-1])!,b=ports.get(path[i])!
    const limit=walk(a,b)+4
    if(Number.isFinite(limit)&&distance(a,p)+distance(p,b)<=limit&&walk(a,p)+walk(p,b)<=limit)
      return path.slice(i,-1)
  }
  return path.slice(0,-1)
}

// Scenic detours are local to a leg. None depend on a whole itinerary
// matching a preset. A cancelled walk can start again at its actual point.
function detour(start:Place,target:string,choice:Choice){
  const near=(name:string,r:number)=>distance(start.p,ports.get(name)!)<r
  if(choice==='deck'){
    if(target==='草地球場邊'&&near('文利大廈',129))return [
      '柯士甸站 F','柯士甸站 C','香港西九龍站 A','香港西九龍站 M','圓方 · 金區','M+ 前地','藝術公園']
    if(target==='天星碼頭'&&near('西九文化區站',142))return [
      '西九文化區站',busLeg('h2',lines.h2.stops[5],lines.h2.stops[8]),
      '尖東站 J','行人隧道','海濱升降機','梳士巴利花園','星光大道','文化中心','鐘樓']
    if(target==='藍屋'&&start.area==='wan'&&near('中環站 A',322))return [
      '中環站 A','@CEN-A','>WAC','^WAC-A3','修頓看台',tramNames[0],tramLeg(0,2),'灣仔道','太原街','交加街','灣仔街市']
    if(target==='文利大廈'&&near('藍屋',33))return ['利東街','灣仔站 D','@WAC-D','>TST','^A1']
  }
  if(choice==='shore'&&start.area===kowloon){
    if(target==='草地球場邊'&&!near('藝術公園',88))return promenade(start.p,'M+ 前地','藝術公園',target)
    if(target==='天星碼頭'&&!near('鐘樓',84))return promenade(start.p,'海濱長廊','鐘樓',target)
    if(target==='海濱長廊'&&near('天星碼頭',98))return promenade(start.p,'鐘樓',target)
  }
}

export function planDay(p:Node,stops:string[],choice:Choice):string[][]|undefined{
  if(!stops.length||!stops.every(s=>destinations.has(s))||!['deck','shore','few','rain'].includes(choice))return
  if(!Number.isFinite(p.x+p.z+(p.y??.22))||!walkable(p.x,p.z,p.y))return
  // Player objects are mutable. Snapshot only their position for this run.
  const point={x:p.x,z:p.z,y:p.y??.22}
  const access=anchors.slice().sort((a,b)=>distance(a.p,point)-distance(b.p,point)).find(q=>Number.isFinite(walk(point,q.p)))
  if(!access)return
  let here:Place={p:point,area:access.area}
  const result:string[][]=[]
  for(const target of stops){
    const end=destinations.get(target)!
    const scenic=detour(here,target,choice)
    const leg=(scenic&&Number.isFinite(walk(here.p,ports.get(scenic[0]??target)!)))?scenic:route(here,end,choice)
    if(!leg)return
    result.push([...leg,target])
    here=end
  }
  return result
}
