import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { manley } from '../src/harbourLayout.ts'
import { gap } from '../src/road.ts'

const runs={
  resort:{plan:50,day:5,period:0,trips:3,rides:3,port:4264,buses:['a21','r8b','h2']},
  river:{plan:14,day:6,period:0,trips:2,rides:3,port:4220,buses:['h1','h2']},
  coast:{plan:15,day:0,period:2,trips:2,rides:2,port:4221,buses:['h3','h4']},
  night:{plan:23,append:12,then:13,day:5,period:1,trips:4,rides:3,port:4222,buses:['h2','h2k','h1']},
}
const name=process.argv[2]
const config=runs[name]
if(!config)throw new Error('npm run day-soak -- river | coast | night | resort')
const dir='../.local/soak-'+name
await mkdir(dir,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:config.port}})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-precise-memory-info']})
const page=await browser.newPage({viewport:{width:1152,height:648}})
const cdp=await page.context().newCDPSession(page)
const errors=[],samples=[],memory=[],shots=[]
const report={browser:browser.version(),name,config,errors,shots,memory,samples}
page.on('console',m=>{
  if(m.type()==='error')errors.push(m.text().slice(0,280))
  if(m.type()==='debug'&&m.text().startsWith('LAP:'))samples.push(JSON.parse(m.text().slice(4)))
})
page.on('pageerror',e=>errors.push(e.message))
page.on('requestfailed',r=>errors.push(new URL(r.url()).pathname))
const read=()=>page.locator('canvas').evaluate(c=>JSON.parse(c.dataset.walk))
const out=async file=>writeFile(dir+'/'+file,JSON.stringify(report)+'\n')
async function record(n){
  const s=await read()
  const state=s.rail?s.rail.id+' '+s.rail.phase:s.phase
  shots.push({n,state,x:s.x,y:s.y,z:s.z,time:s.time,hour:s.hour})
  console.log(name,n,state,s.time.toFixed(2),s.hour.toFixed(2))
  await page.screenshot({path:dir+'/'+n+'.png'})
}
async function begin(plan,append,period){
  await page.click('#tours')
  await page.click('#combo')
  await page.selectOption('#preset',String(plan))
  if(append!==undefined)await page.selectOption('#appendPlan',String(append))
  if(period!==undefined)await page.selectOption('#period',String(period))
  await page.click('#start')
  await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.walk).phase!=='foot')
}
try{
  const cold=Date.now()
  await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('[data-walk]',{timeout:60000})
  report.loadMs=Date.now()-cold
  await page.click('#pause')
  for(let d=0;d<config.day;d++)await page.click('#date')
  if(name==='coast')await page.click('#rain')
  await page.click('#resume')
  await begin(config.plan,config.append,config.period)
  const started=Date.now()
  await page.evaluate(()=>{
    let last=performance.now(),start=last,n=0,peak=0,slow=0,lost=0,frames=0,blank=0
    const c=document.querySelector('canvas')
    function frame(now) {
      const dt=now-last
      last=now
      const g=JSON.parse(c.dataset.walk)
      if(!g.heroTracked)lost++
      if(!g.calls)blank++
      frames++
      if(dt>100)slow++
      peak=Math.max(dt,peak)
      if(now-start>=1000){
        const {time,x,y,z,phase,line,rides,trips,waiting,riding,shaTinCrowd,islandCrowd,southCrowd,
          crowd,gpu,hour,events,rail,rain,calls}=g
        const xyz=[x,y,z].map(v=>Number(v.toFixed(1)))
        console.debug('LAP:'+JSON.stringify({n:++n,ms:Math.round(now-start),frames,slow,peak:Math.round(peak),lost,blank,
          clock:+time.toFixed(2),hour:+hour.toFixed(3),rain,phase,line,rail:rail?.id,train:rail?.phase,rides,trips,
          xyz,waiting,riding,shaTinCrowd,islandCrowd,southCrowd,crowd,stalls:events.marketVisitors,fans:events.fans,
          calls,gpu,heap:performance.memory?.usedJSHeapSize}))
        start=now;frames=0;slow=0;peak=0;lost=0;blank=0
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
  let nextSample=20,cleared=false,then=config.then,previous='',changed=Date.now(),lastShot=-95
  const seen=new Set(),buses=new Set()
  for(;;){
    await page.waitForTimeout(925)
    const g=await read(),t=(Date.now()-started)/1000
    assert(t<2700,'Wall clock limit')
    assert.equal(g.error,'')
    assert.equal(g.speed,1)
    assert([g.x,g.y,g.z,g.time,g.clock,g.waiting,g.riding].every(Number.isFinite))
    const signature=[g.phase,g.rail?.phase,g.rail?.id,g.x.toFixed(1),g.z.toFixed(1),g.trips].join('/')
    if(previous!==signature){previous=signature;changed=Date.now()}
    assert(Date.now()-changed<45000,'Player stuck at '+signature)
    if(g.phase==='seated')buses.add(g.line)
    if(t>=nextSample){
      const before=await cdp.send('Runtime.getHeapUsage')
      await cdp.send('HeapProfiler.collectGarbage')
      const after=await cdp.send('Runtime.getHeapUsage')
      memory.push({t:Math.round(t),before:before.usedSize,after:after.usedSize,
        buffers:after.backingStorageSize,gpu:g.gpu})
      console.log(name,'sample',Math.floor(t),Math.round(g.time),g.phase,g.rail?.id??g.line,Math.round(after.usedSize/1048576))
      nextSample+=90
      await out('progress.json')
    }
    if(g.phase==='foot'&&!g.itinerary.length&&!g.rail){
      assert(gap(g,manley)<.02)
      if(then!==undefined){
        await record('midpoint')
        await begin(then);then=undefined
        continue
      }
      await record('return')
      report.elapsed=(Date.now()-started)/1000
      report.end={games:g.time,trips:g.trips,rides:g.rides,lines:[...buses],position:g.p,shop:g.shop}
      break
    }
    if(name==='coast'&&!cleared&&g.trips===1&&g.phase==='approach'&&g.x>4200) {
      await record('wet')
      await page.click('#pause');await page.click('#rain');await page.click('#resume')
      cleared=true
      continue
    }
    const bbi=g.x> -2962&&g.x< -2848&&g.z>5458&&g.z<5545&&g.y< -3.86
    const landmark=bbi?'subway':g.rail?(g.rail.phase==='transfer'?g.rail.id:null):
      g.phase==='seated'?g.line+'-'+g[g.line].index:
      g.x<-3800&&g.y<1?'river':g.x>4220&&g.z>-1340?'market':
      g.z>482&&g.z<510&&g.x<-140&&g.x>-168?'fair':g.x>520&&g.z>414&&g.y>=6?'bridge':null
    if(landmark&&!seen.has(landmark)&&t-lastShot>7){
      seen.add(landmark)
      await record(landmark)
      lastShot=t
    }
  }
  const sum=k=>samples.reduce((n,s)=>n+s[k],0)
  const peak=k=>Math.max(...samples.map(s=>s[k]))
  const first=memory.slice(0,3),recent=memory.slice(-3)
  const median=a=>a.map(m=>m.after).sort((a,b)=>a-b)[1]
  const growth=median(recent)-median(first)
  report.metrics={fps:sum('frames')*1000/sum('ms'),peak:peak('peak'),slow:sum('slow'),lost:sum('lost'),
    blank:sum('blank'),growth,heapPeak:peak('heap'),queueMax:peak('waiting'),ridersMax:peak('riding')}
  await out('result.json')
  assert(report.elapsed>=1800&&sum('ms')>1799000)
  assert.deepEqual([report.end.trips,report.end.rides],[config.trips,config.rides])
  assert.deepEqual([...buses],config.buses)
  assert(memory.length>=20&&growth<40*1024*1024)
  assert.equal(sum('lost')+sum('blank'),0)
  assert(samples.every((s,i)=>s.waiting>=0&&s.riding>=0&&(!i||s.clock>=samples[i-1].clock)))
  assert.deepEqual(errors,[])
  if(name==='coast')assert(cleared&&samples.some(s=>!s.rain)&&samples.some(s=>s.rain))
  if(name==='resort'){
    assert(samples.some(q=>q.xyz[2]>10400&&q.line==='a21'))
    assert(samples.some(q=>q.xyz[0]< -2850&&q.xyz[2]>5458&&q.xyz[1]< -3.8))
    assert(samples.some(q=>q.line==='r8b'&&q.phase==='seated'&&q.xyz[1]>10))
  }
  if(name==='river')assert(peak('shaTinCrowd')>0&&peak('islandCrowd')>0)
  if(name==='night')assert(peak('fans')>0&&peak('stalls')>0&&samples.some(s=>s.line==='h2k'&&s.hour>=18))
  console.log('Passed',name,report.elapsed,report.metrics)
}catch(e){
  console.log('Failure snapshot',name,await read().then(s=>[s.phase,s.time,s.error,s.itinerary,s.x,s.y,s.z]))
  await out('failure.json')
  await page.screenshot({path:dir+'/failure.png'})
  throw e
}finally{
  await browser.close()
  await server.close()
}
