// Node 24, from web/. Arguments: airport or route index, start hours, Vite
// build, report folder, speed, port. Every frame uses the runtime's own loop.
import assert from 'node:assert/strict'
import { mkdir,writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { advance,lines,newGame } from '../src/journey.ts'
import { encode,slot } from '../src/save.ts'
import { setHour } from '../src/day.ts'
import { busLeg,onwardBus,routes } from '../src/packages.ts'
import { meetB } from '../src/airportLayout.ts'
import { distance } from '../src/network.ts'

const [id='airport',times='14,23.95',dist='dist',out='../.local/air-lake-run',rate='6',port='5254']=process.argv.slice(2)
const route=id==='airport'?{
  title:'T1 → A21 → R8 → 迪欣湖',start:meetB,
  steps:['T1 抵港大堂','機場巴士總站',busLeg('a21',lines.a21.stops[0],lines.a21.stops[2]),
    ...onwardBus.lake.slice(0,-1),'迪欣路林蔭徑','迪欣湖']
}:routes[Number(id)]
const hours=times.split(',').map(Number)
assert(route&&[1,3,6].includes(+rate)&&hours.every(h=>h>=0&&h<24))
await mkdir(out,{recursive:true})
const server=await preview({build:{outDir:dist},preview:{host:'127.0.0.1',port:+port,strictPort:true}})
const browser=await chromium.launch({channel:'chrome',headless:true})
const page=await browser.newPage({viewport:{width:1152,height:648}})
const cdp=await page.context().newCDPSession(page)
const errors=[],runs=[],samples=[]
const report={route:route.title,hours,rate,frameMs:75,browser:browser.version(),errors,runs,samples}
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
page.on('requestfailed',r=>errors.push(new URL(r.url()).pathname))
const record=async name=>writeFile(out+'/'+name+'.json',JSON.stringify(report)+'\n')
try{
  // Fixed presentation clock for reproducibility. The page still calls
  // advance(), render(), the HUD and sound on every frame. No FPS claim.
  await page.addInitScript(()=>{
    const pending=[]
    let stamp
    window.requestAnimationFrame=f=>pending.push(f)
    window.step=()=>{
      stamp??=performance.now()
      stamp+=75
      for(const f of pending.splice(0))f(stamp)
    }
  })
  await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
  await page.waitForFunction(()=>document.querySelector('canvas[data-walk]'),null,{polling:100,timeout:60000})
  for(const [index,h] of hours.entries()){
    const g=newGame()
    Object.assign(g.p,route.start)
    setHour(g,h)
    g.itinerary=[...route.steps]
    g.rain=h>19
    g.speed=+rate
    const run={index,h,frames:0,calls:0,reloads:[],lines:[]}
    runs.push(run)
    await page.evaluate(([key,data])=>{
      const click=id=>document.getElementById(id).click()
      click('pause');localStorage.setItem(key,data);click('load')
      if(!document.getElementById('memory').textContent.includes('已讀取'))throw Error('initial load')
      window.step();click('resume')
      const canvas=document.querySelector('canvas')
      const read=()=>JSON.parse(canvas.dataset.walk)
      const seen=new Set(),lines=new Set()
      let frames=0,calls=0,last=read().clock
      window.batch=()=>{
        let p
        for(let i=0;i<40;i++){
          window.step()
          p=read();frames++
          if(p.error||!p.heroTracked||!p.calls||p.clock<last)throw Error(JSON.stringify([p.phase,p.error,p.clock,p.x,p.z]))
          calls=Math.max(calls,p.calls)
          last=p.clock
          if(p.phase==='seated')lines.add(p.line)
          const end=p.phase==='foot'&&!p.itinerary.length
          const mark=p.rail?null:p.phase==='seated'?p.line:
            p.line==='h4'&&p.phase==='ramp'&&p.x>3000&&p.y<0?'ascent':
            p.line==='h3'&&p.phase==='crossing'&&p.x>3000?'crossing':
            p.line==='h3'&&p.phase==='ramp'&&p.x>3000&&p.y< -3?'descent':
            p.line==='h3'&&p.trips===1&&p.phase==='approach'&&p.y< -5.7?'shore':
            p.line==='a21'&&p.trips===1&&p.phase==='approach'&&p.y< -4?'underpass':
            p.phase==='ramp'&&p.trips===0?'ramp':p.phase==='approach'&&p.trips===2?'exit':null
          if(mark&&!seen.has(mark)){
            seen.add(mark)
            click('pause');click('save');click('load');window.step()
            const q=read()
            if(!document.getElementById('memory').textContent.includes('已讀取')||q.phase!==p.phase||q.clock!==p.clock||
              q.x!==p.x||q.y!==p.y||q.z!==p.z)throw Error('save/load drift '+mark)
            click('resume')
          }
          if(end)break
        }
        const {x,y,z,day,hour,time,trips,rides,gpu,phase,line,destination,itinerary}=p
        return {x,y,z,day,hour,time,trips,rides,gpu,phase,line,frames,calls,destination,
          reloads:[...seen],lines:[...lines],end:phase==='foot'&&!itinerary.length}
      }
    },[slot,encode(g)])
    // Compare actual render checkpoints with a separately simulated result.
    for(let j=0;j<140000&&(g.itinerary.length||g.phase!=='foot');j++)advance(g,.05)
    assert(!g.error&&g.phase==='foot'&&!g.itinerary.length)
    do {
      Object.assign(run,await page.evaluate(()=>window.batch()))
      assert(run.frames<95000,'route did not finish')
      if(run.end||run.frames%320===40){
        await cdp.send('HeapProfiler.collectGarbage')
        const m=await cdp.send('Runtime.getHeapUsage')
        const sample={...run,heap:m.usedSize,buffers:m.backingStorageSize}
        samples.push(sample)
        console.log(index,run.frames,run.phase,run.line,run.hour.toFixed(3),Math.round(sample.heap/1048576),run.gpu)
        await record('progress')
      }
    }while(!run.end)
    assert.equal(run.trips,g.trips)
    assert.equal(run.rides,g.rides)
    assert.equal(run.day,g.day)
    assert(distance(run,g.p)<.02)
    if(id==='airport'){
      assert.deepEqual(run.lines,['a21','r8b'])
      assert.deepEqual(run.reloads,['ramp','a21','underpass','r8b','exit'])
    }
  }
  const warm=samples.filter(s=>s.end)
  if(warm.length>1){
    const first=warm[0],last=warm.at(-1)
    report.delta={heap:last.heap-first.heap,buffers:last.buffers-first.buffers,
      textures:last.gpu.textures-first.gpu.textures,geometries:last.gpu.geometries-first.gpu.geometries}
    assert(report.delta.heap<40*1024*1024&&report.delta.buffers<40*1024*1024)
  }
  assert.deepEqual(errors,[])
  await record('result')
  console.log('OK',report.delta)
}catch(e){
  await record('failure')
  await page.screenshot({path:out+'/failure.png'})
  throw e
}finally{
  await browser.close()
  await server.close()
}
