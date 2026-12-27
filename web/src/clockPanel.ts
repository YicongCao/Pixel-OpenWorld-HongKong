import type { Game } from './journey'
import {clockFace,hours,setHour,timeModes} from './day'
import './clockPanel.css'

const days=['星期一','星期二','星期三','星期四','星期五','星期六','星期日']
const sun='M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'
const moon='M11 2A10 10 0 1 0 22 14A9 9 0 0 1 11 2ZM19 2v5m-2.5-2.5h5'
const horizon='M2 17h20M6 21h12M6 14a6 6 0 1 1 12 0M12 2v2M2 7l2 2m16 0 2-2'
const shower='M5 15a4 4 0 0 1 0-8a6 6 0 0 1 12 1a3.5 3.5 0 0 1 1 7ZM8 18l-1 3m6-3-1 3m6-3-1 3'
export function clockPanel(get:()=>Game,release:()=>void,weather:()=>void){
  const el=(id:string)=>document.getElementById(id)!
  const toggle=el('clock'),panel=el('timePanel'),time=el('clockValue')
  const slider=el('hour') as HTMLInputElement
  const switches=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-rate]'))
  const setOpen=(open:boolean)=>{
    release()
    panel.hidden=!open
    toggle.setAttribute('aria-expanded',String(open))
    if(open)update()
  }
  function update(){
    const g=get(),h=g.hour
    const face=clockFace(h)
    if(time.textContent!==face)time.textContent=face
    const glyph=g.rain?shower:h<5.5||h>=19?moon:h<7.5||h>=17?horizon:sun
    const icon=el('skyIcon')
    if(icon.getAttribute('d')!==glyph)icon.setAttribute('d',glyph)
    if(panel.hidden)return
    const v=String(Math.min(1439,Math.floor(h*60+.0000001)))
    if(!slider.matches(":active")&&slider.value!==v)slider.value=v
    if(slider.getAttribute('aria-valuetext')!==face)slider.setAttribute('aria-valuetext',face)
    for(const [key,s]of [['weekday',days[g.day%7]],['weather',g.rain?'有雨':'天晴']]){
      if(el(key).textContent!==s)el(key).textContent=s
    }
    for(const b of switches){
      const pressed=String(b.dataset.rate===g.timeMode)
      if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed)
    }
  }
  toggle.onclick=()=>setOpen(!!panel.hidden)
  el('weekday').onclick=()=>{get().day++;update()}
  el('weather').onclick=()=>{weather();update()}
  slider.oninput=()=>{setHour(get(),Number(slider.value)/60);update()}
  for(const [h,tag] of [[6.25,'日出'],[hours[1],'正午'],[18.25,'日落'],[0,'午夜']] as const){
    const b=document.createElement('button')
    b.textContent=tag
    b.onclick=()=>{setHour(get(),h);update()}
    el('dayMarks').appendChild(b)
  }
  for(const b of switches)b.onclick=()=>{
    const mode=timeModes.find(m=>m===b.dataset.rate)
    if(mode)get().timeMode=mode
    update()
  }
  document.addEventListener('pointerdown',e=>{
    if(!panel.hidden&&!panel.contains(e.target as Node)&&!toggle.contains(e.target as Node))setOpen(false)
  },true)
  return {update,key(e:KeyboardEvent){
    if(e.code==='KeyT'){
      if(!e.repeat)setOpen(!!panel.hidden)
      return true
    }
    if(panel.hidden)return false
    if(e.code==='Escape'){setOpen(false);toggle.focus();e.preventDefault();return true}
    if(e.code==='KeyB'){setOpen(false);return false}
    return panel.contains(e.target as Node)||e.target===toggle
  }}
}
