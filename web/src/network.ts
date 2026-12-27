import {tstPaths,tstEntrance,tstRamps} from './starTstLayout.ts'
import {centralPaths,centralRamps} from './starCentralLayout.ts'
import {tramIslands,islandCrossings} from './tramIsland.ts'
import {westWalks,westLifts} from './westWalkLayout.ts'
import {airBus} from './airportLayout.ts'
import {flightPavements} from './flyoverService.ts'
import {bbiLifts} from './lantauBBILayout.ts'
import {wanLift} from './wanChaiLayout.ts'
import {princeEscalators} from './princeLayout.ts'
import {sideCrossings} from './sideStreets.ts'
import { southCrossings } from './southLayout.ts'
import {nextRamps,nextPaths} from './islandNetwork.ts'
import {austinPath,austinCross} from './austinLayout.ts'
import {kowloonPaths,kowloonRamps} from './kowloonDriveLayout.ts'
import {hotelPath,inRoad,nathanPoint} from './cityLayout.ts'
import {nathanCrossings,nathanSpine,ymtC,mokE1,nathanMarket} from './nathanLayout.ts'
import { unpaidPath } from './unpaidLayout.ts'
import { gamesWalk, westPath, westPalacePath, galleryPath, shorePath } from './westLayout.ts'
import { jordanPath, jordanCafe } from './jordanLayout.ts'
import { clamp, gap, type Point } from './road.ts'
import { crossings, eastTst, waitPoint } from './transit.ts'
import { haiphongPath, market, shops } from './haiphongLayout.ts'
import { jLower, jTop, liftBottom, southLift, marketGate, promenadeLanes, shore } from './harbourLayout.ts'
import { ground, walkable } from './walk.ts'

export type Node = Point & {y?:number}
export type Waypoint = Node & {link?: 'signal'|'ramp'|'lift'}
type Edge = {a:Node,b:Node, directed?:boolean, link?:Waypoint['link']}
const edges: Edge[] = []
const point = (x:number,z:number):Node=>({x,z})
const join = (a:Node,b:Node,link?:Waypoint['link']) => edges.push({a,b,link})
const chain = (...nodes:Node[])=>nodes.slice(1).forEach((b,i)=>join(nodes[i],b))
const height = (p:Node)=>p.y??ground
export const distance = (a:Node,b:Node) => Math.hypot(gap(a,b),height(a)-height(b))

// Intersections are explicit, including vertically coincident landings. Overlaid
// centre lines on different levels do not create any implicit links.
const east = (x:number)=>point(x,-2.8), west = (x:number)=>point(x,14.6)
chain(...[-170,...crossings,marketGate.x,141,224].sort((a,b)=>a-b).map(east))
chain(...[-170,...crossings,224].map(west))
for(const x of crossings) join(east(x),west(x),'signal')
join(east(141),point(141,-23))
function pathAt(part:typeof market, offset:number) {
  return point(part.x+part.c*part.crossing+part.s*offset,part.z-part.s*part.crossing+part.c*offset)
}
const marketCross = pathAt(market,0), shopsCross = pathAt(shops,0)
chain(marketGate,haiphongPath[0],haiphongPath[1],marketCross,haiphongPath[2],haiphongPath[3],
  haiphongPath[4],shopsCross,...haiphongPath.slice(5))
join(marketCross,pathAt(market,9.6))
const shopFar=pathAt(shops,9.6)
join(shopsCross,shopFar,'signal')
join(shopFar,pathAt({...shops,crossing:28},9.6))
chain(east(224),hotelPath[1],nathanPoint(224),nathanPoint(224,false),jTop,point(224,eastTst.z),point(224,-295))
chain(...hotelPath)
const major=[...new Set([...nathanSpine.map(([x])=>x),...nathanCrossings,-949.2,61.83,-304.03,ymtC.x,mokE1.x,nathanMarket[0].x,224])].sort((a,b)=>a-b)
for(const side of [true,false])chain(...major.map(x=>nathanPoint(x,side)))
for(const x of nathanCrossings)join(nathanPoint(x),nathanPoint(x,false),'signal')
join(nathanPoint(61.83),haiphongPath[5])
join(nathanPoint(-304.03,false),jordanPath[0])
for(const exit of [ymtC,mokE1])join(nathanPoint(exit.x),exit)
chain(...nathanMarket)
join(point(224,eastTst.z),waitPoint(eastTst))
join(jTop,jLower,'ramp')
chain(jLower,pointWithHeight(240,southLift.z,jLower.y),liftBottom)
join(liftBottom,southLift,'lift')
chain(point(243,68),...[...promenadeLanes,21.6].sort((a,b)=>b-a).map(z=>point(243,z)),point(243,-295))
chain(point(290.5,68),...promenadeLanes.map(z=>point(290.5,z)),point(290.5,-295))
for(const z of promenadeLanes.slice(0,-1)){
  if(z===tstEntrance.z)chain(point(243,z),tstEntrance,point(290.5,z))
  else join(point(243,z),point(290.5,z))
}
for(const path of [...tstPaths,...centralPaths])chain(...path)
for(const [a,b] of [...tstRamps,...centralRamps])join(a,b,'ramp')
chain(point(243,shore.z),southLift,shore)
chain(west(224),point(224,21.6),point(224,66))
chain(point(224,21.6),point(233.4,21.6),point(243,21.6))
function pointWithHeight(x:number,z:number,y:number) {return {x,z,y}}

