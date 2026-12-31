// Exercise the default entry point without a prepared ticket or injected game.
// Step only the browser clock, retaining the production frame and input handlers.
import {launchGame,playStep} from '../src/autoPlay.ts'
import {setHour} from '../src/day.ts'
import {encode,slot} from '../src/save.ts'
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
          if(photo.startsWith('arcade')){
            // Mean squared horizontal + vertical luma gradients on the
            // same paused canvas. Exclude the edges of each crop.
            const energy=(data,x0,y0,x1,y1)=>{
              const y=i=>.2126*data[i]+.7152*data[i+1]+.0722*data[i+2]
              let sum=0,n=0
              for(let v=Math.ceil(c.height*y0);v<c.height*y1;v++){
                for(let u=Math.ceil(c.width*x0);u<c.width*x1;u++){
                  const i=4*(v*c.width+u)
                  sum+=(y(i)-y(i-4))**2+(y(i)-y(i-4*c.width))**2
                  n++
                }
              }
              return sum/n
            }
            g.edges=[[.078,.299,.337,.37],[.045,.38,.861,.504],[.23,.553,.686,.81],[.001,.908,.259,.998]]
              .map(region=>{
                const raw=energy(rgb,...region)
                return [raw,energy(window.before,...region)/raw]
              })
          }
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
    assert(off.delta>(off.edges ? .003 : .025)&&off.delta<.5)
    if(off.edges){
      console.log(name,'sign, windows, bus, foreground',off.edges)
      assert.equal(on.lens,'follow')
      assert(off.edges[0][0]>180,'empty sign')
      assert(off.edges[3][1]<.86,'foreground should still soften')
      for(const [i,min] of [.85,.8,.95].entries())assert(off.edges[i][1]>=min,name+' region '+i)
    }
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
  // Reproduce the original Sun Arcade feedback at the same framing and
  // afternoon light, then check the actual late-afternoon departure too.
  await page.setViewportSize({width:1594,height:1062})
  const trip=launchGame()
  for(let i=0;i<57.2*30;i++)playStep(trip,1/30)
  for(const [name,h] of [['arcade',14.06],['arcade-sunset',trip.hour]]){
    setHour(trip,h)
    await page.evaluate(([key,data])=>localStorage.setItem(key,data),[slot,encode(trip)])
    await click('pause');await click('load');await step();await click('resume')
    await step(2)
    await compare(name)
  }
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
  await open('&scene=harbour')
  const sailing=await step(18,'sails-portrait')
  assert(sailing.autoPlay&&sailing.phase==='ferry'&&sailing.lens==='seat')
  await click('pause');await click('reset')
  assert.equal((await step(16)).phase,'approach')
  await open('&autoplay=0&scene=harbour')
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
