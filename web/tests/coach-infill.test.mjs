import {chaterPaths,chaterCrossings,chaterStairs} from '../src/chaterLayout.ts'
import {expoPaths,expoCrossings,expoStairs,expoSlopes} from '../src/expoLayout.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Euler,Matrix4,Triangle,Vector3} from 'three'
import {build} from './road-clearance.mjs'
import {coach,lines} from '../src/transit.ts'
import {lockPaths,lockCrossings} from '../src/lockhartLayout.ts'
import {hungPaths,hungStairs,museumArms} from '../src/hungHomLayout.ts'
import {southStops,southPaths,southRamps,southCrossings} from '../src/southLayout.ts'
import {gap,local} from '../src/road.ts'
import {westWalks} from '../src/westWalkLayout.ts'
import {kowloonPaths,kowloonRamps} from '../src/kowloonDriveLayout.ts'
import {westPath,westPalacePath,galleryPath,gamesWalk,shorePath} from '../src/westLayout.ts'
import {argylePaths} from '../src/argyleLayout.ts'
import {mongKokPaths,mongKokRamps,mongKokCrossings} from '../src/mongKokLayout.ts'
import {nathanPath,nathanMarket} from '../src/nathanLayout.ts'
import {jordanPath} from '../src/jordanLayout.ts'
import {haiphongPath} from '../src/haiphongLayout.ts'
import {austinPath} from '../src/austinLayout.ts'
import {terminalPaths} from '../src/cityTerminalsLayout.ts'
import {modyPaths,modyCrossings,modyStairs} from '../src/modyWalkLayout.ts'
import {eastPaths,eastRamps} from '../src/eastLinksLayout.ts'
import {crossPaths,crossRamps} from '../src/crossHarbourLayout.ts'
import {islandPaths,islandRamps} from '../src/islandLayout.ts'
import {admiraltyPaths,admiraltyRamps} from '../src/admiraltyLayout.ts'
import {wanPaths,wanRamps} from '../src/wanChaiLayout.ts'
import {centralPaths,centralRamps,centralBoard,centralExit} from '../src/starCentralLayout.ts'
import {tstPaths,tstRamps,tstBoard,tstExit} from '../src/starTstLayout.ts'
import {sailing,sailingPeriod} from '../src/starSailing.ts'
import {citySites} from '../src/coachCitySites.ts'
import {southSites} from '../src/coachSouthSites.ts'

// Existing route tests check the supporting deck. For the additional scenery
// check only positive intrusions. Bucket the world triangles of terrain, but
// keep instances as oriented volumes until they touch a vehicle's bounds.
let draw
const scene=await build(async(root,art)=>{
  const {coachInfill}=await import('../src/coachInfill.ts')
  draw=coachInfill(root,art)
})
const buckets=new Map()
function visit(box,fn){
  for(let i=Math.floor(box.min.x/13);i<=Math.floor(box.max.x/13);i++)
    for(let j=Math.floor(box.min.z/13);j<=Math.floor(box.max.z/13);j++)fn(i*10000+j)
}
function index(geometry,mat,box,face,name){
  if(box.min.y>21||box.max.y< -10)return
  const item={geometry,mat,box,face,name}
  visit(box,k=>{
    if(!buckets.has(k))buckets.set(k,[])
    buckets.get(k).push(item)
  })
}
const triangle=new Triangle()
function read(g,i,mat){
  const attr=g.attributes.position
  const q=j=>g.index?.getX(j)??j
  triangle.setFromAttributeAndIndices(attr,q(i),q(i+1),q(i+2))
  for(const v of [triangle.a,triangle.b,triangle.c])v.applyMatrix4(mat)
}
scene.traverse(mesh=>{
  if(!mesh.isMesh)return
  const g=mesh.geometry,name=mesh.parent.name
  g.computeBoundingBox()
  if(mesh.isInstancedMesh){
    const mat=new Matrix4()
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,mat)
      mat.premultiply(mesh.matrixWorld)
      assert(mat.determinant()>0&&mat.elements.every(Number.isFinite),name)
      index(g,mat.clone(),g.boundingBox.clone().applyMatrix4(mat),null,name)
    }
  }else{
    for(let i=0;i<(g.index?.count??g.attributes.position.count);i+=3){
      read(g,i,mesh.matrixWorld)
      const box=new Box3().setFromPoints([triangle.a,triangle.b,triangle.c])
      index(g,mesh.matrixWorld,box,i,name)
    }
  }
})
const mat=new Matrix4(),trans=new Matrix4(),bounds=new Box3()
const leaks=new Set()
function clear({x,y=.22,z,yaw=0,pitch=0},volume){
  mat.makeRotationFromEuler(new Euler(0,yaw,pitch,'YXZ')).setPosition(x,y,z)
  bounds.copy(volume).applyMatrix4(mat)
  mat.invert()
  visit(bounds,k=>{
    for(const hit of buckets.get(k)??[]){
      if(!bounds.intersectsBox(hit.box))continue
      trans.multiplyMatrices(mat,hit.mat)
      const max=hit.face===null?hit.geometry.index?.count??hit.geometry.attributes.position.count:hit.face+3
      for(let i=hit.face??0;i<max;i+=3){
        read(hit.geometry,i,trans)
        if(volume.intersectsTriangle(triangle)){
          leaks.add(hit.name+' @ '+Math.round(x)+' '+Math.round(z))
          break
        }
      }
    }
  })
}
const passenger=new Box3(new Vector3(-.29,.08,-.29),new Vector3(.29,2.38,.29))
const vehicle=new Box3(new Vector3(-6,.137,-1.29),new Vector3(6,4.62,1.29))
const urban=[...chaterPaths,...chaterCrossings,...chaterStairs,...expoPaths,...expoCrossings,...expoStairs,...expoSlopes,...lockPaths,...lockCrossings,...hungPaths,...hungStairs,...museumArms,...westWalks,...kowloonPaths,...kowloonRamps,westPath,westPalacePath,galleryPath,gamesWalk,shorePath,
  ...argylePaths,...mongKokPaths,...mongKokRamps,...mongKokCrossings,nathanPath,nathanMarket,jordanPath,haiphongPath,
  austinPath,...terminalPaths,...modyPaths,...modyCrossings,...modyStairs,...eastPaths,...eastRamps,...crossPaths,
  ...crossRamps,...islandPaths,...islandRamps,...admiraltyPaths,...admiraltyRamps,...wanPaths,...wanRamps,
  ...centralPaths,...centralRamps,centralBoard,centralExit,...tstPaths,...tstRamps,tstBoard,tstExit]
