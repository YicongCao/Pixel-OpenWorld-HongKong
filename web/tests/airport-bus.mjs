import assert from 'node:assert/strict'
import {sampleTour} from './sample-tour.mjs'
import {manley} from '../src/harbourLayout.ts'
import {distance} from '../src/network.ts'
import {flightStops} from '../src/flyoverService.ts'
import {walkable} from '../src/walk.ts'

const direct=process.argv.includes('--direct')
const real=process.argv.includes('--real')
const dir=real?'airport-real':direct?'airport-direct':'airport-bus'

await sampleTour(dir,async({page,read,until,shot,begin,samples,resumeSampling})=>{
  const stop=async(name,n)=>{
    await shot(name,'line==="a21"&&a21.index==='+n+'&&a21.parked')
    const g=await read()
    assert.equal(g.line,'a21')
    assert(g.a21.speed<.01&&g.a21.parked)
  }
  const at=(name,s)=>shot(name,'line==="a21"&&phase==="seated"&&a21.s>='+s)
  const zoom=async lens=>{
    await page.click('#zoom')
    await until('lens==="'+lens+'"')
  }
  if(direct||real){
    await page.click('#tours')
    await page.click('#a21')
    assert.equal(await page.locator('#boardAt option').count(),7)
    assert.equal(await page.locator('#segment option').count(),7)
    assert.equal(await page.inputValue('#segment'),'7')
    assert.match(await page.innerText('#seats [aria-pressed=true]'),/有蓋.*前排左窗/)
    for(const [width,height] of [[320,600],[560,360],[1152,648]]){
      await page.setViewportSize({width,height})
      assert(await page.locator('#services').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
      if(width===320)await shot('choice-320')
    }
    await page.click('#start')
    await until('phase==="queue"')
    if(!real){
      await page.click('#pace')
      await page.click('#pace')
    }
  }else{
    await begin(46)
    await shot('resort','rail?.id==="DIS"&&rail.phase==="leaving"')
    await shot('lake','!rail&&Math.hypot(x+2013.64,z-5839.06)<4')
    await shot('terminal','rail?.id==="AIR"&&rail.phase==="leaving"')
    await shot('apron','!rail&&y>18&&z>10504')
  }
  await shot('boarding','phase==="boarding"&&line==="a21"')
  await until('phase==="seated"&&line==="a21"')
  const seated=await read()
  assert.equal(seated.speed,real?1:6)
  assert.equal(seated.seat,2)
  await at('upper',138)
  await zoom('eye')
  await at('annex',265)
  await at('viaduct',670)
  await at('port',1228)
  await stop('border',1)
  await zoom('lower')
  await at('lower',1477)
  await zoom('follow')
  await at('coach',1835)
  await zoom('shoulder')
  await zoom('eye')
  await at('channel',2495)
  await at('yards',3540)
  await at('coast',4218)
  await page.keyboard.down('q')
  await at('passing',4394)
  await page.keyboard.up('q')
  await at('cut',5160)
  await page.keyboard.down('q')
  await at('sunny',6063)
  await page.keyboard.up('q')
  await at('layby',6710)
  await stop('interchange',2)
  await at('kap-shui-mun',7280)
  await at('tsing-ma',7940)
  if(!real){
    await page.click('#pause')
    const saved=await read()
    await page.click('#save')
    await page.reload({waitUntil:'networkidle'})
    await page.click('#pause')
    await page.click('#load')
    assert.match(await page.innerText('#memory'),/已讀取/)
    await until('line==="a21"&&phase==="seated"')
    const restored=await read()
    assert.deepEqual(saved.p,restored.p)
    assert.deepEqual(saved.itinerary,restored.itinerary)
    assert.equal(saved.a21.s,restored.a21.s)
    await resumeSampling()
    await page.click('#resume')
    await zoom('eye')
  }
  await at('span',8445)
  await at('slope',9240)
  await at('portal',9620)
  await shot('tube','line==="a21"&&tunnel>.98&&a21.s>9870')
  await at('exit',10467)
  await at('harbour',11065)
  await at('kowloon',11970)
  await stop('aqua',3)
  await stop('court',4)
  await at('corridor',13711)
  await stop('metropark',5)
  await stop('argyle',6)
  await at('nathan',14317)
  await shot('leaving','phase==="leaving"&&a21.index===7')
  await until('!rail&&trips===1&&(phase==="foot"||phase==="approach")')
  const bank=await read()
  assert(distance(bank,flightStops[7])<10)
  assert(walkable(bank.x,bank.z,bank.y))
  await shot('bank')
  if(!direct&&!real){
    await shot('market','!rail&&destination==="女人街"')
    await shot('wan-chai','rail?.id==="WAC"&&rail.phase==="leaving"')
    await shot('southorn','!rail&&destination==="修頓看台"')
    await shot('home','!rail&&phase==="foot"&&!itinerary.length')
    const end=await read()
    assert(distance(end,manley)<.02&&!end.error)
    assert.equal(end.rides,6)
  }
  assert(samples.length>(real?1090:160))
  assert(!samples.some(s=>s.calls===0||!s.tracked))
},{port:real?4258:direct?4257:4256,viewport:{width:1152,height:648}})
