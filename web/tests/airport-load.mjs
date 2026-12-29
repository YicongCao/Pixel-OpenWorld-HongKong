import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {newGame,advance} from '../src/journey.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'
import {encode,slot} from '../src/save.ts'

// Recreate the cold approach from the T1 ramp in an unused browser
// context. Compare the ramp, visible platform, queue and first road cells
// separately, at 1x. Time may jump when the itinerary skips a wait.
const game=newGame()
game.day=5
game.seat=2
const n=routes.findIndex(r=>r.title==='機場 → 迪士尼 → 西九')
assert(beginRoute(game,n,routes[n].steps.length,0))
for(let i=0;i<20*400;i++)advance(game,.05)
assert(!game.error&&game.phase==='ramp'&&game.p.z>10430)
const server=await preview({preview:{host:'127.0.0.1',port:4277}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage({viewport:{width:1152,height:648}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('requestfailed',r=>errors.push(new URL(r.url()).pathname))
  await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
  await page.waitForSelector('[data-walk]')
  await page.click('#pause')
  await page.evaluate(([key,v])=>localStorage.setItem(key,v),[slot,encode(game)])
  await page.click('#load')
  await page.waitForTimeout(180)
  assert.match(await page.textContent('#memory'),/已讀取/)
  await page.click('#resume')
  const rows=await page.evaluate(()=>new Promise(resolve=>{
    const canvas=document.querySelector('canvas'),rows=[]
    const start=performance.now()
    let last=start
    function frame(t){
      const s=JSON.parse(canvas.dataset.walk)
      if(s.time>401)rows.push({ms:+(t-last).toFixed(2),phase:s.phase,t:+s.time.toFixed(2),x:+s.x.toFixed(1),
        z:+s.z.toFixed(1),calls:s.calls,geometry:s.gpu.geometries,track:s.heroTracked,error:s.error})
      last=t
      if(s.time>=700||t-start>90000)return resolve(rows)
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }))
  assert(rows.every(s=>s.calls&&s.track&&!s.error)&&rows.at(-1).phase==='seated')
  assert.deepEqual(errors,[])
  const phases=['ramp','approach','queue','boarding','seated']
  const stats=phases.map(phase=>{
    const group=rows.filter(s=>s.phase===phase)
    assert(group.length>10)
    return {phase,frames:group.length,peak:Math.max(...group.map(s=>s.ms)),slow:group.filter(s=>s.ms>100).length}
  })
  console.table(stats)
  await mkdir('../.local/airport-load',{recursive:true})
  await writeFile('../.local/airport-load/result.json',JSON.stringify({browser:browser.version(),stats,errors,rows})+'\n')
}finally{
  await browser.close()
  await server.close()
}
