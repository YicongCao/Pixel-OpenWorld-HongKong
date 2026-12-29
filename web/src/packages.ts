import {taiPorts} from './taiWaiLayout.ts'
import {sailLeg,sailNames} from './starTrip.ts'
import {tramLeg,tramNames} from './tramRide.ts'
import {displayStop} from './marketDay.ts'
import { wacA3 } from './wanChaiLayout.ts'
import { wacD } from './wanMarketLayout.ts'
import {mokE2} from './mongKokLayout.ts'
import { disA } from './resortLayout.ts'
import { airD } from './airportLayout.ts'
import { kowD1,hokA } from './cityTerminalsLayout.ts'
import { shtA3 } from './shaTinLayout.ts'
import { ocpA, h3Stops, h4Stops } from './southLayout.ts'
import { crossPorts } from './crossHarbourLayout.ts'
import { h1Stops,nightStops } from './eastLinksLayout.ts'
import { elizabeth,hkcec,star } from './islandNetwork.ts'
import { cenA,wacA5,admA,cabC } from './islandRailLayout.ts'
import { eastTst, lines, waitPoint, type Line } from './transit.ts'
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
const mongBus=['文利大廈',busLeg('n2',lines.n2.stops[0],lines.n2.stops[6]),'旺角站 E2']
const toShamShuiPo=['太子站 B2 外','界限街','長沙灣道','南昌街','鴨寮街','深水埗站 A2 外',
  '北河街','桂林街','深水埗站 C2 外']
const eastRailToPark=['旺角東站 B 外','@MKK-B','>SHT','^SHT-A3','新城市廣場','沙田公園']
const upstream=['瀝源橋',...taiPorts.map(([name])=>name)]
const toShaTin=['尖沙咀站 A1','@A1','>SHT','^SHT-A3','新城市廣場','沙田大會堂','沙田公園']
const riverWalk=['沙田站 A3','@SHT-A3','>HUH','^HUH-D1']
const hungHom=['尖東站 J','行人隧道','@J','>HUH','^HUH-D1']
const fromHungHom=[busLeg('h1',h1Stops[0],h1Stops[3]),'文化中心','鐘樓','文利大廈']
const nightTour=[busLeg('h2k',eastTst,elizabeth),...bayHome]
const islandTour=[busLeg('h2',eastTst,star),...centralHome]
const bayReturn=['赤柱市場','赤柱大街','美利樓','卜公碼頭',busLeg('h4',h4Stops[0],h4Stops[4]),'海洋公園站 A','@OCP-A',...railHome]
const ocean=['尖沙咀站 A1','@A1','>OCP','^OCP-A',busLeg('h3',h3Stops[0],h3Stops[6]),...bayReturn]
const fromPark=['海洋公園站 A','@OCP-A',...railHome]
const waterWalk=['尖東站 J','行人隧道','海濱升降機','梳士巴利花園','星光大道','文化中心','天星碼頭','文利大廈']

