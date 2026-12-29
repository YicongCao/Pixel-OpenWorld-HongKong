// Run one process per scenario from web/ against the same existing dist/.
// Example: node tests/planner-soak.mjs rain 20
// Measurement uses real RAF intervals. No clock substitution, waiting skips,
// pace control or screenshots. The game may advance its own service clock.
import assert from 'node:assert/strict'
import {mkdir,rename,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {preview} from 'vite'

const cases={
  dawn:{day:5,period:0,hour:7,rain:false},
  rain:{day:0,period:3,hour:18,rain:true},
  night:{day:6,period:4,hour:21,rain:false},
}
const [name,length='1800']=process.argv.slice(2),seconds=Number(length)
if(!Object.hasOwn(cases,name)||!Number.isFinite(seconds)||seconds<=0)
  throw new Error('node tests/planner-soak.mjs dawn|rain|night [seconds]')
const scenario=cases[name],viewport={width:1152,height:648}
const dir='../.local/planner-soak/'+name+(seconds<1800?'-short':'')
await mkdir(dir,{recursive:true})
const report={name,scenario,viewport,seconds,started:new Date().toISOString(),
  errors:[],laps:[],secondsLog:[],changes:[],slow:[],memory:[],jumps:[]}
async function write(file){
  await writeFile(dir+'/'+file+'.tmp',JSON.stringify(report)+'\n')
  await rename(dir+'/'+file+'.tmp',dir+'/'+file+'.json')
}

// Keep route selection separate from monitoring. Re-run through the menu
// from the real endpoint without resetting today's clock, actors or stock.
async function startTrip(page,period){
  await page.click('#tours')
  await page.click('#tailor')
  await page.selectOption('#dayWhen',String(period))
  const title=await page.locator('#daySummary').textContent()
  assert(title.includes('H2')&&title.includes('天星小輪')&&title.includes('電車'),title)
  await page.click('#dayGo')
  return title
}

function monitor(){
  const canvas=document.querySelector('canvas[data-walk]')
  const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
  const raw=()=>JSON.parse(canvas.dataset.walk)
  const totals={active:0,frames:0,moved:0,distance:0,lost:0,blank:0,slow:0,over100:0,
    jumps:0,hidden:0,peak:0,clock:0,sim:0,minY:Infinity,maxY:-Infinity}
  const changes=[],secondsLog=[],slow=[],jumps=[],times=new Map()
  let last,lastTime,lap=0,progress=0,phase='',armed=false,failure='',gc=false,first
  let span=0,frames=0,peak=0,motion=0,next=1000
  function snapshot(g=raw()){
    const {x,y,z,time,clock,day,hour,rain,rainAmount,phase,line,lens,destination,waypoints,itinerary,
      heroTracked,calls,gpu,shop,market,goods,events,rail,tram,sail,riding,waiting,rides,trips,tramTrips,
      voyages,insideWest,westVisitors,wanCrowd,marketCrowd,modyCrowd,islandCrowd}=g
    return {lap,ms:Math.round(totals.active),time,clock,day,hour,rain,rainAmount,phase,line,lens,
      x,y,z,heroTracked,calls,gpu,remaining:itinerary.length,waypoints:waypoints.length,
      destination,next:itinerary[0],rides,trips,tramTrips,voyages,waiting,riding,insideWest,westVisitors,
      wanCrowd,marketCrowd,modyCrowd,islandCrowd,market,goods,events,shop,
      rail:rail&&{id:rail.id,to:rail.to,phase:rail.phase,leg:rail.leg,paid:rail.paid},
      tram,sail,heap:performance.memory?.usedJSHeapSize}
  }
  const done=g=>g.phase==='foot'&&!g.itinerary.length&&!g.waypoints.length&&!g.rail&&!g.tram&&!g.sail
  const status=g=>[g.phase,g.rail?.id,g.rail?.phase,g.tram?.step,g.sail?.step,g.line,
    g.itinerary.length,g.waypoints.length,g.destination,g.insideWest,g.rain].join('/')
  function frame(now){
    try{
      if(!armed)return
      const g=raw()
      if(document.hidden)totals.hidden++
      if(!g.heroTracked)totals.lost++
      if(!g.calls||gl.isContextLost())totals.blank++
      if(g.error||g.speed!==1||totals.hidden||totals.lost||totals.blank||
        ![g.x,g.y,g.z,g.time,g.clock,g.hour,g.calls,g.waiting,g.riding].every(Number.isFinite))
        throw Error(g.error||'Invalid character, speed, visibility or render state')
      if(document.querySelector('dialog[open]'))throw Error('Unexpected menu during run')
      const state=status(g),changed=phase!==state
      if(changed){phase=state;changes.push(snapshot(g))}
      totals.minY=Math.min(g.y,totals.minY)
      totals.maxY=Math.max(g.y,totals.maxY)
      if(!last){
        first=snapshot(g)
        if(done(g))throw Error('Route did not start')
        progress=now
      }else{
        const dt=now-lastTime,s=g.time-last.time,service=g.clock-last.clock
        if(s<0||service<0)throw Error('Non-monotonic game clock')
        const sameSpace=!!g.rail===!!last.rail&&g.rail?.id===last.rail?.id
        const d=sameSpace?Math.hypot(g.x-last.x,g.y-last.y,g.z-last.z):0
        // Do not count station-coordinate resets as movement, or count a
        // service skip as time spent in the browser.
        const jumped=Math.max(0,s-Math.min(.08,dt/1000))
        totals.active+=dt
        totals.frames++
        totals.sim+=s
        totals.clock+=service
        totals.peak=Math.max(totals.peak,dt)
        if(jumped>.1){totals.jumps+=jumped;jumps.push({seconds:jumped,...snapshot(g)})}
        if(d>.0001&&d<3){
          motion+=d
          totals.distance+=d
          totals.moved++
        }
        if(changed||d>.0001||g.market?.seconds!==last.market?.seconds)progress=now
        const waiting=g.phase==='queue'||g.sail?.step==='wait'||g.tram?.step==='wait'
        if(now-progress>(waiting?420000:60000))throw Error('No progress in '+state)
        const ticks=Math.round(dt*100)
        times.set(ticks,(times.get(ticks)??0)+1)
        frames++;span+=dt;peak=Math.max(peak,dt)
        if(dt>50){
          totals.slow++
          if(dt>100)totals.over100++
          slow.push({ms:Math.round(totals.active),dt:ticks/100,lap,phase:g.phase,detail:state,
            clock:g.clock,x:g.x,y:g.y,z:g.z,calls:g.calls,heap:performance.memory?.usedJSHeapSize,gc})
        }
        gc=false
        if(totals.active>=next){
          secondsLog.push({span,frames,peak,motion,...snapshot(g)})
          frames=0;span=0;peak=0;motion=0;next+=1000
        }
      }
      lastTime=now;last=g
      if(done(g))armed=false
      else requestAnimationFrame(frame)
    }catch(e){failure=e.message;armed=false}
  }
  window.startLap=()=>{
    if(armed)throw Error('Previous trip still active')
    lap++;armed=true;last=undefined;first=undefined;phase=''
    requestAnimationFrame(frame)
  }
  window.collect=()=>{gc=true}
  window.take=()=>({armed,failure,lap,first,totals,last:snapshot(),at:performance.now(),
    changes:changes.splice(0),secondsLog:secondsLog.splice(0),slow:slow.splice(0),jumps:jumps.splice(0)})
  window.intervals=()=>[...times].sort(([a],[b])=>a-b)
  return {gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),width:canvas.width,height:canvas.height}
}