chain(...unpaidPath)
for(const path of westWalks)chain(...path)
for(const [a,b] of westLifts)join(a,b,'lift')
chain(...austinPath.slice(0,4))
join(...austinCross,'ramp')
chain(...austinPath.slice(4))
for(const s of tramIslands)chain(...s.path)
for(const [a,b] of islandCrossings)join(a,b,'signal')
for(const [a,b] of sideCrossings)join(a,b,'signal')
for(const [a,b] of southCrossings)join(a,b,'signal')
for(const path of nextPaths)chain(...path)
for(const lift of bbiLifts)join(...lift,'lift')
join(...wanLift,'lift')
join(airBus,flightPavements[0][1])
join(flightPavements[6].at(-1)!,nathanPoint(-1000,false))
join(flightPavements[7][0],nathanPoint(-949.2,false))
for(const [a,b] of nextRamps)join(a,b,'ramp')
for(const [a,b] of princeEscalators)edges.push({a,b,link:'ramp',directed:true})
for(const path of kowloonPaths)chain(...path)
for(const [a,b] of kowloonRamps)join(a,b,'ramp')
chain(...westPath)
chain(...gamesWalk)
chain(...westPalacePath)
chain(shorePath[0],westPath[11],westPath[10],shorePath[1])
chain(galleryPath[0],westPath[12],...galleryPath.slice(1))
chain(...jordanPath)
join(jordanPath[3],jordanCafe)

const refuges=sideCrossings.flatMap(([a,b],i)=>
  sideCrossings.slice(i+1).flat().filter(p=>p===a||p===b))
const key=(n:Node)=>[n.x,n.z,height(n)].join('/')
function clear(a:Node,b:Node) {
  if(Math.abs(height(a)-height(b))>.01) return false
  const count=Math.ceil(gap(a,b)/.15)
  for(let i=1;i<=count;i++) {
    const t=i/count
    const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
    if(x>2300&&southCrossings.some(([l,r])=>Math.hypot(x-(l.x+r.x)/2,z-(l.z+r.z)/2)<2.2))return false
    if((height(a)>0 && inRoad(x,z)) || !walkable(x,z,height(a))) return false
  }
  return true
}

// Attach arbitrary points along an edge by splitting it, preserving both directions.
export function planWalk(start:Node,target:Node):Waypoint[] {
  const startPoint={x:start.x,z:start.z,y:height(start)}
  if(clear(start,target)) return [target]
  const graph = edges.slice()
  for(const p of [startPoint,target]) {
    // A safety island can be bounded entirely by controlled edges. Attach
    // to its kerb, never split or strip the link on a crossing itself.
    const island=refuges.find(q=>gap(q,p)<1.13&&clear(p,q))
    if(island){graph.push({a:p,b:island});continue}
    const choices = graph.flatMap(({a,b,link},i)=>{
      if(link || Math.abs(height(p)-height(a))>.02) return []
      const dx=b.x-a.x,dz=b.z-a.z
      const u=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1))
      const q=u===0?a:u===1?b:{x:a.x+dx*u,z:a.z+dz*u,y:height(a)}
      return [{i,q,d:gap(p,q)}]
    }).sort((a,b)=>a.d-b.d)
    const best=choices.find(({q,d})=>d<28 && clear(p,q))
    if(!best) return []
    const {q,i}=best
    const {a,b}=graph[i]
    graph.splice(i,1,{a,b:q},{a:q,b},{a:p,b:q})
  }
  // Build adjacency after the two endpoint splits, retaining edge order
  // for equal-cost walks. Avoid rescanning the whole city at every stop.
  const links=new Map<string,Edge[]>()
  for(const edge of graph)for(const id of edge.directed?[key(edge.a)]:[key(edge.a),key(edge.b)]){
    const adjacent=links.get(id)
    if(adjacent)adjacent.push(edge)
    else links.set(id,[edge])
  }
  const remaining = new Map<string,{cost:number,path:Waypoint[]}>()
  remaining.set(key(startPoint),{cost:0,path:[]})
  const visited=new Set<string>()
  while(remaining.size) {
    const [here,{cost,path}]=[...remaining].sort((a,b)=>a[1].cost-b[1].cost)[0]
    if(here===key(target)) return path
    remaining.delete(here)
    visited.add(here)
    for(const {a,b,link} of links.get(here)??[]) {
      const next = here===key(a)?b:here===key(b)?a:undefined
      if(!next || visited.has(key(next))) continue
      const sum=cost+distance(a,b)
      if(sum<(remaining.get(key(next))?.cost??Infinity))
        remaining.set(key(next),{cost:sum,path:[...path,{x:next.x,z:next.z,y:height(next),link}]})
    }
  }
  return []
}
