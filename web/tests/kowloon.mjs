import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { gap } from '../src/transit.ts'
import { manley } from '../src/harbourLayout.ts'


const out='../.local/kowloon'
await mkdir(out,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4201}})
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[], shots=[], samples=[]
try {
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,280))})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('requestfailed',r=>errors.push(new URL(r.url()).pathname))
  await page.goto(server.resolvedUrls.local[0]+'?inspect',{waitUntil:'networkidle'})
  await page.waitForSelector('[data-walk]',{timeout:20000})
  const read=()=>page.locator('canvas').evaluate(c=>JSON.parse(c.dataset.walk))
  const until=expr=>page.waitForFunction('(()=>{const {p,x,y,z,time,phase,h2,rail,destination,trips,rides,itinerary,clock,diverted,shop,seat,speed}=JSON.parse(document.querySelector("canvas").dataset.walk);return '+expr+'})()',null,{timeout:125000})
  const shot=async(name,expr)=>{
    if(expr)await until(expr)
    const {phase,time,x,y,z,crowd,diverted,diners,rail,yaw,h2,calls,shop,seat,weatherSince,hour}=await read()
    const state=rail?rail.id+' '+rail.phase:phase
    shots.push({name,state,time,x,y,z,crowd,diverted,diners,yaw,calls,h2:h2.index,shop,seat,weatherSince,hour})
    console.log(name,state,time.toFixed(1),x.toFixed(1),z.toFixed(1))
    await page.screenshot({path:out+'/'+name+'.png'})
  }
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
  await begin(0)
  await shot('tsuen-wan','rail?.phase==="seated" && rail.to==="MOK"')
  await shot('mong-kok','!rail && x<-890 && phase==="approach"')
  await shot('grand-plaza','phase==="seated" && seat===0')
  await shot('flyover','phase==="seated" && y>8')
  await shot('icc','phase==="seated" && x<-272 && z>350')
  await shot('west','phase==="seated" && z>485')
  await shot('haiphong','phase==="seated" && x>50 && z>0 && z<6')
  await shot('middle-road','phase==="approach" && x<200 && y<0')
  await shot('home','!rail && phase==="foot" && !itinerary.length')
  const first=await read()
  assert.equal(first.error,'')
  assert.equal(first.rides,1)
  assert.equal(first.trips,1)
  assert(gap(first,manley)<.05)
  assert.equal(first.shop.worker,initial.shop.worker)
  assert.equal(first.shop.porter,initial.shop.porter)
  assert(first.shop.received>initial.shop.received)
  assert(Math.abs(first.shop.elapsed-first.time)<.001)
  await page.click('#pause')
  await page.click('#dusk')
  await page.click('#rain')
  await page.click('#resume')
  await begin(1)
  await shot('evening','phase==="approach" && z<-54 && !rail && rides===1')
  await shot('return','rail?.from==="MOK" && rail.phase==="seated"')
  await shot('foot-transfer','!rail && rides===3 && y<0 && x>167')
  await shot('tuen-ma','rail?.from==="ETS" && rail.phase==="seated"')
  await shot('austin-f','!rail && rides===4 && y<0')
  await shot('ramp','phase==="ramp" && x<-177')
  await shot('shops','!rail && phase==="foot" && !itinerary.length')
  const last=await read()
  assert(gap(last,manley)<.05 && last.rain && last.rainAmount===1)
  assert.equal(last.trips,1)
  assert.equal(last.rides,4)
  assert.equal(last.error,'')
  assert(Math.abs(last.shop.elapsed-last.time)<.001)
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
