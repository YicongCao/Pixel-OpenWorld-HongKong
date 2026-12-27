import assert from 'node:assert/strict'
import {sampleTour} from './sample-tour.mjs'
import {manley} from '../src/harbourLayout.ts'
import {distance} from '../src/network.ts'
import {resortStops} from '../src/resortDriveService.ts'
import {walkable} from '../src/walk.ts'

const out=process.argv.includes('--out')
const direct=process.argv.includes('--direct')
const line=out?'r8a':'r8b'
const name=direct?'resort-direct':out?'resort-city':'resort-bus'
await sampleTour(name,async({page,begin,shot,read,until,samples,resumeSampling})=>{
  const on='line==="'+line+'"'
  const at=(name,s)=>shot(name,on+'&&phase==="seated"&&'+line+'.s>='+s)
  const zoom=async lens=>{
    await page.click('#zoom')
    await until('lens==="'+lens+'"')
  }
  const restore=async()=>{
    await page.click('#pause')
    const g=await read()
    await page.click('#save')
    await page.reload({waitUntil:'networkidle'})
    await page.click('#pause')
    await page.click('#load')
    assert.match(await page.innerText('#memory'),/已讀取/)
    await until('phase==="'+g.phase+'"')
    const q=await read()
    assert.deepEqual(g.p,q.p)
    assert.deepEqual(g.itinerary,q.itinerary)
    assert.equal(g.clock,q.clock)
    await resumeSampling()
    await page.click('#resume')
  }

  if(direct){
    await page.click('#tours')
    await page.click('#catalogue')
    await page.fill('#lookup','R8')
    await page.locator('#results button').first().click()
    const choice=page.locator('#results .openSection')
    assert.equal(await choice.count(),2)
    await choice.last().click()
    assert.equal(await page.inputValue('#lantau'),'r8b')
    for(const [width,height] of [[320,600],[560,360],[1152,648]]){
      await page.setViewportSize({width,height})
      for(const id of ['#services','#lantau','#seats']){
        assert(await page.locator(id).evaluate(e=>e.scrollWidth<=e.clientWidth+1))
      }
      assert.equal(await page.locator('#boardAt option').count(),2)
      assert.equal(await page.locator('#segment option').count(),2)
      if(width===320)await shot('choice-320')
    }
    await page.click('#start')
    await until('phase==="queue"')
    await page.click('#pace')
    await page.click('#pace')
  }else if(out){
    await begin(51)
    await shot('rail','rail?.id==="DIS"&&rail.phase==="leaving"')
    await shot('pti','!rail&&x< -1762&&z>5460')
  }else{
    await begin(50)
    await shot('t1','rail?.id==="AIR"&&rail.phase==="leaving"')
    await shot('airport','line==="a21"&&phase==="seated"')
    await shot('port','line==="a21"&&a21.index===1&&a21.parked')
    await shot('shore','line==="a21"&&a21.s>4080')
    await shot('interchange','line==="a21"&&phase==="leaving"')
    await shot('stairs','x< -2870&&phase==="ramp"&&y< -1.7')
    await shot('underpass','y< -4.15&&x> -2915&&x< -2898')
    await restore()
    await shot('west','x> -2890&&z>5470&&phase==="approach"&&y>.2')
  }
  await shot('boarding',on+'&&phase==="boarding"')
  await until(on+'&&phase==="seated"')
  const g=await read()
  assert.equal(g.seat,2)
  assert.equal(g.speed,6)
  await at('upstairs',out?26:6958)
  await zoom('eye')
  if(out){
    await at('garden',91)
    await at('fantasy',188)
    await at('bend',394)
  }else{
    await at('slip',7025)
    await at('split',7431)
    await at('viaduct',7800)
    await at('railway',7900)
    await at('magic',8188)
    await at('roundabout',8415)
  }
  await shot('lake',on+'&&'+line+'.index===1&&'+line+'.parked')
  await zoom('lower')
  await at('shoreline',out?589:8650)
  await zoom('follow')
  await at('chassis',out?740:8840)
  await zoom('shoulder')
  await zoom('eye')
  if(out){
    await at('power',952)
    await at('climb',1121)
    await at('flyover',1466)
    await restore()
    await at('motorway',1854)
  }else{
    await at('turn',9046)
    await at('arrival',9124)
  }
  await shot('leaving',on+'&&phase==="leaving"')
  if(direct){
    await shot('terminal','phase==="foot"')
    const end=await read()
    assert.equal(end.trips,1)
    assert(distance(end,resortStops[5])<8&&walkable(end.x,end.z,end.y))
  }else{
    if(out){
      await shot('connection','line==="a21"&&phase==="boarding"')
      await shot('bridge','line==="a21"&&a21.s>=7860')
      await shot('exit','line==="a21"&&a21.s>10460')
      await shot('mong-kok','line==="a21"&&phase==="leaving"')
    }else{
      await shot('promenade','!rail&&phase==="approach"&&x> -1682&&z>5460')
      await shot('central','rail?.id==="KOW"&&rail.phase==="leaving"')
      await shot('kowloon','line==="h2"&&phase==="seated"')
    }
    await shot('home','!rail&&phase==="foot"&&!itinerary.length')
    const end=await read()
    assert(distance(end,manley)<.02&&!end.error)
    assert.equal(end.rides,3)
    assert.equal(end.trips,out?2:3)
  }
  assert(samples.length>(direct?31:220))
  assert(samples.every(s=>s.tracked&&s.calls>0))
},{port:direct?4260:out?4261:4262,viewport:{width:1152,height:648}})
