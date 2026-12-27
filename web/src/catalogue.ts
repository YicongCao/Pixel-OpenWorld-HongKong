import archive from '../../data/blocks/tst-canton-demo/network-index.json?url'
import { directory,search,type Index,type Mode,type Pattern } from './directory'
import { lines,type Line } from './transit'

export function catalogue(choose:(line:Line)=>void) {
  const byId=(id:string)=>document.getElementById(id)!
  const panel=byId('directory') as HTMLDialogElement
  const mode=byId('transport') as HTMLSelectElement
  const input=byId('lookup') as HTMLInputElement
  const results=byId('results')
  const count=byId('count')
  const back=byId('allLines')
  let data:Index|undefined, rows:Pattern[]=[],hits:Pattern[]=[],limit=40
  function make(tag:string,text:string) {
    const elem=document.createElement(tag)
    elem.textContent=text
    return elem
  }
  function show(entry:Pattern) {
    results.replaceChildren()
    count.textContent=entry.label+'　'+entry.detail+' · '+entry.points.length+' 站'
    back.hidden=false
    const line=entry.play
    for(const take of entry.sections??[]){
      const stops=lines[take].stops
      const go=make('button','可乘　'+stops[0].name+' → '+stops.at(-1)!.name)
      go.className='openSection'
      go.onclick=()=>{panel.close();choose(take)}
      results.append(go)
    }
    const list=document.createElement('ol')
    for(const [i,p] of entry.points.entries()){
      const row=document.createElement('li')
      row.append(make('i',String(i+1)),make('b',p.name),make('small',p.en+' · '+p.key))
      if(p.active)row.className='served'
      if(p.use||p.active)row.append(make('em',p.use||(line?'可乘':'已開放')))
      list.append(row)
    }
    results.append(list)
    results.scrollTop=0
  }
  function fill(){
    back.hidden=true
    results.replaceChildren()
    count.textContent=hits.length?hits.length+' 個方向':'找不到路線或車站'
    for(const r of hits.slice(0,limit)){
      const item=document.createElement('button')
      const active=r.points.filter(p=>p.active).length
      item.append(make('strong',r.label),make('small',r.summary))
      if(active)item.append(make('em',active+' 站'))
      item.onclick=()=>show(r)
      results.append(item)
    }
    if(hits.length>limit){
      const more=make('button','顯示更多')
      more.onclick=()=>{const y=results.scrollTop;limit+=40;fill();results.scrollTop=y}
      results.append(more)
    }
  }
  function filter(){
    if(!data)return
    hits=search(rows,input.value)
    limit=40
    fill()
    results.scrollTop=0
  }
  function load(){
    if(!data)return
    rows=directory(data,mode.value as Mode)
    filter()
  }
  byId('catalogue').onclick=async()=>{
    panel.showModal()
    count.textContent='載入中…'
    input.value=''
    input.focus()
    try{
      if(!data){
        const response=await fetch(archive)
        if(!response.ok)throw new Error(String(response.status))
        data=await response.json() as Index
      }
      load()
    }catch{
      count.textContent='目錄暫時無法載入，請關閉後重試'
    }
  }
  byId('closeDirectory').onclick=()=>panel.close()
  back.onclick=filter
  mode.onchange=()=>{input.value='';load()}
  input.oninput=filter
}
