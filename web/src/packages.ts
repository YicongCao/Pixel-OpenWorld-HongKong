import { elizabeth,hkcec,star } from './islandNetwork.ts'
import { cenA,wacA5,admA,cabC } from './islandRailLayout.ts'
import { eastTst, lines, type Line } from './transit.ts'
import { grand } from './cityLayout.ts'
import { a1, manley, ports } from './harbourLayout.ts'
import type { Station } from './road.ts'
import { planWalk } from './network.ts'
import type { Game } from './journey.ts'

export const busLeg = (line:Line,a:Station,b:Station)=>['',line,a.id,b.id].join('!')
export const through=['行人隧道','@J','>AUS','^F']
export const eastAustin=['尖東站 J',...through]
const toMong=['尖沙咀站 A1','@A1','>MOK','^E1']
const fromMong=['旺角站 E1','@E1','>TST','^A1','文利大廈']
export const railHome=['>TST','^A1','文利大廈']
export const centralHome=['中環7號碼頭','中環站 A','@CEN-A',...railHome]
export const bayHome=['銅鑼灣站 C','@CAB-C',...railHome]
export const expoHome=['灣仔站 A5','@WAC-A5',...railHome]
const parkReturn=['添馬公園','金鐘站 A','@ADM-A',...railHome]
export const continuations=[centralHome,bayHome,expoHome]
export const routes=[
  {title:'旺角 → 西九 → 尖東',summary:'荃灣綫 · H2 · 海防道',start:a1,
    steps:[...toMong,busLeg('h2',grand,eastTst),'尖東站 J','行人隧道','尖沙咀站','@L','^A1','文利大廈']},
  {title:'旺角 → 尖東 → 柯士甸',summary:'荃灣綫 · 中間道 · 屯馬綫',start:a1,
    steps:[...toMong,'旺角站 E1','@E1','>TST','^L',...through,'文利大廈']},
  {title:'油麻地街市 → 旺角',summary:'荃灣綫 · 甘肅街 · 九巴 2',start:a1,
    steps:['尖沙咀站 A1','@A1','>YMT','^C','油麻地街市',busLeg('n2',lines.n2.stops[4],lines.n2.stops[6]),...fromMong]},
  {title:'彌敦道雙向',summary:'九巴 2 · 中間道 ⇄ 奶路臣街',start:manley,
    steps:['文利大廈',busLeg('n2',lines.n2.stops[0],lines.n2.stops[6]),
      busLeg('s2',lines.s2.stops[0],lines.s2.stops[7]),'文利大廈']},
  {title:'圓方 → 藝術廣場 → M+',summary:'天橋 · 平台 · 西九海濱',start:ports.get('環球貿易廣場')!,
    steps:['環球貿易廣場','M+ 前地','藝術公園','西九文化區站']},
  {title:'尖東 → 灣仔 → 中環碼頭',summary:'H2 過海 · 七號碼頭 · 荃灣綫',start:manley,
    steps:[busLeg('h2',eastTst,star),...centralHome]},
  {title:'銅鑼灣 → 灣仔會展 → 金鐘',summary:'港島綫 · H2 · 添馬公園',start:a1,
    steps:['尖沙咀站 A1','@A1','>CAB','^CAB-C',busLeg('h2',elizabeth,hkcec),
      '灣仔站 A5','@WAC-A5','>ADM','^ADM-A',...parkReturn]},
  {title:'中環碼頭 → 尖沙咀',summary:'七號碼頭 · 荃灣綫',start:cenA,steps:centralHome},
  {title:'灣仔 → 金鐘 → 尖沙咀',summary:'港島綫 · 金鐘轉車',start:wacA5,steps:expoHome},
  {title:'銅鑼灣 → 中環 → 尖沙咀',summary:'港島綫 · 中環轉車',start:cabC,
    steps:['銅鑼灣站 C','@CAB-C','>TST/CEN','^A1','文利大廈']},
  {title:'金鐘 → 添馬公園 → 尖沙咀',summary:'海富中心天橋 · 荃灣綫',start:admA,steps:parkReturn},
]
export function available(g:Game,index:number){
  return !!routes[index]&&planWalk(g.p,routes[index].start).length>0
}
