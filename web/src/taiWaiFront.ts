import * as T from 'three'
import { Module, label, print, repeated, seeded, type Art } from './art'
import { roundel } from './railModels'

const trim='#dddbc6',iron='#344652',glass='#567279',tile='#415450'
const plaque=(cn:string,en:string,bg='#365c52')=>print(label(cn,en,'#faf5d4',bg,492))

function museum(root:T.Group,art:Art,light:T.Material){
  const m=new Module()
  const red=new T.MeshLambertMaterial({map:repeated(art.mosaic,7,3),color:'#b85d3c'})
  // Projecting red galleries, shaded arcade and pitched tiled roofs.
  for(let i=-1;i<=1;i++){
    const x=i*18,w=i?17:19,z=i?0:-3,h=i?10.5:13.8
    m.box(red,x,h/2,z-7,w,h,14)
    m.box(trim,x,h-.77,z-7,w+.67,.398,15)
    m.box(tile,x,h-.19,z-7,w+2,.68,16.1)
    for(const s of [-1,1]){
      m.box(tile,x,h+.92,z-7+4*s,w+2,1.04,8.71,.289*s)
      for(let j=-14;j<15;j++){
        m.box('#536763',x+j*.647,h+1.441,z-7+4*s,.159,.123,8.4,.289*s)
      }
      m.box('#425e5b',x+s*w/2,h+2.5,z-7,1.823,.506,.527,0,0,.31*s)
    }
    m.box('#64716a',x,h+2.58,z-7,w+1.05,.608,.681)
    m.box('#642d29',x,4.86,z+.186,w+.39,1.19,1.06)
    for(let k=-2;k<=2;k++){
      const u=x+k*3.18
      m.box('#382f30',u,2.264,z+.097,2.86,4.64,.268)
      m.box('#6f8d84',u,2.62,z+.268,2.42,3.21,.089)
      m.box('#bf9773',u,2.62,z+.358,.097,3.28,.115)
      m.box('#87412e',u,7.374,z+.212,2.64,3.27,.418)
      m.box('#273a3c',u,7.344,z+.474,2.31,2.94,.114)
      for(const s of [-1,1])m.box('#a06247',u+s*.49,7.344,z+.563,.104,2.91,.075)
      m.pipe('#883d2f',u+1.467,2.424,z+1,.519,4.622)
      m.pipe(trim,u+1.467,.492,z+1,.693,1.145)
      m.box(light,u,4.133,z+1,.46,.477,.601)
    }
    m.box(tile,x,4.817,z+.952,w+.82,.416,2.562,.256)
  }
  m.box('#b6a38d',0,-.11,3.81,55,.564,7.891)
  m.box('#733727',0,1.46,4.12,8.99,2.51,1.207)
  m.panel(plaque('香港文化博物館','HONG KONG HERITAGE MUSEUM','#823c2a'),0,1.614,4.762,8.18,1.961)
  return m.finish(root,'Tai Wai · Heritage Museum',94,280,1.133)
}

function housing(root:T.Group,windows:T.Material){
  const rand=seeded(478)
  function row(u:number,v:number,yaw:number,n:number,scheme:string[],detail:boolean){
    const m=new Module()
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*(detail?18.65:20.78),z=2.7*Math.sin(i*4.22),levels=16+Math.floor(rand()*9)
      const h=levels*2.66,base=scheme[i%scheme.length]
      m.box(base,x,h/2,z-6.7,15.2,h,13.5)
      m.box('#c4c6b4',x,h+.313,z-6.68,15.97,.61,14.21)
      m.box(base,x,h+1.78,z-6.71,7.821,3.368,7.785)
      for(const s of [-1,1]){
        const b=x+3.974*s
        m.box(base,b,h/2,z,6.075,h+.252,3.892)
        m.box('#6a9485',b-3.178*s,h/2,z+1.673,.689,h+.346,.962)
        for(const j of [-1,0,1])m.box(trim,b+j*2.69,h/2,z+2.21,.233,h+.17,.526)
        for(let j=0;j<levels;j++){
          const y=1.365+2.66*j
          m.box(glass,b,y,z+2.056,5.199,1.632,.193)
          m.box(trim,b,y-.881,z+2.128,5.98,.22,.442)
          if(rand()<.47)m.box(windows,b+1.275*s,y,z+2.18,2.23,1.473,.168)
          if(detail){
            m.box('#bab7aa',b+1.86*s,y-.98,z+2.538,.982,.624,.611)
            m.box('#74766c',b+1.86*s,y-1,z+2.879,.765,.432,.099)
            if(j%4===1)m.box('#d58c63',b-1.36*s,y-.317,z+2.558,1.237,.767,.055)
          }
        }
      }
    }
    m.box('#9a9483',0,1.409,-1,n*19.172,2.826,11.427)
    m.box('#e6d5bb',0,2.898,-1,n*19.23,.398,11.975)
    if(detail){
      m.box('#6c8675',0,1.85,4.88,9.55,3.563,.891)
      m.panel(plaque('文禮閣','MAN LAI COURT','#557467'),0,1.966,5.373,6.87,1.993)
    }
    m.finish(root,'Tai Wai · housing',u,v,yaw)
  }
  row(95,141,1.2,5,['#a9b5b6','#d2c4a1'],false)
  row(126,132,1.24,3,['#d8b791','#b5b7ad'],false)
  row(39,357,1.155,5,['#a19b8d','#c3b48d','#bd937c'],false)
  row(16,451,1.26,4,['#b5ccc1','#dccdb3'],true)
  row(-72,557,1.345,6,['#8faaa7','#d8b39d','#c8c9b1'],false)
}

