import { sampleTour } from './sample-tour.mjs'
import { newGame,book,advance,lines } from '../src/journey.ts'
import { encode,slot } from '../src/save.ts'
import assert from 'node:assert/strict'

// Exact repeatable camera comparisons. The normal menu and the unseeded
// boarding route are exercised independently by ride, island and day-soak.
await sampleTour('seat-cameras',async({page,read,shot,until})=>{
  let prior=0
  for(const [route,seat] of [['h3',2],['h3',3],['h2',0],['h2',1],['h2',2],['h2',3]]){
    const g=newGame()
    g.rain=seat>=2
    book(g,route,route==='h2'?6:0,lines[route].stops.length-1,seat,'start')
    for(let k=0;k<50000 && (g.phase!=='seated'||g.elapsed<19);k++)advance(g,.05)
    assert.equal(g.phase,'seated')
    // Preserve monotone sampling across independent fixtures.
    const cycles=Math.max(0,Math.ceil((prior-g.clock)/lines[route].duration))
    g.clock+=cycles*lines[route].duration
    g.pass+=cycles
    prior=g.clock+30
    await page.evaluate(([key,data])=>localStorage.setItem(key,data),[slot,encode(g)])
    await page.click('#pause')
    await page.click('#load')
    assert.match(await page.textContent('#memory'),/已讀取/)
    await page.click('#resume')
    await until('phase==="seated"')
    await page.waitForTimeout(190)
    const top=await read()
    assert.equal(top.seat,seat)
    assert.equal(top.lens,'shoulder')
    assert.equal(top.cutaways>0,seat===2 || seat===3&&route==='h2')
    assert(top.heroTracked && top.riding>=top.cutaways)
    await shot(route+'-'+seat+'-shoulder')
    for(const lens of ['eye','lower','follow']){
      await page.keyboard.press('KeyV')
      await page.waitForTimeout(lens==='follow'?760:150)
      const g=await read()
      assert.equal(g.lens,lens)
      assert.equal(g.cutaways,0)
      assert(g.riding>0)
      if(route==='h3')await shot(route+'-'+seat+'-'+lens)
    }
  }
},{port:4225})
