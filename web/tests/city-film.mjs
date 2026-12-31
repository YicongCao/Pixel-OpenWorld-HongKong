import {appendFile} from 'node:fs/promises'
import {recorder} from './scene-recorder.mjs'
// Capture real gameplay using the ordinary save reader. The export page alone
// uses a fixed presentation step so a busy host can't drop video frames.
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdir,writeFile } from 'node:fs/promises'
import { newGame,advance } from '../src/journey.ts'
import { beginRoute } from '../src/leisure.ts'
import { available,routes } from '../src/packages.ts'
import { encode,slot } from '../src/save.ts'
import { setHour } from '../src/day.ts'
import assert from 'node:assert/strict'

// Plan, elapsed seconds (without fast-forwarded waits), chapter, light,
// view number, weather and optional seat. The hour is set after travelling to the shot.
const solar=process.argv.includes('--solar')
const collection=['passage','showcase','cruise','beach','airlake','river','mkk','taiwai','prince','chater','north','lockhart','coverage','window','planner','star','tram','market','west','mody'].find(key=>process.argv.includes('--'+key))
const street=collection?(await import('./'+collection+'-cuts.mjs')).cuts(process.argv):null
const shots=street?street.shots:solar?[
  [null,0,'廣東道',4.95],
  [0,550,'H2　露天上層',7.9],
  [38,193,'修頓遊樂場',11.9],
  [0,560,'H2　廣東道',15.1,1],
  [51,799,'A21　青馬大橋',16.4,1],
  [null,0,'廣東道',17],
  [38,225,'莊士敦道',18.7],
  [0,550,'H2　露天上層',20.1,0,true],
  [34,382,'通菜街',21.3,0,true],
  [null,0,'廣東道',22.2,0,true],
]:[
  [16,1,'尖沙咀　廣東道',10],
  [0,550,'H2　廣東道',11,0],
  [0,561,'H2　廣東道',11,1],
  [0,563.5,'H2　廣東道',11,3],
  [50,215,'機場快綫　香港站',12],
  [50,293,'機場　一號客運大樓',12],
  [50,310,'機場　一號客運大樓',12],
  [50,445,'機場　巴士總站',12],
  [50,482,'A21　機場',13,3],
  [50,572,'A21　香港口岸',13,1],
  [50,860,'A21　北大嶼山公路',13,1],
  [50,972,'青嶼幹線　轉乘站',14],
  [50,984,'青嶼幹線　行人隧道',14],
  [50,1010.5,'青嶼幹線　往樂園',14],
  [50,1085,'R8　竹篙灣',14,1],
  [50,1131,'R8　神奇道',14,1],
  [50,1175.2,'R8　迪欣湖',14,3],
  [46,629,'迪欣湖　湖畔',14],
  [50,1218,'R8　幻想道',15,3],
  [50,1308,'迪士尼站　迎樂路',15],
  [51,775,'A21　汲水門大橋',16,1,false,0],
  [51,801,'A21　青馬大橋',16,1],
  [51,829,'A21　青馬大橋',16,3],
  [34,382,'旺角　通菜街',17],
  [34,417,'旺角　空中花園',17.6],
  [38,193,'灣仔　修頓遊樂場',17.9],
  [38,212,'灣仔　莊士敦道',18.1],
  [38,225,'灣仔　和昌大押',18.5],
  [38,247,'灣仔　利東街',19,0,true],
  [14,1563,'H2　中環',20,0],
  [16,2,'尖沙咀　廣東道',20,0,true]
]
const indexOnly=!process.argv.includes('--film')
const dir=street?'../.local/'+street.dir:solar?'../.local/solar-film':'../.local/film'
const duration=street?.duration??(solar?5:3)
const seconds=street?.seconds??shots.map(()=>duration)
const rate=30
const groups=new Map()
if(!street)for(const [i,[plan,start]] of shots.entries()){
  const seat=shots[i][6]??(plan===50||plan===51?2:0)
  const key=(plan??-1)*10+seat
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push({i,start})
}
const saves=street?.games.map(encode)??[]
for(const [key,scenes]of groups){
  const n=Math.floor(key/10)
  const g=newGame()
  g.day=5
  if(n>=0){
    g.seat=key%10
    if(!available(g,n))Object.assign(g.p,routes[n].start)
    assert(beginRoute(g,n,routes[n].steps.length,0))
  }
  if(solar)g.timeMode='lapse'
  let frame=0
  for(const {i,start}of scenes.sort((a,b)=>a.start-b.start)){
    while(frame<Math.round(start*rate)){
      advance(g,1/rate)
      assert(!g.error,g.error)
      frame++
    }
    const snap=structuredClone(g)
    if(shots[i][5]){snap.rain=true;snap.rainAmount=1}
    setHour(snap,shots[i][3])
    saves[i]=encode(snap)
  }
}
const server=await preview({preview:{host:'127.0.0.1',port:4267}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const audio=!indexOnly&&process.argv.includes('--ambience')
  if(audio){
    await mkdir(dir,{recursive:true})
    const file=dir+'/field.f32'
    await writeFile(file,'')
    await page.exposeFunction('writeAudio',chunk=>appendFile(file,Buffer.from(chunk,'base64')))
    await page.addInitScript(recorder,{rate,seconds:seconds.reduce((s,n)=>s+n,0)})
  }
  await page.addInitScript(()=>{
    const next=[]
    window.requestAnimationFrame=f=>next.push(f)
    let time
    const out=document.createElement('canvas')
    out.width=1280;out.height=720
    const ctx=out.getContext('2d')
    window.tick=(rate,caption,credits,solar)=>{
      time??=performance.now()
      time+=1000/rate
      for(const callback of next.splice(0))callback(time)
      const canvas=document.querySelector('canvas')
      const g=JSON.parse(canvas.dataset.walk)
      if(g.error||!g.calls||!g.heroTracked)throw new Error(JSON.stringify([g.error,g.phase,g.time,g.calls,g.heroTracked]))
      if(!caption)return {zoom:g.zoom,lens:g.lens,phase:g.phase,line:g.line,time:g.time}
      if(solar)caption+='　'+document.getElementById('clockValue').textContent
      ctx.imageSmoothingEnabled=false
      ctx.drawImage(canvas,0,0,1280,720)
      ctx.save()
      ctx.font='600 23px "PingFang HK",sans-serif'
      const width=ctx.measureText(caption).width
      ctx.fillStyle='#09262bc9'
      ctx.beginPath();ctx.roundRect(32,31,width+37,47,8);ctx.fill()
      ctx.fillStyle='#edb461'
      ctx.fillRect(32,42,3,25)
      ctx.fillStyle='#fff4dc'
      ctx.fillText(caption,50,63)
      if(credits){
        ctx.font='500 16px "PingFang HK",sans-serif'
        ctx.textAlign='right'
        ctx.shadowColor='#102c32'
        ctx.shadowBlur=3
        const messages=[
          '© OpenStreetMap contributors · openstreetmap.org/copyright · 香港運輸署',
          '海防道材質改編自 LN9267 · Haiphong Road 13-04-2024 · CC BY-SA 4.0'
        ]
        ctx.fillStyle='#102226c9'
        ctx.fillRect(622,632,636,67)
        ctx.fillStyle='#f9f5ea'
        messages.forEach((text,i)=>ctx.fillText(text,1241,659+i*23))
      }
      ctx.restore()
      return out.toDataURL('image/jpeg',.943).split(',')[1]
    }
  })
  await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
  await page.waitForFunction(()=>document.querySelector('canvas[data-walk]'),null,{polling:100,timeout:15000})
  await mkdir(dir,{recursive:true})
  if(audio)await page.evaluate(()=>window.dispatchEvent(new Event('pointerdown')))
  let total=0
  const manifest=[]
  for(const [i,[,,name,,lens=0]] of shots.entries()){
    const stem=String(i).padStart(2,'0')
    const state=await page.evaluate(([slot,value,rate,lens,glance])=>{
      if(window.lastGlance)window.dispatchEvent(new KeyboardEvent('keyup',{code:window.lastGlance}))
      window.lastGlance=glance
      const click=id=>document.getElementById(id).click()
      localStorage.setItem(slot,value)
      click('pause');click('load')
      if(!document.getElementById('memory').textContent.includes('已讀取'))throw new Error('Save rejected')
      window.tick(rate)
      click('resume')
      const current=window.tick(rate)
      const n=current.phase==='seated'?lens:(lens-current.zoom+3)%3
      for(let j=0;j<n;j++)click('zoom')
      if(glance)window.dispatchEvent(new KeyboardEvent('keydown',{code:glance}))
      let s
      for(let j=0;j<24;j++)s=window.tick(rate)
      return s
    },[slot,saves[i],rate,lens,shots[i][7]])
    manifest.push({shot:i,source:shots[i],state})
    console.log(stem,name,state.phase,state.line,state.lens,Math.round(state.time))
    for(let j=0;j<(indexOnly?1:rate*seconds[i]);j++){
      const data=await page.evaluate(async([fps,tag,end,solar])=>{
        const frame=window.tick(fps,tag,end,solar)
        if(window.audioStep)await window.audioStep()
        return frame
      },[rate,name,i===shots.length-1,solar])
      const number=indexOnly?stem:String(total++).padStart(5,'0')
      await writeFile(dir+'/'+(indexOnly?'take-':'frame-')+number+'.jpg',Buffer.from(data,'base64'))
    }
    assert.deepEqual(errors,[])
  }
  if(!indexOnly)assert.equal(total,seconds.reduce((sum,t)=>sum+t,0)*rate)
  await writeFile(dir+'/cuts.json',JSON.stringify({rate,total,manifest},null,2)+'\n')
}finally{await browser.close();await server.close()}
