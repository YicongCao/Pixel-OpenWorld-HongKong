// Each public preview should start without the default H2 itinerary, travel
// in both directions and hand back control on the public side of a station.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {ports} from '../src/harbourLayout.ts'
import {distance} from '../src/network.ts'
import assert from 'node:assert/strict'

const server=await preview({preview:{host:'127.0.0.1',port:5296}})
const browser=await chromium.launch({headless:true,channel:'chrome'})
try{
  const page=await browser.newPage({viewport:{width:1024,height:576}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
    let t
    const callbacks=[]
    window.requestAnimationFrame=cb=>callbacks.push(cb)
    window.stepTrip=()=>{
      t??=performance.now()
      let g
      for(let i=0;i<24;i++){
        t+=1000/16
        for(const cb of callbacks.splice(0))cb(t)
        g=JSON.parse(document.querySelector('canvas').dataset.walk)
        if(g.error||g.autoPlay||!g.heroTracked||!g.calls)throw Error(JSON.stringify([g.error,g.phase,g.p]))
        if(g.phase==='foot'&&!g.itinerary.length)return {p:g.p,rides:g.rides}
      }
      return null
    }
  })
  for(const [key,end] of [
    ['mkk','瀝源橋'],['mkk-return','花園街排檔'],
    ['ssp','深水埗站 C2 外'],['ssp-return','太子站 B2 外'],
    ['taiwai','大圍站 A 外'],['taiwai-return','沙田公園'],
  ]){
    await page.goto(server.resolvedUrls.local[0]+'?inspect&walk='+key,{waitUntil:'networkidle'})
    await page.waitForFunction(()=>document.querySelector('canvas[data-walk]'),null,{polling:50})
    await page.evaluate(()=>{
      const pace=document.getElementById('pace')
      pace.click();pace.click()
    })
    let result
    for(let n=0;n<150&&!result;n++)result=await page.evaluate(()=>window.stepTrip())
    assert(result&&distance(result.p,ports.get(end))<.02,key+' → '+end)
    assert.equal(result.rides,Number(key.startsWith('mkk')))
    console.log(key,end,result.p.y,result.rides)
  }
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  await server.close()
}
