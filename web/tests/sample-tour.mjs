import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

export async function sampleTour(name,test,{port=4201,viewport={width:1280,height:720}}={}) {
  const out='../.local/'+name
  await mkdir(out,{recursive:true})
  const server=await preview({preview:{host:'127.0.0.1',port}})
  const browser=await chromium.launch({channel:'chrome',headless:true})
  const errors=[], shots=[], samples=[]
  try {
    const page=await browser.newPage({viewport})
    page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,280))})
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    page.on('requestfailed',r=>errors.push(new URL(r.url()).pathname))
    await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
    await page.waitForSelector('[data-walk]',{timeout:20000})
    const read=()=>page.locator('canvas').evaluate(c=>JSON.parse(c.dataset.walk))
    const until=expr=>page.waitForFunction('(()=>{const {p,x,y,z,time,phase,h2,a21,r8a,r8b,lens,line,rail,destination,trips,rides,itinerary,clock,diverted,shop,seat,speed,tunnel,day,rain,islandCrowd,exhibition}=JSON.parse(document.querySelector("canvas").dataset.walk);return '+expr+'})()',null,{timeout:125000})
    const shot=async(name,expr)=>{
      if(expr)await until(expr)
      const {phase,time,x,y,z,crowd,diverted,diners,rail,yaw,h2,line,a21,r8a,r8b,lens,calls,shop,seat,weatherSince,hour,tunnel,day,islandCrowd,exhibition}=await read()
      const state=rail?rail.id+' '+rail.phase:phase
      shots.push({name,state,time,x,y,z,crowd,diverted,diners,yaw,calls,h2:h2.index,line,lens,s:line==="a21"?a21.s:line==="r8a"?r8a.s:line==="r8b"?r8b.s:undefined,shop,seat,weatherSince,hour,tunnel,day,islandCrowd,exhibition})
      console.log(name,state,time.toFixed(1),x.toFixed(1),z.toFixed(1))
      await page.screenshot({path:out+'/'+name+'.png'})
    }
    const started=Date.now(), initial=await read()
    const resumeSampling=()=>page.evaluate(()=>{
      let last=performance.now(),at=last,pauses=0,frames=0,peak=0
      const canvas=document.querySelector('canvas')
      function frame(now){
        const dt=now-last
        last=now
        frames++
        if(dt>100)pauses++
        peak=Math.max(dt,peak)
        if(now-at>=1000){
          const g=JSON.parse(canvas.dataset.walk)
          console.debug('HKCHECK:'+JSON.stringify({ms:now-at,frames,pauses,peak,clock:g.clock,
            time:g.time,pass:g.pass,line:g.line,tracked:g.heroTracked,lens:g.lens,s:g[g.line]?.s,seat:g.seat,phase:g.phase,rail:g.rail?.phase,queue:g.waiting,
            tunnel:g.tunnel,islandCrowd:g.islandCrowd,exhibition:g.exhibition,
            crowd:g.crowd,diverted:g.diverted,heap:performance.memory?.usedJSHeapSize,calls:g.calls}))
          at=now;pauses=0;frames=0;peak=0
        }
        requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
    await resumeSampling()
    page.on('console',m=>{if(m.text().startsWith('HKCHECK:'))samples.push(JSON.parse(m.text().slice(8)))})
    const begin=async i=>{
      await page.click('#tours')
      await page.click('#combo')
      await page.selectOption('#preset',String(i))
      await page.click('#start')
      await until('phase==="approach"')
      await page.click('#pace')
      await page.click('#pace')
      await until('speed===6')
    }
    try {
      await test({page,shot,begin,until,read,initial,samples,shots,out,resumeSampling})
    }catch(e){
      await page.screenshot({path:out+'/failure.png'})
      const {x,y,z,error,phase,rail,itinerary}=await read()
      console.error({x,y,z,error,phase,rail:rail?.phase,itinerary,errors:errors.slice(-3)})
      throw e
    }
    const last=await read()
    assert.deepEqual(errors,[])
    for (const [i,s] of samples.entries()) {
      assert(s.queue>=0 && s.crowd>=0 && (i===0 || s.clock>=samples[i-1].clock))
    }
    const result={browser:browser.version(),elapsed:(Date.now()-started)/1000,city:last.time-initial.time,
      shots,errors,samples}
    await writeFile(out+'/result.json',JSON.stringify(result,null,2)+'\n')
    console.log('Passed',result.elapsed,result.city,samples.length)
  }finally{
    await browser.close()
    await server.close()
  }
}
