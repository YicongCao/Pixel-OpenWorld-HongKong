import * as T from 'three'
import { type Art, Module, label, print, repeated } from './art'
import { lamp, railing } from './furniture'
import { nathanCentre, nathanCrossings, nathanSlope, nathanSpine } from './nathanLayout'
import { blocks, illumination } from './nathanBlocks'
import { streetLife } from './nathanLife'

const g=0.22, north=-1, south=1
// West and east returns. A side street alone never opens a crossing on Nathan Road.
type Junction=[number,number,string,string,number] // X, width, Chinese, English, +1 west / -1 east / 0 both
export const openings:Junction[]=[
  [187,8,'中間道','Middle Road',0],[143,8,'北京道','Peking Road',1],
  [121,8,'麼地道','Mody Road',-1],[87,6,'加拿分道','Carnarvon Road',-1],
  [66,10,'海防道','Haiphong Road',1],[62,6,'堪富利士道','Humphreys Avenue',-1],
  [34,7,'金馬倫道','Cameron Road',-1],[-7,7,'加連威老道','Granville Road',-1],
  [-51,8,'金巴利道','Kimberley Road',-1],[-162,7,'山林道','Hillwood Road',-1],
  [-192,10,'柯士甸道','Austin Road',0],[-223,7,'德成街','Tak Shing Street',-1],
  [-250,7,'寶靈街','Bowring Street',1],[-298.53,9,'佐敦道','Jordan Road',0],
  [-327,6,'南京街','Nanking Street',1],[-335,6,'南京街','Nanking Street',-1],
  [-356,6,'寧波街','Ning Po Street',1],[-356,6,'長樂街','Cheong Lok Street',-1],
  [-379,6,'西貢街','Saigon Street',-1],[-418,7,'北海街','Pak Hoi Street',0],
  [-450,12,'甘肅街','Kansu Street',1],[-452,10,'加士居道','Gascoigne Road',-1],
  [-543,8,'眾坊街','Public Square Street',0],[-574,6,'永星里','Wing Sing Lane',0],
  [-622,10,'文明里','Man Ming Lane',1],[-680,11,'窩打老道','Waterloo Road',0],
  [-725,6,'碧街','Pitt Street',0],[-759,6,'咸美頓街','Hamilton Street',0],
  [-800,6,'登打士街','Dundas Street',0],[-836,6,'長沙街','Cheung Sha Street',1],
  [-907,7,'山東街','Shantung Street',0],[-952,11,'奶路臣街','Nelson Street',0],
  [-998,11,'亞皆老街','Argyle Street',0],
]
const northbound=[170,34,-114.12,-258,-344,-471.52,-593,-737,-895,-930.87]
const southbound=[179,23,-243,-352,-593,-706,-827,-958]
function clear(x:number,side:number,r=0) {
  return !((side>0 && (x<-979 || (x>52 && x<73))) ||
    (side>0?northbound:southbound).some(s=>Math.abs(x-s)<12+r) ||
    nathanCrossings.some(p=>Math.abs(p-x)<3.05+r) ||
    openings.some(([p,w,,,s])=>(!s || s===side) && Math.abs(x-p)<w/2+1+r))
}

// Use one horizontal shear for a whole cell. Kerbs and slabs meet exactly at a
// change of gradient and both edges use the same scene X (including bus doors).
function cell(scene:T.Object3D,kind:string,x:number,sign=1,offset=0) {
  const group=new T.Group()
  group.name='Nathan · '+kind+' · '+x
  group.matrixAutoUpdate=false
  group.matrix.set(sign,0,0,x, 0,1,0,0, sign*nathanSlope(x),0,sign,nathanCentre(x)+offset, 0,0,0,1)
  scene.add(group)
  return group
}

