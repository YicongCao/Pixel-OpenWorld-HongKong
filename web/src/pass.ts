import {taiRamps,taiYaw} from './taiWaiLayout'
import {stopCruise} from './autoPlay'
import {entryName,needsGate} from './airLakeAccess.ts'
import {shaRiverRamps} from './shaRiverLayout'
import {chaterCrossings,chaterLights,chaterStairs} from './chaterLayout.ts'
import {expoCrossings,expoLights,expoSlopes,expoStairs} from './expoLayout'
import {dayMenu} from './dayMenu'
import {piers,sailNames,sailLeg,sailDue} from './starTrip'
import {tstRamps,tstEntrance} from './starTstLayout'
import {centralRamps} from './starCentralLayout'
import {legSeconds} from './starSailing'
import {tramNames,tramDue,tramLeave,tramBell,tramEnd,tramLeg} from './tramRide'
import {tramIslands} from './tramIsland'
import {finished,lastBox} from './marketDay'
import {westLifts,westLiftName} from './westWalkLayout'
import {bbiLifts} from './lantauBBILayout'
import {wanLift,wanRamps} from './wanChaiLayout'
import {h1Stops,nightStops} from './eastLinksLayout'
import {controlled,lockCrossings} from './lockhartLayout'
import {hungStairs,museumArms} from './hungHomLayout'
import {modyStairs} from './modyWalkLayout'
import {repulseRamps} from './southLayout'
import {princeEscalators,princeRamps,princeSlope} from './princeLayout'
import {crossingFrom} from './sideStreets'
import { catalogue } from './catalogue'
import { beginRoute,breakPoints,onward,rangeOf,resumeRoute } from './leisure'
import {nextRamps,star,elizabeth,hkcec,interchange} from './islandNetwork'
import {austinCross} from './austinLayout'
import {routes,onwardBus,centralHome,bayHome,expoHome,available as canStart,eastAustin} from './packages'
import {shopGate} from './haiphongLayout'
import {icc,nathanGate} from './cityLayout'
import {kowloonRamps} from './kowloonDriveLayout'
import {changing,edgeOf,railLines} from './rail'
import { jordanTrip, returnTrip, portals, stationExits, nearbyEntrance, stationEntry, stationExit, railMessage } from './transfer'
import { railOptions, chooseRail } from './rail'
import { jordanPath } from './jordanLayout'
import './pass.css'
import { book, cancel, cross, go, isOpen, lines, nearestCrossing, requestStop, seats, seafront, skipWait, waitSeconds, type Game, type Line } from './journey'
import { manley, a1, jTop, linkNearby, marketGate, pier, ports, shore } from './harbourLayout'
import { planWalk, distance } from './network'
import { eastTst, validRide, gap, vehicleAt, waitPoint, title, openTop, isExpress } from './transit'

