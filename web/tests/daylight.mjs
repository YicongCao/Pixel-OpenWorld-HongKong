import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdir,writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir='../.local/solar'
const server=await preview({preview:{port:4280,host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1152,height:648}})
 const errors=[],report={browser:browser.version(),errors}
 page.setDefaultTimeout(12000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 const state=()=>page.evaluate(()=>JSON.parse(document.querySelector('canvas').dataset.walk))
 const ready=()=>page.waitForSelector('canvas[data-walk]')
 const click=id=>page.locator('#'+id).click()
 const mode=id=>page.locator('[data-rate="'+id+'"]').click()
 const clock=()=>page.locator('#clockValue').innerText()
 await mkdir(dir,{recursive:true})
 await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0')
 await ready()
 await page.keyboard.press('t')
 await mode('fixed')
 for(const [i,face] of ['06:15','12:00','18:15','00:00'].entries()){
   await page.locator('#dayMarks button').nth(i).click()
   assert.equal(await clock(),face)
 }
 await click('weather');await click('weekday')
 await page.locator('#hour').press('End')
 assert.equal(await clock(),'23:59')
 await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.walk).rainAmount===1)
 await page.screenshot({path:dir+'/clock.png'})
 const pre=await state()
 assert.equal(pre.timeMode,'fixed')
 assert(pre.light.night===1&&pre.rain&&pre.day===1)
 await page.keyboard.press('Escape')
 assert(await page.locator('#timePanel').isHidden())
 await click('pause');await click('save')
 const paused=await state()
 await page.waitForTimeout(250)
 assert.equal((await state()).time,paused.time)
 await page.reload()
 await ready()
 await click('pause');await click('load');await click('resume')
 const read=await state()
 for(const k of ['hour','timeMode','day','rain','rainAmount'])assert.equal(read[k],pre[k])
 await click('clock')
 for(const [w,h] of [[320,568],[390,844],[568,320],[1152,648]]){
   await page.setViewportSize({width:w,height:h})
   await page.waitForTimeout(200)
   const box=id=>page.locator('#'+id).boundingBox()
   const a=await box('tours'),b=await box('clock'),c=await box('timePanel')
   assert(a.x+a.width<=b.x&&c.x>=0&&c.y+c.height<=h,JSON.stringify({a,b,c}))
   if(w===320)await page.screenshot({path:dir+'/phone.png'})
 }
 await click('weather')
 await mode('lapse')
 await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.walk).timeMode==='lapse')
 const start=await state()
 await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.walk).day===2)
 if(process.argv.includes('--cycle')){
   const rows=[]
   for(let i=0;i<12;i++){
    await page.waitForTimeout(5050)
    const {time,hour,day,light,calls,gpu,error}=await state()
    assert(!error&&calls>0)
    rows.push({time,hour,day,light,calls,gpu})
   }
   assert(rows.at(-1).time-start.time>59.9&&rows.at(-1).day===3)
   assert(Math.abs(rows.at(-1).hour+24*(rows.at(-1).day-start.day)-start.hour-(rows.at(-1).time-start.time)/2.5)<.00001)
   report.cycle=rows
 }
 await mode('normal')
 await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.walk).timeMode==='normal')
 await page.keyboard.press('t')
 assert(await page.locator('#timePanel').isHidden())
 const g=await state()
 assert(g.hour<3&&g.timeMode==='normal'&&!g.rain,JSON.stringify([g.hour,g.timeMode,g.rain]))
 assert.deepEqual(errors,[])
 report.saved=pre.hour
 report.resumed=read.hour
 report.midnights=g.day-read.day
 await writeFile(dir+'/clock.json',JSON.stringify(report,null,2)+'\n')
 console.log('Daylight controls passed',report.midnights,'midnight crossings')
}finally{await browser.close();await server.close()}
