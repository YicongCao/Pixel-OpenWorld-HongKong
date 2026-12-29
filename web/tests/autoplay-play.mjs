// Exercise the default entry point without a prepared ticket or injected game.
// Step only the browser clock, retaining the production frame and input handlers.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {preview} from 'vite'

const out='../.local/autoplay'
await mkdir(out,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:5287}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const messages=[]
  page.on('pageerror',e=>messages.push(e.message))
  page.on('console',e=>{if(e.type()==='error')messages.push(e.text())})
  await page.addInitScript(()=>{
    const next=[]
    let time
    window.requestAnimationFrame=f=>next.push(f)
    window.step=(n,photo=false)=>{
      time??=performance.now()
      for(let i=0;i<n;i++){
        time+=1000/16
        for(const cb of next.splice(0))cb(time)
      }
      const c=document.querySelector('canvas')
      const g=JSON.parse(c.dataset.walk)
      if(!g.calls||g.error||!g.heroTracked)throw Error([g.time,g.error,g.lens].join(' '))
      if(photo){
        const capture=document.createElement('canvas')
        capture.width=c.width;capture.height=c.height
        const ctx=capture.getContext('2d')
        ctx.drawImage(c,0,0)
        const rgb=ctx.getImageData(0,0,c.width,c.height).data
        if(photo.endsWith('-on'))window.before=rgb
        if(photo.endsWith('-off')){
          let changed=0
          for(let i=0;i<rgb.length;i+=4)if(Math.abs(window.before[i]-rgb[i])>5)changed++
          g.delta=changed/(c.width*c.height)
        }
        if(!rgb.some((v,i)=>i%4===0&&v>170))throw Error('Blank scene')
      }
      return [g,photo?c.toDataURL('image/jpeg',.96).split(',')[1]:'']
    }
  })
  const open=async(query='')=>{
    await page.goto(server.resolvedUrls.local[0]+'?inspect'+query,{waitUntil:'networkidle'})
    await page.waitForFunction(()=>document.querySelector('[data-walk]'),null,{polling:75})
  }
  const click=id=>page.evaluate(id=>document.getElementById(id).click(),id)
  const step=async(n=1,name='')=>{
    const [g,photo]=await page.evaluate(([n,name])=>window.step(n,name),[n,name])
    if(name){
      await writeFile(out+'/'+name+'.jpg',Buffer.from(photo,'base64'))
      console.log(name,g.phase,g.time.toFixed(2),g.lens,g.tilt)
    }
    return g
  }
  async function compare(name){
    await click('pause')
    const on=await step(1,name+'-on')
    await click('tilt')
    const off=await step(1,name+'-off')
    assert(on.tilt&&!off.tilt&&on.time===off.time)
    console.log('Changed red channel >5:',name,off.delta)
    assert(off.delta>.025&&off.delta<.9)
    assert.deepEqual(on.p,off.p)
    assert.deepEqual(on.light,off.light)
    await click('tilt')
    assert((await step()).tilt)
    await click('resume')
  }
  await open()
  const g=await step(17)
  assert(g.autoPlay&&g.phase==='approach'&&g.p.moving)
  await compare('walk')
  assert.equal((await step(90,'stop')).phase,'queue')
  assert.equal((await step(117,'stairs')).phase,'boarding')
  assert.equal((await step(90,'upper')).phase,'seated')
  const running=await step(145,'coach')
  assert(running.autoPlay&&running.line==='h2'&&running.lens==='follow'&&running.seat===1)
  assert(running.h2.speed>0)
  await compare('ride')
  for(const name of ['shoulder','eye','lower','follow']){
    await page.keyboard.press('v')
    assert.equal((await step(11)).lens,name)
  }
  await click('pause');await click('save');await click('resume')
  await click('autoPlay')
  const manual=await step()
  assert(!manual.autoPlay&&manual.bell)
  await click('pause');await click('load');await step();await click('resume')
  const loaded=await step()
  assert(loaded.autoPlay&&!loaded.bell&&loaded.lens==='follow')
  await page.setViewportSize({width:390,height:824})
  await page.waitForFunction(()=>{
    const c=document.querySelector('canvas')
    return c.width<c.height
  },null,{polling:50,timeout:5000})
  await step(27,'portrait')
  await page.screenshot({path:out+'/portrait-ui.jpg',quality:95})
  await click('pause');await click('reset')
  await step(16)
  await page.keyboard.down('a')
  assert(!(await step(2)).autoPlay)
  await page.keyboard.up('a')
  await page.keyboard.press('p')
  assert((await step()).autoPlay)
  await page.keyboard.press('b')
  assert(await page.locator('#planner').evaluate(d=>d.open))
  await open('&autoplay=0')
  const quiet=await step(18)
  assert.equal(quiet.phase,'foot')
  assert(!quiet.autoPlay)
  await page.keyboard.press('f')
  assert(!(await step()).tilt)
  await page.keyboard.press('f')
  assert((await step()).tilt)
  assert.deepEqual(messages,[])
  console.log('Default tour, manual control, lens switch, depth of field, save and mobile layout passed')
}finally{
  await browser.close()
  await server.close()
}
