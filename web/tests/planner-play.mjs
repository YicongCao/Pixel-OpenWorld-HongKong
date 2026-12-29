// Functional replay through the production controls. The 6x clock and
// stepped frames here are independent of planner-soak's native 1x runs.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {recommended} from '../src/dayPlanner.ts'
import {ports} from '../src/harbourLayout.ts'
import {distance} from '../src/network.ts'

const dir='../.local/planner-play'
await mkdir(dir,{recursive:true})
const server=await preview({preview:{port:4298,host:'127.0.0.1'}})
const browser=await chromium.launch({headless:true,channel:'chrome'})
const errors=[],journal=[],layouts=[]
try{
  const page=await browser.newPage({viewport:{width:1152,height:648}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  await page.addInitScript(()=>{
    const pending=[]
    window.requestAnimationFrame=fn=>pending.push(fn)
    let now=0
    window.tick=()=>{
      if(!now)now=performance.now()
      now+=1000/15
      for(const f of pending.splice(0))f(now)
      const g=JSON.parse(document.querySelector('canvas').dataset.walk)
      if(!g.calls||!g.heroTracked||g.error)throw Error(JSON.stringify([g.phase,g.error,g.p]))
      return g
    }
  })
  const ready=()=>page.waitForFunction(()=>document.querySelector('canvas[data-walk]'),null,{polling:100})
  await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
  await ready()
  const click=id=>page.evaluate(key=>{
    const b=document.getElementById(key)
    if(!b.getClientRects().length||b.disabled)throw Error('Unavailable: '+key)
    b.click()
  },id)
  const select=(id,value)=>page.evaluate(([key,v])=>{
    const o=document.getElementById(key)
    o.value=v
    if(o.value!==v)throw Error(key+' missing '+v)
    o.dispatchEvent(new Event('change'))
  },[id,value])
  const snap=name=>page.screenshot({path:dir+'/'+name+'.png'})
  const step=()=>page.evaluate(()=>window.tick())
  const record=(event,g)=>journal.push({event,time:g.time,phase:g.phase,p:g.p,rides:g.rides,trips:g.trips,
    voyages:g.voyages,tramTrips:g.tramTrips,visited:g.plan?.visited,remaining:g.plan?.remaining,paused:g.plan?.paused})
  async function seek(key){
    for(let batch=0;batch<420;batch++){
      const result=await page.evaluate(k=>{
        for(let i=0;i<40;i++){
          const g=window.tick()
          if(k==='west'&&g.p.y>11||k==='upper'&&g.phase==='seated'&&g.line==='h2'||
            k==='ashore'&&g.plan?.paused||k==='sail'&&g.sail?.step==='seat'&&g.clock-g.sail.call>136||
            k==='central'&&g.voyages&&g.plan.visited.length===3&&g.phase==='approach'||
            k==='tram'&&g.tram?.step==='seat'||k==='done'&&g.plan?.paused&&!g.plan.remaining.length)return g
          if(g.plan?.paused)throw Error('Unexpected pause at '+g.destination)
        }
      },key)
      if(result){record(key,result);return result}
    }
    throw Error('Unreached '+key)
  }
  const fast=async()=>{
    for(let n=0;n<4;n++){
      const g=await step()
      if(g.speed===6)return
      await click('pace')
    }
    throw Error('Pace unavailable')
  }
  const reload=async()=>{
    await click('pause')
    const g=await step()
    await click('save')
    await page.reload({waitUntil:'networkidle'})
    await ready()
    await click('pause')
    await click('load')
    const h=await step()
    assert.deepEqual(h.p,g.p)
    assert.deepEqual(h.plan,g.plan)
    assert.deepEqual(h.itinerary,g.itinerary)
    assert.equal(h.clock,g.clock)
    record('reload',h)
    await click('resume')
  }
  await step()
  await click('tours')
  await click('tailor')
  await select('dayWhen','3')
  assert.equal(await page.locator('#dayStops select').count(),5)
  for(const [width,height] of [[390,844],[768,358],[1152,648]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(85)
    await step()
    const size=await page.evaluate(()=>{
      const m=document.getElementById('planner')
      return {width:m.clientWidth,scrollWidth:m.scrollWidth,height:m.clientHeight,scrollHeight:m.scrollHeight}
    })
    assert(size.scrollWidth<=size.width+1)
    layouts.push({width,height,size})
    await snap('plan-'+width)
  }
  await click('dayAdd')
  assert.equal(await page.locator('#dayStops select').count(),6)
  await page.evaluate(()=>document.querySelector('#dayStops li:last-child button:last-child').click())
  await select('dayWay','rain')
  await snap('rain')
  await select('dayWay','deck')
  const summary=await page.locator('#daySummary').textContent()
  assert(summary.includes('H2 → 天星小輪 → 港鐵 → 電車 → 港鐵'))
  await page.evaluate(()=>document.querySelector('#dayDetails summary').click())
  await page.evaluate(()=>document.getElementById('dayGo').scrollIntoView({block:'nearest'}))
  await snap('transfers')
  await click('dayGo')
  await fast()
  await seek('west')
  await snap('west')
  const bus=await seek('upper')
  assert.equal(bus.seat,0)
  await snap('open')
  await click('dayFree')
  const first=await seek('ashore')
  assert.equal(first.trips,1)
  assert.deepEqual(first.plan.visited,recommended.slice(0,1))
  await snap('east')
  await page.keyboard.down('ArrowRight')
  for(let i=0;i<7;i++)await step()
  await page.keyboard.up('ArrowRight')
  const moved=await step()
  assert(distance(moved.p,first.p)>.2)
  await reload()
  for(const name of ['east','central']){
    if(name==='central'){
      await seek('sail')
      await snap('sea')
      const at=await seek('central')
      await click('dayFree')
      const next=await step()
      assert(next.plan.paused&&next.phase==='foot')
      assert(distance(at.p,next.p)<.01)
      assert.deepEqual(next.plan.visited,recommended.slice(0,3))
      record('left',next)
    }
    const before=await step()
    await click('tours')
    await click('resumeDay')
    await snap('continue-'+name)
    await click('dayGo')
    await click('pause')
    const after=await step()
    await click('resume')
    assert(distance(before.p,after.p)<.01)
    assert(!after.plan.paused)
    assert.deepEqual(before.plan.visited,after.plan.visited)
    await fast()
  }
  await seek('tram')
  await snap('tram')
  const end=await seek('done')
  assert(distance(end.p,ports.get('文利大廈'))<.01)
  assert.deepEqual(end.plan.visited,recommended)
  assert.deepEqual([end.trips,end.voyages,end.rides,end.tramTrips],[1,1,2,1])
  assert.deepEqual(errors,[])
  await snap('home')
  await writeFile(dir+'/run.json',JSON.stringify({summary,layouts,journal,errors},null,2)+'\n')
  console.log(summary,layouts.length+' layouts, '+journal.length+' events',end.plan.visited)
}finally{
  await browser.close()
  await server.close()
}
