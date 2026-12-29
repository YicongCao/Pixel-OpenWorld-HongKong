// Deterministic snapshots of the live WebGL canvas, with and without the grading pass.
// All poses are ordinary gameplay saves made by advancing a preset or walking to a port.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { newGame,advance } from '../src/journey.ts'
import { beginRoute } from '../src/leisure.ts'
import { routes } from '../src/packages.ts'
import { slot,encode } from '../src/save.ts'
import { setHour } from '../src/day.ts'
import { ports } from '../src/harbourLayout.ts'

const dir='../.local/solar'
const poses=[
 ['canton',null,0],['upper',0,550],['pier','天星碼頭'],['market','女人街'],['court','修頓遊樂場'],
 ['bridge',51,801],['tunnel',51,920],['express',25,262],['rail',50,215],['resort',50,1085],
]
const quick=process.argv.includes('--quick')
const server=await preview({preview:{host:'127.0.0.1',port:4279}})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1152,height:648}})
 const errors=[],results=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await page.addInitScript(()=>{
   let stamp
   const next=[]
   window.requestAnimationFrame=f=>next.push(f)
   window.step=()=>{
     stamp??=performance.now()
     stamp+=1000/30
     for(const f of next.splice(0))f(stamp)
   }
 })
 await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
 await page.waitForFunction(()=>document.querySelector('canvas[data-walk]'),null,{polling:100,timeout:15000})
 await mkdir(dir,{recursive:true})
 for(const [name,target,t] of poses){
   const g=newGame()
   if(typeof target==='string'){
     assert(ports.has(target))
     Object.assign(g.p,ports.get(target))
   }else if(typeof target==='number'){
     g.day=5
     g.seat=target>=50?2:0
     assert(beginRoute(g,target,routes[target].steps.length,0))
     for(let i=0;i<t*30;i++)advance(g,1/30)
     assert(!g.error)
   }
   for(const h of quick?[14,18,22,'rain']:[0,5.75,6.5,8,12,14,17,18,18.75,20,22,'rain','storm','raw']){
     const rain=h==='rain'||h==='storm',raw=h==='raw'
     const hour=typeof h==='number'?h:h==='storm'?14:22
     setHour(g,hour);g.rain=rain;g.rainAmount=+rain;g.weatherSince=32
     const rec=await page.evaluate(([k,s,raw])=>{
       const click=id=>document.getElementById(id).click()
       const canvas=document.querySelector('canvas')
       const fx=()=>dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF'}))
       localStorage.setItem(k,s)
       click('pause');click('load')
       if(!document.getElementById('memory').textContent.includes('已讀取'))throw Error('save rejected')
       window.step();click('resume')
       if(raw)fx()
       for(let i=0;i<4;i++)window.step()
       const {x,y,z,hour,time,line,phase,lens,heroTracked,error,calls,light}=JSON.parse(canvas.dataset.walk)
       const c=document.createElement('canvas')
       c.width=96;c.height=54
       const ctx=c.getContext('2d');ctx.drawImage(canvas,0,0,96,54)
       const data=ctx.getImageData(0,0,96,54).data
       let sum=0,count=0,black=0,bright=0
       const bands=new Set()
       for(let i=0;i<data.length;i+=4){
         const l=(data[i]+2*data[i+1]+data[i+2])/4
         sum+=l;count++;black+=Number(l<10);bright+=Number(l>243)
         bands.add(Math.floor(l/4))
       }
       const image=canvas.toDataURL('image/png').split(',')[1]
       if(raw)fx()
       return {x,y,z,hour,time,line,phase,lens,heroTracked,error,calls,light,mean:sum/count,black:black/count,bright:bright/count,bands:bands.size,image}
     },[slot,encode(g),raw])
     const {image,...row}=rec
     const id=name+'-'+h
     await writeFile(dir+'/'+id+'.png',Buffer.from(image,'base64'))
     assert(row.heroTracked&&!row.error&&row.calls>0&&row.bands>11&&row.black<.45&&row.bright<.4,JSON.stringify({id,...row}))
     results.push({id,...row})
     assert.deepEqual(errors,[])
   }
   console.log(name,results.filter(r=>r.id.startsWith(name+'-')).map(r=>Math.round(r.mean)).join(' '))
 }
 await writeFile(dir+'/results.json',JSON.stringify({browser:browser.version(),errors,results},null,2)+'\n')
}finally{await browser.close();await server.close()}
