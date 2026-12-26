import * as T from 'three'
import { Module } from './art'
import { gap, local, type Point } from './road'
import { axis, beam, board, face, glass, half, ink, iron, light, navy, pi,
  sides, strip, v3, white, zinc, type MarketKit } from './wanMarketKit'
import { along, blueAxis, crossAxis, firstFoot, firstHead, hall, kingSing, leeCentre,
  leeGallery, leeLanding, leeStreet, marketAisle, marketExit, marketNode, marketPath,
  marketRise, marketSide, node, northKerb, on, queenAxis, queenPath, secondHead, stoneLane,
  streetAxis, taiJunction, taiYuenMouth, toyAxis, wanMarketPaths, wanMarketRamps,
  wanRoad, wacD } from './wanMarketLayout'

const grey='#82878b',yellow='#e7b83d'
// The walking survey includes the tangent of the footpath at the post
// office. Sweep a shallow bend around it to carry a full-width roadway.
function kerbLine(){
  const curve:Point[]=[]
  for(const [i,p] of queenPath.entries()){
    if(i<3||i>7){curve.push(p);continue}
    const a=queenPath[i-1],b=queenPath[i+1]
    for(let j=0;j<=3;j++){
      const t=j/3,q=(1-t)**2*.35,r=t*t*.35
      curve.push(node(p.x*(1-q-r)+a.x*q+b.x*r,p.z*(1-q-r)+a.z*q+b.z*r))
    }
  }
  return [node(1170,88),...curve,on(queenAxis,79,-5.6)]
}
export const queenWalk=kerbLine()
const edge=queenWalk.length-2
const marks:number[]=queenWalk.map((_,i)=>i>edge?79:0)
for(let i=edge;i>0;i--)marks[i-1]=marks[i]-gap(queenWalk[i],queenWalk[i-1])
export function carriageway(u:number,v:number) {
  let i=1
  while(i<marks.length-1&&marks[i]<u)i++
  const a=queenWalk[i-1],b=queenWalk[i]
  const frame=along(a,b)
  const s=Math.min(i>1?1:(u-marks[i-1])/3,(marks[i]-u)/3)
  const before=i>1&&u-marks[i-1]<3?along(queenWalk[i-2],a):frame
  const after=i<marks.length-1&&s<1?along(b,queenWalk[i+1]):frame
  const yaw=frame.yaw+(before.yaw-frame.yaw)*Math.max(0,3-(u-marks[i-1]))/6+
    (after.yaw-frame.yaw)*Math.max(0,3-(marks[i]-u))/6
  const center=local(frame,u-marks[i-1],0)
  return {...local({...center,yaw},0,5.6+v),yaw}
}

