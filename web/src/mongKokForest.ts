import * as T from 'three'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'
import { frontGlass } from './facade'
import { mongKokRamps } from './mongKokLayout'
import { trainer } from './mongKokShops'
import { courtDetails, terraceWindows, upperEntrance } from './mongKokFrontForest'
import { actor } from './actor'
import type { Node } from './network'

const pi=Math.PI,steel='#9ca5a6',iron='#31303a',pale='#e8e4db',warm='!#ffedbc'
const sides=[-1,1]
const leaf=new T.IcosahedronGeometry(.5,0)
const glass=new T.MeshPhongMaterial({color:'#80a6b6',transparent:true,opacity:.39,depthWrite:false,side:T.DoubleSide})
glass.forceSinglePass=true

function escalators(scene:T.Object3D) {
  const balustrade=new T.PlaneGeometry()
  const reflection=frontGlass('#c4eff2')
  reflection.side=T.DoubleSide
  const rolls=mongKokRamps.map(([a,b],level)=>{
    const dx=b.x-a.x,dz=b.z-a.z,run=Math.hypot(dx,dz),rise=b.y!-(a.y??.22)
    const n=Math.ceil(rise/.18),step=run/n,height=rise/n,slope=Math.atan2(rise,run)
    const m=new Module(),span=Math.hypot(run,rise)
    for(let lane=0;lane<2;lane++) {
      const z=1.484*lane
      m.box(iron,run/2,rise/2-.25,z,span,.43,1.47,0,0,slope)
      for(let i=0;i<n;i++) {
        m.box('#626367',(i+.5)*step,(i+.5)*height-.065,z,step+.01,.128,1.29)
        m.box('#dec276',i*step+.016,(i+.5)*height,z,.035,.018,1.26)
        for(const d of sides)m.box('#dfbb4b',(i+.5)*step,(i+.5)*height,z+d*.576,step,.018,.026)
      }
      for(const d of sides){
        m.box(steel,run/2,rise/2+.107,z+.646*d,span,.211,.089,0,0,slope)
        m.box(glass,run/2,rise/2+.552,z+.647*d,span,.75,.039,0,0,slope)
        m.add(balustrade,reflection,run/2,rise/2+.554,z+.679*d,span,.679,1,0,0,slope)
        m.box('#d4c5a4',run/2,rise/2+.884,z+.65*d,span,.036,.078,0,0,slope)
        m.box('#28232e',run/2,rise/2+.987,z+.649*d,span,.106,.078,0,0,slope)
        m.box(warm,run/2,rise/2+.21,z+.602*d,span,.042,.017,0,0,slope)
        for(const top of [0,1]){
          const v=z+.647*d,x=top*run,y=top*rise
          m.box('#5e6469',x,y+.404,v,.12,.807,.103)
          m.box(lane===top?'!#65ebbd':'!#f86057',x,y+.851,v,.133,.066,.066)
        }
      }
    }
    const root=m.finish(scene,'THE FOREST · flights '+level,a.x,a.z,Math.atan2(-dz,dx))
    root.position.y=a.y??.22
    const moving=new Module()
    for(let lane=0;lane<2;lane++)for(const d of sides)for(let i=0;i<4;i++) {
      moving.box('#aaa4a0',run*i/4,rise*i/4+.995,lane*1.484+d*.648,.158,.093,.092,0,0,slope)
    }
    const marks=moving.finish(root,'Handrail seams')
    return (time:number)=>{
      const t=(time*.53/span)%.25
      marks.position.set(run*t,rise*t,0)
    }
  })
  return (time:number)=>rolls.forEach(run=>run(time))
}

