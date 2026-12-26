import * as T from 'three'
import { Module, label, print, repeated, seeded, type Art } from './art'
import { actor } from './actor'
import { roundel } from './railModels'
import { gap, local, type Point } from './road'
import { atICC, kowloonPaths, kowloonRamps, sky } from './kowloonDriveLayout'
import { stream } from './islandLife'
import { elementsLink, hokA, kowD1, plaza } from './cityTerminalsLayout'

const cream='#dfd8c2',dark='#182f39',gold='#bd9860',lamp='!#ffe4a5',chrome='#abc0be', sides=[-1,1]
const sign=(a:string,b='',w=384)=>print(label(a,b,'#fffcf0','#203442',w))
type Corner=typeof hokA

// Both portals lead into a separate hall scene. The first stair flight and
// handrails remain visible at street level, without an invisible shortcut.
function entrance(parent:T.Group,art:Art,p:Corner,kow:boolean) {
  const m=new Module(),h=p.y,wide=kow?5:2.75
  const post=kow?gold:chrome
  const width=kow?5.4:4.1
  const tile=new T.MeshLambertMaterial({map:repeated(art.mosaic,2,2),color:'#d9d1c4'})
  m.box(tile,0,h-.175,-1.14,2*wide,.32,5)
  m.box(dark,0,h+1.79,-4.07,2*wide,4.49,.76)
  m.box('#5c7880',0,h+2.18,-3.6,2*wide,.46,.22)
  for(const s of sides) {
    const x=(wide+width/2)*s/2,w=wide-width/2
    m.box('#52686d',x,h+1.84,-2.5,w,3.74,2.78)
    for(let i=0;i<7;i++)m.box(i%3?cream:'#c6bda7',x,h+i*.53+.265,-1.05,w-.02,.519,.18)
    m.box(post,s*(width/2+.071),h+1.99,-1.01,.184,3.98,.264)
    m.pipe(post,s*(width/2-.19),h+.58,-.94,.078,1.16)
    m.box(chrome,s*(width/2-.19),h+.94,-2.1,.08,.08,2.51,-.19)
    m.box('#192f3e',s*width*.485,h+.47,-2.18,.074,.82,2.43,-.18)
    for(let i=0;i<7;i++)m.box(lamp,s*width*.449,h+.39,-1.21-i*.323,.062,.038,.246)
  }
  for(let i=0;i<8;i++) {
    m.box(i%2?dark:'#35444a',0,h-.098*i,-1.5-i*.316,width-.29,.109,.329)
    m.box('#d8af51',0,h-.093*i+.06,-1.38-i*.316,width-.39,.014,.059)
  }
  m.box(post,0,h+3.72,-1,wide*2+.21,.31,1.7)
  m.box(dark,0,h+3.016,-.78,width+.45,1.16,.84)
  m.box('!#008b94',-width*.24,h+2.527,-.345,width/2+.11,.112,.052)
  m.box('!#f3a242',width*.26,h+2.527,-.345,width/2+.11,.112,.052)
  m.panel(roundel(),-width*.412,h+3.08,-.33,.73,.73)
  m.panel(sign(kow?'九龍站':'香港站',kow?'Kowloon Station':'Hong Kong Station'),-.07,h+3.066,-.326,width*.61,.85)
  m.panel(sign(kow?'D1':'A','',136),width*.4,h+3.076,-.315,.73,.73)
  m.box(cream,0,h+4.242,-2.265,2*wide+.34,.862,3.8)
  m.box(lamp,0,h+3.87,-.309,2*wide+.15,.083,.112)
  if(kow){
    for(const s of sides){
      m.pipe(post,s*4.36,h+2.49,-.63,.68,5)
      m.pipe('#8e7454',s*4.36,h+.29,-.63,.769,.58)
    }
  }
  return m.finish(parent,kow?'KOW · D1':'HOK · A',p.x,p.z,kow?.18:-1.39)
}

