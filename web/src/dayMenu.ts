import {choices,forecast,leaveDay,recommended,startDay} from './dayPlanner'
import {places,type Choice} from './dayRoute'
import {maxStops} from './dayState'
import type {Game} from './journey'

export function dayMenu(get:()=>Game,dialog:HTMLDialogElement){
  const node=(s:string)=>document.getElementById(s)!
  const button=(s:string)=>node(s) as HTMLButtonElement
  const select=(s:string)=>node(s) as HTMLSelectElement
  const sheet=node('daySheet'),list=node('dayStops'),ticket=node('ticket'),services=node('usual')
  const when=select('dayWhen'),way=select('dayWay'),depart=button('dayGo'),add=button('dayAdd')
  let stops:string[]=[],continuing=false
  for(const [key,label] of Object.entries(choices))way.add(new Option(label,key))
  for(const o of select('period').options)when.add(new Option(o.text,o.value))
  const option=()=>way.value as Choice
  const status=node('daySummary')
  function update(){
    const trip=forecast(get(),stops,option(),Number(when.value),continuing)
    depart.disabled=!trip
    status.textContent=trip?'約 '+trip.minutes+' 分鐘　'+trip.modes.join(' → '):'此處無法接續，請更改行程或回到行人路'
    const rides=node('transfers')
    rides.replaceChildren()
    for(const {mode,from,to} of trip?.rides??[]){
      const row=document.createElement('li'),line=document.createElement('b')
      line.textContent=mode
      row.append(line,document.createTextNode(from+' → '+to))
      rides.append(row)
    }
    node('dayDetails').hidden=!trip?.rides.length
    add.disabled=stops.length>=maxStops
  }
  function rows(){
    list.replaceChildren()
    stops.forEach((s,i)=>{
      const row=document.createElement('li'),to=document.createElement('select')
      to.setAttribute('aria-label','第 '+(i+1)+' 站')
      for(const name of places)to.add(new Option(name,name))
      to.value=s
      to.onchange=()=>{stops[i]=to.value;update()}
      function control(label:string,glyph:string,run:()=>void,disabled=false){
        const btn=document.createElement('button')
        btn.setAttribute('aria-label',label+' '+s)
        btn.disabled=disabled
        btn.textContent=glyph
        btn.onclick=()=>{run();rows()}
        row.append(btn)
      }
      row.append(to)
      control('上移','↑',()=>{[stops[i-1],stops[i]]=[stops[i],stops[i-1]]},i===0)
      control('移除','×',()=>stops.splice(i,1),stops.length===1)
      list.append(row)
    })
    update()
  }
  function toggle(active:boolean){
    ticket.hidden=services.hidden=active
    sheet.hidden=!active
    node('planTitle').textContent=active?'自選行程':'自動遊歷'
    button('tailor').textContent=active?'返回':'自選行程'
    node('catalogue').hidden=active
    dialog.scrollTop=0
  }
  function open(resume:boolean){
    const d=get().plan
    continuing=resume&&!!d?.remaining.length
    stops=continuing?[...d!.remaining]:[...recommended]
    way.value=continuing?d!.choice:'deck'
    when.value='-1'
    node('dayDetails').removeAttribute('open')
    const walked=node('visited')
    walked.hidden=!continuing||!d?.visited.length
    walked.textContent=walked.hidden?'':'已到　'+d!.visited.join(' → ')
    depart.textContent=continuing?'從這裏繼續':'出發'
    toggle(true)
    rows()
  }
  add.onclick=()=>{
    stops.push(places.find(name=>!stops.includes(name))??places[0])
    rows()
    list.querySelector('li:last-child select')?.scrollIntoView({block:'nearest'})
  }
  when.onchange=way.onchange=update
  depart.onclick=()=>{
    if(startDay(get(),stops,option(),Number(when.value),continuing))dialog.close()
    else update()
  }
  button('tailor').onclick=()=>sheet.hidden?open(false):toggle(false)
  button('resumeDay').onclick=()=>open(true)
  button('dayFree').onclick=()=>leaveDay(get())
  return {
    show(){
      toggle(false)
      const d=get().plan
      node('resumeDay').hidden=!d?.paused||!d.remaining.length
      if(d?.remaining.length)node('resumeDay').textContent='繼續行程　'+d.remaining[0]+' ›'
    },
    sync(g:Game){
      const d=g.plan,btn=button('dayFree')
      btn.hidden=!d||d.paused
      if(!d||d.paused)return
      const later=g.rail&&g.rail.phase!=='hall'||g.phase==='seated'||g.tram?.step==='seat'||g.sail?.step==='seat'
      const label=d.stopSoon?'取消離隊':later?(g.sail?'落船後自由行':g.rail?'出站後自由行':'落車後自由行'):'自由行'
      const title='下一站　'+d.remaining[0]
      if(btn.title!==title)btn.title=title
      if(btn.textContent!==label)btn.textContent=label
    }
  }
}