export function forest(scene:T.Object3D,art:Art) {
  const rand=seeded(6281),oak=new T.MeshLambertMaterial({map:repeated(art.oak,4,2),color:'#c6b49e'})
  const timber=new T.MeshLambertMaterial({map:art.oak}), facade=frontGlass()
  const window=new T.MeshLambertMaterial({map:art.window})
  const title=print(label('THE FOREST','','#f4ead2','',607))
  const poster=print(paint(224,320,c=>{
    c.fillStyle='#6aa294';c.fillRect(0,0,224,320)
    for(let i=0;i<36;i++) {
      c.fillStyle=i%2?'#a2caa730':'#224e5633';c.fillRect(rand()*210,rand()*320,rand()*75,rand()*37)
    }
    c.strokeStyle='#f1ecd8';c.lineWidth=3;c.beginPath();c.arc(111,144,78,0,pi*2);c.stroke()
    c.textAlign='center';c.fillStyle='#f1ecd8';c.font='bold 27px Arial';c.fillText('THE FOREST',111,154,155)
  }))
  const ad=print(paint(228,126,c=>{
    c.fillStyle='#fff9ee'
    for(let i=0;i<3;i++){
      c.save();c.translate(77+i*44,66);c.rotate(-.56);c.fillRect(-11,-29-i*20,25,66+i*22);c.restore()
    }
    c.fillStyle='#272634';c.fillRect(0,60,228,70)
    c.fillStyle='#fffae8';c.font='bold 55px Arial';c.textAlign='center';c.fillText('adidas',117,109)
  }))
  const m=new Module()
  // SKYPARK's deep white vertical fins and two bands of railing can be
  // seen across Fa Yuen Street. Keep a recessed wing behind the open decks.
  m.box('#717682',0,39.4,0,29.1,59,8.9)
  for(let j=0;j<18;j++){
    const y=12.1+3.15*j
    m.panel(window,0,y,4.485,28.96,2.87)
    m.panel(window,14.593,y,0,8.75,2.87,0,pi/2)
    m.box('#a9b8bd',0,y-.78,4.661,29.03,.128,.46)
    m.box('#a9b8bd',14.66,y-.78,0,.45,.129,9.37)
    for(let k=0;k<9;k++){
      const u=(k-4)*3.195
      m.box('#42484d',u,y-.568,4.69,1.77,.77,.135)
      m.box(steel,u,y-.22,4.81,1.875,.055,.063)
    }
    m.box(pale,14.72,y-1.34,-.491,.885,.213,7.154)
  }
  for(let i=0;i<=18;i++)m.box(i%2?pale:'#a2a8ad',(i-9)*1.611,39.8,4.791,.167,57.93,.695)
  m.box(pale,0,69.18,.28,30.06,.72,10.01)
  m.box('#40474d',0,9.46,0,29.1,4.32,8.92)
  m.finish(scene,'SKYPARK',-976.86,-293)
  const soil=['#638354','#8fab48','#507148','#335f48','#518557']
  function plant(m:Module,x:number,y:number,z:number,r:number) {
    m.pipe('#81695a',x,y+.326*r,z,.77*r,.655*r)
    for(let i=0;i<7;i++){
      const t=2.4*i
      m.add(leaf,soil[i%5],x+.316*r*Math.cos(t),y+(.78+.066*i)*r,z+.304*r*Math.sin(t),
        .73*r,.775*r,.73*r,t,t)
    }
  }
  // The garden is a recessed terrace of the podium. Its base, the L1
  // landing, fins and arcade walls meet the street; the towers aren't billboards.
  const podium=new Module()
  podium.box('#504842',-976.86,3.751,-293,29.1,7.099,8.9)
  podium.box('#31313b',-970.98,3.021,-286.05,16.72,5.658,4.74)
  podium.box('#473e3a',-971.71,1.924,-279.495,7.826,3.416,5.336)
  podium.box('#524439',-968.12,1.941,-279.961,1.013,3.447,4.739)
  for(let i=0;i<5;i++) {
    const x=-977.72+i*3.329
    podium.box('#544f49',x,5.58,-288.385,3.291,10.59,.301)
    podium.panel(window,x,7.986,-288.218,3.071,3.036)
    podium.box('#c6bcab',x,9.603,-287.93,3.33,.207,.787)
    for(let j=-2;j<3;j++)podium.box(iron,x+j*.713,7.989,-288.106,.074,3.038,.213)
    for(let j=0;j<3;j++)podium.box('#8d6d49',x,9.912+j*.207,-288.123,3.293,.173,.371)
    podium.box(warm,x,9.46,-287.943,3.202,.041,.137)
  }
  for(let j=0;j<7;j++) {
    const z=-287.58+j*1.292
    podium.box(iron,-962.477,3.012,z,.614,5.737,.207)
    podium.panel(window,-962.635,2.81,z-.613,1.165,4.993,0,pi/2)
    podium.box('#9e7750',-962.399,5.42,z,1.038,.475,1.396)
  }
  for(let j=0;j<5;j++) {
    const z=-281.53+j*1.075
    podium.panel(window,-967.623,1.762,z,1.021,2.935,0,pi/2)
    podium.box(steel,-967.557,1.783,z-.511,.111,2.96,.091)
    podium.box(warm,-967.475,3.357,z,.12,.066,1.036)
    podium.box('#9a7b52',-967.343,3.492,z,.224,.218,1.078)
  }
  for(let i=0;i<18;i++){
    const x=-974.936+i*.398
    podium.box(i%2?'#563d31':'#79503c',x,1.872,-276.726,.302,3.259,.161)
    podium.box('#a67747',x,5.539,-283.455,.329,.682,.377)
  }
  for(const x of [-978.46,-963.25,-973.36]){
    podium.box('#606066',x,3.008,-283.744,.705,5.674,.674)
    podium.box('#a67c53',x,3.011,-283.358,.388,5.529,.137)
  }
  // A glazed return and a planted parapet close the eastern corner of
  // the patio. Mullions and the soffit wrap around to the right-hand shop.
  podium.box('#302e35',-960.648,4.694,-291.028,4.232,8.961,6.012)
  podium.box('#3e4143',-960.537,2.845,-285.534,4.016,5.244,5.131)
  for(let floor=0;floor<3;floor++) {
    const y=1.642+floor*2.69
    podium.panel(window,-958.512,y,-290.97,5.971,2.497,0,pi/2)
    podium.panel(window,-960.653,y,-288.003,4.128,2.454)
    podium.panel(facade,-960.624,y,-287.974,4.235,2.472)
    for(let i=0;i<=4;i++){
      podium.box('#71645c',-962.661+i*1.025,y,-287.86,.072,2.502,.203)
      podium.box('#746f68',-958.411,y,-293.926+i*1.468,.205,2.542,.071)
    }
    podium.box(iron,-960.614,y+1.305,-287.89,4.297,.212,.266)
    podium.box(warm,-960.537,y+1.183,-287.71,4.143,.029,.042)
    podium.box(iron,-958.403,y+1.304,-290.816,.343,.214,6.162)
  }
  podium.box('#987352',-960.497,8.723,-287.861,4.569,.892,.78)
  podium.box(iron,-960.628,9.242,-290.904,4.708,.223,6.84)
  podium.panel(title,-960.464,8.717,-287.459,3.519,.749)
  podium.box(timber,-960.559,5.433,-285.29,4.27,.441,5.283)
  podium.box('#554331',-960.436,5.842,-286.191,3.654,.422,1.21)
  for(let j=0;j<5;j++)plant(podium,-962.083+j*.687,5.826,-286.27,.97+.295*rand())
  for(let j=0;j<6;j++){
    const z=-287.615+j*1.218
    podium.box(iron,-962.914,2.835,z,.233,5.321,1.267)
    podium.box('#d3c8af',-962.294,3.009,z,.366,5.622,.119)
    podium.box('#373036',-962.288,5.487,z,.719,.294,1.283)
    podium.box('#544d46',-962.288,.497,z,.653,.426,1.23)
    podium.panel(facade,-962.041,2.986,z,1.193,4.767,0,pi/2)
  }
  podium.box(iron,-961.775,2.873,-281.378,.295,5.279,3.555)
  podium.panel(window,-961.591,2.833,-281.378,3.428,4.942,0,pi/2)
  podium.box('#6f5b46',-961.944,5.391,-281.325,.885,.553,3.688)
  podium.box(warm,-961.796,5.053,-281.194,.293,.084,3.608)
  podium.box('#413d40',-960.743,2.821,-280.822,1.94,5.224,5.035)
  podium.panel(window,-960.78,2.761,-278.291,1.957,4.871)
  podium.box(timber,-960.737,5.47,-278.034,1.961,.712,.694)
  for(let j=0;j<7;j++)podium.box(iron,-961.66+j*.287,2.756,-278.26,.051,4.953,.133)
  podium.box('#a87646',-960.774,6.148,-279.847,1.951,.799,4.018)
  podium.box(iron,-960.677,6.85,-280.611,2.028,.764,5.582)
  for(let i=0;i<5;i++)plant(podium,-960.665,7.225,-282.778+i*.961,.552+rand()*.197)
  podium.panel(window,-960.708,6.886,-277.796,1.985,.688)
  podium.box('#65635a',-960.691,7.252,-280.638,2.166,.133,5.837)
  // South wing shop facing up the atrium, beyond the lower landing.
  podium.box('#393b41',-971.388,2.943,-283.696,6.829,5.473,1.004)
  podium.panel(window,-971.351,3.142,-283.181,6.517,4.775)
  podium.panel(facade,-971.351,3.142,-283.128,6.517,4.775)
  for(let j=0;j<8;j++)podium.box('#78716b',-974.572+.897*j,3.243,-283.073,.059,4.283,.112)
  podium.box(warm,-971.383,5.392,-283.051,6.581,.073,.075)
  const upstairs=upperEntrance(scene,timber),court=courtDetails(scene,timber)
  podium.box('#6e675e',-971.62,.026,-288.263,38.83,.379,23.85)
  podium.finish(scene,'THE FOREST · podium')
  const deck=new Module()
  deck.box(iron,-971.15,5.85,-286.047,16.97,.41,4.862)
  deck.box(oak,-971.15,6.08,-286.047,16.97,.08,4.862)
  for(let i=0;i<60;i++)deck.box('#805d46',-979.5+i*.281,6.124,-286.047,.021,.009,4.859)
  for(const s of sides){
    const z=s>0?-283.311:-287.51
    for(let i=0;i<9;i++)plant(deck,-974.11+i*.961,6.127,z-.203,(s>0?.51:.73)+rand()*(s>0?.178:.43))
    deck.box('#715744',-970.44,6.229,z-.244,8.863,.278,.793)
    for(let i=0;i<16;i++){
      const x=-974.11+i*.516
      deck.add(leaf,soil[i%5],x,6.629+rand()*.179,z-.284,.894,.919,.787)
      for(let j=0;j<3;j++)deck.add(leaf,soil[(i+j)%5],x+.2*Math.cos(j*2),(s>0?6.832:7.12)+rand()*.121,z-.303+.18*Math.sin(j*2),.232,s>0?.719:.927,.244,j*.66,i,j*.712)
    }
    for(const x of [-971.77,-966.41]) {
      const z=s>0?-283.316:-286.54
      deck.box(iron,x,6.37,z,3.02,.46,.687)
      for(let k=0;k<4;k++)deck.box(timber,x,6.633,z+(k-1.5)*.172,3.19,.094,.149)
    }
  }
  for(let i=0;i<8;i++){
    const z=-283.271-i*.797
    deck.box(steel,-962.71,6.641,z,.052,1.022,.054)
    deck.box(glass,-962.71,6.637,z-.364,.037,.954,.767)
  }
  deck.box(steel,-962.71,7.155,-285.533,.071,.077,6.529)
  for(const x of [-978.345,-975.96,-968.925,-964.192])for(const z of [-287.265,-283.731]){
    if(x< -975&&z> -284)continue
    deck.pipe(iron,x,6.265,z,.211,.294)
    deck.pipe(warm,x,6.397,z,.217,.048)
    deck.pipe(iron,x,6.445,z,.181,.05)
  }
  const garden=terraceWindows(deck)
  deck.finish(scene,'THE FOREST · garden')
  const landing=new Module()
  for(let i=0;i<12;i++)landing.box('#ab865d',-971.93,3.828,-281.785+i*.417,7.746,.016,.02)
  landing.box('#9f8152',-968.358,3.826,-277.594,.32,.029,1.734)
  for(let i=0;i<2;i++)plant(landing,-969.877-i*1.532,3.842,-277.279,.776)
  landing.box('#63513d',-971.68,4.122,-281.858,5.591,.033,.057)
  landing.box('#c3b69f',-968.337,3.55,-279.946,.379,.383,4.339)
  landing.box(iron,-968.109,3.706,-277.621,.783,.218,2.918)
  landing.box(iron,-972.139,3.584,-279.371,7.428,.359,5.656)
  landing.box(oak,-972.139,3.793,-279.371,7.432,.054,5.686)
  landing.box(glass,-971.7,4.333,-276.699,5.447,1.024,.045)
  landing.box(steel,-971.7,4.891,-276.699,5.472,.084,.074)
  for(const x of [-974.4,-971.7,-969])landing.box(steel,x,4.324,-276.699,.046,1.104,.05)
  landing.finish(scene,'THE FOREST · first floor')
  function bay(x:number,z:number,yaw:number,w:number,flag:boolean){
    const store=new Module()
    store.box(iron,0,2.778,-1.09,w,5.105,1.45)
    store.box('#565661',0,.259,-.23,w,.08,.53)
    store.box('#d2c8ae',0,1.97,-.304,w-.37,3.21,.067)
    for(let j=0;j<4;j++) {
      store.box('#947457',0,.72+j*.662,-.153,w-.533,.058,.293)
      for(let i=0;i<8;i++)trainer(store,w*(i-3.5)*.109,.76+j*.662,-.091,j+i,1.45)
    }
    store.panel(facade,0,1.98,.117,w-.205,3.5)
    store.box(iron,0,4.011,.035,w,1.062,.264)
    if(flag)store.panel(ad,0,3.968,.172,2.131,.957)
    else store.panel(title,0,4.001,.179,w-.511,.806)
    store.box(oak,0,4.96,.256,w,.81,.877)
    store.box(warm,0,4.546,.517,w-.121,.041,.13)
    if(flag){
      const side=-w/2-.018
      store.panel(window,side,2.179,-.851,1.549,3.72,0,-pi/2)
      for(let i=0;i<6;i++)store.box('#957854',side-.021,2.17,-1.622+i*.313,.102,3.79,.068)
      store.box(warm,side-.046,4.082,-.753,.079,.071,1.779)
    }
    const sign=new Module()
    sign.box(iron,0,8.014,-1.09,w,5.368,1.45)
    sign.box(iron,0,8.046,.157,w,5.428,1.11)
    sign.panel(poster,0,8.082,.727,w-.632,4.945)
    for(const s of sides)sign.box('#957454',s*(w/2-.182),8.067,.752,.078,5.188,.093)
    const shell=store.finish(scene,'THE FOREST · '+(flag?'G3–G5':'Nelson'),x,z,yaw)
    return sign.finish(shell,'THE FOREST · billboard')
  }
  bay(-958.668,-282.05,pi/2,6.613,true)
  const billboard=bay(-971.31,-274.031,0,7.92,false)
  const side=new Module()
  side.box('#393943',-983.01,5.24,-281.777,6.773,10.04,14.655)
  side.box('#414343',-983.117,10.398,-281.835,6.862,.262,14.871)
  side.panel(window,-979.602,7.476,-281.925,13.053,3.293,0,pi/2)
  side.panel(facade,-979.567,7.476,-281.925,13.057,3.307,0,pi/2)
  for(let j=0;j<14;j++){
    const z=-288.266+j*.973
    side.box('#8b7763',-979.503,7.449,z,.169,3.394,.125)
    side.box('#aa8056',-979.522,9.619,z,.269,.883,.732)
  }
  side.box(warm,-979.431,9.154,-281.79,.084,.069,13.363)
  side.box('#544842',-983.737,10.994,-283.271,3.446,1.033,4.17)
  for(let j=0;j<4;j++)side.pipe('#84786d',-982.814,11.876,-284.536+.774*j,.688,.783)
  side.box(oak,-980.03,4.607,-280.44,1.21,1.402,11.578)
  side.panel(title,-979.415,4.618,-279.968,5.55,.889,0,pi/2)
  side.panel(window,-979.57,2.159,-280.627,11.037,3.35,0,pi/2)
  for(let i=0;i<8;i++)plant(side,-979,6.15,-285.37-i*.459,.833)
  // The extension on Fa Yuen Street reveals the short face of this wing.
  for(let i=0;i<6;i++){
    const x=-985.86+i*1.125
    side.panel(window,x,2.16,-274.433,1.119,3.43)
    side.box('#978977',x-.56,2.16,-274.362,.091,3.692,.111)
    side.box('#8e765a',x,7.49,-274.394,1.089,3.213,.122)
    side.box('#283b43',x,7.41,-274.314,.982,2.807,.104)
    side.box('#94775a',x,9.237,-274.263,1.036,.398,.461)
  }
  side.box(oak,-983.04,4.636,-274.34,6.74,1.33,.24)
  side.panel(title,-983.04,4.63,-274.206,5.36,.976)
  side.box(warm,-983.04,3.962,-274.142,6.41,.067,.139)
  side.finish(scene,'THE FOREST · west wing')
  const climb=escalators(scene)
  const guests=new T.Group(); guests.name='THE FOREST · people';scene.add(guests)
  const reader=actor(guests,art,1,1.63)
  const rest=actor(guests,art,2,1.69)
  const visitor=actor(guests,art,0,1.59)
  return (p:Node,yaw:number,t:number,hour:number,rain:boolean)=>{
    climb(t)
    billboard.visible=(p.y??.22)<2.67
    const near=p.x< -929&&p.z< -241
    upstairs(hour,t,rain,near)
    if(near){garden(hour,rain);court(hour,rain)}
    guests.visible=p.x< -953&&p.z< -262&&hour>=10&&hour<21.6&&!rain
    if(!guests.visible)return 0
    reader(-971.62,-286.18,'right',0,false,6.485,yaw,true)
    const other=hour>=14.5
    if(other)rest(-966.787,-286.154,'left',0,false,6.485,yaw,true)
    else rest.hide()
    if(p.x< -967||Math.hypot(p.x+960.626,p.z+277.721)<1.77)visitor.hide()
    else visitor(-960.626,-277.721,'left',0,false,.22,yaw)
    return 1+Number(other)+Number(visitor.mesh.visible)
  }
}