function lampBay(m:Module,x:number,y:number,z:number,w:number,style:number) {
  const lit=style%2?'!#d0b079':'!#aec0b6'
  m.box('#3d4443',x,y+1.999,z,w,4.05,.54)
  m.box(lit,x,y+2.21,z+.31,w-.19,3.46,.16)
  for(const a of sides){
    m.box('#5e5349',x+a*w*.478,y+2.16,z+.466,.161,4.325,.32)
    for(let k=0;k<4;k++){
      const b=y+.73+k*.71
      m.box('#997451',x+a*w*.267,b,z+.662,w*.335,.059,.459)
      m.box(lamp,x+a*w*.267,b+.024,z+.904,w*.328,.019,.061)
      for(let i=-1;i<=1;i++){
        const u=x+a*w*.269+w*.093*i
        const colour=['#654433','#864231','#c07843','#2f4a4e','#f4d490'][(i+k+style+1)%5]
        m.box(colour,u,b+.164,z+.735,w*.062,.248,.171)
        m.box(chrome,u,b+.327,z+.73,w*.034,.071,.069)
      }
    }
  }
  m.box('#7f6954',x,y+.301,z+.72,w-.233,.6,.79)
  m.box(cream,x,y+3.96,z+.791,w+.056,.331,.876)
  m.box(lamp,x,y+3.726,z+.873,w-.37,.079,.208)
  m.box('#386070',x,y+2,z+1.078,.087,3.6,.085)
  for(const s of sides)m.box(chrome,x+s*w*.453,y+2,z+1.077,.07,3.6,.074)
}

function arcade(scene:T.Group,art:Art,overhang:T.Group) {
  const hands:{minute:T.Group,hour:T.Group}[]=[],roof:T.Group[]=[]
  const stone=new T.MeshLambertMaterial({map:repeated(art.mosaic,4,3),color:'#f1e5cb'})
  const route=elementsLink.slice().reverse()
  for(let i=1;i<route.length;i++){
    const a=route[i-1],b=route[i],l=gap(a,b),angle=Math.atan2(a.z-b.z,b.x-a.x),h=sky
    const floor=new Module(),edge=new Module(),arch=new Module()
    const tail=i===route.length-1
    const x=(a.x+b.x)/2,z=(a.z+b.z)/2
    const w=tail?2.25:i===7?3.03:4.35
    const span=tail?l-2.46:l+(i===7?1.1:2.36)
    const top=h-.006-.002*(i%3)
    floor.box(stone,tail?-1.23:0,top-.243,0,span,.486,2*w)
    for(const s of sides) {
      floor.box(gold,tail?-1.23:0,top-.26,s*w,span,.23,.088)
      if(tail)continue
      floor.box('#907757',0,top+.003,s*1.83,l,.009,.118)
      floor.box('#f5ebd8',0,top+.008,s*2.095,l,.011,.324)
    }
    if(!tail){
      for(let j=-l/2+.48;j<l/2-.4;j+=1.45)floor.box('#beac97',j,top+.001,0,.015,.008,w*2,0)
      if(i<7){
        const n=Math.ceil(l/4.7),size=l/n
        for(let j=0;j<n;j++) {
          const u=(j+.5)*size-l/2
          const centre=local({x,z,yaw:angle},u,-w)
          const inHall=gap(centre,plaza)<8.45
          if(!inHall){
            if((i+j)%4===1)lampBay(edge,u,h,-w-.81,size,i+j)
            else{
              const dial=gallery(edge,u,h,-w-.81,size,(i+j)%3,i===1||i===4||i===6)
              if(dial)hands.push(dial)
            }
          }
          arch.box('#c6bca8',u,h+5.12,-w+.11,size-.03,1.49,.272)
          arch.box('#876d50',u,h+5.52,-w+.272,size-.03,.074,.052)
          arch.box(lamp,u,h+5.35,-w+.28,size-.15,.079,.056)
          arch.box('#bfbaa9',u,h+4.79,.038,.168,.23,2*w+.37)
          for(const s of sides) {
            arch.box('#9badac',u,h+5.17,s*w*.438,size-.066,.129,w-.13,.17*s)
            arch.box(chrome,u-size/2,h+5.179,s*w*.438,.167,.247,w,.17*s)
          }
        }
      }
    }
    const parent=i>=5?overhang:scene
    floor.finish(parent,'KOW · arcade · stone',x,z,angle)
    if(edge.batches.size)edge.finish(parent,'KOW · arcade · bays',x,z,angle)
    if(arch.batches.size)roof.push(arch.finish(parent,'KOW · arcade · glass roof',x,z,angle))
  }
  balustrade(overhang)
  return {hands,roof}
}