function pavement(k:MarketKit) {
  const {surface,paving,brick,asphalt,stone,sett,mosaic}=k
  const floor=new Module()
  // Cut the long ground slab back at the top of the B1 escalator.
  for(const [x0,x1,z0,z1] of [[1145,1317,-135,21.3],[1145,1317,39.65,110],
    [1145,1162,21.3,39.65],[1179,1317,21.3,39.65]]){
    floor.box('#847e78',(x0+x1)*.5,-.31,(z0+z1)*.5,x1-x0,.5,z1-z0)
  }
  k.place(floor,'neighbourhood base',undefined,'deck',96)
  const road=(line:Point[],v0:number,v1:number,h:number,m:T.Material,name:string,scale=3.8)=>
    strip(surface,line,v0,v1,h,m,name,scale)
  const tai=wanMarketPaths[0],cross=wanMarketPaths[1]
  road(tai,-5.26,5.26,.179,paving,'Tai Yuen paving')
  road(tai,-9.71,9.71,.121,sett,'Tai Yuen shop courts')
  road(tai,-2.07,2.07,.193,asphalt,'Tai Yuen Street',5.2)
  road(cross,-5.03,5.04,.184,brick,'Cross Street paving')
  road(cross,-8.17,7.39,.119,sett,'Cross Street shop courts')
  road(cross,-1.96,1.96,.198,asphalt,'Cross Street',4.3)
  for(const [line,width] of [[tai,2.07],[cross,1.96]] as const)for(const s of sides){
    const lo=s*width
    strip(surface,line,lo-.098,lo+.098,.202,grey,'kerb')
  }
  road(queenWalk,1.78,9.42,.155,asphalt,'Queen’s Road East',5.2)
  road(queenWalk,-2.31,1.78,.204,brick,'north walk')
  road(queenWalk,9.42,12.93,.199,paving,'south walk')
  road(queenWalk,-9.61,-2.28,.113,paving,'north colonnade')
  road(queenWalk,12.91,19.48,.113,sett,'south colonnade')
  for(const v of [1.78,9.42]) {
    strip(surface,queenWalk,v-.15,v+.15,.211,'#c1bbaa','granite')
    strip(surface,queenWalk,v-.08,v+.08,.216,'#aea89e','kerb edge')
  }
  road(wanRoad,-7.55,-1.73,.151,asphalt,'Wan Chai Road',5.4)
  road(wanRoad,-1.73,1.65,.2,paving,'Wan Chai Road footpath')
  strip(surface,wanRoad,-1.79,-1.58,.214,grey,'kerb')
  const uphill=[...stoneLane,on(blueAxis,34)]
  road(uphill,1.62,7.6,.154,asphalt,'Stone Nullah Lane',4.9)
  road(uphill,-2.5,1.62,.209,paving,'Stone Nullah pavement')
  road(uphill,-12.37,-2.38,.128,brick,'King Sing forecourt')
  road(uphill,7.6,10.7,.221,brick,'Stone Nullah opposite')
  strip(surface,uphill,1.5,1.73,.221,grey,'kerb')
  const side=[on(blueAxis,-1.8,0),node(1268.11,-64.8)]
  road(side,-1.24,1.23,.15,asphalt,'King Sing Street')
  const lanes=[[on(crossAxis,0,-34),on(crossAxis,0,30)],
    [on(crossAxis,36.5,-36),on(crossAxis,36.5,0)]]
  for(const lane of lanes)road(lane,-1.89,1.89,.16,asphalt,'side lane')
  road(leeStreet,-3.48,3.43,.207,sett,'Lee Tung Avenue')
  road(leeStreet,-5.12,-3.48,.208,stone,'shop apron')
  road(leeStreet.slice(0,2),3.43,5.25,.208,stone,'north apron')
  road([leeStreet[1],on(streetAxis,-10,0)],3.43,5.23,.205,stone,'west return')
  road([on(streetAxis,-1.65,0),leeCentre,leeStreet[3],leeStreet[4]],3.43,7.1,.205,stone,'café terrace')
  road([leeCentre,leeLanding],-1.3,1.31,.217,stone,'escalator landing')
  road([secondHead,leeLanding],-1.41,1.53,.223,stone,'escalator threshold')
  for(const [start,end,lo,hi] of [[-30,31,-16,4.149],[-30,31,7.479,18],
    [-30,-9.288,4.148,7.48],[-1.498,31,4.148,7.48]]){
    road([on(streetAxis,start),on(streetAxis,end)],lo,hi,.124,stone,'plaza surround')
  }
  const shaft=new Module(),guard=new Module()
  shaft.box('#735e46',-5.49,-3.86,5.81,8.151,.221,4.561)
  for(const v of [4.122,7.485]){
    shaft.box('#635a52',-5.383,-1.802,v,8.111,3.91,.122)
    shaft.box(zinc,-5.449,.239,v,8.079,.134,.146)
    for(let j=0;j<7;j++)guard.box(iron,-9.358+j*1.283,.637,v,.061,.981,.059)
    guard.box(glass,-5.463,.694,v,7.716,.832,.061)
    guard.box('#545453',-5.452,1.117,v,7.969,.079,.081)
  }
  shaft.box('#635a52',-9.256,-.634,5.804,.056,1.298,3.412)
  k.place(shaft,'Lee Tung · escalator void',streetAxis,'deck')
  k.place(guard,'Lee Tung · glass parapet',streetAxis,'low')
  // The market is a raised G level, not an upper-floor housing deck.
  road(marketPath.slice(0,-1),-2.74,2.72,hall-.018,mosaic,'market aisle')
  road(marketPath.slice(-2),-1.53,2.72,hall-.019,mosaic,'market end')
  road(wanMarketPaths[12],-1.4,1.4,hall-.015,mosaic,'market exit')
  road(wanMarketPaths[13],-1.37,1.37,.21,brick,'Queen’s Road threshold')
  road(wanMarketPaths[14],-1.37,1.37,.212,paving,'Wan Chai threshold')
  road([marketNode,marketSide],-1.5,1.46,hall-.014,mosaic,'market east entrance')
  road([marketRise,wanMarketPaths[2][0]],-1.63,1.63,.211,brick,'market approach')
  strip(k.below,[wacD,firstFoot],-3.14,3.16,wacD.y-.01,stone,'D passage')
  strip(k.below,leeGallery,-2.11,2.02,firstHead.y-.008,stone,'B1 passage')
  const landings=new Module()
  for(const p of [marketAisle,marketNode,marketExit]){
    landings.box('#958e83',p.x,hall-.25,p.z,3.21,.433,3.06)
  }
  k.place(landings,'market podium',undefined,'deck')
}