function median(a){return a.map(m=>m.after).sort((a,b)=>a-b)[Math.floor(a.length/2)]}
function metrics(t,intervals){
  function percentile(p){
    let left=t.frames*p
    for(const [tick,n] of intervals)if((left-=n)<=0)return tick/100
  }
  const memory=report.memory
  return {...t,fps:t.frames*1000/t.active,p50:percentile(.50),p95:percentile(.95),p99:percentile(.99),
    postGcGrowth:memory.length>=6?median(memory.slice(-3))-median(memory.slice(0,3)):null}
}

const server=await preview({preview:{host:'127.0.0.1',port:4291+scenario.period}})
let browser,page
try{
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-precise-memory-info']})
  report.browser=browser.version()
  page=await browser.newPage({viewport})
  const cdp=await page.context().newCDPSession(page)
  page.on('console',msg=>{if(msg.type()==='error')report.errors.push(msg.text().slice(0,400))})
  page.on('pageerror',e=>report.errors.push(e.message))
  page.on('requestfailed',r=>report.errors.push(new URL(r.url()).pathname))
  page.on('crash',()=>report.errors.push('Chrome tab crashed'))
  const cold=performance.now()
  await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('canvas[data-walk]',{timeout:60000})
  report.loadMs=performance.now()-cold
  report.assets=await page.locator('script[src]').evaluateAll(s=>s.map(el=>new URL(el.src).pathname))
  await page.click('#pause')
  for(let i=0;i<scenario.day;i++)await page.click('#date')
  if(scenario.rain)await page.click('#rain')
  await page.click('#resume')
  report.renderer=await page.evaluate(monitor)
  const start=performance.now()
  let lap,collectAt=Math.min(20000,seconds*250),lastWrite=0,startAt=0
  while(true){
    if(!lap){
      const title=await startTrip(page,report.laps.length?-1:scenario.period)
      lap={title,startedMs:performance.now()-start}
      report.laps.push(lap)
      await page.evaluate(()=>window.startLap())
    }
    await page.waitForTimeout( Math.min(920,seconds*200) )
    const row=await page.evaluate(()=>window.take())
    for(const key of ['secondsLog','changes','slow','jumps'])report[key].push(...row[key])
    const {first,totals,last}=row
    report.last=last;report.totals=totals
    assert(!row.failure,row.failure)
    assert.deepEqual(report.errors,[])
    if(first&&!lap.first){
      lap.first=first
      if(report.laps.length===1){
        assert.equal(first.day,scenario.day)
        assert.equal(first.rain,scenario.rain)
        assert(Math.abs(first.hour-scenario.hour)<.08,'Unexpected departure hour')
      }
    }
    const wall=performance.now()-start
    if(totals.active>startAt){startAt=totals.active;report.heartbeat=wall}
    assert(wall-(report.heartbeat??0)<20000,'No new rendered frames')
    if(!row.armed){lap.arrival=last;lap=null}
    if(totals.active>=collectAt){
      const before=await cdp.send('Runtime.getHeapUsage')
      await page.evaluate(()=>window.collect())
      await cdp.send('HeapProfiler.collectGarbage')
      const after=await cdp.send('Runtime.getHeapUsage')
      report.memory.push({ms:totals.active,before:before.usedSize,after:after.usedSize,
        buffers:after.backingStorageSize,gpu:last.gpu})
      collectAt+=90000
    }
    if(totals.active-lastWrite>30000||!lastWrite||!lap){
      console.log(name,'elapsed',Math.floor(totals.active/1000),'lap',row.lap,last.phase,last.rail?.id??last.line,last.remaining)
      await write('progress')
      lastWrite=totals.active
    }
    if(totals.active>=seconds*1000){
      report.wallMs=wall
      report.metrics=metrics(totals,await page.evaluate(()=>window.intervals()))
      break
    }
  }
  const m=report.metrics
  assert(m.frames&&m.sim>0&&m.moved&&m.distance>0,'No visible progress')
  assert(!m.hidden&&!m.lost&&!m.blank)
  assert.equal(report.slow.length,m.slow)
  if(seconds>=1800){
    assert(report.secondsLog.length>=1800&&report.memory.length>=20)
    assert(report.changes.length>=10&&m.distance>100,'No sustained progress')
    assert(m.postGcGrowth<40*1024*1024,'Post-GC median heap grew by over 40 MiB')
  }
  await write('result')
  console.log(name,'passed',m)
}catch(error){
  report.failure=error.message
  await write('failure')
  throw error
}finally{
  await browser?.close()
  await server.close()
}
