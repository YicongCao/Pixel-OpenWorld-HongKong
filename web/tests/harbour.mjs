import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { tour, xiqu, eastTst, gap } from '../src/transit.ts'
import { a1 } from '../src/harbourLayout.ts'

const out = '../.local/three-harbour'
await mkdir(out,{recursive:true})
const server = await preview({preview:{host:'127.0.0.1',port:4198}})
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[], checks=[]
try {
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,200))})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
  await page.waitForSelector('[data-walk]')
  const read=()=>page.locator('canvas').evaluate(c=>JSON.parse(c.dataset.walk))
  const capture=async(name,expr)=>{
    if(expr)await page.waitForFunction('(()=>{const {p,x,y,z,phase,h2,destination,trips,itinerary}=JSON.parse(document.querySelector("canvas").dataset.walk);return '+expr+'})()',undefined,{timeout:105000})
    const {x,y,z,phase,time,destination,waiting,dusk,arrivals,seated,calls,h2}=await read()
    console.log(name,phase,x.toFixed(1),y.toFixed(1),z.toFixed(1))
    checks.push({name,x,y,z,phase,time,destination,waiting,dusk,arrivals,seated,calls,h2:h2.index})
    await page.screenshot({path:out+'/'+name+'.png'})
  }
  await page.click('#tours')
  await page.selectOption('#boardAt',String(tour.stops.indexOf(xiqu)))
  await page.selectOption('#segment',String(tour.stops.indexOf(eastTst)))
  await page.selectOption('#after','harbour')
  await capture('route')
  await page.click('#start')
  for(let n=0;n<2;n++) await page.click('#pace')
  await capture('upper','phase==="seated" && x>-105')
  await capture('peking','phase==="seated" && h2.parked && h2.x>145')
  await capture('turn','phase==="seated" && h2.x>=216 && z>0')
  await capture('hotel','phase==="seated" && z<-35')
  await capture('salisbury','phase==="seated" && z<-111')
  await capture('east','phase==="seated" && z<-200')
  await capture('station','phase==="approach" && z>-215')
  await capture('ramp','phase==="ramp" && y<-.9')
  await capture('tunnel','phase==="approach" && y<-4 && x>240')
  await capture('lift','phase==="lift"')
  await capture('sea','x>288 && z>-184')
  await page.click('#pause')
  await page.click('#dusk')
  await page.click('#resume')
  await capture('art','x<260 && z>-133')
  await capture('culture','z>-63')
  await capture('pier','z>43 && x>255')
  await capture('across','x<218')
  await capture('west','x<100')
  await capture('market','x<66 && z<-51')
  await capture('a1','phase==="foot" && z<-138')
  assert(gap(await read(),a1)<.01)
  assert.deepEqual(errors,[])
  await writeFile(out+'/result.json',JSON.stringify({checks,errors},null,2)+'\n')
}finally{
  await browser.close()
  await server.close()
}