// Follow the outside of the mitred turn. The returning edge stops at the
// existing Artist Square landing, away from both directions of the stair.
function balustrade(scene:T.Group){
  const m=new Module(),h=sky
  const outer=[[-362.26,308.31],[-355.22,309.73],[-341.72,316.97],[-334.27,323.71],
    [-334.41,343.44],[-325.15,362.82],[-313.16,371.96],[-291.47,374.576],
    [-288.627,374.84],[-288.18,373.39],[-287.609,369.103]]
  const inner=[[-309.12,364.5],[-294.144,367.136],[-293.76,366.42]]
  for(const points of [outer,inner])for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],yaw=Math.atan2(z-v,u-x)
    const len=Math.hypot(u-x,v-z),n=Math.ceil(len/1.59),size=len/n
    for(let j=0;j<n;j++){
      const q=local({x,z,yaw},size*(j+.5),0)
      const post=local({x,z,yaw},size*j,0)
      m.box(chrome,post.x,h+.533,post.z,.071,1.081,.111,0,yaw)
      m.box(j%3?'#739599':'#839fa3',q.x,h+.56,q.z,size-.024,.751,.063,0,yaw)
    }
    for(const y of [.145,.959,1.115])m.box(y===1.115?gold:chrome,(x+u)/2,h+y,(z+v)/2,len+.035,.069,.099,0,yaw)
    m.box('#886748',(x+u)/2,h-.319,(z+v)/2,len+.075,.724,.323,0,yaw)
    m.box(lamp,(x+u)/2,h-.391,(z+v)/2,len-.103,.068,.337,0,yaw)
  }
  // Infill each wedge below the posts so neither slabs nor rails end in air.
  for(const [x,z,w,d] of [[-290.65,371.98,5.56,5.97],[-322.6,363.01,4.092,3.567]]){
    m.box('#ba9b72',x,h-.31,z,w,.551,d)
    m.box('#967553',x,h-.726,z,w-.024,.286,d-.069)
  }
  for(let k=0;k<3;k++){
    const x=-306.72+k*5.319,z=365.69+k*.943
    m.box('#855c45',x,h+.291,z,3.418,.582,.796,0,-.175)
    m.box('#bf9569',x,h+.561,z,3.56,.106,.895,0,-.175)
    for(let j=-2;j<=2;j++){
      const u=x+j*.642,v=z+j*.114
      m.box(j%2?'#476847':'#677e45',u,h+.789,v,.674,.44,.686,0,-.175)
      for(let l=-1;l<=1;l++){
        const sx=u+.197*l
        m.box((j+l+k)%2?'#a44648':'#ed8b79',sx,h+1.027+.041*Math.cos(sx*5),v+.081*Math.sin(j+l),.147,.087,.149,.27,j)
      }
    }
  }
  m.finish(scene,'KOW · outer gallery')
}

function bamboo(m:Module,x:number,y:number,z:number,scale=1){
  const leaf=['#537453','#61804b','#8a983c','#7c984a','#46705b']
  m.pipe('#645044',x,y+.35*scale,z,.91*scale,.7*scale)
  for(let j=0;j<7;j++)m.pipe(j===6?gold:'#966e48',x,y+(.08+j*.105)*scale,z,(.76+.043*j)*scale,.093*scale)
  for(let j=0;j<9;j++){
    const a=j*2.42,b=.32+Math.cos(j*7)*.14,s=Math.sin(a),c=Math.cos(a)
    m.box(leaf[j%5],x+b*s*scale,y+(1.23-j*.043)*scale,z+b*c*scale,.271*scale,.089*scale,1.01*scale,-1.17+j*.135,a,.11)
    m.box(leaf[(j+1)%5],x+.78*b*s*scale,y+(1.51-j*.044)*scale,z+.78*b*c*scale,.119*scale,.053*scale,.697*scale,-1.35+j*.1,a+.24)
  }
}