const toCentral=['尖沙咀站 A1','@A1','>CEN','^CEN-A']
const toHongKong=['香港站 A','@HOK-A']
const toAirport=['>AIR','^AIR-A','T1 離港大堂','T1 觀景窗']
const fromAirport=['T1 抵港大堂','機場站 D','@AIR-D']
const viaKowloon=['>KOW','^KOW-D1','圓方中庭']
const fromICC=[busLeg('h2',lines.h2.stops[4],lines.h2.stops[6]),'文利大廈']
const viaHongKong=['>HOK','^HOK-A','中環站 A','@CEN-A',...railHome]
const toResort=['>DIS','^DIS-A','迎樂路廣場','迪士尼公共運輸交匯處']
const fromResort=['迪士尼站 A','@DIS-A']
const viaNelson=['尖沙咀站 A1','@A1','>MOK','^MOK-E2','銀行中心廣場']
const sports=['龍豐 Mall','旺角電腦中心','波鞋街','THE FOREST','空中花園']
const marketHome=['旺角站 D3','@MOK-D3',...railHome]
const toJohnston=['尖沙咀站 A1','@A1','>WAC','^WAC-A3']
const toBlueHouse=['太原街','交加街','灣仔街市','藍屋']
const viaSouthorn=['修頓場館','修頓遊樂場','修頓看台','盧押道','和昌大押']
const backFromLee=['利東街','灣仔站 D','@WAC-D',...railHome]
const a21=(a:number,b=7)=>busLeg('a21',lines.a21.stops[a],lines.a21.stops[b])
const shuttle=(line:'r8a'|'r8b',a=0,b=2)=>busLeg(line,lines[line].stops[a],lines[line].stops[b])
const toBay=['青嶼轉車站 · 往樂園',shuttle('r8b')]
const toCity=[shuttle('r8a'),a21(2),'銀行中心廣場']
export const onwardBus:Record<string,string[]>={
  resort:toBay,
  lake:['青嶼轉車站 · 往樂園',shuttle('r8b',0,1),'迪欣湖'],
  kowloon:[a21(2),'銀行中心廣場'],
  garden:['迪欣湖'],
  station:['迪士尼站 A'],
}
const boardAirport=['T1 落客區','機場巴士總站',a21(0),'銀行中心廣場']
const fromArgyle=['女人街','旺角站 D3','@MOK-D3','>WAC','^WAC-A3',...viaSouthorn,...backFromLee]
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
    steps:islandTour},
  {title:'銅鑼灣 → 灣仔會展 → 金鐘',summary:'港島綫 · H2 · 添馬公園',start:a1,
    steps:['尖沙咀站 A1','@A1','>CAB','^CAB-C',busLeg('h2',elizabeth,hkcec),
      '灣仔站 A5','@WAC-A5','>ADM','^ADM-A',...parkReturn]},
  {title:'中環碼頭 → 尖沙咀',summary:'七號碼頭 · 荃灣綫',start:cenA,steps:centralHome},
  {title:'灣仔 → 金鐘 → 尖沙咀',summary:'港島綫 · 金鐘轉車',start:wacA5,steps:expoHome},
  {title:'銅鑼灣 → 中環 → 尖沙咀',summary:'港島綫 · 中環轉車',start:cabC,
    steps:['銅鑼灣站 C','@CAB-C','>TST/CEN','^A1','文利大廈']},
  {title:'金鐘 → 添馬公園 → 尖沙咀',summary:'海富中心天橋 · 荃灣綫',start:admA,steps:parkReturn},
  {title:'沙田 → 紅磡 → 文化中心',summary:'東鐵綫 · 沙田公園 · H1',start:a1,
    steps:[...toShaTin,...riverWalk,...fromHungHom]},
  {title:'尖東 → 麼地道 → 銅鑼灣',summary:'H2K 夜遊 · 港島綫 · 荃灣綫',start:manley,steps:nightTour},
  {title:'紅磡 → 星光大道 → 鐘樓',summary:'屯馬綫 · H1 · 文化中心',start:manley,steps:[...hungHom,...fromHungHom]},
  {title:'河畔、維港與中環碼頭',summary:'沙田 · H1 · H2 · 中環',start:a1,
    steps:[...toShaTin,...riverWalk,...fromHungHom,...islandTour]},
  {title:'海洋公園 → 赤柱 → 海洋公園',summary:'南港島綫 · H3 · H4',start:a1,steps:ocean},
  {title:'海防道與尖沙咀海旁',summary:'步行 · 升降機 · 天星碼頭',start:manley,steps:waterWalk},
  {title:'廣東道上層短遊',summary:'H2 · 戲曲中心至北京道',start:manley,
    steps:[busLeg('h2',lines.h2.stops[6],lines.h2.stops[7]),'文利大廈']},
  {title:'沙田河畔 → 紅磡',summary:'沙田大會堂 · 東鐵綫 · H1',start:shtA3,
    steps:['沙田大會堂','沙田公園',...riverWalk,...fromHungHom]},
  {title:'紅磡 → 尖沙咀海旁',summary:'H1 · 文化中心',start:crossPorts[1][1],steps:fromHungHom},
  {title:'海洋公園 → 尖沙咀',summary:'南港島綫 · 荃灣綫',start:ocpA,steps:fromPark},
  {title:'赤柱 → 深水灣 → 尖沙咀',summary:'H4 · 南港島綫 · 荃灣綫',start:waitPoint(h4Stops[0]),steps:bayReturn},
  {title:'旺角、港島南與維港夜色',summary:'荃灣綫 · H3 · H4 · H2K',start:a1,
    steps:[...toMong,...fromMong,...ocean,...nightTour]},
  {title:'西九市集與草地球場',summary:'荃灣綫 · H2 · 藝術公園',start:a1,
    steps:[...toMong,busLeg('h2',grand,lines.h2.stops[5]),'藝術公園','草地球場邊','西九文化區站',
      busLeg('h2',lines.h2.stops[5],lines.h2.stops[6]),'文利大廈']},
  {title:'藝術公園 → 草地球場',summary:'博物館道 · 草地 · 海旁',start:ports.get('藝術公園')!,
    steps:['藝術公園','草地球場邊','藝術公園','西九文化區站']},
  {title:'中環 → 機場 → 圓方',summary:'機場快綫 · 一號客運大樓 · H2',start:a1,
    steps:[...toCentral,...toHongKong,...toAirport,'T1 落客區','機場巴士總站',...fromAirport,...viaKowloon,...fromICC]},
  {title:'機場 → 圓方 → 廣東道',summary:'機場快綫 · 九龍站 · H2',start:airD,
    steps:[...fromAirport,...viaKowloon,...fromICC]},
  {title:'圓方 → 中環 → 尖沙咀',summary:'東涌綫 · 交易廣場 · 荃灣綫',start:kowD1,
    steps:['九龍站 D1','@KOW-D1',...viaHongKong]},
  {title:'中環 → 圓方 → 西九海濱',summary:'東涌綫 · 藝術廣場天橋 · H2',start:hokA,
    steps:[...toHongKong,...viaKowloon,'M+ 前地','藝術公園',busLeg('h2',lines.h2.stops[5],lines.h2.stops[6]),'文利大廈']},
  {title:'香港站 → 機場 → 中環',summary:'機場快綫來回 · T1 觀景窗',start:hokA,
    steps:[...toHongKong,...toAirport,...fromAirport,...viaHongKong]},
  {title:'欣澳 → 迪士尼站 → 圓方',summary:'東涌綫 · 迪士尼綫 · H2',start:a1,
    steps:[...toCentral,...toHongKong,...toResort,...fromResort,...viaKowloon,...fromICC]},
  {title:'迪欣湖 → 中環 → 尖沙咀',summary:'幻想道 · 迪士尼綫 · 東涌綫',start:disA,
    steps:['迪欣湖',...fromResort,...viaHongKong]},
  {title:'大嶼山與機場',summary:'迎樂路 · 迪欣湖 · 圓方 · 機場快綫',start:a1,
    steps:[...toCentral,...toHongKong,...toResort,'迪欣湖',...fromResort,...viaKowloon,'九龍站 D1','@KOW-D1',...toAirport,...fromAirport,...viaHongKong]},
  {title:'旺角 → 女人街 → 波鞋街',summary:'奶路臣街 · 通菜街 · 花園街',start:a1,
    steps:[...viaNelson,'西洋菜南街','山東街','女人街',...sports,'NB 1906',...marketHome]},
  {title:'山東街 → 空中花園',summary:'西洋菜南街 · 花園街',start:mokE2,
    steps:['旺角站 E2','銀行中心廣場','山東街','女人街',...sports]},
  {title:'波鞋街 → 旺角 → 尖沙咀',summary:'奶路臣街 · 九巴 2',start:ports.get('空中花園')!,
    steps:['THE FOREST','波鞋街','旺角電腦中心','女人街','銀行中心廣場',
      busLeg('s2',lines.s2.stops[0],lines.s2.stops.at(-1)!),'文利大廈']},
  {title:'尖沙咀 → 奶路臣街 → 西九',summary:'九巴 2 · 女人街 · H2',start:waitPoint(lines.n2.stops[0]),
    steps:[busLeg('n2',lines.n2.stops[0],lines.n2.stops.at(-1)!),'山東街','女人街','NB 1906',...sports,
      '山東街',busLeg('h2',grand,lines.h2.stops[5]),'藝術公園','西九文化區站',
      busLeg('h2',lines.h2.stops[5],lines.h2.stops[6]),'文利大廈']},
  {title:'西洋菜南街 → 惠豐中心',summary:'旺角站 D3 · 奶路臣街 · E2',start:a1,
    steps:['尖沙咀站 A1','@A1','>MOK','^MOK-D3','惠豐中心','銀行中心廣場','旺角站 E2','@MOK-E2',...railHome]},
  {title:'灣仔 → 修頓 → 和昌大押',summary:'莊士敦道 · 利東街 · 港島綫',start:a1,
    steps:[...toJohnston,...viaSouthorn,'汕頭街',...backFromLee]},
  {title:'太原街 → 灣仔街市 → 藍屋',summary:'交加街 · 皇后大道東 · 利東街',start:wacA3,
    steps:['灣仔站 A3',...toBlueHouse,'利東街','灣仔站 D']},
  {title:'利東街 → 莊士敦道 → 柯布連道',summary:'地下街 · 汕頭街 · 修頓遊樂場',start:wacD,
    steps:['灣仔站 D','利東街','汕頭街','和昌大押','修頓看台','修頓遊樂場','柯布連道',...expoHome]},
  {title:'尖東 → 灣仔會展 → 藍屋',summary:'H2 · 天橋升降機 · 太原街',start:manley,
    steps:[busLeg('h2',eastTst,hkcec),'柯布連道升降機','灣仔站 A3',...toBlueHouse,...backFromLee]},
  {title:'旺角 → 菲林明道 → 太原街',summary:'女人街 · 港島綫 · 莊士敦道',start:a1,
    steps:[...viaNelson,'女人街','旺角站 D3','@MOK-D3','>WAC','^WAC-A3','菲林明道','灣仔道','莊士敦道',...toBlueHouse,...backFromLee]},
  {title:'灣仔站 → 利東街 → 修頓看台',summary:'灣仔站 D · 地下街 · 和昌大押',start:a1,
    steps:['尖沙咀站 A1','@A1','>WAC','^WAC-D','利東街','和昌大押','修頓看台','修頓遊樂場','灣仔站 A3','@WAC-A3',...railHome]},
  {title:'香港站 → 機場 → 旺角',summary:'機場快綫 · A21 · 青馬大橋 · 女人街',start:a1,
    steps:[...toCentral,...toHongKong,...toAirport,...boardAirport,'女人街',...marketHome]},
  {title:'機場 → 青馬大橋 → 灣仔',summary:'A21 · 旺角中心 · 港島綫 · 修頓',start:airD,
    steps:['機場站 D','機場巴士總站',a21(0,6),'惠豐中心',...fromArgyle]},
  {title:'迪欣湖 → 機場 → 旺角 → 灣仔',summary:'迪士尼綫 · 機場快綫 · A21 · 利東街',start:a1,
    steps:[...toCentral,...toHongKong,...toResort,'迪欣湖',...fromResort,...viaKowloon,
      '九龍站 D1','@KOW-D1',...toAirport,...boardAirport,...fromArgyle]},
  {title:'香港口岸 → 青嶼幹線 → 彌敦道',summary:'A21 · 青馬大橋 · 波鞋街 · 九巴 2',start:waitPoint(lines.a21.stops[1]),
    steps:[a21(1),'銀行中心廣場','女人街',...sports,'THE FOREST','波鞋街','旺角電腦中心','女人街','銀行中心廣場',
      busLeg('s2',lines.s2.stops[0],lines.s2.stops.at(-1)!),'文利大廈']},
  {title:'青嶼幹線 → 旺角 → 尖沙咀',summary:'A21 · 長青隧道 · 旺角站 E2',start:waitPoint(lines.a21.stops[2]),
    steps:[a21(2),'銀行中心廣場','旺角站 E2','@MOK-E2',...railHome]},
  {title:'深旺道 → 旺角中心 → 女人街',summary:'A21 · 荔枝角道 · 通菜街',start:waitPoint(lines.a21.stops[3]),
    steps:[a21(3,6),'惠豐中心','女人街',...marketHome]},
  {title:'機場 → 迪士尼 → 西九',summary:'A21 · 行人隧道 · R8 · 迪士尼綫 · H2',start:a1,
    steps:[...toCentral,...toHongKong,...toAirport,'T1 落客區','機場巴士總站',a21(0,2),...toBay,'迎樂路廣場',...fromResort,...viaKowloon,...fromICC]},
  {title:'迪士尼 → 青嶼幹線 → 旺角',summary:'迪士尼綫 · R8 · A21 · 荃灣綫',start:a1,
    steps:[...toCentral,...toHongKong,...toResort,...toCity,'旺角站 E2','@MOK-E2',...railHome]},
  {title:'迪欣湖 → 青馬大橋 → 灣仔',summary:'R8 · A21 · 女人街 · 利東街',start:waitPoint(lines.r8a.stops[1]),
    steps:['迪欣湖','迪欣湖巴士站',shuttle('r8a',1),a21(2),'銀行中心廣場',...fromArgyle]},
  {title:'迪士尼 → 迪欣湖 → 迎樂路',summary:'R8 · 迪欣湖活動中心 · 幻想道',start:disA,
    steps:['迪士尼巴士總站',shuttle('r8a',0,1),'迪欣湖','迪士尼公共運輸交匯處','迎樂路廣場']},
  {title:'青嶼轉車站 → 迪欣湖',summary:'行人隧道 · R8 · 湖畔',start:waitPoint(lines.a21.stops[2]),
    steps:['青嶼轉車站 · 往樂園',shuttle('r8b',0,1),'迪欣湖']},
  {title:'迪欣湖 → 迪士尼站',summary:'迪欣路 · R8 · 迎樂路',start:waitPoint(lines.r8b.stops[1]),
    steps:[shuttle('r8b',1),'迪士尼站 A','迎樂路廣場']},
  {title:'尖東夜行 → 星光大道 → 文化中心',summary:'H2K · 梳士巴利道天橋 · H1（遊戲夜班）',start:manley,
    steps:[busLeg('h2k',eastTst,nightStops[1]),'星光大道站',busLeg('h1',h1Stops[1],h1Stops[3]),'文化中心']},
  {title:'戲曲中心 → 圓方 → M+ → 北京道',summary:'西九龍站 · 藝術廣場天橋 · H2',start:manley,
    steps:['柯士甸站 F','柯士甸站 C','香港西九龍站 A','香港西九龍站 M','圓方 · 金區','M+ 前地','藝術公園','草地球場邊','西九文化區站',
      busLeg('h2',lines.h2.stops[5],lines.h2.stops[7]),'北京道站']},
  {title:'旺角過雲雨 → 空中花園 → 女人街',summary:'港鐵 · 午後到貨 · 旺角站 D3',start:a1,
    steps:[...viaNelson,'山東街','女人街',displayStop,...sports,'女人街','旺角站 D3']},
  {title:'修頓 → 東行電車 → 藍屋',summary:'41E 盧押道 · 45E 菲林明道 · 港鐵',start:a1,
    steps:[...toJohnston,'修頓遊樂場','修頓看台',tramNames[0],tramLeg(0,2),'灣仔道',...toBlueHouse,...backFromLee]},
  {title:'柯布連道 → 西行電車 → 和昌大押',summary:'56W 柯布連道 · 58W 汕頭街 · 利東街',start:a1,
    steps:[...toJohnston,tramNames[3],tramLeg(3,4),'和昌大押',...backFromLee]},
  {title:'鐘樓 → 天星小輪 → 中環',summary:'尖沙咀碼頭 · 上層 · 港鐵回程',start:manley,
    steps:['鐘樓','天星碼頭',sailNames[0],sailLeg(0),'中環行人天橋','中環站 A','@CEN-A',...railHome]},
  {title:'中環7號碼頭 → 尖沙咀',summary:'港鐵 · 中環行人天橋 · 天星小輪',start:a1,
    steps:[...toCentral,'中環行人天橋',sailNames[1],sailLeg(1),'天星碼頭','鐘樓','文利大廈']},
  {title:'麼地道 → 紅磡 → 星光大道',summary:'科學館徑 · 暢運道天橋 · H1',start:waitPoint(nightStops[1]),
    steps:['尖沙咀東 · 麼地道','科學館徑','暢運道天橋','紅磡站 D1 外','海隧轉乘站 · 往尖沙咀',
      busLeg('h1',h1Stops[0],h1Stops[1]),'海濱長廊']},
  {title:'海洋公園 → 深水灣泳灘 → 尖沙咀',summary:'H3 · 香島道 · H4 · 港鐵',start:a1,
    steps:['尖沙咀站 A1','@A1','>OCP','^OCP-A',busLeg('h3',h3Stops[0],h3Stops[1]),
      '深水灣泳灘入口','深水灣泳灘',busLeg('h4',h4Stops[3],h4Stops[4]),...fromPark]},
  {title:'銅鑼灣 → 菲林明道 → 藍屋',summary:'H2 · 波斯富街 · 駱克道 · 灣仔街市',start:manley,
    steps:[busLeg('h2',eastTst,elizabeth),'波斯富街','駱克道','堅拿道天橋底','馬師道','杜老誌道',
      '史釗域道','譚臣道','菲林明道','灣仔道',...toBlueHouse]},
  {title:'修頓 → 菲林明道 → 銅鑼灣',summary:'41E 盧押道 · 45E 菲林明道 · 駱克道 · 港鐵',start:a1,
    steps:[...toJohnston,'修頓看台',tramNames[0],tramLeg(0,2),'菲林明道','譚臣道','史釗域道',
      '杜老誌道','馬師道','堅拿道天橋底','駱克道',...bayHome]},
  {title:'會展 → 金鐘海濱 → 尖沙咀',summary:'H2 · 港灣道天橋 · 添馬公園 · 港鐵',start:manley,
    steps:[busLeg('h2',eastTst,hkcec),'會展港灣道入口','港灣道天橋','分域碼頭街','龍合街安全島',
      '立法會道','添馬公園平台','金鐘海濱','添馬公園','金鐘站 A','@ADM-A',...railHome]},
  {title:'金鐘 → 分域碼頭街 → 灣仔',summary:'港鐵 · 添馬公園 · 港灣道天橋',start:a1,
    steps:['尖沙咀站 A1','@A1','>ADM','^ADM-A','添馬公園','金鐘海濱','立法會道','分域碼頭街',
      '港灣道天橋','會展港灣道入口',...expoHome]},
  {title:'天星小輪 → 遮打道 → 金鐘',summary:'中環7號碼頭 · 紅棉路天橋 · 港鐵',start:manley,
    steps:['鐘樓','天星碼頭',sailNames[0],sailLeg(0),'中環行人天橋','中環站 A','畢打街','雪廠街','遮打道',
      '遮打花園','紅棉路天橋','金鐘道天橋','德立街','添馬街','夏慤道天橋','金鐘站 A','@ADM-A',...railHome]},
  {title:'金鐘 → 遮打花園 → 天星小輪',summary:'夏慤道天橋 · 中環7號碼頭 · 尖沙咀',start:a1,
    steps:['尖沙咀站 A1','@A1','>ADM','^ADM-A','夏慤道天橋','德立街','金鐘道天橋','紅棉路天橋',
      '遮打花園','遮打道','雪廠街','畢打街','中環站 A','中環行人天橋',sailNames[1],sailLeg(1),'天星碼頭','鐘樓','文利大廈']},
  {title:'尖沙咀 → 旺角東 → 太子',summary:'九巴 2 · 聯運街天橋 · 花園街排檔',start:manley,
    steps:['文利大廈',busLeg('n2',lines.n2.stops[0],lines.n2.stops[6]),'旺角站 E2',
      '亞皆老街天橋','旺角東站 B 外','弼街','花園街排檔','太子站 B2 外']},
  {title:'太子 → 花園街 → 尖沙咀',summary:'弼街 · 旺角東站 B 外 · 九巴 2',start:ports.get('太子站 B2 外')!,
    steps:['太子站 B2 外','花園街排檔','弼街','旺角東站 B 外','亞皆老街天橋','旺角站 E2','銀行中心廣場',
      busLeg('s2',lines.s2.stops[0],lines.s2.stops[7]),'文利大廈']},
  {title:'沙田 → 城門河畔 → 瀝源橋',summary:'東鐵綫 · 沙田公園 · 大涌橋路河畔',start:a1,
    steps:[...toShaTin,'城門河畔','瀝源橋','大涌橋路河畔']},
  {title:'大涌橋路河畔 → 瀝源橋 → 紅磡',summary:'沙田公園 · 東鐵綫 · H1 · 文化中心',start:a1,
    steps:[...toShaTin,'大涌橋路河畔','瀝源橋','城門河畔',...riverWalk,...fromHungHom]},
  {title:'九龍站 → 機場 → 迪欣湖',summary:'機場快綫 · T1 接機大堂 B · A21 · R8 · 迪欣路林蔭徑',start:manley,
    steps:['文利大廈','九龍站 D1','@KOW-D1','>AIR','^AIR-A','T1 抵港大堂','T1 接機大堂 B',
      '機場巴士總站',a21(0,2),'青嶼轉車站 · 往樂園',shuttle('r8b',0,1),'迪欣路林蔭徑','迪欣湖']},
  {title:'淺水灣 → 麗海堤岸路 → 尖沙咀',summary:'H3 · 淺水灣泳灘 · H4 · 港鐵',start:a1,
    steps:['尖沙咀站 A1','@A1','>OCP','^OCP-A',busLeg('h3',h3Stops[0],h3Stops[2]),
      '淺水灣海灘道','淺水灣泳灘入口','淺水灣泳灘','麗海堤岸路','淺水灣泳灘入口',
      busLeg('h4',h4Stops[2],h4Stops[4]),...fromPark]},
  {title:'旺角東 → 沙田 → 紅磡',summary:'九巴 2 · 花園街 · 東鐵綫 · H1',start:manley,
    steps:[...mongBus,'花園街排檔','弼街',...eastRailToPark,'城門河畔','瀝源橋',...riverWalk,...fromHungHom]},
  {title:'太子 → 鴨寮街 → 深水埗',summary:'九巴 2 · 界限街 · 長沙灣道 · 北河街',start:manley,
    steps:[...mongBus,...toShamShuiPo]},
  {title:'沙田公園 → 大涌橋 → 大圍',summary:'東鐵綫 · 文禮路 · 城河道天橋',start:a1,
    steps:[...toShaTin,...upstream]},
  {title:'深水埗 → 旺角東 → 大圍',summary:'九巴 2 · 鴨寮街 · 東鐵綫 · 城門河',start:manley,
    steps:[...mongBus,...toShamShuiPo,'弼街',...eastRailToPark,...upstream]},
]
export function available(g:Game,index:number){
  return !!routes[index]&&planWalk(g.p,routes[index].start).length>0
}
