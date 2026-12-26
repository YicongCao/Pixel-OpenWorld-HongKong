// X is a platform-local staging coordinate, never a geographic identifier.
// Hidden lines can share X. Station keys and paid links define connectivity.
export const stations = {
  TST: { x: 0, name: '尖沙咀', en: 'Tsim Sha Tsui' },
  JOR: { x: -120, name: '佐敦', en: 'Jordan' },
  YMT: { x: -240, name: '油麻地', en: 'Yau Ma Tei' },
  MOK: { x: -360, name: '旺角', en: 'Mong Kok' },
  ETS: { x: 120, name: '尖東', en: 'East Tsim Sha Tsui' },
  AUS: { x: 240, name: '柯士甸', en: 'Austin' },
  ADM: { x: 120, name: '金鐘', en: 'Admiralty' },
  CEN: { x: 240, name: '中環', en: 'Central' },
  WAC: { x: 0, name: '灣仔', en: 'Wan Chai' },
  CAB: { x: -120, name: '銅鑼灣', en: 'Causeway Bay' },
}
export type Id = keyof typeof stations
export const railLines = {
  TWL: { name:'荃灣綫', en:'Tsuen Wan Line', color:'#d62238', stops:['CEN','ADM','TST','JOR','YMT','MOK'],
    forward:{platform:1,toward:'荃灣',en:'Tsuen Wan'}, reverse:{platform:2,toward:'中環',en:'Central'} },
  TML: { name:'屯馬綫', en:'Tuen Ma Line', color:'#9d4335', stops:['ETS','AUS'],
    forward:{platform:1,toward:'屯門',en:'Tuen Mun'}, reverse:{platform:2,toward:'烏溪沙',en:'Wu Kai Sha'} },
  ISL: { name:'港島綫', en:'Island Line', color:'#0874b4', stops:['CEN','ADM','WAC','CAB'],
    forward:{platform:1,toward:'柴灣',en:'Chai Wan'}, reverse:{platform:2,toward:'堅尼地城',en:'Kennedy Town'} },
} as const
export type RailLine = keyof typeof railLines
export type Leg = { from:Id, to:Id, line:RailLine, toward:string, platform:number, arrival:number }
type Plan = { legs:Leg[], label:string, via?:Id }
const plans=new Map<Id,Map<string,Plan>>()

function platform(id:Id,line:RailLine,n:number) {
  if(line==='ISL') {
    if(id==='CEN') return n+2
    if(id==='ADM' && n===1) return 3
  }
  return line==='TWL' && id==='ADM' && n===2 ? 4:n
}

// Keep direct services separate, even if both endpoints are shared. A bare
// destination ID always picks the through train or the shortest paid transfer.
for (const line of Object.keys(railLines) as RailLine[]) {
  const service = railLines[line]
  const stops:readonly Id[] = service.stops
  for(const [i,origin] of stops.entries()) {
    const choices = plans.get(origin) ?? new Map<string,Plan>()
    plans.set(origin,choices)
    for(const delta of [-1,1]) {
      const {platform:n,toward}=delta>0 ? service.forward : service.reverse
      const legs:Leg[]=[]
      for(let j=i+delta; stops[j]; j+=delta) {
        const from=stops[j-delta],to=stops[j]
        legs.push({from,to,line,toward,platform:platform(from,line,n),arrival:platform(to,line,n)})
        const earlier=choices.get(to)
        const label='往'+stations[to].name
        if(earlier) earlier.label=label+' · '+railLines[earlier.legs[0].line].name
        choices.set(earlier?to+'/'+line:to,{legs:legs.slice(),label:earlier?label+' · '+service.name:label})
      }
    }
  }
}

// Only the two verified paid interchanges are linked. In particular TST and
// ETS must still be joined by walking outside the gates.
for(const choices of plans.values()) {
  const changes:Plan[]=[]
  for(const via of ['ADM','CEN'] as const) {
    const first=choices.get(via)
    if(!first) continue
    for(const tail of plans.get(via)!.values()) {
      if(tail.via || tail.legs[0].line===first.legs[0].line) continue
      const to=tail.legs.at(-1)!.to
      if(to===first.legs[0].from || choices.has(to)) continue
      changes.push({legs:first.legs.concat(tail.legs),via,label:'往'+stations[to].name+' · '+stations[via].name+'轉'})
    }
  }
  for(const plan of changes.sort((a,b)=>a.legs.length-b.legs.length)) {
    const to=plan.legs.at(-1)!.to
    choices.set(choices.has(to)?to+'/'+plan.via:to,plan)
  }
}
export function defaultLeg(id:Id):Leg {
  return planFor(id,optionsFor(id)[0].id)!.legs[0]
}
export const planFor=(from:Id,key:string)=>plans.get(from)?.get(key)
export function optionsFor(id:Id) {
  const order=(key:string)=>key.includes('/') ? 2:Number(id==='TST' && key==='ADM')
  return [...plans.get(id)!].sort((a,b)=>a[1].legs.length-b[1].legs.length ||
    order(a[0])-order(b[0])).map(([id,{label}])=>({id,label}))
}