function gallery(m:Module,x:number,y:number,z:number,w:number,type:number,clock:boolean){
  m.box(type===1?'#806249':'#57757b',x,y+4.12,z,w+.09,8.24,.56)
  m.box('#9c8872',x,y+5.37,z+.39,w+.03,.65,.243)
  m.box(cream,x,y+5.009,z+.413,w+.04,.073,.345)
  m.box(lamp,x,y+5.74,z+.328,w,.089,.31)
  for(const r of sides){
    m.box('#475b63',x+r*w*.246,y+6.82,z+.374,w*.464,1.947,.131)
    m.box(chrome,x+r*w*.488,y+6.82,z+.459,.058,2.118,.132)
    m.box('#b7a686',x+r*w*.484,y+2.4,z+.456,.139,4.8,.236)
  }
  if(type===0) {
    for(let j=0;j<13;j++)m.box(j%3?gold:'#95663c',x+w*(j-6)/14,y+2.28,z+.433,.135,4.56,.178)
    m.box('#75492c',x,y+.514,z+.88,w*.633,.189,.792)
    for(let j=0;j<6;j++)m.box('#aa7648',x,y+.64,z+.51+.143*j,w*.64,.084,.119)
    for(const s of sides)m.box('#715236',x+s*w*.213,y+.23,z+.954,.201,.46,.491)
    if(!clock){
      // A relief of the two shores in beaten brass and enamel.
      m.box(gold,x,y+2.85,z+.573,w*.836,2.438,.144)
      m.box('#234151',x,y+2.85,z+.656,w*.812,2.351,.076)
      m.pipe('!#ffd998',x+w*.203,y+3.344,z+.718,.624,.041,Math.PI/2)
      for(let k=-7;k<=7;k++) {
        const h=.488+.246*Math.cos(k*.7)+(k===-3?.741:k===1?.38:0)
        m.box(k%2?gold:'#dcad68',x+k*w*.049,y+2.26+h/2,z+.772,w*.043,h,.085)
        m.box('#6bada6',x+k*w*.049,y+2.14-h*.116,z+.753,w*.036,h*.179,.066)
      }
      return
    }
    m.pipe('#e3c383',x,y+3.4,z+.6,1.49,.14,Math.PI/2)
    m.pipe('#e5e6d8',x,y+3.4,z+.68,1.31,.096,Math.PI/2)
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      m.box('#734b3d',x+.58*Math.sin(a),y+3.4+.58*Math.cos(a),z+.751,.035,.094,.037,0,0,-a)
    }
    m.pipe('#d3a447',x,y+3.4,z+.865,.12,.076,Math.PI/2)
    function hand(length:number,width:number,d:number){
      const h=new Module()
      h.box(dark,0,length*.418,0,width,length,.033)
      const obj=h.finish(m.root,'KOW · dial',x,z+d)
      obj.position.y=y+3.4
      return obj
    }
    return {minute:hand(.547,.058,.792),hour:hand(.381,.082,.827)}
  }else if(type===1){
    for(let j=0;j<9;j++)m.box(j%2?'#e9dbbf':'#d4c1aa',x,y+.26+.517*j,z+.349,w-.33,.508,.24)
    bamboo(m,x,y,z+1.21,1.28)
    for(const s of sides)m.box(lamp,x+s*w*.359,y+2.43,z+.479,.046,3.38,.047)
  }else{
    for(let j=0;j<5;j++) {
      m.box(j%2?'#506f7b':'#619297',x+(j-2)*w*.18,y+2.399,z+.413,w*.171,4.43,.13)
      m.box(chrome,x+(j-2.45)*w*.18,y+2.399,z+.47,.054,4.453,.27)
      m.box('#8daba7',x+(j-2)*w*.18,y+2.999-(j%3)*.344,z+.484,w*.172,.783,.019,0,0,.18)
    }
    m.box('#836851',x,y+.161,z+.63,w-.126,.322,.263)
    m.box(lamp,x,y+4.49,z+.665,w*.77,.052,.174)
  }
}

function towerBase(scene:T.Group,p:Corner,angle:number,w:number){
  const m=new Module(),h=p.y
  m.box('#434d52',0,h*.49,-3.1,w,h*.98,5.99)
  for(let j=0;j<Math.floor(w/.53);j++){
    const x=.53*(j+.5)-w/2
    m.box(j%4?'#65838c':'#7c9799',x,h*.48,-.076,.489,h*.92,.108)
    m.box(chrome,x-.26,h*.48,.013,.044,h*.913,.146)
  }
  for(let j=1;j<=3;j++)m.box('#919692',0,h*j/3-.39,0,w+.21,.356,.409)
  m.box('#ccbfa5',0,h-.48,-2.784,w+.42,.713,6.92)
  m.finish(scene,'Terminal · support',p.x,p.z,angle)
}