function walk(lines){
  for(const line of lines)for(const [i,b] of line.slice(1).entries()){
    const a=line[i],n=Math.ceil(gap(a,b)/.15)
    for(let j=0;j<=n;j++)clear({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n,
      y:(a.y??.22)+((b.y??.22)-(a.y??.22))*j/n},passenger)
  }
}
test('Coach · Southern District · slopes do not occupy paths, queue strips or the road crossings',()=>{
  leaks.clear()
  walk([...southPaths,...southRamps,...southCrossings])
  for(const stop of southStops)for(let j=-38;j<=38;j+=.45)
    for(const side of [-.38,-1.8,-3.89])clear(local(stop,j,side),passenger)
  assert.deepEqual([...leaks].slice(0,15),[])
})
test('Coach · public streets, terminal links and existing landings stay clear',()=>{
  leaks.clear()
  walk(urban)
  for(const id of ['h1','h2','h2k','n2','s2','kmb'])for(const s of lines[id].stops){
    for(let u=-10;u<5;u+=.42)for(const v of [-.47,-1.8,-3.11])clear(local(s,u,v),passenger)
  }
  assert.deepEqual([...leaks].slice(0,15),[])
})
for(const [id,line] of Object.entries(lines))test('Coach · '+id+' · full ride clears new city lots, lanes and terrain',()=>{
  leaks.clear()
  for(let t=line.arrivals[0];t<=line.arrivals.at(-1);t+=.114)clear(coach(line,t),vehicle)
  assert.deepEqual([...leaks].slice(0,15),[])
})
test('Coach · hillside carried through travel in both directions',()=>{
  for(const id of ['h3','h4']){
    const line=lines[id]
    for(let t=line.arrivals[0]+10;t<line.arrivals.at(-1);t+=6.01){
      const p=coach(line,t)
      const eye=new Vector3(p.x,p.y+4.12,p.z)
      draw({p},p.yaw,eye)
      assert(scene.children[0].children.some(o=>o.visible&&o.name.includes('South')))
    }
  }
})
test('Coach · ferry berths and fairway stay clear in both directions',()=>{
  leaks.clear()
  const ferry=new Box3(new Vector3(-18.25,-1.42,-4.47),new Vector3(18.25,9.2,4.47))
  for(let t=0;t<sailingPeriod;t+=.15)clear(sailing(t),ferry)
  assert.deepEqual([...leaks].slice(0,15),[])
})
test('Coach · one source way for each of the selected infill parcels',()=>{
  const ids=new Set()
  for(const lot of [...southSites,...citySites]){
    const [,,,width,depth,floors,way]=lot
    assert(lot.length===7&&lot.every(Number.isFinite)&&width>0&&depth>0)
    assert(Number.isInteger(floors)&&floors>0)
    assert(Number.isSafeInteger(way)&&way>0&&!ids.has(way))
    ids.add(way)
  }
})
test('Coach · local geometry remains present from the upper deck when turning the head',()=>{
  const cells=scene.children[0].children
  for(const [id,t,name] of [
    ['h1',78,'flyover parapet'],['h2',510,'Museum Drive'],['h2',813,'Hong Chong Road'],
    ['h2',1151,'Tamar lawn'],['h2',1214,'loading court'],['n2',34,'Nathan side streets'],
    ['h3',26,'Ocean Park Road'],['h3',645,'Stanley Village Road'],['h4',26,'vegetation']
  ]){
    const p=coach(lines[id],t),eye=new Vector3(p.x,p.y+4.12,p.z)
    for(const turn of [-1,0,1]){
      draw({p},p.yaw+turn,eye)
      assert(cells.some(o=>o.visible&&o.name.includes(name)&&new Box3().setFromObject(o).distanceToPoint(eye)<100),
        id+' '+t+' '+name)
    }
  }
})
