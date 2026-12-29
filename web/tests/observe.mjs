import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {newGame} from '../src/journey.ts'
import {ports} from '../src/harbourLayout.ts'
import {setHour} from '../src/day.ts'
import {slot,encode} from '../src/save.ts'

// Load an ordinary save at each public waypoint. Unlike the full route tests,
// this isolates the surroundings while the listener stands still for 2 min.
const places=process.argv.slice(2)
if(!places.length)places.push('T1 觀景窗','機場巴士總站','迪欣湖','圓方中庭')
for(const place of places)assert(ports.has(place),'unknown public waypoint '+place)
const dir='../.local/observe'
await mkdir(dir,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4234}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage({viewport:{width:1152,height:648}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('requestfailed',r=>errors.push(new URL(r.url()).pathname))
  await page.addInitScript(()=>{
    // Tee only the master output. The analyser has no destination of its own.
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(to,...rest){
      if(to===this.context.destination){
        const tap=this.context.createAnalyser()
        tap.fftSize=2048
        connect.call(this,tap)
        window.soundLevel=()=>{
          const data=new Float32Array(tap.fftSize)
          tap.getFloatTimeDomainData(data)
          let power=0,peak=0
          for(const v of data){power+=v*v;peak=Math.max(peak,Math.abs(v))}
          return [Math.sqrt(power/data.length),peak]
        }
      }
      return connect.call(this,to,...rest)
    }
  })
  await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
  await page.waitForSelector('[data-walk]')
  for(const place of places){
    const g=newGame()
    const key=String([...ports.keys()].indexOf(place))
    Object.assign(g.p,ports.get(place))
    setHour(g,17)
    await page.click('#pause')
    await page.evaluate(([k,v])=>localStorage.setItem(k,v),[slot,encode(g)])
    await page.click('#load')
    assert.match(await page.textContent('#memory'),/已讀取/)
    await page.click('#resume')
    await page.waitForFunction(()=>window.soundLevel?.()[0]>1e-6)
    await page.waitForTimeout(480)
    await page.screenshot({path:dir+'/'+key+'-start.png'})
    const data=await page.evaluate(async()=>{
      const canvas=document.querySelector('canvas'),start=performance.now(),samples=[]
      let frames=0,last=start,peak=0,blank=0,lost=0
      return new Promise(resolve=>{
        function frame(now){
          frames++
          const state=JSON.parse(canvas.dataset.walk)
          if(!state.calls)blank++
          if(!state.heroTracked)lost++
          peak=Math.max(peak,now-last)
          last=now
          const t=now-start
          if(t>=samples.length*250){
            const [rms,level]=window.soundLevel()
            const {time,x,y,z,phase,error,calls,speed}=state
            const crowd=Object.fromEntries(Object.entries(state).filter(([k])=>k.endsWith('Crowd')))
            samples.push({t,rms,level,time,x,y,z,phase,error,calls,speed,crowd})
          }
          if(t<120000)requestAnimationFrame(frame)
          else resolve({duration:t,frames,peak,blank,lost,samples})
        }
        requestAnimationFrame(frame)
      })
    })
    await page.screenshot({path:dir+'/'+key+'-end.png'})
    await page.click('#pause')
    await page.waitForTimeout(370)
    const paused=await page.evaluate(()=>window.soundLevel()[1])
    const {duration,frames,peak,blank,lost,samples}=data
    const first=samples[0],last=samples.at(-1)
    const result={browser:browser.version(),place,duration,frames,peak,blank,lost,paused,
      fps:1000*frames/duration,audioPeak:Math.max(...samples.map(s=>s.level)),
      rmsMin:Math.min(...samples.map(s=>s.rms)),rmsMax:Math.max(...samples.map(s=>s.rms)),
      simSeconds:last.time-first.time,first,last,errors}
    console.log(place,result.fps.toFixed(2),peak.toFixed(1),result.audioPeak.toFixed(4),blank,lost,paused)
    await writeFile(dir+'/'+key+'.json',JSON.stringify({...result,samples})+'\n')
    assert.deepEqual(errors,[])
    assert(!blank&&!lost&&result.simSeconds>119)
    assert(result.rmsMax>1e-5&&result.audioPeak<1&&paused<1e-5)
    for(const s of samples){
      assert(!s.error&&s.speed===1&&s.phase==='foot')
      assert(Math.hypot(s.x-g.p.x,s.y-g.p.y,s.z-g.p.z)<.005)
    }
    await page.click('#resume')
  }
}finally{
  await browser.close()
  await server.close()
}