function atrium(scene:T.Group,art:Art) {
  const m=new Module(),h=sky
  const stone=new T.MeshLambertMaterial({map:repeated(art.mosaic,7,5),color:'#d8ccaf'})
  m.box(stone,0,h-.574,0,23.82,1.073,18.773)
  // The bus lane crosses the south corner. Recess the facade below the
  // cantilever and carry it on the station side of the street.
  m.box('#887658',0,h-3.78,0,23.58,5.24,18.34)
  m.box('#7a7061',-5.611,2.872,-3.719,10.67,5.748,10.32)
  for(let j=0;j<7;j++){
    m.box(j%2?'#4f6c75':'#628387',-10.13+j*1.495,2.976,1.554,1.401,5.433,.217)
    m.box('#ac9b7e',-10.796+j*1.495,3.006,1.659,.137,5.612,.211)
  }
  for(const s of sides){
    m.box('#b1a292',0,h-3.33,s*9.116,23.67,5.389,.17)
    m.box('#997a53',0,h+.28,s*9.227,23.85,.65,.25)
    for(let j=-4;j<=4;j++)m.box('#54727d',j*2.56,h-3.54,s*9.26,2.39,4.781,.212)
    m.box('#855339',s*3.32,h+.42,6.886,4.937,.84,2.41)
    for(let i=0;i<5;i++)bamboo(m,s*3.32+(i-2)*.915,h+.76,6.86,.89+.12*Math.cos(i))
    m.box('#ae885b',s*3.32,h+.492,5.486,4.913,.191,.672)
    for(let i=0;i<6;i++)m.box('#d2a269',s*3.32,h+.621,5.169+i*.119,4.93,.095,.107)
    for(let j=-2;j<=2;j++){
      const x=s*4.099+j*1.206
      m.box('!#f4bd6c',x,h+.241,5.715,.746,.113,.251)
    }
  }
  m.box('#ad9f8d',0,h+3.9,-6.414,19.613,7.8,1.04)
  for(let i=-6;i<=6;i++) {
    const x=i*1.451
    m.box(i%3?'#477079':'#4e8386',x,h+3.66,-5.755,1.411,7.32,.22)
    m.box(chrome,x-.712,h+3.83,-5.58,.088,7.66,.211)
    m.box('#719694',x,h+6.8,-5.553,1.333,1.109,.042)
  }
  for(const y of [.34,3.024,4.738,7.44]){
    m.box(gold,0,h+y,-5.53,19.731,.194,.49)
    m.box(lamp,0,h+y-.116,-5.439,19.02,.045,.343)
  }
  // Fan of warm pendants and a stitched ceiling above the concourse.
  for(let j=-9;j<=9;j++){
    const x=j*.91,a=j*.62,b=5.9+Math.sin(a)*.91
    m.pipe('#817868',x,h+7.67,-4.021,.039,4.33)
    for(let k=0;k<3;k++)m.pipe(k===1?lamp:gold,x,h+b+k*.273,-4.02,k===1?.231:.273,.29)
    m.box(cream,x,h+9.78,-4.781,.621,.639,3.76,.102)
  }
  for(const s of sides){
    m.pipe(cream,s*6.243,h+4.47,-3.682,.896,8.94)
    for(let j=0;j<7;j++)m.pipe(gold,s*6.243,h+.136+j*1.26,-3.682,1.016,.114)
    bamboo(m,s*5.492,h,-2.933,1.49)
  }
  m.box(dark,0,h+3.738,-3.853,7.43,1.238,.302)
  m.panel(sign('← 九龍站 D1　　藝術廣場天橋 →','Kowloon Station      Artist Square Bridge',757),0,h+3.74,-3.69,7.13,1.136)
  m.finish(scene,'KOW · atrium · bronze',plaza.x,plaza.z,-1.347)
}

function passengers(scene:T.Group,art:Art) {
  const rand=seeded(3526)
  const line=elementsLink.slice().reverse().map(({x,z})=>new T.Vector3(x,sky,z))
  line.push(new T.Vector3(-286.42,sky,366.17),new T.Vector3(-267.6,sky,366.13))
  const track=new T.CatmullRomCurve3(line)
  track.arcLengthDivisions=450
  const span=track.getLength()
  const point=new T.Vector3(),lead=new T.Vector3()
  const people=Array.from({length:21},(_,i)=>{
    const h=1.486+rand()*.217
    const walk=actor(scene,art,Math.floor(rand()*4),h)
    const m=new Module()
    const shade=['#983942','#486e80','#53725d','#ba7148','#655785'][i%5]
    m.box(shade,0,.409,0,.338,.611,.441,.14)
    for(const s of sides) {
      m.box('#b1b3a9',0,.799,s*.094,.035,.439,.027)
      for(const v of sides)m.pipe('#272528',v*.111,.081,s*.168,.102,.079,Math.PI/2)
      for(let j=0;j<4;j++)m.box('#343b43',.165*s,.193+j*.104,-.028,.034,.017,.358,.146)
    }
    m.box(dark,0,1.005,0,.056,.063,.243)
    const bag=m.finish(scene,'KOW · case')
    return {walk,bag,east:i%2===1,offset:(i+.5+rand()*.47)*span/21}
  })
  return (time:number,hour:number,p:Point,yaw:number)=>{
    let shown=0
    const rush=hour>7&&hour<10||hour>16&&hour<19
    for(const [i,{walk,bag,east,offset}] of people.entries()){
      bag.visible=false
      walk.hide()
      if(i>=(hour<6||hour>=23?3:rush?21:13))continue
      const t=(time*(east?1.16:1.29)+offset)%span
      const d=east?t:span-t
      track.getPointAt(d/span,point)
      if(gap(point,p)>34)continue
      track.getTangentAt(d/span,lead)
      const theta=Math.atan2(-lead.z,lead.x),c={x:point.x,z:point.z,yaw:theta}
      const s=east?1:-1,v=s*(.78+.075*(i%4))
      const q=local(c,0,v),tail=local(c,-.427*s,v+s*.312)
      walk(q.x,q.z,s*Math.cos(yaw-theta)>0?'right':'left',t,true,sky,yaw)
      if(i%4!==0){
        bag.visible=true
        bag.position.set(tail.x,sky,tail.z)
        bag.rotation.y=theta
      }
      shown++
    }
    return shown
  }
}


