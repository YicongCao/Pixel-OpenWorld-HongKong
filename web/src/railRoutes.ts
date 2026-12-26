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
  EXC: { x: 0, name: '會展', en: 'Exhibition Centre' },
  HUH: { x: -120, name: '紅磡', en: 'Hung Hom' },
  MKK: { x: -240, name: '旺角東', en: 'Mong Kok East' },
  KOT: { x: -360, name: '九龍塘', en: 'Kowloon Tong' },
  TAW: { x: -480, name: '大圍', en: 'Tai Wai' },
  SHT: { x: -600, name: '沙田', en: 'Sha Tin' },
  OCP: { x: 240, name: '海洋公園', en: 'Ocean Park' },
  HOK: { x: 240, name: '香港', en: 'Hong Kong' },
  KOW: { x: 50, name: '九龍', en: 'Kowloon' },
  OLY: { x: -105, name: '奧運', en: 'Olympic' },
  NAC: { x: -265, name: '南昌', en: 'Nam Cheong' },
  LAK: { x: -425, name: '荔景', en: 'Lai King' },
  TSY: { x: -625, name: '青衣', en: 'Tsing Yi' },
  SUN: { x: -926, name: '欣澳', en: 'Sunny Bay' },
  AIR: { x: -1098, name: '機場', en: 'Airport' },
  DIS: { x: -1126, name: '迪士尼', en: 'Disneyland Resort' },
}
export type Id = keyof typeof stations
export const stopOnly:ReadonlySet<string> = new Set(['EXC','MKK','KOT','TAW','OLY','NAC','LAK','TSY','SUN'])
export const railLines = {
  TWL: { name:'荃灣綫', en:'Tsuen Wan Line', color:'#d62238', stops:['CEN','ADM','TST','JOR','YMT','MOK'],
    forward:{platform:1,toward:'荃灣',en:'Tsuen Wan'}, reverse:{platform:2,toward:'中環',en:'Central'} },
  TML: { name:'屯馬綫', en:'Tuen Ma Line', color:'#9d4335', stops:['HUH','ETS','AUS'],
    forward:{platform:1,toward:'屯門',en:'Tuen Mun'}, reverse:{platform:2,toward:'烏溪沙',en:'Wu Kai Sha'} },
  ISL: { name:'港島綫', en:'Island Line', color:'#0874b4', stops:['CEN','ADM','WAC','CAB'],
    forward:{platform:1,toward:'柴灣',en:'Chai Wan'}, reverse:{platform:2,toward:'堅尼地城',en:'Kennedy Town'} },
  EAL: { name:'東鐵綫', en:'East Rail Line', color:'#49a8d9', stops:['ADM','EXC','HUH','MKK','KOT','TAW','SHT'],
    forward:{platform:1,toward:'羅湖／落馬洲',en:'Lo Wu / Lok Ma Chau'}, reverse:{platform:2,toward:'金鐘',en:'Admiralty'} },
  SIL: { name:'南港島綫', en:'South Island Line', color:'#bacb17', stops:['ADM','OCP'],
    forward:{platform:1,toward:'海怡半島',en:'South Horizons'}, reverse:{platform:2,toward:'金鐘',en:'Admiralty'} },
  TCL: { name:'東涌綫', en:'Tung Chung Line', color:'#ed7d22', stops:['HOK','KOW','OLY','NAC','LAK','TSY','SUN'],
    forward:{platform:1,toward:'東涌',en:'Tung Chung'}, reverse:{platform:2,toward:'香港',en:'Hong Kong'} },
  AEL: { name:'機場快綫', en:'Airport Express', color:'#007e86', stops:['HOK','KOW','TSY','AIR'],
    forward:{platform:1,toward:'機場／博覽館',en:'Airport / AsiaWorld-Expo'}, reverse:{platform:2,toward:'香港',en:'Hong Kong'} },
  DRL: { name:'迪士尼綫', en:'Disneyland Resort Line', color:'#d65792', stops:['DIS','SUN'],
    forward:{platform:1,toward:'欣澳',en:'Sunny Bay'}, reverse:{platform:3,toward:'迪士尼',en:'Disneyland Resort'} },
} as const
export type RailLine = keyof typeof railLines
export type Leg = { from:Id, to:Id, line:RailLine, toward:string, platform:number, arrival:number }
type Plan = { legs:Leg[], label:string, via?:Id }
const plans=new Map<Id,Map<string,Plan>>()

function platform(id:Id,line:RailLine,n:number) {
  if(line==='AEL' && id==='HOK') return 1
  if(line==='DRL')return id==='SUN'?3:1
  if(line==='TCL') {
    if(id==='HOK')return 3
    if(id!=='OLY'&&id!=='SUN')return n+2
  }
  if(line==='SIL' && id==='ADM') return 5
  if(line==='EAL') {
    if(id==='ADM') return 7
    if(n===2 && (id==='HUH'||id==='SHT')) return 4
    if(n===2 && id==='MKK') return 3
  }
  if(line==='TML' && id==='HUH' && n===1) return 3
  if(line==='ISL') {
    if(id==='CEN') return n+2
    if(id==='ADM' && n===1) return 3
  }
  return line==='TWL' && id==='ADM' && n===2 ? 4:n
}
export function transferRise(current:Leg,next:Leg) {
  if(next.from==='SUN')return next.line==='DRL'?0:1.68
  if(next.from==='CEN') return 2.16
  if(next.from==='HUH') return next.line==='EAL' ? -2.16:2.16
  // Admiralty platforms 1/2 and 3/4 share two levels. 5/6 are below 7/8.
  const levels=[0,3,3,2,2,6,6,5,5]
  return Math.sign(levels[current.arrival]-levels[next.platform])*2.16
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
        // Airport Express has no city-to-city fare. Keep the stops in the
        // train's timetable, including Kowloon for a through passenger.
        if(line==='AEL' && origin!=='AIR' && to!=='AIR')continue
        if(stopOnly.has(to)&&to!=='SUN')continue
        const earlier=choices.get(to)
        const label='往'+stations[to].name
        if(earlier) earlier.label=label+' · '+railLines[earlier.legs[0].line].name
        choices.set(earlier?to+'/'+line:to,{legs:legs.slice(),label:earlier?label+' · '+service.name:label})
      }
    }
  }
}

// Only the verified single paid interchanges are linked. In particular TST
// and ETS must still be joined by walking outside the gates.
for(const choices of plans.values()) {
  const changes:Plan[]=[]
  for(const via of ['ADM','CEN','HUH','SUN'] as const) {
    const first=choices.get(via)
    if(!first || first.via) continue
    for(const [key,tail] of plans.get(via)!) {
      if(key.includes('/') || tail.via || tail.legs[0].line===first.legs[0].line) continue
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
// Sunny Bay is a paid interchange only. Remove it as a target after joining
// the two services so a saved journey cannot drop a player without a portal.
for(const choices of plans.values())choices.delete('SUN')
export function defaultLeg(id:Id):Leg {
  return planFor(id,optionsFor(id)[0].id)!.legs[0]
}
export const planFor=(from:Id,key:string)=>plans.get(from)?.get(key)
export function optionsFor(id:Id) {
  const order=(key:string)=>key.includes('/') ? 2:Number(id==='TST' && key==='ADM' || id==='ETS' && key==='HUH')
  return [...plans.get(id)!].sort((a,b)=>a[1].legs.length-b[1].legs.length ||
    order(a[0])-order(b[0])).map(([id,{label}])=>({id,label}))
}
