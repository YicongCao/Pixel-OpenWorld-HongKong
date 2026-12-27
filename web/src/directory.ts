import { type Line, lines } from './transit.ts'
import { type RailLine, railLines,stopOnly } from './railRoutes.ts'

type Rail = {stops:[string,string,string,string][],routes:[string,string,number[]][]}
export type Index={
  aliases:[number,string,string,string][]
  bus:[number,number,string,string,number[]][]
  mtr:Rail
  lrt:Rail
}

export type Mode='bus'|'mtr'|'lrt'
type Row={name:string,en:string,key:string,index:string,use:string,active:boolean}
export type Pattern={label:string,number:string,summary:string,detail:string,points:Row[],play?:Line,sections?:Line[]}

// TD route id, direction and first station number, never a name-only join.
// 1475 and 8220 are separate patterns with the same public route number.
export const matches:Record<string,[Line,number]>={
  '8221-1':['h2',1], '8220-1':['h1',15], '1000437-1':['h2k',11],
  '1000608-1':['h3',4], '1000609-1':['h4',1],
  '8769-1':['r8a',1], '1673-2':['a21',1], '1123-2':['kmb',4], '1054-1':['n2',2], '1054-2':['s2',11],
}
const railNames:Record<string,string>={
  AEL:'機場快綫',TCL:'東涌綫',DRL:'迪士尼綫',KTL:'觀塘綫',TKL:'將軍澳綫',
}
const official:Record<string,string>={KMB:'九巴',CTB:'城巴',NLB:'嶼巴',LWB:'龍運',LRTFeeder:'港鐵巴士'}
export const fold=(s:string)=>s.toUpperCase().replace(/[ ·-]|\s/g,'').replaceAll('线','綫').replaceAll('線','綫')
const ends=(rows:Row[])=>rows[0].name+' → '+rows.at(-1)!.name
export function directory(index:Index,mode:Mode):Pattern[] {
  if(mode==='bus') {
    const aliases=index.aliases.map(([id,name,cn,en])=>({name,en,key:String(id),index:fold([id,name,cn,en].join(' '))}))
    return index.bus.map(([id,d,co,number,chain])=>{
      const [play,first]=matches[id+'-'+d]??[]
      // TD records R8 as a loop. The walk under the carriageways
      // connects two playable sections, with no ride across the gap.
      const sections:Line[]=play==='r8a'?['r8a','r8b']:play?[play]:[]
      const count=sections.reduce((n,key)=>n+lines[key].stops.length,0)
      const points=chain.map((v,i)=>{
        const active=!!play&&i+1>=first&&i+1<first+count
        return {...aliases[Math.floor(v/10)],use:['','只落','只上',''][v%10],active}
      })
      return {label:(official[co]??co)+' '+number,number,summary:ends(points),detail:'TD '+id+' / '+d,points,play,sections}
    }).sort((a,b)=>Number(!!b.play)-Number(!!a.play))
  }
  const {routes,stops}=index[mode]
  return routes.map(([number,direction,seq])=>{
    const current=mode==='mtr'?railLines[number as RailLine]:undefined
    const label=mode==='lrt'?'輕鐵 '+number:current?.name??railNames[number]??number
    const points=seq.map(i=>{
      const [code,id,name,en]=stops[i]
      const active=(current?.stops as readonly string[]|undefined)?.includes(code)??false
      return {name,en,key:code+' '+id,index:fold([code,id,name,en].join(' ')),active,use:active&&stopOnly.has(code)?'停靠':''}
    })
    return {label,number,summary:ends(points),detail:number+' / '+direction,points}
  })
}
export function search(lines:Pattern[],query:string) {
  const q=fold(query)
  if(!q)return lines
  const exact=lines.filter(r=>r.number===q)
  return exact.length?exact:lines.filter(r=>fold(r.label+' '+r.detail).includes(q)||r.points.some(s=>s.index.includes(q)))
}