// Continue the tile, mullion and parapet bands around the unequal angles
// of the retail floor. The final landing spans the road without a pillar.
function podium(scene:T.Group,overhang:T.Group){
  const shell=new Module(),over=new Module(),trim=new Module(),h=sky
  const line=elementsLink.slice().reverse()
  for(let i=1;i<line.length-1;i++){
    const a=line[i-1],b=line[i],l=gap(a,b),yaw=Math.atan2(a.z-b.z,b.x-a.x)
    const at=(x:number,z:number)=>local({...a,yaw},x,z)
    const edge=i===7?2.96:4.29
    const onRoad=i>=5
    const middle=at(l/2,0)
    if(!onRoad){
      const wall=at(l/2,-1.6)
      shell.box('#c4ae8d',wall.x,5.89,wall.z,l+.42,11.6,edge*2+3.12,0,yaw)
      for(let j=0;j<l-.05;j+=1.25){
        const q=at(j+.6,edge+.038)
        shell.box(j%5?'#41626d':'#567379',q.x,6.62,q.z,1.16,9.43,.12,0,yaw)
      }
      const q=at(l/2,edge+.095)
      for(const y of [2.07,6.13,10.26,11.61])shell.box('#8a775f',q.x,y,q.z,l+.15,.342,.263,0,yaw)
    }else over.box('#927e6a',middle.x,h-.73,middle.z,l+.24,.49,2*edge,0,yaw)
    if(i<6){
      const wall=at(l/2,-6.14)
      shell.box('#9b866d',wall.x,h+2.3,wall.z,l+1.63,5.181,1.577,0,yaw)
      const back=at(l/2,-8.11)
      trim.box('#4a7881',back.x,h+5.13,back.z,l+3.161,11.14,2.064,0,yaw)
      for(const y of [4.13,8.21,10.24]){
        const r=at(l/2,-6.985)
        trim.box(chrome,r.x,h+y,r.z,l+3.26,.17,.16,0,yaw)
      }
      for(let u=.19;u<l;u+=1.79){
        const r=at(u,-6.95)
        trim.box('#81959b',r.x,h+6.89,r.z,.178,7.45,.34,0,yaw)
      }
    }
    if(i<7){
      const infill=onRoad?over:shell
      // A low round infill also closes the small gap between rotated bands.
      infill.pipe('#bea57f',b.x,h-.456,b.z,i===6?6.21:8.44,.813)
    }
  }
  const q=line[3]
  const post=local({...q,yaw:-1.131},.13,-5.061)
  shell.pipe('#896949',post.x,h+2.5,post.z,3.267,5.2)
  for(let i=0;i<9;i++){
    shell.pipe(i%2?gold:'#d2b990',post.x,h+5.478+i*.371,post.z,3.306,.337)
  }
  shell.pipe(cream,post.x,h+2.58,post.z,3.351,5.14)
  for(const y of [.2,3.15,4.72,5.063])shell.pipe(gold,post.x,h+y,post.z,3.445,.097)
  shell.finish(scene,'KOW · podium')
  over.finish(overhang,'KOW · beams')
  trim.finish(scene,'KOW · back of house')
}

