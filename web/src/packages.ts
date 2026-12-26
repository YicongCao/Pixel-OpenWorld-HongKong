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
]
export function available(g:Game,index:number){
  return !!routes[index]&&planWalk(g.p,routes[index].start).length>0
}