function village(root:T.Group,art:Art,light:T.Material){
  const m=new Module()
  const pavement=new T.MeshLambertMaterial({map:repeated(art.paving,9,3),color:'#a4aa92'})
  m.box('#798371',-20,-.701,582,113,1.572,126)
  m.box('#79787d',-44,-.378,516.25,48,.861,27)
  m.box('#967156',-44,.175,518,27.3,.24,17.96)
  m.box('#528378',-44,.297,518,23.98,.043,14.16)
  for(const s of [-1,1]){
    m.box(trim,-44,.324,518+6.94*s,23.931,.02,.102)
    m.box(trim,-44+11.96*s,.324,518,.099,.02,13.996)
    m.box(iron,-44+10.26*s,2.19,518,.138,4.091,.123)
    m.box(trim,-44+10.134*s,3.629,518,.122,1.256,1.823)
    m.box('#bb5733',-44+9.755*s,3.252,518,.698,.068,.661)
  }
  for(let j=0;j<18;j++){
    m.pipe(iron,-29.63,1.075,508+j*1.231,.082,1.901)
    if(j%5===0)m.add(new T.SphereGeometry(.5,6,4),light,-29.63,2.132,508+j*1.231,.373,.408,.374)
  }
  m.box(iron,-29.63,1.86,518.49,.089,.085,21.2)
  m.panel(plaque('大圍遊樂場','TAI WAI PLAYGROUND'),-29.51,1.669,520.27,4.566,1.35,0,Math.PI/2)
  m.box(pavement,-45.66,.127,597.2,17.8,.151,34.37)
  m.finish(root,'Tai Wai · playground')
  const gate=new Module()
  gate.box('#968778',0,6.224,-7,66,12.45,13.76)
  gate.box('#aabaa9',0,7.214,-1,67,1.799,5.92)
  gate.box('#525e61',0,8.223,-1,67,.233,6.33)
  gate.box('#dadcca',0,12.65,-6.46,66.7,.684,14.91)
  gate.box('#343c47',0,2.301,0,10.18,4.61,1.79)
  gate.box(trim,0,4.963,1.687,11.267,1.554,3.54)
  gate.box('#326d78',0,5.868,1.654,11.43,.264,3.89)
  gate.panel(roundel(),-3.775,4.99,3.491,1.056,1.056)
  gate.panel(print(label('大圍站  Tai Wai Station','','#253743','#e5e3d9',466)),.053,4.983,3.491,5.96,1.177)
  gate.panel(print(label('A','','#fffde2','#275080',136)),3.966,4.973,3.496,1.08,1.08)
  for(let k=-5;k<=5;k++){
    gate.box('#586e73',k*1.86,9.941,.174,1.678,2.18,.516)
    gate.box(trim,k*1.86,9.941,.459,.075,2.221,.092)
  }
  for(let k=-3;k<=3;k++){
    gate.box(light,k*1.392,4.111,1.818,.981,.087,.278)
    gate.box(glass,k*1.422,2.14,.975,1.268,3.541,.082)
    gate.box('#e18953',k*1.422,1.467,1.031,1.232,.119,.071)
  }
  for(const s of [-1,1]){
    gate.pipe(trim,s*4.93,2.19,2.634,.779,4.26)
    gate.pipe('#305955',s*4.93,.859,2.634,.831,1.329)
  }
  gate.finish(root,'Tai Wai · A entrance',-39.48,611.88,Math.PI+.051)
}

export function taiWaiFront(root:T.Group,art:Art,light:T.Material){
  const windows=new T.MeshLambertMaterial({emissive:'#fcc07e',color:'#878274'})
  housing(root,windows)
  museum(root,art,light)
  village(root,art,light)
  return (dark:number)=>{
    windows.emissiveIntensity=dark*1.35
  }
}
