import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {newGame,book,advance} from '../src/journey.ts'
import {encode,slot} from '../src/save.ts'
import {ports} from '../src/harbourLayout.ts'
import {distance} from '../src/network.ts'
import {mkdir,writeFile} from 'node:fs/promises'

const out='../.local/shuttle-exits'
await mkdir(out,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4268}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage({viewport:{width:1152,height:648}})
  const errors=[],actions=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(30000)
  await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
  const read=()=>page.locator('canvas').evaluate(c=>JSON.parse(c.dataset.walk))
  for(const [line,to,action] of [
    ['a21',2,'青嶼轉車站 · 往樂園'],['r8a',2,2],['r8a',1,'迪欣湖'],
    ['r8b',1,'迪欣湖'],['r8b',2,'迪士尼站 A'],['a21',1,1],['a21',7,'銀行中心廣場'],
  ]){
    const g=newGame()
    book(g,line,0,to,2,'start')
    for(let i=0;i<32000&&g.phase!=='foot';i++)advance(g,.05)
    assert.equal(g.trips,1)
    await page.click('#pause')
    await page.evaluate(([k,data])=>localStorage.setItem(k,data),[slot,encode(g)])
    await page.click('#load')
    assert.match(await page.innerText('#memory'),/已讀取/)
    await page.click('#resume')
    await page.waitForFunction(([line,to])=>{
      const g=JSON.parse(document.querySelector('canvas').dataset.walk)
      return g.line===line&&g.to===to&&g.phase==='foot'&&g.trips===1
    },[line,to])
    const prompt=await page.innerText('#context')
    console.log(line,to,prompt)
    await page.screenshot({path:out+'/'+line+'-'+to+'.png'})
    await page.click('#context')
    if(typeof action==='string'){
      assert.equal(prompt,'步行往'+action)
      await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.walk).phase==='approach')
      const state=await read()
      assert.equal(state.destination,action)
      assert.equal(state.phase,'approach')
      assert(distance(state.waypoints.at(-1),ports.get(action))<.02)
    }else{
      assert.equal(await page.inputValue('#lantau'),'a21')
      assert.equal(await page.inputValue('#boardAt'),String(action))
      assert.equal(await page.inputValue('#departure'),'walk')
      await page.click('#dismiss')
    }
    actions.push({line,to,prompt,action})
  }
  // An opaque iframe can deny storage even before getItem is called.
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{
    get(){throw new DOMException('Storage unavailable','SecurityError')}
  }))
  await page.reload({waitUntil:'networkidle'})
  await page.click('#pause')
  await page.click('#save')
  const saved=await read()
  const message=await page.innerText('#memory')
  assert.match(message,/暫存/)
  await page.click('#resume')
  await page.waitForFunction(t=>JSON.parse(document.querySelector('canvas').dataset.walk).time>t+.3,saved.time)
  await page.click('#pause')
  await page.click('#load')
  assert.match(await page.innerText('#memory'),/已讀取暫存/)
  await page.waitForFunction(t=>JSON.parse(document.querySelector('canvas').dataset.walk).time===t,saved.time)
  assert.deepEqual(errors,[])
  await writeFile(out+'/result.json',JSON.stringify({browser:browser.version(),actions,message,errors},null,2)+'\n')
}finally{await browser.close();await server.close()}