function steps(k:MarketKit) {
  for(const [i,[a,b]] of wanMarketRamps.entries()) {
    const width=i<2?1.38:i===2?2.95:2.47
    const len=gap(a,b),rise=b.y-a.y,stairs=i<3
    const m=new Module()
    const samples=i===2?12:i===0?14:24
    const decks=i<2?[0,1.53]:[0]
    for(const center of decks){
      if(stairs)for(let j=0;j<samples;j++){
        const d=(len-.13)/samples,x=.13+(j+.5)*d,y=a.y+(j+.5)/samples*rise
        m.box(i<2?'#575967':'#bcae9d',x,y-.096,center,d+.004,.19,width)
        m.box(i<2?'#e7c446':'#eae0ce',x-d/2+.024,y-.004,center,.047,.014,width)
        if(i<2)for(const s of sides)m.box('#e3bf4a',x,y-.002,center+s*(width*.5-.101),d,.02,.046)
      }
      if(!stairs)beam(m,v3(0,a.y-.154,center),v3(len,b.y-.154,center),'#bdb7a9',width,.17)
      beam(m,v3(0,a.y-.345,center),v3(len,b.y-.345,center),grey,width,.405)
      for(const s of sides){
        const v=center+s*(width/2+.025)
        const nose=new Module()
        for(const h of [.17,.88,1.01])beam(nose,v3(0,a.y+h,v),v3(len,b.y+h,v),
          h===1.01?i<2?ink:zinc:grey,.103,.073)
        if(i<2)beam(nose,v3(0,a.y+.55,v),v3(len,b.y+.55,v),glass,.052,.75)
        const n=Math.ceil(len/1.35)
        for(let j=0;j<=n;j++){
          const f=j/n
          nose.box(zinc,len*f,a.y+.515+f*rise,v,.077,1.04,.092)
        }
        k.place(nose,'handrails '+i,along(a,b),i===0?'sub':i===1?'any':'low')
      }
    }
    for(const [x,y,s] of [[0,a.y,-1],[len,b.y,1]]){
      m.box(i<2?'#a5aaaa':'#b7b0a6',x+s*.31,y-.094,i<2?.76:0,.62,.17,width+(i<2?1.54:.06))
      for(let j=0;j<8;j++)m.box(i<2?'#7a8384':yellow,x+s*(j+.5)*.075,y-.001,0,.017,.011,width-.2)
    }
    const pose=along(a,b)
    k.place(m,'level change '+i,pose,i===0?'subDeck':i===1?'anyDeck':'deck')
  }
}