function surface(scene:T.Object3D, art:Art, light:T.Material, road:T.MeshLambertMaterial) {
  const leaf=art.items.clone()
  leaf.repeat.set(657/1330,569/1182); leaf.offset.set(41/1330,1-618/1182)
  const canopy=new T.MeshLambertMaterial({map:leaf,alphaTest:0.45,side:T.DoubleSide})
  const roadName=print(label('彌 敦 道','Nathan Road','#182531','#f3efe3'))
  const paving=new T.MeshLambertMaterial({map:repeated(art.paving,8,1),color:'#d8cbb8'})
  for(let i=1;i<nathanSpine.length;i++) {
    const a=nathanSpine[i-1][0], b=nathanSpine[i][0]
    const n=Math.ceil((b-a)/44), width=(b-a)/n
    for(let j=0;j<n;j++) {
      const x=a+(j+0.5)*width, lo=x-width/2, hi=x+width/2
      const root=cell(scene,'road',x), m=new Module()
      m.box(road,0,-0.121,0,width,0.26,11.82)
      m.box('#776d6b',0,-0.38,0,width,0.24,62)
      for(const s of [north,south]) {
        // A raised continuous strip passes across the minor road mouths.
        // H2's turning arcs and the existing Haiphong crossing stay clear.
        const count=Math.ceil(width/0.95), step=width/count
        for(let k=0;k<count;k++) {
          const p=lo+(k+0.5)*step, u=p-x
          const turn=s>0 && (p<-978.5 || p>=51.5 && p<=72.5)
          const crossing=nathanCrossings.some(q=>Math.abs(p-q)<2.22)
          const gap=openings.some(([q,w,,,side])=>(!side || side===s) && Math.abs(p-q)<=w/2)
          if (turn) {
            m.box(road,u,-0.11,s*8.8,step,0.233,5.85)
          } else {
            m.box(crossing?'#deac4c':'#ad9e90',u,0.112,s*5.99,step-0.015,0.221,0.175)
            if (!gap && !crossing) for(const d of [5.47,5.69]) m.box('#daa634',u,0.014,s*d,step,0.008,0.09)
          }
          if (!turn && (k%7===0 || crossing)) {
            m.box(crossing?'#d8a945':'#7c7068',u,g+0.006,s*6.37,step-0.02,0.012,0.49)
            if (!crossing) for(let f=-2;f<=2;f++) m.box('#413e41',u+f*0.143,g+0.014,s*6.37,0.048,0.008,0.39)
          }
          if (!gap && !crossing) {
            m.box('#e7dfc9',u,0.014,0.104*s,step,0.008,0.079)
            if(k%5<2) m.box('#e1dccc',u,0.014,2.97*s,step,0.008,0.101)
          }
        }
        const cuts=[lo,...(s>0?[-979,52,72]:[]).filter(c=>c>lo&&c<hi),hi]
        for(let k=1;k<cuts.length;k++) {
          const t=(cuts[k-1]+cuts[k])*0.5
          const turn=s>0 && (t<-979 || t>52 && t<72)
          const start=turn?6.98:5.9, end=s<0 && t>-336 && t<-183 ? 14.95:12.5
          m.box(paving,t-x,0.012,s*(start+end)/2,cuts[k]-cuts[k-1],0.412,end-start)
        }
        for(let p=lo+2;p<hi-3;p+=7.1) {
          const u=p-x
          if (!clear(p,s,1.5) || Math.abs(p+620)<9 || Math.abs(p+949)<9) continue
          if (Math.floor(p/7)%3===0) {
            lamp(m,u,s>0 ? Math.PI:0,6.22*s)
            m.box(light,u,8.026,s*4.22,0.34,0.043,0.66)
          } else if (Math.floor(p/7)%2===0 || (s>0 && p<22 && p>-180)) {
            m.box('#806554',u,0.34,s*6.33,1.44,0.25,0.714)
            const leaves=s>0&&p< -930||s<0&&p> -950&&p< -916?new Module():m
            leaves.pipe('#70584d',u,2.93,s*6.29,0.287,5.39)
            for(const d of [-1,1]) {
              leaves.pipe('#695145',u+d*0.45,4.33,s*6.34,0.19,2.11,0,-d*0.51)
              leaves.panel(canopy,u+d*1.14,7.38,s*6.51,5.92,4.81,0.17,d*0.61)
            }
            leaves.panel(canopy,u,7.54,s*6.72,6.4,4.73,-1.14)
            if(leaves!==m)leaves.finish(cell(scene,s>0?'west crown':'E',x),'Nathan Road · foliage')
          } else railing(m,u-1.44,u+1.44,s*6.19)
        }
        for(const [p,w,zh,en,side] of openings) {
          if(p<lo || p>=hi || side && s!==side) continue
          if(s<0&&(p===-907||p===-952))continue // Authored Nelson / Shantung returns
          if(s<0&&p===-998){
            m.box(road,p-x,-.021,-11.27,7.5,.461,2.26)
            continue // The full depth of Argyle now leads past D3.
          }
          const u=p-x, branch=s>0 && (p===66 || p===-450 || p===-998)
          if (!branch && p!==-223 && p!==-298.53) {
            m.box(road,u,-0.02,s*21.25,w,0.46,22.4)
            for(const d of [-1,1]) {
              m.box('#8e8684',u+d*(w/2-0.067),0.28,s*21.22,0.134,0.14,21.6)
              m.box('#d79a44',u+d*(w/2-0.25),0.222,s*21.09,0.091,0.012,21.8)
            }
            // From Nelson Street the camera can reach the opposite end of
            // the block. Cut the returns independently, keeping the pavement.
            const walls=s>0&&(p===-952||p===-907)?new Module():m
            // The returns now meet the deeper street cells or the recessed
            // courtyard in urbanFronts. Do not put a wall across their mouths.
            for(let r=0;r<7;r++)m.box('#cb9138',u+(r-3)*w/7,0.223,s*10.161,w*0.064,0.008,1.166)
            m.box('#eae2c9',u,0.22,s*11.62,w-0.161,0.013,0.221)
            for(const d of [-1,1]) {
              walls.box('#9d8575',u+d*(w/2+3),9.69,s*25.11,6,19.57,12.86)
              for(let j=0;j<5;j++)walls.box('#3d4452',u+d*(w/2+2.99),3.91+j*3.031,s*18.601,5.66,1.95,0.182)
            }
            if(walls!==m)walls.finish(cell(scene,'west alley',x),'Nathan Road · west return')
          }
          if (p===66 || p===-998) continue
          const sx=u+w/2-0.57
          m.pipe('#787d80',sx,1.98,s*10.13,0.113,3.61)
          for(const [i,map] of [roadName,print(label(zh,en,'#182531','#f3efe3'))].entries()) {
            const y=3.43-i*0.704
            m.box('#273341',sx,y,s*10.07,2.545,0.672,0.084)
            m.panel(map,sx,y,s*10.018,2.46,0.592,0,s>0?Math.PI:0)
          }
        }
      }
      m.finish(root,'Pavement and road')
    }
  }
}

