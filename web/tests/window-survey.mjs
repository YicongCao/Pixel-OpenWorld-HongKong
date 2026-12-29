// Sample every passenger leg, including both ends. Drive the production save,
// glance and lens controls without changing filters, fog or camera transforms.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {newGame,advance} from '../src/journey.ts'
import {lines,vehicleAt} from '../src/transit.ts'
import {slot,encode,decode} from '../src/save.ts'
import {setHour} from '../src/day.ts'

const outside=process.argv.includes('--outside')
const rear=process.argv.includes('--rear')||outside
const [folder='../.local/window-survey',...selection]=process.argv.slice(2).filter(v=>!v.startsWith('--'))
const routes=selection.length?selection:Object.keys(lines)
const game=(line,t)=>{
  const s=lines[line], to=s.stops.length-1, clock=t-s.offset+2*s.duration
  const g=Object.assign(newGame(),{seat:rear?0:2,line,to,preferred:to,clock,time:clock,pass:vehicleAt(line,clock).cycle,phase:'seated'})
  setHour(g,line==='h2k'?20:14)
  advance(g,.001)
  assert.equal(decode(encode(g)).phase,'seated')
  return g
}
const survey=line=>{
  const s=lines[line], result=[]
  for(let i=1;i<s.stops.length;i++){
    const leg=s.legs[i], step=leg.length>3000?130:leg.length>1400?85:54
    let prev
    for(let j=0;j<=Math.ceil((leg.end-leg.start)*10);j++){
      const t=Math.min(leg.start+j/10,leg.end)
      const bus=vehicleAt(line,t-s.offset+2*s.duration)
      const gap=prev?Math.hypot(bus.x-prev.x,bus.z-prev.z):Infinity
      const bend=prev&&Math.cos(bus.yaw-prev.yaw)<.65
      if(t<leg.end&&gap<step&&!(bend&&gap>20))continue
      if(t===leg.end&&i!==s.stops.length-1)break
      const {x,y,z,yaw}=bus
      if(i===s.stops.length-1 && leg.end-t<1.25)break
      result.push({line,i,t,x,y,z,yaw})
      prev=bus
    }
  }
  const t=s.legs.at(-2).end-1.2
  const {x,y,z,yaw}=vehicleAt(line,t-s.offset+2*s.duration)
  result.push({line,i:s.stops.length-1,t,x,y,z,yaw})
  return result
}
await mkdir(folder,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4320}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage({viewport:{width:768,height:432}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    const queue=[]
    window.requestAnimationFrame=f=>queue.push(f)
    let now
    window.sheet=({slot,rows,outside})=>{
      const out=document.createElement('canvas'), ctx=out.getContext('2d')
      const w=288,h=162
      out.width=3*w;out.height=(h+20)*rows.length
      const canvas=document.querySelector('canvas')
      const click=id=>document.getElementById(id).click()
      const tick=()=>{
        now??=performance.now()
        now+=80
        for(const cb of queue.splice(0))cb(now)
        const g=JSON.parse(canvas.dataset.walk)
        if(g.phase!=='seated'||g.error||!g.calls||!g.heroTracked)throw Error(JSON.stringify([g.phase,g.line,g.error,g.calls,g.heroTracked]))
        return g
      }
      ctx.font='14px monospace'
      ctx.fillStyle='white'
      const stats=[]
      rows.forEach(({save,caption},i)=>{
        const y=i*(h+20)
        localStorage.setItem(slot,save)
        click('pause');click('load')
        if(!document.getElementById('memory').textContent.includes('已讀取'))throw Error('Rejected '+caption)
        tick();click('resume')
        if(!outside)click('zoom')
        const g=tick()
        if(g.lens!==(outside?'shoulder':'eye'))throw Error('Wrong lens: '+g.lens)
        ctx.fillText(caption,4,y+15)
        ctx.drawImage(canvas,w,y+20,w,h)
        let calls=g.calls
        if(outside){
          click('zoom');click('zoom')
          const lower=tick()
          if(lower.lens!=='lower')throw Error(lower.lens)
          calls=Math.max(calls,lower.calls)
          ctx.drawImage(canvas,0,y+20,w,h)
          click('zoom')
          for(let j=0;j<9;j++){
            const follow=tick()
            if(follow.lens!=='follow')throw Error(follow.lens)
            calls=Math.max(calls,follow.calls)
          }
          ctx.drawImage(canvas,2*w,y+20,w,h)
        }else for(const [code,x]of [['KeyQ',0],['KeyE',2*w]]){
          window.dispatchEvent(new KeyboardEvent('keydown',{code}))
          for(let j=0;j<6;j++)calls=Math.max(calls,tick().calls)
          window.dispatchEvent(new KeyboardEvent('keyup',{code}))
          ctx.drawImage(canvas,x,y+20,w,h)
        }
        stats.push(calls)
      })
      return {data:out.toDataURL('image/jpeg',.92).split(',')[1],stats}
    }
  })
  await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
  await page.waitForFunction(()=>document.querySelector('canvas[data-walk]'),null,{polling:100})
  for(const line of routes){
    const samples=survey(line)
    for(let i=0;i<samples.length;i+=7){
      const part=samples.slice(i,i+7)
      const file=line+'-'+String(i).padStart(3,'0')+'.jpg'
      const rows=part.map(({t,x,z,yaw},j)=>({
        save:encode(game(line,t)),
        caption:line+' #'+(i+j)+'  t='+t.toFixed(1)+'  x='+x.toFixed(1)+' z='+z.toFixed(1)+' yaw='+yaw.toFixed(2)+(outside?'    lower / shoulder / follow':rear?'    rear Q / eye / E':'    front Q / eye / E')
      }))
      const {data,stats}=await page.evaluate(args=>window.sheet(args),{slot,rows,outside})
      await writeFile(folder+'/'+file,Buffer.from(data,'base64'))
      part.forEach((s,j)=>Object.assign(s,{file,row:j,maxCalls:stats[j]}))
      assert.deepEqual(errors,[])
      console.log(file,i+part.length,'/',samples.length)
    }
    await writeFile(folder+'/'+line+'.json',JSON.stringify(samples,null,2)+'\n')
  }
}finally{await browser.close();await server.close()}