function exchange(scene:T.Group){
  const m=new Module(),c=new Module()
  // The station arcade sits inside the corner of a glazed office podium.
  for(let j=-2;j<=2;j++){
    const x=j*1.785
    m.box(j%2?'#427183':'#4a7883',x,7.663,-5.94,1.738,15.39,1.38)
    m.box(chrome,x-.84,7.643,-5.168,.114,15.28,.23)
    m.box('#7ba6ab',x,12.93,-5.219,1.656,1.23,.251)
  }
  for(const y of [2.82,5.86,8.52,11.61,14.72]){
    m.box('#a1aca6',0,y,-5.21,9.03,.187,.461)
    m.box('#455457',0,y-.15,-5.162,8.987,.063,.419)
  }
  m.box('#889b9a',0,10.97,-2.974,5.821,.178,4.916)
  for(let i=0;i<12;i++)m.box('#788887',-2.59+.47*i,11.089,-2.994,.183,.083,4.986)
  m.box('#65838e',0,10.65,-.53,6.46,.488,.347)
  m.box(lamp,0,10.403,-.443,6.41,.05,.288)
  m.box('#617c81',3.022,8.614,-2.993,.533,3.801,4.807)
  for(let j=-4;j<=4;j++){
    m.box(chrome,3.33,8.693,-2.971+j*.54,.114,4.134,.061)
  }
  const d=sign('機場快綫　東涌綫','Airport Express   Tung Chung Line',640)
  m.panel(d,3.462,9.64,-2.955,4.109,.996,0,Math.PI/2)
  m.box(dark,3.411,9.62,-2.955,.074,1.122,4.261)
  m.finish(scene,'HOK · station facade',hokA.x,hokA.z,-1.39)
  for(const [x,z,seed] of [[654,544,3],[654,597,6],[676,563,11]]){
    const wall=new Module()
    for(let j=0;j<8;j++) {
      wall.box((j+seed)%2?'#5b8488':'#547e81',0,j*.68+.502,0,19.35,.61,13.021)
      wall.box('#94a19c',0,j*.68+.192,0,19.853,.096,13.49)
    }
    wall.box(cream,0,5.645,0,19.633,.342,13.54)
    for(const s of sides) for(let j=-3;j<=3;j++)wall.pipe('#918f89',2.954*j,2.743,6.686*s,.28,5.34)
    wall.finish(scene,'HOK · plaza podium',x,z,.16)
  }
  c.box('#ab9f91',0,.11,0,69,.108,73)
  c.box('#665f5e',4,.181,-9,10,.052,30)
  for(let j=-3;j<=3;j++)c.box('#e2d0a4',4,.221,-9-3.74*j,.142,.022,1.93)
  c.finish(scene,'HOK · street',650,567,.18)
}

// The walkway above Nga Cheung Road is a cutaway. Keep the concourse below,
// stair stringers, light strips and columns independent of its visibility.
function forecourt(scene:T.Group,art:Art) {
  const m=new Module(),stone=new T.MeshLambertMaterial({map:repeated(art.paving,17,2),color:'#dad8c9'})
  const ground=.22,edge='#ddd7c2'
  m.box(stone,-4.6,.074,-15.4,68,.242,6.29)
  for(const x of [-27.51,28.55]){
    const w=x<0?23.95:9.42
    m.box('#5b686c',x,5.876,-17.58,w,11.739,4.09)
    const n=Math.round(w/1.691)
    for(let i=0;i<n;i++){
      const c=x+(i+.5-n*.5)*w/n
      m.box(i%4?'#53717a':'#45636c',c,6.1,-15.334,w/n-.09,10.83,.47)
      m.box('#818f8e',c-w/n*.5,5.872,-15.19,.076,11.695,.19)
      m.box(i%4?'#c2ae8a':'#e0c59b',c,2.4,-15.021,w/n-.094,3.61,.088)
      for(let k=0;k<6;k++){
        m.box(i%3?'#456c76':'#5f787b',c,.72+k*.54,-14.945,w/n-.33,.496,.034)
      }
      m.box(lamp,c,4.54,-14.554,w/n-.154,.083,.68)
    }
    m.box('#9b8b74',x,4.968,-14.561,w,.49,2.396)
    m.box(cream,x,5.292,-14.493,w,.161,2.263)
    m.box('#37505c',x,8.48,-15.012,w,.36,.265)
    m.box(gold,x,8.769,-14.93,w,.18,.19)
  }
  for(const x of [-24.32,-21.01,-17.7]) {
    m.pipe('#c3baaa',x,2.482,-13.95,.421,4.94)
    m.pipe('#5d6666',x,.672,-13.95,.526,.936)
    m.pipe('#ad8f57',x,1.156,-13.95,.563,.059)
  }
  for(const x of [-7.19,-4.72,-2.25,.22,2.69,5.16,7.63]) {
    m.box('#4d737f',x,2.374,-14.477,2.374,3.982,.502)
    m.box('#42616d',x,2.267,-14.173,2.36,3.443,.13)
    for(const dx of [-1.126,0,1.126])m.box(chrome,x+dx,2.209,-14.077,.078,3.752,.116)
    for(const s of sides)m.box('#ced2be',x+s*.231,1.716,-13.994,.062,.86,.091)
    m.box(lamp,x,4.029,-13.983,2.06,.059,.082)
    m.box('#819496',x,4.351,-14.017,2.464,.349,.827)
    m.box('#447481',x,4.631,-13.879,2.163,.054,1.183,.071)
  }
  // Tapered heads under the landing and the rising flight.
  for(const u of [-3.56,2.67,10.73]){
    const h=(u+11.3)/22.8*12+ground-.63
    m.pipe('#7b8989',u,h*.5,-9.5,.849,h)
    m.pipe('#9a8d79',u,.441,-9.5,1.075,.856)
    m.pipe('#ceb57f',u,.914,-9.5,1.072,.133)
    for(const s of sides){
      m.box('#9a9b93',u,h-1.231,-9.5+.838*s,.56,2.79,.455,s*.712,0,.21)
      m.box('#977f5c',u,h-.13,-9.5+1.463*s,.541,.63,.47,0,0,.47)
    }
  }
  const a=Math.atan(12/22.8)
  for(const s of sides){
    m.box('#5e777f',.1,5.791,-9.5+2.106*s,25.846,.309,.159,0,0,a)
    m.box(lamp,.1,5.805,-9.5+2.201*s,25.79,.07,.047,0,0,a)
  }
  const nav=sign('↗ 九龍站　　藝術廣場天橋','Kowloon Station      Artist Square Bridge',771)
  m.box('#886749',-14.88,3.646,-12.083,5.948,.993,.34)
  m.panel(nav,-14.88,3.646,-11.892,5.774,.882)
  m.pipe('#64574b',-17.44,1.819,-12.083,.181,3.638)
  m.pipe('#64574b',-12.32,1.819,-12.083,.181,3.638)
  // Edged kerbstones around the waiting area and the stair landing.
  for(let j=0;j<14;j++){
    m.box(edge,-14.231+.385*j,.227,-7.246,.336,.019,.297)
    m.box('#987d4c',-14.231+.385*j,.238,-7.246,.136,.007,.229)
  }
  const q=atICC(0,0)
  m.finish(scene,'KOW · street arcade',q.x,q.z,q.yaw)

  const points=[atICC(-23.21,-12.64),atICC(-13.54,-12.63),atICC(-13.5,-9.5),
    ...kowloonRamps[0],kowloonPaths[3][1]]
  const up=stream(scene,art,'ICC stair to bridge',points,7,1)
  const down=stream(scene,art,'ICC stair to pavement',points,6,-1)
  return (time:number,hour:number,yaw:number)=>{
    const commute=hour>=8&&hour<10,home=hour>=17&&hour<20,late=hour<6||hour>=23
    return up(time,late?1:home?7:3,false,yaw)+down(time+18,late?1:commute?6:3,false,yaw,true)
  }
}