// Signal colours are controlled by the same crossing selected by the journey.
function crossings(scene:T.Object3D) {
  const signals=nathanCrossings.map(x=>{
    const m=new Module(), post='#2e3540'
    const red=new T.MeshBasicMaterial(), green=new T.MeshBasicMaterial()
    for(let i=0;i<13;i++) m.box('#e1b243',0,0.021,(i-6)*0.911,3.25,0.008,0.424)
    for(const s of [-1,1]) {
      m.box('#ecdeb9',s*3.06,0.019,s*2.95,0.284,0.01,5.4)
      if(s>0 && (x<-979 || x>52 && x<72) ||
        (s>0?northbound:southbound).some(p=>Math.abs(p-x)<6)) continue
      m.pipe('#74757b',2.12*s,1.94,6.34*s,0.119,3.49)
      m.box(post,2.12*s,2.96,6.34*s,0.505,1.071,0.352)
      for(const d of [-1,1]) {
        m.pipe(d>0?red:green,2.12*s,2.96+d*0.237,s*6.146,0.319,0.06,Math.PI/2)
        m.box(post,2.12*s,3.151+d*0.237,s*6.068,0.409,0.041,0.217)
      }
    }
    m.finish(cell(scene,'crossing',x),'Pedestrian signals')
    return (open?:number)=>{
      red.color.set(x===open?'#4b2b2a':'#fa493b')
      green.color.set(x===open?'#62f0a3':'#38514d')
    }
  })
  return (open?:number)=>signals.forEach(set=>set(open))
}

export function nathan(scene:T.Object3D,art:Art) {
  const road=new T.MeshLambertMaterial({map:repeated(art.asphalt,11,3)})
  const lights=illumination(), signal=crossings(scene)
  surface(scene,art,lights.lamp,road)
  const malls=blocks(art,openings,lights,(side,x)=>cell(scene,side>0?'W':'E',x,-side,side*10.71))
  const market=streetLife(scene,art)
  return (time:number,hour:number,rain:boolean,yaw:number,dusk:number,green?:number)=>{
    road.color.set(rain?'#a5b4c7':'#ffffff')
    signal(green)
    malls(time,hour,rain)
    return {activity:market(time,hour,rain,yaw),lit:lights.update(hour,dusk)}
  }
}
