// Select a trip using the real controls, then reload during a real transfer.
// This is a functional replay. Use street-soak and day-soak for frame timing.
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdir,writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { routes } from '../src/packages.ts'
import { ports } from '../src/harbourLayout.ts'
import { gap } from '../src/road.ts'
const id=Number(process.argv[2]??56)
const dir='../.local/city-walk/'+id
const server=await preview({preview:{port:4284,host:'127.0.0.1'}})
const browser=await chromium.launch({headless:true,channel:'chrome'})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1152,height:648}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await mkdir(dir,{recursive:true})
 await page.addInitScript(()=>{
   const steps=[]
   let now
   window.requestAnimationFrame=f=>steps.push(f)
   window.tick=()=>{
     now??=performance.now()
     now+=1000/16
     for(const f of steps.splice(0))f(now)
     return JSON.parse(document.querySelector('canvas').dataset.walk)
   }
 })
 const ready=()=>page.waitForFunction(()=>document.querySelector('canvas[data-walk]'),null,{polling:80})
 await page.goto(server.resolvedUrls.local[0]+'?inspect&autoplay=0',{waitUntil:'networkidle'})
 await ready()
 const initial=await page.evaluate(index=>{
   const click=id=>document.getElementById(id).click()
   const select=(id,value)=>{
     const e=document.getElementById(id)
     e.value=value
     if(e.selectedOptions[0]?.disabled||!e.value)throw Error('unavailable '+id)
     e.dispatchEvent(new Event('change'))
   }
   click('tours');click('combo')
   select('preset',index)
   select('period',index==='73'?'0':index==='74'?'3':index==='56'?'4':'2')
   click('start')
   window.tick()
   click('pace');click('pace')
   return window.tick().lastPlan
 },String(id))
 assert.equal(initial,id)
 let restored=false,last='',end
 const events=[],seats=[],stats={frames:0,maxCalls:0,apex:0,visible:0}
 for(let i=0;i<8200;i++){
   const row=await page.evaluate(reloaded=>{
     for(let j=0;j<10;j++){
       const g=window.tick()
       const {p,phase,time,line,speed,trips,rides,calls,error,heroTracked}=g
       const save=!reloaded&&(
         g.entrance==='MKK-B'?g.rail?.phase==='down'&&g.rail.p.y<-.3:
         g.destination==='長沙灣道'?phase==='crossing'&&p.x< -1363&&p.x> -1382:
         g.destination==='獅子山隧道公路行人隧道'?phase==='approach'&&p.y===-2.1:
         g.lastPlan===75?phase==='approach'&&g.destination==='T1 接機大堂 B'&&p.z>10522:
         g.lastPlan===76?phase==='ramp'&&p.x>3120&&p.x<3290&&p.y< -3.25&&p.y> -5.27:
         g.lastPlan===73?phase==='ramp'&&p.x< -3794&&p.x> -3810&&p.y>3.6&&p.y<4.5:
         g.lastPlan===74?phase==='ramp'&&g.destination==='瀝源橋'&&p.z< -1701&&p.y>.9&&p.y<2.4:
         g.lastPlan===71?phase==='ramp'&&p.x< -1022&&p.x> -1029:
         g.lastPlan===72?phase==='ramp'&&p.x< -1092&&p.x> -1096:
         g.lastPlan===69?phase==='ramp'&&p.x>850&&p.x<856:
         g.lastPlan===70?phase==='crossing'&&p.x>808&&p.x<817&&p.z>512&&p.z<522:
         g.lastPlan===67?phase==='crossing'&&p.z>165&&p.z<176:
         g.lastPlan===68?phase==='ramp'&&p.x>754&&p.x<775:
         g.lastPlan===65?phase==='crossing'&&p.x>1022&&p.x<1032&&p.z< -399:
         g.lastPlan===66?phase==='crossing'&&p.x>1096&&p.x<1101&&p.z< -186:
         g.lastPlan===64?phase==='crossing'&&p.x>2839&&p.x<2844:
         g.lastPlan===63?phase==='ramp'&&p.x< -38&&p.x> -52&&p.y>2.4&&p.y<4:
         g.lastPlan>=61?g.sail?.step==='seat'&&g.clock-g.sail.call>114:
         g.lastPlan===59?g.tram?.step==='up'&&p.y>1.3&&p.y<2:
         g.lastPlan===60?g.tram?.step==='seat':
         g.lastPlan===58?phase==='market'&&g.rain&&g.market.seconds>=27&&g.market.seconds<30:
         g.lastPlan===57?phase==='lift'&&p.z>160&&p.z<178&&Math.abs(p.y)<.32:
         phase==='approach'&&(g.lastPlan===56?p.y>6&&Math.abs(p.x-231)<1:p.y>11))
       const done=!g.itinerary.length&&phase==='foot'
       const airlake=g.lastPlan===75?(g.rail?.phase==='seated'?g.rail.from+'→'+g.rail.to:g.destination):undefined
       const changed=window.old!==phase||window.airlake!==airlake
       window.airlake=airlake
       window.old=phase
       if(!heroTracked||error||!calls)throw Error(JSON.stringify({p,phase,error,heroTracked,calls}))
       if(changed||save||done||j===9){
         return {p,phase,line,trips,rides,speed,time,save,done,calls,airlake,n:j+1,sail:g.sail?.step,voyages:g.voyages,tram:g.tram?.step,tramTrips:g.tramTrips,delivery:g.lastPlan===58?g.market:undefined,rain:g.rain,crowd:g.lastPlan===75?g.airportCrowd+g.resortCrowd:p.x< -3000?g.shaTinCrowd:g.insideWest?g.westVisitors:g.modyCrowd??0,
          image:save||done?document.querySelector('canvas').toDataURL('image/png').split(',')[1]:''}
       }
     }
   },restored)
   stats.frames+=row.n
   stats.maxCalls=Math.max(stats.maxCalls,row.calls)
   stats.apex=Math.max(stats.apex,row.p.y)
   stats.visible=Math.max(stats.visible,row.crowd)
   const {image,...state}=row
   if(row.phase!==last||row.save||state.airlake!==events.at(-1)?.airlake){
     events.push(state)
     if(row.phase==='seated'&&last!=='seated')seats.push(row.line)
     last=row.phase
   }
   if(row.save){
     await writeFile(dir+'/above.png',Buffer.from(image,'base64'))
     await page.evaluate(()=>{
       document.getElementById('pause').click()
       document.getElementById('save').click()
     })
     await page.reload();await ready()
     const loaded=await page.evaluate(()=>{
       const click=id=>document.getElementById(id).click()
       click('pause');click('load')
       const p=window.tick().p
       click('resume')
       return p
     })
     assert.deepEqual(loaded,row.p)
     restored=true
   }
   if(row.done){
     await writeFile(dir+'/end.png',Buffer.from(image,'base64'))
     end=state
     break
   }
 }
 assert.deepEqual(errors,[])
 assert(restored&&end&&gap(end.p,ports.get(routes[id].steps.at(-1)))<.02)
 if(routes[id].title==='旺角東 → 沙田 → 紅磡'){
   assert.deepEqual(seats,['n2','h1'])
   assert.equal(events.find(e=>e.save).phase,'rail')
   assert.equal(end.rides,2)
 }
 if(routes[id].title==='太子 → 鴨寮街 → 深水埗'){
   assert.deepEqual(seats,['n2'])
   assert.equal(events.find(e=>e.save).phase,'crossing')
   assert(events.some(e=>e.phase==='crossing'&&e.p.x< -1540))
 }
 if(routes[id].title==='深水埗 → 旺角東 → 大圍'){
   assert.deepEqual(seats,['n2'])
   assert.equal(end.rides,1)
   assert.equal(events.find(e=>e.save).phase,'crossing')
   assert(events.some(e=>e.phase==='rail'&&e.p.x< -1000))
   assert(events.some(e=>e.phase==='ramp'&&e.p.x< -3000&&e.p.y<0))
 }
 if(routes[id].title==='沙田公園 → 大涌橋 → 大圍'){
   assert.equal(events.find(e=>e.save).p.y,-2.1)
   assert.equal(events.filter(e=>e.phase==='crossing').length,3)
   assert.equal(end.rides,1)
 }
 if(id===71||id===72){
   assert.deepEqual(seats,[id===71?'n2':'s2'])
   assert.equal(events.find(e=>e.save).phase,'ramp')
 }
 if(id===75){
   assert.equal(end.rides,1)
   assert.deepEqual(seats,['a21','r8b'])
   const saved=events.find(e=>e.save)
   assert(saved.crowd>0&&saved.p.y===6.6)
   const legs=events.map(e=>e.airlake)
   for(const place of ['KOW→AIR','T1 抵港大堂','T1 接機大堂 B','機場巴士總站','青嶼轉車站 · 往樂園','迪欣路林蔭徑','迪欣湖'])
     assert(legs.includes(place),place)
 }
 if(id===76){
   assert.deepEqual(seats,['h3','h4'])
   assert.equal(events.find(e=>e.save).phase,'ramp')
   assert.equal(end.rides,2)
 }
 if(id===73||id===74){
   assert.equal(end.rides,id===73?1:2)
   assert.deepEqual(seats,id===73?[]:['h1'])
   const saved=events.find(e=>e.save)
   assert.equal(saved.phase,'ramp')
   assert(saved.crowd>0)
   assert.equal(events.filter(e=>e.phase==='ramp'&&!e.save&&e.p.x< -3000&&e.p.z< -1645).length,id===73?4:8)
 }
 if(id===69||id===70){
   assert.equal(end.voyages,1)
   assert.equal(end.rides,1)
   assert.equal(events.find(e=>e.save).phase,id===69?'ramp':'crossing')
 }
 if(id===67||id===68){
   assert.deepEqual(seats,id===67?['h2']:[])
   assert.equal(events.find(e=>e.save).phase,id===67?'crossing':'ramp')
   assert.equal(end.rides,id===67?1:2)
 }
 if(id===65||id===66){
   assert.deepEqual(seats,id===65?['h2']:[])
   assert.equal(events.find(e=>e.save).phase,'crossing')
   assert.equal(end.tramTrips,id===65?0:1)
 }
 if(id===63||id===64){
   assert.deepEqual(seats,id===63?['h1']:['h3','h4'])
   assert.equal(events.find(e=>e.save).phase,id===63?'ramp':'crossing')
   assert.equal(end.rides,id===63?0:2)
 }
 if(id===61||id===62){
   assert.equal(end.voyages,1)
   assert.equal(events.find(e=>e.save).sail,'seat')
 }
 if(id===59||id===60){
   assert.equal(end.tramTrips,1)
   assert.equal(events.find(e=>e.save).tram,id===59?'up':'seat')
 }
 if(id===58){
   assert.equal(end.rain,true)
   assert.equal(end.delivery.seconds,56)
   assert.equal(events.filter(e=>e.phase==='market'&&!e.save).length,1)
   assert(stats.apex>=6.11)
 }
 if(id===57){
   assert.deepEqual(seats,['h2'])
   assert(stats.visible>0&&stats.apex>=12.21)
   await page.keyboard.down('ArrowRight')
   const moved=await page.evaluate(()=>window.tick().p)
   await page.keyboard.up('ArrowRight')
   assert(gap(moved,end.p)>.04)
 }
 if(id===56){
   assert.deepEqual(seats,['h2k','h1'])
   assert(stats.visible>0)
 }
 await writeFile(dir+'/run.json',JSON.stringify({id,restored,seats,stats,errors,events},null,2)+'\n')
 console.log(id,restored,seats,stats,end.p)
}finally{await browser.close();await server.close()}