export const el = (id: string) => document.getElementById(id)!
const set = (id: string, text: string) => {
  const node=el(id)
  if(node.textContent===text)return
  // Keep a terminus name and its type legible on a two-column ticket.
  const parts=(id==='origin'||id==='destination')&&text.match(/^(.{1,5})(巴士總站|巴士轉乘站|活動中心)$/u)
  if(!parts){node.textContent=text;return}
  const pieces=parts.slice(1).map(part=>{
    const unit=document.createElement('i')
    unit.textContent=part
    return unit
  })
  node.replaceChildren(...pieces)
}
export function pass(get: () => Game, release: () => void) {
  const dialog = el('planner') as HTMLDialogElement
  const self=dayMenu(get,dialog)
  const departure = el('departure') as HTMLSelectElement
  let line: Line = 'h2', seat = 0, chosenSeat=false, walking = false
  const boardAt=el('boardAt') as HTMLSelectElement
  const segment=el('segment') as HTMLSelectElement
  const destination=el('walkTo') as HTMLSelectElement
  const after=el('after') as HTMLSelectElement
  for(const name of ports.keys()) destination.add(new Option(name,name))
  const direction=el('direction') as HTMLSelectElement
  const preset=el('preset') as HTMLSelectElement
  const railTo=el('railTo') as HTMLSelectElement
  const selectBox=(id:string)=>el(id) as HTMLSelectElement
  const lantau=selectBox('lantau')
  lantau.onchange=()=>select(lantau.value as Line)
  const sight=selectBox('sight'),range=selectBox('length'),period=selectBox('period')
  const finish=selectBox('finishAt'),append=selectBox('appendPlan')
  function endingsOfPlan(){
    const route=routes[Number(preset.value)]
    finish.replaceChildren(...[...breakPoints(route.steps)].reverse().map(([key,name],i)=>
      new Option((i?'遊至　':'全程　')+name,String(key))))
    append.value='-1'
    refresh()
  }
  function accessiblePlans(){
    const g=get()
    const show=routes.map((_,i)=>(range.value==='all'||range.value===rangeOf(i))&&canStart(g,i))
    for(const o of preset.options)o.hidden=o.disabled=!show[Number(o.value)]
    if(!show[Number(preset.value)])preset.selectedIndex=Math.max(0,show.indexOf(true))
    endingsOfPlan()
  }
  let combined=false, lastStation=''
  routes.forEach((r,i)=>preset.add(new Option(r.title,String(i))))
  append.add(new Option('不加行程','-1'))
  const home={...get(),p:{...get().p,...manley}}
  routes.forEach((r,i)=>{if(canStart(home,i))append.add(new Option('再接　'+r.title,String(i)))})
  range.onchange=accessiblePlans
  preset.onchange=endingsOfPlan
  finish.onchange=()=>{append.value='-1';refresh()}
  append.onchange=()=>refresh()
  sight.onchange=()=>select(sight.value as Line)
  direction.onchange=()=>{line=direction.value as Line;list()}
  const indices=()=>[Number(boardAt.value),Number(segment.value)]
  function endings(selected?:number){
    const route=lines[line]
    const keep=selected??Number(segment.value)
    segment.replaceChildren()
    route.stops.forEach((s,j)=>{
      if(validRide(route,Number(boardAt.value),j))segment.add(new Option('落車　'+s.name,String(j)))
    })
    segment.value=String(validRide(route,Number(boardAt.value),keep)?keep:route.stops.length-1)
    refresh()
  }
  boardAt.onchange=()=>endings()
  function list(index=0) {
    const route=lines[line]
    boardAt.replaceChildren()
    route.stops.forEach((s,i)=>{
      if(validRide(route,i,route.stops.length-1)) boardAt.add(new Option('上車　'+s.name,String(i)))
    })
    boardAt.value=String(index)
    endings(route.stops.length-1)
  }
  segment.onchange=destination.onchange=()=>refresh()
  const places = seats.map((_,i) => {
    const button = document.createElement('button')
    button.onclick = () => { seat = i; chosenSeat=true; refresh() }
    el('seats').appendChild(button)
    return button
  })
  function refresh() {
    const ordinary=line==='n2'||line==='s2'
    const tab=combined?'combo':walking?'onFoot':ordinary?'ordinary':openTop(line)?'h2':isExpress(line)?'a21':line
    for(const id of ['h2','kmb','ordinary','a21','onFoot','combo']) el(id).setAttribute('aria-pressed',String(tab===id))
    direction.hidden=tab!=='ordinary'
    if(ordinary) direction.value=line
    lantau.hidden=tab!=='a21'
    if(!lantau.hidden)lantau.value=line
    sight.hidden=tab!=='h2'
    if(!sight.hidden)sight.value=line
    preset.hidden=el('scope').hidden=finish.hidden=!combined
    append.hidden=true
    for(const id of ['seatTitle','seats','departure']) el(id).hidden=walking
    boardAt.hidden=segment.hidden=combined||walking||boardAt.options.length===1
    destination.hidden=!walking
    if(combined) {
      const selection=routes[Number(preset.value)]
      segment.hidden=destination.hidden=after.hidden=departure.hidden=true
      const chosen=selection.steps.slice(0,Number(finish.value))
      append.hidden=chosen.at(-1)!=='文利大廈'
      const continuation=!append.hidden&&routes[Number(append.value)]
      if(continuation)chosen.push(...continuation.steps)
      const bus=chosen.find(s=>s.startsWith('!'))
      if(!chosenSeat)seat=bus?.startsWith('!a21!')||bus?.startsWith('!r8')||get().rain?2:0
      el('seatTitle').hidden=el('seats').hidden=!bus
      places.forEach((button,i)=>{
        button.textContent=(bus?.startsWith('!h')&&i<2?'露天':'有蓋')+' · '+seats[i].label
        button.setAttribute('aria-pressed',String(i===seat))
      })
      set('origin','目前位置'); set('originEn','')
      set('destination',continuation?continuation.steps.at(-1)!:breakPoints(selection.steps).get(Number(finish.value))??''); set('destinationEn','')
      const ok=!preset.selectedOptions[0]?.disabled && canStart(get(),Number(preset.value))
      set('ticketLine',ok?selection.summary:'此處沒有可出發的行程')
      el('start').toggleAttribute('disabled',!ok)
      return
    }
    if(walking) {
      const g=get()
      const dest=needsGate(g.p,ports.get(destination.value)!,g.hour)?entryName:destination.value
      const path=planWalk(g.p,ports.get(dest)!)
      const meters=path.reduce((total,p,i)=>total+distance(i?path[i-1]:get().p,p),0)
      set('origin','目前位置');set('originEn','');set('destination',dest);set('destinationEn','')
      set('ticketLine',path.length?(dest===destination.value?'步行　':'閉園　步行至入口　')+Math.ceil(meters)+' 米':'尚未連通')
      el('start').toggleAttribute('disabled',!path.length)
      after.hidden=true
      return
    }
    el('start').removeAttribute('disabled')
    const route = lines[line]
    const [from,to]=indices()
    const a = route.stops[from], b = route.stops[to]
    const connection=b===lines.a21.stops[2]?(line==='a21'?'eastBay':'cityBay'):
      line.startsWith('r8')&&to===1?'park':line==='r8b'&&to===2?'terminal':b===star?'central':b===elizabeth?'bay':b===hkcec?'expo':b===eastTst?'tst':''
    after.hidden=!connection
    for(const option of after.options){
      option.hidden=option.disabled=option.value!=='stop' && (option.dataset.stop??'tst')!==connection
    }
    if(after.hidden || after.selectedOptions[0]?.disabled)after.value='stop'
    set('origin', a.name); set('originEn', a.en); set('destination', b.name); set('destinationEn', b.en)
    if(!chosenSeat)seat=isExpress(line)||get().rain?2:0
    set('ticketLine', title(line)+(line.startsWith('r8')?'　經迪欣湖':line==='h1'&&(get().hour>=18||get().hour<6)?'　遊戲夜班':'　單程'))
    places.forEach((button,i) => {
      const open = openTop(line) && i < 2
      button.textContent = (open ? '露天' : '有蓋') + ' · ' + seats[i].label
      button.setAttribute('aria-pressed', String(i === seat))
    })
    const walk=planWalk(get().p,waitPoint(a))
    const available=walk.length>0
    departure.options[1].disabled=!available
    if(!available && departure.value==='walk') departure.value='start'
    const d = walk.reduce((total,p,i)=>total+distance(i?walk[i-1]:get().p,p),0)
    departure.options[1].text = available ? '步行到站候車　約 ' + Math.ceil(d) + ' 米' : '目前所在街區未接通此站'
  }
  function show(service?: Line, index=0) {
    if (get().phase !== 'foot') return
    release()
    self.show()
    combined=walking=false
    if (get().rain) seat=2
    if (service) line = service
    departure.value = service ? 'walk' : 'start'
    after.value='stop'
    const next=onward(get())
    el('resumeTrip').hidden=!next
    set('resumeTrip',next??'')
    period.value='-1'
    if(get().lastPlan>=0 && routes[get().lastPlan])preset.value=String(get().lastPlan)
    list(index)
    dialog.showModal()
  }
  el('resumeTrip').onclick=()=>{if(resumeRoute(get()))dialog.close()}
  el('dismiss').onclick = () => dialog.close()
  el('tours').onclick = () => show()
  el('start').onclick = () => {
    const g=get()
    if(combined){
      g.seat=seat
      if(!beginRoute(g,Number(preset.value),Number(finish.value),Number(period.value),append.hidden?-1:Number(append.value)))return
    }else if(walking) go(g,ports.get(destination.value)!,false,destination.value)
    else {
      const [from,to]=indices()
      g.suspended=[]
      book(g,line,from,to,seat,departure.value as 'walk'|'start'|'next')
      g.itinerary=Object.hasOwn(onwardBus,after.value)?[...onwardBus[after.value]]:
        after.value==='central'?[...centralHome]:after.value==='bay'?[...bayHome]:
        after.value==='expo'?[...expoHome]:after.value==='tml'?[...eastAustin]:after.value==='harbour' ? Object.keys(seafront) :
        after.value==='jordan' ? [...jordanTrip] : after.value==='round' ? [...jordanTrip,...returnTrip] : []
    }
    dialog.close()
  }
  function select(l:Line){combined=walking=false;line=l;list()}
  catalogue(select)
  el('h2').onclick=()=>select('h2')
  el('kmb').onclick=()=>select('kmb')
  el('a21').onclick=()=>select(lantau.value as Line)
  el('ordinary').onclick=()=>select(direction.value as Line)
  el('onFoot').onclick=()=>{
    combined=false;walking=true
    const start=get().p
    for(const option of destination.options)option.disabled=!planWalk(start,ports.get(option.value)!).length
    if(destination.selectedOptions[0]?.disabled)destination.selectedIndex=Math.max(0,[...destination.options].findIndex(o=>!o.disabled))
    refresh()
  }
  el('combo').onclick=()=>{
    combined=true;walking=false
    range.value='all'
    accessiblePlans()
  }
  el('pace').onclick=()=>{const g=get();g.speed=g.speed===1?3:g.speed===3?6:1}
  el('skip').onclick = () => skipWait(get())
  el('action').onclick = () => {
    const g = get()
    if(g.autoPlay){stopCruise(g);return}
    if(g.rail) {
      const choices=railOptions(g.rail)
      const option=choices.find(v=>v.id===railTo.value)??choices[0]
      if(g.itinerary.length) g.itinerary=[]
      else if(option) chooseRail(g.rail,option.id)
      else if(g.rail.id==='ETS') {
        stationExit(g,'J')
        g.itinerary=['尖沙咀站','@L']
      }
    } else if(g.tram&&g.tram.step!=='wait')tramBell(g)
    else if (g.phase === 'seated') requestStop(g)
    else cancel(g)
  }
  let interact = () => {}
  el('context').onclick = () => interact()
  return {
    dialog, show,
    use() {
      if (!el('context').hidden) interact()
      else if (!el('action').hidden) el('action').click()
      else if(get().autoPlay)stopCruise(get())
    },
    update(g: Game) {
      self.sync(g)
      const { phase, p } = g
      const seated = phase === 'seated'
      el('left').hidden = el('right').hidden = !seated&&g.sail?.step!=='seat'&&g.tram?.step!=='seat'
      const touring=el('autoPlay')
      touring.hidden=!g.autoPlay&&(phase!=='foot'||!!g.itinerary.length)
      if(touring.getAttribute('aria-pressed')!==String(g.autoPlay)){
        touring.setAttribute('aria-pressed',String(g.autoPlay))
        set('cruiseLabel',g.autoPlay?'停止巡遊':'自動巡遊')
      }
      el('tours').hidden = phase !== 'foot'||g.autoPlay
      el('tracker').hidden = phase === 'foot'
      let prompt = '', message = '', action = '', fraction = 0
      const route = lines[g.line]
      const v = vehicleAt(g.line,g.clock)
      el('portal').hidden=el('other').hidden=el('third').hidden=railTo.hidden=true
      if(g.rail?.phase!=='hall')lastStation=''
      if(g.sail){
        const r=g.sail,stop=sailNames[1-r.from]
        const labels={wait:'上層候船室　'+Math.max(0,Math.ceil(sailDue(r)-g.clock))+' 秒',
          board:'沿跳板上船',seat:stop,land:stop+'　落船'}
        message=labels[r.step]
        fraction=Math.max(0,Math.min(1,(g.clock-r.call)/legSeconds))
        if(r.step==='wait'){
          action='取消'
          const choose=el('other')
          choose.hidden=false
          set('other','換座　'+['後左','後右','前左','前右'][r.from?3-r.seat:r.seat])
          choose.onclick=()=>{r.seat=(r.seat+1)%4}
        }
      } else if(g.tram){
        const r=g.tram
        const stop=tramNames[r.to]
        const labels={wait:tramNames[r.from]+'　'+Math.max(0,Math.ceil(tramDue(r)-g.clock))+' 秒',
          entry:'後門上車',up:'上樓',aisle:'車廂',seat:stop,down:'落樓',pay:'前門拍卡',exit:stop+'　落車'}
        message=labels[r.step]
        fraction=Math.max(0,Math.min(1,(g.clock-tramDue(r))/(tramLeave(r)-tramDue(r))))
        if(r.step==='wait'){
          action='取消'
          const choose=el('other')
          choose.hidden=false
          set('other',r.upper?'改坐下層':'改坐上層')
          choose.onclick=()=>{r.upper=!r.upper}
        }else if(r.from===0&&g.clock<tramLeave({...r,to:1})-5.3&&(r.to===2||g.bell)){
          action=g.bell?'取消響鐘':'43E 落車'
        }
      } else if(g.rail) {
        const r=g.rail
        message=railMessage(r)
        if(g.itinerary.length) action='停止接駁'
        else if(r.phase==='hall') {
          const choices=railOptions(r)
          if(lastStation!==r.id){
            railTo.replaceChildren(...choices.map(q=>new Option(q.label,q.id)))
            lastStation=r.id
          }
          railTo.hidden=choices.length<=1
          action=choices.length>1?'乘車':choices[0]?.label??''
          if(r.id==='ETS'){
            el('other').hidden=false
            set('other','往尖沙咀')
            el('other').onclick=()=>{ stationExit(g,'J'); g.itinerary=['尖沙咀站','@L'] }
          }
          const options=stationExits(r)
          options.forEach((id,i)=>{
            const btn=el(['portal','other','third'][i])
            btn.hidden=false
            btn.textContent=id==='L'?'往尖東':id.split('-').at(-1)+' 出口'
            btn.onclick=()=>{
              stationExit(g,id)
              if(id==='L')g.itinerary=['行人隧道','@J']
            }
          })
        }
      } else if (phase === 'foot') {
        const link=linkNearby(p)
        const nearby = (Object.keys(lines) as Line[]).flatMap(line=>lines[line].stops.slice(0,-1)
          .map((stop,index)=>({line,stop,index}))).find(q=>gap(p,waitPoint(q.stop))<4.4 && p.y>0)
        const arm=crossingFrom(p)
        const entrance=nearbyEntrance(g)
        const ramp=[...tstRamps,...centralRamps,...westLifts,...kowloonRamps,...nextRamps,...princeEscalators.filter(([a])=>distance(a,p)<1.65),austinCross,wanLift,...bbiLifts]
          .map(pair=>({pair,d:Math.min(...pair.map(pt=>distance(pt,p)))}))
          .filter(c=>c.d<1.65).sort((a,b)=>a.d-b.d)[0]?.pair
        const island=tramIslands.findIndex(s=>gap(s.wait,p)<1.6&&Math.abs(p.y-.22)<.01)
        const approach=tramIslands.findIndex(s=>gap(s.gate,p)<1.329&&Math.abs(p.y-.22)<.01)
        const out=tramIslands.findIndex(s=>s.path.some(q=>gap(q,p)<1.67)&&Math.abs(p.y-.22)<.01)
        const lobby=piers.findIndex(q=>distance(q,p)<1.78)
        if(lobby>=0){
          prompt='乘天星小輪往 '+(lobby?'尖沙咀':'中環')
          interact=()=>{g.itinerary=[sailNames[lobby],sailLeg(lobby)]}
        }else if(distance(p,tstEntrance)<2.3){
          prompt='往上層候船室'
          interact=()=>go(g,piers[0],false,sailNames[0])
        }else if(island>=0&&[0,1,3].includes(island)){
          const end=tramEnd(island)
          prompt='乘電車往 '+tramNames[end]
          interact=()=>{g.itinerary=[tramNames[island],tramLeg(island,end)]}
        }else if(out>=0){
          prompt='返回行人路'
          interact=()=>go(g,tramIslands[out].gate,false,prompt)
        }else if(approach>=0&&[0,1,3].includes(approach)&&(!arm||p.facing!=='front')){
          prompt='前往 '+tramNames[approach]
          interact=()=>go(g,tramIslands[approach].wait,false,prompt)
        }else if(ramp){
          const other=distance(ramp[0],p)<1.65?ramp[1]:ramp[0]
          const up=(other.y??.22)>p.y
          const river=shaRiverRamps.findIndex(pair=>pair===ramp)
          prompt=princeEscalators.some(r=>r===ramp)?(up?'乘扶手電梯上橋':'乘扶手電梯下行'):
            ramp===repulseRamps[0]||ramp===repulseRamps[2]?(up?'沿樓梯上行':'沿樓梯落海灘道'):
            repulseRamps.some(r=>r===ramp)?(up?'沿斜道上行':'沿斜道下行'):
            ramp===taiRamps[1]||ramp===taiRamps[2]?(up?'沿斜道上行':'沿斜道落行人隧道'):
            taiRamps.some(r=>r===ramp)?(up?'沿樓梯上行':'沿樓梯下行'):
            ramp===princeSlope?(up?'沿斜道上行':'沿斜道下行'):
            princeRamps.some(r=>r===ramp)?(up?'沿樓梯上行':'沿樓梯下行'):
            river===1||river===2?(up?'沿斜道上瀝源橋':'沿斜道落橋'):
            river>=0?(up?'上瀝源橋樓梯':'沿樓梯落河畔'):
            expoSlopes.some(s=>s===ramp)?(up?'沿斜道上平台':'沿斜道落地面'):
            chaterStairs.some(s=>s===ramp)||expoStairs.some(s=>s===ramp)?(up?'沿樓梯上行':'沿樓梯下行'):hungStairs.some(s=>s===ramp)?(up?'上暢運道天橋':'沿樓梯落街'):westLifts.some(s=>s===ramp)?westLiftName(ramp[0].z,up):modyStairs.some(s=>s===ramp)?(up?'上梳士巴利道天橋':'沿樓梯落街'):bbiLifts.some(pair=>ramp===pair)?(up?'乘升降機到月台':'乘升降機到隧道'):ramp===wanLift?(up?'乘升降機上天橋':'乘升降機落街'):
            ramp===wanRamps[1]?(up?'乘扶手電梯上樓':'乘扶手電梯落樓'):up?'上樓':'落樓'
          interact=()=>go(g,other,false,prompt)
        }else if(arm){
          prompt='過'+arm.name
          interact=()=>cross(g)
        }else if(entrance) {
          prompt='進入'+portals[entrance].name
          interact=()=>stationEntry(g,entrance)
        } else if(gap(p,jordanPath.at(-1)!)<4) {
          prompt='乘港鐵返回廣東道'
          interact=()=>{g.itinerary=[...returnTrip]}
        } else if(link) {
          prompt = p.y<0 ? link===jTop?'上斜道 · J':'升降機 · 海濱' : link.x>245?'升降機 · 地下':'沿斜道落大堂'
          interact = ()=>go(g,link)
        } else if(gap(p,marketGate)<3.6) {
          prompt='經海防道往尖沙咀站 A1'
          interact=()=>go(g,a1,false,'尖沙咀站 A1')
        } else if(gap(p,a1)<4) {
          prompt='步行回廣東道'
          interact=()=>go(g,marketGate,false,'廣東道')
        } else if(g.trips && isExpress(g.line) && p.y>0 && gap(p,route.stops[g.to])<6.2){
          // The middle door is 4.46 units away from the boarding queue.
          // Choose the connection from the actual arrival, not the first
          // matching line at the shared kerb.
          const name=g.line==='a21'
            ?g.to===2?'青嶼轉車站 · 往樂園':g.to===7?'銀行中心廣場':''
            :g.to===1?'迪欣湖':g.line==='r8b'?'迪士尼站 A':''
          if(name){
            prompt='步行往'+name
            interact=()=>go(g,ports.get(name)!,false,name)
          }else{
            const index=g.line==='r8a'?2:g.to
            prompt='A21　'+lines.a21.stops[index].name+' 上車'
            interact=()=>show('a21',index)
          }
        } else if(p.x>430 || p.z<-540){
          if(nearby){
            prompt=title(nearby.line)+'　'+nearby.stop.name+' 上車'
            interact=()=>show(nearby.line,nearby.index)
          }else if(g.trips && gap(p,route.stops[g.to])<10){
            const point=route.stops[g.to]
            const name=point===star?'中環7號碼頭':point===elizabeth?'銅鑼灣站 C':
              point===hkcec?'灣仔站 A5':point===interchange?'紅磡站 D1 外':''
            if(name){
              prompt='步行往'+name
              interact=()=>go(g,ports.get(name)!,false,name)
            }
          }
        } else if(p.x>=285 || (p.z>396 && p.x>-125)) {
          prompt=g.bay?'望向岸邊':'望向維港'
          interact=()=>{g.bay=!g.bay}
        } else if(gap(p,shore)<4) {
          prompt='沿海濱往天星碼頭'
          interact=()=>go(g,pier,false,'天星碼頭')
        } else if(gap(p,pier)<5) {
          prompt='步行回廣東道'
          interact=()=>go(g,marketGate,false,'廣東道')
        } else if (g.trips&&route.stops[g.to]===nightStops[1]&&gap(p,nightStops[1])<8&&gap(p,waitPoint(nightStops[1]))>2.6) {
          prompt='過天橋往星光大道站'
          interact=()=>go(g,waitPoint(h1Stops[1]),false,'星光大道站')
        } else if (nearby) {
          prompt = title(nearby.line) + '　' + nearby.stop.name + ' 上車'
          interact = () => show(nearby.line,nearby.index)
        } else if (shopGate(p) || nathanGate(p) || Math.abs(nearestCrossing(p)-p.x) < 2.6 && p.z > -5 && p.z<18) {
          prompt = '過馬路'
          interact = () => cross(g)
        } else if (g.trips && gap(p,route.stops[g.to]) < 10) {
          if(route.stops[g.to]===eastTst) {
            prompt='經尖東站 J 往海濱'
            interact=()=>go(g,shore,false,'海濱')
          } else if(route.stops[g.to]===icc){
            prompt='經圓方往 M+'
            interact=()=>go(g,ports.get('M+ 前地')!,false,'M+ 前地')
          } else if(!isExpress(g.line)) {
            prompt = '步行回文利大廈'
            interact = () => go(g, {x:4.5,z:-2.8})
          }
        }
      } else if(phase==='market'){
        message=g.market.seconds<11?'通菜街　送貨':g.market.seconds<lastBox-5?'女人街　上架':'女人街　收箱'
        fraction=g.market.seconds/finished
        action='自由行走'
      } else if (phase === 'approach' || phase === 'signal') {
        if(phase==='signal'){
          const near=(pair:typeof museumArms[number]|typeof lockCrossings[number])=>pair.some(q=>distance(q,p)<1.9)
          const caution=chaterCrossings.some((pair,i)=>!chaterLights(i)&&near(pair))||expoCrossings.some((pair,i)=>!expoLights(i)&&near(pair))||museumArms.some(near)||lockCrossings.some((pair,i)=>!controlled(i)&&near(pair))
          message=caution?'留意來車':'等候綠燈'
        }else message=g.board ? '步行往' + route.stops[g.from].name : g.destination?'步行往'+g.destination:'步行中'
        action = '取消'
      } else if (phase === 'crossing') message = '過馬路'
      else if(phase==='ramp') message=p.x>240&&p.x<265&&p.z>50&&p.z<64?'天星碼頭 · 樓梯':p.z>9800?'機場 · 樓梯':p.z>5000?'大嶼山 · 步道':p.x<-3000&&taiYaw(p)!==undefined?'大圍 · 步道':p.x<-3000&&p.z< -1645?'瀝源橋':p.x<-3000?'沙田 · 樓梯':p.x>3080&&p.x<3310?'淺水灣 · 泳灘步道':p.x>2300?'赤柱 · 平台':p.x>1080&&p.x<1280?(p.x>1185?'灣仔 · 街市':p.x>1130?'灣仔 · 利東街':'灣仔 · 柯布連道'):p.x>430?'港島 · 天橋':p.z< -500&&p.x<0?'紅磡 · 天橋':p.z>330?'西九 · 樓梯':p.x< -989&&p.z< -287?'旺角 · 聯運街步道':p.x< -900?'旺角 · 扶手電梯':p.x<0?'柯士甸 · F 斜道':'尖東站 · J 斜道'
      else if(phase==='lift') message='升降機'
      else if (phase === 'queue') {
        const seconds = Math.ceil(waitSeconds(g))
        message = route.stops[g.from].name + (seconds ? '　約 ' + seconds + ' 秒到站' : '　先落後上')
        action = '取消'
      } else if (phase === 'boarding') message = p.y < .55 ? '前門上車' : p.y < 2.46 ? '上樓' : isOpen(g) ? '露天座位' : '前往座位'
      else if (phase === 'leaving') message = route.stops[g.to].name + '　落車'
      else if (seated) {
        const next = route.stops[v.index]
        message = v.parked ? next.name : '下一站　' + next.name
        fraction = (v.index-g.from-(v.parked ? 0 : 1-v.fraction))/(g.to-g.from)
        action = g.bell ? '取消響鐘' : '按鐘'
      }
      if(g.plan&&!g.plan.paused&&(action==='取消'||action==='停止接駁'))action=''
      if(g.autoPlay){
        if(phase!=='seated')action=''
        if(phase==='foot')prompt=''
      }
      if(g.error) {prompt=g.error;interact=()=>{g.error=''}}
      el('pace').hidden=['boarding','leaving','signal'].includes(phase)
      set('pace',g.speed+'×')
      set('context',prompt); el('context').hidden = !prompt
      const edge=g.rail && (g.rail.phase==='transfer'?changing(g.rail):edgeOf(g.rail))
      set('code',g.sail?'天星小輪':g.tram?(g.tram.from<3?'東行電車':'西行電車'):g.rail ? edge?railLines[edge.line].name:'港鐵' : g.board || ['queue','boarding','seated','leaving'].includes(phase) ? title(g.line) : '步行')
      set('notice',message)
      el('skip').hidden=g.sail?g.sail.step!=='wait'||sailDue(g.sail)-g.clock<5:g.tram?g.tram.step!=='wait'||tramDue(g.tram)-g.clock<5:phase !== 'queue' || waitSeconds(g) < 5
      set('action',action); el('action').hidden = !action
      el('progress').style.width = (90*fraction).toFixed(1) + '%'
    },
  }
}
