import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { gap, tour, eastTst } from '../src/transit.ts'
import { manley } from '../src/harbourLayout.ts'
import { westStop } from '../src/westLayout.ts'

const long=process.env.SOAK==='1'
const out='../.local/'+(long?'ten-minute':'interchange')
await mkdir(out,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4199}})
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[], shots=[], restored=[], samples=[]
try {
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,280))})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('requestfailed',r=>errors.push(new URL(r.url()).pathname))
  await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
  await page.waitForSelector('[data-walk]',{timeout:20000})
  const read=()=>page.locator('canvas').evaluate(c=>JSON.parse(c.dataset.walk))
  const until=expr=>page.waitForFunction('(()=>{const {p,x,y,z,time,phase,h2,rail,destination,trips,rides,itinerary,clock,diverted}=JSON.parse(document.querySelector("canvas").dataset.walk);return '+expr+'})()',null,{timeout:long?260000:85000})
  const shot=async(name,expr)=>{
    if(expr)await until(expr)
    const {phase,time,x,y,z,crowd,diverted,diners,rail,yaw,h2,calls}=await read()
    const state=rail?rail.id+' '+rail.phase:phase
    shots.push({name,state,time,x,y,z,crowd,diverted,diners,yaw,calls,h2:h2.index})
    console.log(name,state,time.toFixed(1),x.toFixed(1),z.toFixed(1))
    await page.screenshot({path:out+'/'+name+'.png'})
  }
  const save=async label=>{
    await page.click('#pause')
    await page.waitForTimeout(90)
    const key=g=>({clock:g.clock,time:g.time,x:g.x,y:g.y,z:g.z,seat:g.seat,pass:g.pass,
      phase:g.phase,rail:g.rail,h2:g.h2,waiting:g.waiting,crowd:g.crowd,itinerary:g.itinerary})
    const then=key(await read())
    await page.click('#save')
    await page.click('#resume')
    await page.waitForTimeout(275)
    await page.click('#pause')
    assert((await read()).clock>then.clock)
    await page.click('#load')
    await page.waitForTimeout(220)
    assert.deepEqual(key(await read()),then)
    restored.push({label,phase:then.rail?.phase||then.phase,time:then.time})
    await page.click('#resume')
  }
  await page.click('#tours')
  await page.selectOption('#boardAt',String(tour.stops.indexOf(westStop)))
  await page.selectOption('#segment',String(tour.stops.indexOf(eastTst)))
  await page.selectOption('#after','round')
  await page.click('#start')
  await until('phase==="queue"')
  if(!long){await page.click('#pace');await page.click('#pace')}
  const started=Date.now(), initial=await read()
  await page.evaluate(()=>{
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
          time:g.time,pass:g.pass,seat:g.seat,phase:g.phase,rail:g.rail?.phase,queue:g.waiting,
          crowd:g.crowd,diverted:g.diverted,heap:performance.memory?.usedJSHeapSize,calls:g.calls}))
        at=now;pauses=0;frames=0;peak=0
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
  page.on('console',m=>{if(m.text().startsWith('HKCHECK:'))samples.push(JSON.parse(m.text().slice(8)))})
  await shot('west')
  await shot('leaving','phase==="seated" && diverted>0')
  if(long) await save('upper')
  await shot('museum','phase==="seated" && z>545')
  await shot('roundabout','phase==="seated" && x<-241 && z>522')
  await shot('austin','phase==="seated" && z<386')
  await shot('tunnel','phase==="seated" && z<164')
  await shot('canton','phase==="seated" && x>-149 && z<4')
  await shot('arrival','trips===1 && x>220 && phase==="approach"')
  if(long) await save('after alighting')
  await shot('middle','y<0 && x<202')
  await shot('unpaid','y<0 && x<161')
  await shot('hall','rail?.phase==="hall"')
  if(long) await save('unpaid hall')
  await shot('gates','rail?.phase==="gateIn"')
  await shot('platform','rail?.phase==="waiting"')
  await shot('train','rail?.phase==="seated" && rail.elapsed>2')
  await shot('jordan','rides===1 && !rail && z<-196')
  await page.click('#pause')
  await page.click('#dusk')
  await page.click('#resume')
  await shot('dinner','z<-220 && !rail')
  await shot('southbound','rail?.phase==="seated" && rides===1')
  await shot('a1','rides===2 && !rail && x<80')
  await until('rides===2 && !rail && phase==="foot" && !itinerary.length')
  await shot('home')
  const home=await read()
  assert(gap(home,manley)<.05)
  assert.equal(home.trips,1)
  assert.equal(home.rides,2)
  assert.equal(home.error,'')
  assert.deepEqual(errors,[])
  if(long) {
    await until('clock>='+ (initial.clock+600))
    assert(samples.length>560)
    assert(samples.some(s=>s.diverted>0))
    for(const s of samples)assert(s.seat===0 && s.pass===initial.pass && s.queue>=0 && s.crowd>=0)
    assert.equal(restored.length,3)
  }
  const result={browser:browser.version(),elapsed:(Date.now()-started)/1000,city:(await read()).clock-initial.clock,
    shots,restored,errors,samples}
  assert.deepEqual(errors,[])
  await writeFile(out+'/result.json',JSON.stringify(result,null,2)+'\n')
  console.log('Passed',result.elapsed,result.city,samples.length)
}finally {
  await browser.close()
  await server.close()
}