function details(k:MarketKit){
  const kit=new Module()
  for(const p of [taiYuenMouth,taiJunction,kingSing,marketRise,northKerb]){
    kit.box(iron,p.x,.22,p.z,.56,.016,.63)
    for(let j=-3;j<=3;j++)kit.box('#696a68',p.x+j*.073,.231,p.z,.026,.009,.527)
    for(const s of sides)kit.box(grey,p.x,.228,p.z+.239*s,.475,.007,.015)
  }
  k.place(kit,'cast iron covers',undefined,'deck')
  for(const [axis,span,w] of [[toyAxis,37,2.01],[crossAxis,45,1.91]] as const){
    const m=new Module()
    for(let x=5;x<span;x+=5.3)for(const s of sides){
      if(gap(local(axis,x,0),taiJunction)<4)continue
      m.box(iron,x,.209,w*s,.49,.028,.22)
      for(let j=-3;j<4;j++)m.box(zinc,x+j*.053,.227,w*s,.016,.012,.19)
    }
    k.place(m,'gullies',axis,'deck')
  }
  const crossing=new Module()
  for(const v of [-2.03,2.03]){
    for(const u of [-1.47,1.47])for(let j=-3;j<=3;j++)
      crossing.box(yellow,u,.177,v+j*.465,.195,.019,.27)
    const side=Math.sign(v)
    crossing.box(white,-side*4.01,.178,v, .33,.019,3.15)
    crossing.panel(face('望右','LOOK RIGHT','#50505a','#eee8d6',252),0,.19,3.17*side,1.45,.6,-half,side===1?0:pi)
    for(let j=-3;j<=3;j++)for(let h=0;h<3;h++)
      crossing.box('#e4bc55',j*.156,.226,side*(4.17+h*.15),.1,.035,.095)
  }
  crossing.box('#858888',0,.164,0,3.74,.098,1.02)
  for(const sign of sides){
    crossing.box('#afa899',sign*2.65,.25,0,1.55,.215,1.06)
    crossing.box('#605c56',sign*2.62,.385,0,1.04,.078,.52)
    crossing.pipe('#dcaa45',sign*2.61,.86,0,.17,.97)
    crossing.box(light,sign*2.61,1.37,0,.29,.25,.29)
    crossing.box('#222331',sign*2.61,1.53,0,.31,.12,.31)
  }
  k.place(crossing,'H051 tactile approaches and refuge',queenAxis,'low')
  for(let u=-86;u<61;u+=4.57){
    if(Math.abs(u)<4.7)continue
    const m=new Module()
    m.box('#e1d9be',0,.169,0,2.34,.014,.092)
    k.place(m,'Queen’s Road East lane lines',carriageway(u,0),'deck',31)
  }
  for(const s of sides)for(const v of [3.3,3.56]){
    const from=5.6+s*v
    for(const section of [queenWalk.slice(0,-2).concat(on(queenAxis,-3,-5.6)),
      [on(queenAxis,s>0?3.1:8.27,-5.6),on(queenAxis,79,-5.6)]]){
      strip(k.surface,section,from-.045,from+.045,.167,'#ddb145','double yellow lines')
    }
  }
  for(const [a,b,name,en] of [[toyAxis,6.32,'太原街','Tai Yuen Street'],
    [crossAxis,12.31,'交加街','Cross Street'],[blueAxis,1.02,'石水渠街','Stone Nullah Lane']] as const){
    const m=new Module()
    m.pipe('#5e6967',0,1.89,0,.073,3.35)
    board(m,face(name,en,white,ink),.66,3.17,.04,1.68,.53)
    board(m,face(name,en,white,ink),.66,3.17,-.06,1.68,.53,pi)
    m.box(navy,0,3.57,0,.134,.142,.13)
    k.place(m,name,axis(a,b,a===blueAxis?1.48:2.12),'low',25)
  }
}

export function marketStreet(k:MarketKit) {
  pavement(k)
  steps(k)
  details(k)
}
