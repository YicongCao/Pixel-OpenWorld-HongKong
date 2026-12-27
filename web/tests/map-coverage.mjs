// Run from web/ with Node 24+: node tests/map-coverage.mjs [baseline.json] > report.json
// Measures the game's single planWalk query, without boarding or manual detours.
import {readFileSync} from 'node:fs'
import {availableParallelism} from 'node:os'
import {Worker, isMainThread, parentPort, workerData} from 'node:worker_threads'
import {ports} from '../src/harbourLayout.ts'
import {newGame} from '../src/journey.ts'
import {planWalk} from '../src/network.ts'
import {available, routes} from '../src/packages.ts'
import {ground} from '../src/walk.ts'

const game=newGame()
const points=[game.p,...ports.values()]
const names=['@spawn',...ports.keys()]

// A planWalk request attaches its two endpoints dynamically. Test both
// directions of EVERY pair, even inside a group that shares an obvious hub.
if(!isMainThread){
  const {offset,stride}=workerData
  const rows=[]
  for(let i=offset;i<points.length;i+=stride){
    rows.push([i,points.map(p=>planWalk(points[i],p).length>0)])
  }
  parentPort.postMessage(rows)
}

async function measure(){
  const stride=Math.min(8,availableParallelism(),points.length)
  const matrix=[]
  await Promise.all(Array.from({length:stride},(_,offset)=>new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:{offset,stride}})
    worker.on('message',rows=>{for(const [i,row] of rows)matrix[i]=row})
    worker.on('error',reject)
    worker.on('exit',code=>code?reject(new Error('Worker exit '+code)):resolve())
  })))
  return matrix
}

// A↔B and B↔C need not imply A↔C. Only identical mutual neighbourhoods
// can be collapsed. Any remaining mutual edges between classes are listed
// separately, as are all directed exceptions (from, to).
function report(matrix){
  const classes=new Map(),oneWay=[]
  for(const [i,row] of matrix.entries()){
    if(!row[i])throw new Error('No self route: '+names[i])
    const mutual=[]
    for(const [j,found] of row.entries()){
      if(!found)continue
      if(matrix[j][i])mutual.push(j)
      else oneWay.push([names[i],names[j]])
    }
    const key=mutual.join(',')
    if(!classes.has(key))classes.set(key,[])
    classes.get(key).push(i)
  }
  const members=[...classes.values()]
  const betweenGroups=[]
  for(const [i,a] of members.entries())for(let j=i+1;j<members.length;j++){
    const b=members[j]
    if(matrix[a[0]][b[0]]&&matrix[b[0]][a[0]])betweenGroups.push([i,j])
  }
  const xyz=({x,y=ground,z})=>({x,y,z})
  const groups=members.map((indices,id)=>{
    const places=indices.filter(i=>i!==0).map(i=>({
      name:names[i],...xyz(points[i]),
      fromSpawn:matrix[0][i],toSpawn:matrix[i][0],
    }))
    return {id,spawn:indices.includes(0),count:places.length,places}
  })
  const presets=routes.map(({title,start},index)=>({
    index,title,start:xyz(start),available:available(game,index),
  }))
  return {spawn:xyz(game.p),current:totals(groups.flatMap(g=>g.places),presets),oneWay,betweenGroups,groups,presets}
}

const both=p=>p.fromSpawn&&p.toSpawn
function totals(places,plans){
  return {
    ports:places.length,fromSpawn:places.filter(p=>p.fromSpawn).length,
    toSpawn:places.filter(p=>p.toSpawn).length,both:places.filter(both).length,
    presets:plans.length,available:plans.filter(p=>p.available).length,
  }
}

// Join by public names, not positions or group IDs. A deleted destination
// is a catalogue change, not a lost walking connection.
function catalogue({groups,presets,betweenGroups}){
  function index(rows,key,flags){
    const map=new Map()
    for(const row of rows){
      const name=row[key]
      if(!name||map.has(name)||flags.some(k=>typeof row[k]!=='boolean'))
        throw new Error('Missing or ambiguous coverage entry: '+name)
      map.set(name,row)
    }
    return map
  }
  return {
    betweenGroups,ports:index(groups.flatMap(g=>g.places.map(p=>({...p,group:g.id}))),'name',['fromSpawn','toSpawn']),
    presets:index(presets,'title',['available']),
  }
}

// Count unordered pairs on exactly the same destination list. Preserve
// mutual links that span two non-transitive classes; omit the spawn marker.
function pairs(catalogue,keys){
  const {ports,betweenGroups}=catalogue
  let count=0
  for(const [i,a] of keys.entries())for(let j=i+1;j<keys.length;j++){
    const u=ports.get(a).group,v=ports.get(keys[j]).group
    if(u===v||betweenGroups.some(([x,y])=>x===Math.min(u,v)&&y===Math.max(u,v)))count++
  }
  return count
}

function compare(before,after){
  function diff(a,b,active){
    const kept=[...a.keys()].filter(k=>b.has(k))
    const gained=(x,y)=>kept.filter(k=>!active(x.get(k))&&active(y.get(k)))
    return {
      added:[...b.keys()].filter(k=>!a.has(k)),removed:[...a.keys()].filter(k=>!b.has(k)),
      gained:gained(a,b),lost:gained(b,a),
    }
  }
  const common=(a,b)=>[...a.values()].filter(row=>b.has(row.name??row.title))
  const shared=(a,b)=>({
    ...totals(common(a.ports,b.ports),common(a.presets,b.presets)),
    pairs:pairs(a,common(a.ports,b.ports).map(p=>p.name)),
  })
  return {
    before:shared(before,after),after:shared(after,before),
    ports:diff(before.ports,after.ports,both),
    presets:diff(before.presets,after.presets,p=>p.available),
  }
}

if(isMainThread){
  const baseline=process.argv[2]&&catalogue(JSON.parse(readFileSync(process.argv[2],'utf8')))
  const result=report(await measure())
  const current=catalogue(result)
  result.current.pairs=pairs(current,[...current.ports.keys()])
  if(baseline)result.shared=compare(baseline,current)
  console.log(JSON.stringify(result,null,2))
}