export function cityTerminals(scene:T.Group,art:Art){
  const hk=new T.Group(),kow=new T.Group()
  hk.name='Hong Kong · street concourse'
  kow.name='Kowloon · mall concourse'
  scene.add(hk,kow)
  entrance(hk,art,hokA,false)
  entrance(kow,art,kowD1,true)
  towerBase(hk,hokA,-1.39,5.864)
  towerBase(kow,kowD1,.18,11.32)
  const overhang=new T.Group()
  overhang.name='KOW · shopping deck'
  kow.add(overhang)
  const {roof,hands}=arcade(kow,art,overhang)
  atrium(overhang,art)
  podium(kow,overhang)
  exchange(hk)
  const travel=passengers(overhang,art)
  const commuters=forecourt(kow,art)
  return (p:Point & {y:number},yaw:number,time:number,hour:number,aboard=false)=>{
    hk.visible=gap(p,hokA)<60
    if(hk.visible){
      // Cut the upper volume only when looking back through the same portal.
      // The slab and the street underneath it still support the landing.
      const behind=p.z<hokA.z-4.91&&p.x>hokA.x-.71
      for(const o of hk.children)
        if(o.name==='HOK · station facade'||o.name==='HOK · A')o.visible=!behind
    }
    kow.visible=gap(p,plaza)<118
    if(!kow.visible)return 0
    // Reveal the actual stair and its handrails as one climbs. The retail
    // floor is reinstated once the avatar reaches the landing. Riders see
    // the underside of the bridge at all times.
    overhang.visible=aboard||p.y>=sky-.1||p.x< -344||p.x> -282||p.z<335||p.z>382
    for(const section of roof)section.visible=gap(p,section.position)>18
    for(const dial of hands){
      dial.minute.rotation.z=-hour*Math.PI*2
      dial.hour.rotation.z=-hour*Math.PI/6
    }
    return commuters(time,hour,yaw)+(overhang.visible?travel(time,hour,p,yaw):0)
  }
}
