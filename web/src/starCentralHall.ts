import * as T from 'three'
import { Module, label, paint, print, repeated, type Art } from './art'
import { frontGlass } from './facade'
import { nightfall } from './solar'

const half=Math.PI/2,white='#e4dfcf',cream='#c5c3b2',green='#215648',iron='#3a454d',
  brass='#ac8753',steel='#abb7b5',mahogany='#93503b',roof='#37817f',slate='#364d58'
const signs=[-1,1]
const hoop=new T.TorusGeometry(.438,.062,6,24)
const dial=new T.CircleGeometry(.5,36)
const crown=new T.TorusGeometry(.438,.062,6,24,Math.PI)

function tiles(){
  return paint(128,128,c=>{
    c.fillStyle='#888372';c.fillRect(0,0,128,128)
    for(let x=0;x<8;x++)for(let y=0;y<8;y++){
      c.fillStyle=(x*31+y*23)%5?'#d6cfc2':'#c8c1b6'
      c.fillRect(x*16,y*16,15,15)
    }
  })
}
function plaque(m:Module){
  // Bronze star inlay on the public apron. The founding dates belong
  // to individual ships, so no dates are repeated across the floor.
  const star=new T.ShapeGeometry(new T.Shape(Array.from({length:10},(_,i)=>{
    const a=Math.PI*i/5,r=i%2?.21:.53
    return new T.Vector2(r*Math.sin(a),r*Math.cos(a))
  })))
  m.box('#756444',0,.23,0,1.41,.016,1.41)
  m.add(hoop,brass,0,.241,0,1.3,1.3,.072,-half)
  m.add(star,brass,0,.243,0,1,1,1,-half)
}

function clock(scene:T.Group){
  const tower=new Module()
  tower.box(cream,0,8.12,0,4.16,16.28,4.16)
  for(const s of signs){
    for(const d of signs)tower.box(white,2.01*s,8.12,2.01*d,.294,16.28,.294)
    for(let i=-3;i<=3;i++){
      tower.box(green,.404*i,8.497,s*2.1,.318,6.541,.122)
      for(let j=0;j<8;j++)tower.box('#567775',.404*i,6.065+j*.77,s*2.181,.316,.122,.093,.37*s)
    }
  }
  for(const y of [1.12,4.53,12.4,16.53]){
    tower.box(green,0,y,0,4.651,.254,4.651)
    tower.box(white,0,y+.236,0,4.484,.25,4.484)
  }
  tower.add(new T.ConeGeometry(.51,1,4),roof,0,18.199,0,6.92,2.98,6.92,0,Math.PI/4)
  tower.pipe(green,0,20.13,0,.081,1.525)
  const group=tower.finish(scene,'Central Star · clock tower',22.67,-2.76)
  const hands:T.Group[]=[]
  const dialParts=new Module()
  dialParts.pipe(iron,0,0,0,3.391,.218,half)
  dialParts.add(dial,'!#ffe5b7',0,0,.124,3.094,3.094,1)
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30
    dialParts.box(iron,1.373*Math.sin(a),1.373*Math.cos(a),.137,i%5?.026:.083,i%5?.096:.231,.035,0,0,-a)
  }
  const face=dialParts.finish(group,'Pier clock',0,2.17)
  face.position.y=14.396
  for(const length of [.858,1.243]){
    const hand=new Module()
    hand.box(iron,0,length*.413,.172,.095,length,.045)
    hands.push(hand.finish(face,'Hand'))
  }
  const all=[hands]
  for(let i=1;i<4;i++){
    const copy=face.clone()
    copy.rotation.y=i*half
    copy.position.set(2.17*Math.sin(i*half),14.396,2.17*Math.cos(i*half))
    group.add(copy)
    all.push(copy.children.filter(p=>p.name==='Hand') as T.Group[])
  }
  return {group,tick:(hour:number)=>{
    for(const [small,long] of all){
      small.rotation.z=-hour*Math.PI/6
      long.rotation.z=-hour*Math.PI*2
    }
  }}
}

// Two straight flights flank the L1 entrance. The old bypass stair from
// the bus stop to the public skywalk stays intact behind the camera.
function stairs(m:Module,u:number,end:number,v:number,y:number,height:number){
  const count=Math.ceil(height/.164),width=3.24,run=Math.abs(end-u)
  const slope=Math.atan(height/(end-u)),len=Math.hypot(height,run)
  m.box(cream,(u+end)/2,y+height*.5-.327,v,len,.362,width,0,0,slope)
  for(let i=0;i<count;i++){
    const k=(i+.5)/count,x=u+k*(end-u),h=y+k*height
    m.box('#bbbdb8',x,h-.103,v,run/count+.002,.226,width)
    m.box(i===0||i===count-1?'#ecbd55':'#797777',x-.096*Math.sign(end-u),h+.017,v,.049,.014,width)
  }
  for(const s of signs){
    const z=v+s*(width*.5-.06)
    for(const k of [.28,.88,1.08])m.box(k>1?steel:green,(u+end)/2,y+height*.5+k,z,len,.068,.078,0,0,slope)
    for(let i=0;i<=count;i+=2)m.pipe(green,u+i*(end-u)/count,y+.538+i*height/count,z,.051,1.078)
  }
}

export function centralStructure(scene:T.Group,art:Art){
  const m=new Module(),top=new Module(),enamel=tiles()
  const surface=(u:number,v:number,y:number,w:number,d:number)=>{
    const mat=new T.MeshLambertMaterial({map:repeated(enamel,w/2,d/2)})
    m.box(mat,u,y-.196,v,w,.392,d)
  }
  m.box(new T.MeshLambertMaterial({map:repeated(art.paving,16,5),color:'#cdc0ac'}),
    0,.064,1.35,59,.259,16.37)
  m.box('#606261',9.715,-.376,-25.278,14.17,1.164,37.02)
  // Capped fender piles below the colonnade. The west opening is kept
  // clear of the ramp and the incoming hull, even at the high steel rail.
  for(const s of signs)for(let k=0;k<43;k++){
    const v=-7.24-.853*k,u=9.715+7.17*s
    m.box(k%5?'#3f3835':'#574b41',u,-.436,v,.433,1.879,.435)
    m.box(iron,u,.18,v,.486,.25,.488)
    if(k%6===3){
      m.pipe(iron,u-.263*s,.39,v,.339,.458)
      m.pipe(steel,u-.263*s,.626,v,.562,.079)
    }
  }
  m.box(iron,9.715,-.354,-43.8,14.192,1.836,.211)
  surface(9.715,-25.316,3.62,14.17,36.97)
  surface(8.165,-4.939,3.62,4.77,3.785)
  surface(16.553,-5.13,6.6,2.486,3.65)
  surface(16.261,-2.301,6.589,3.07,2.058)
  stairs(m,.15,5.78,-4.68,.22,3.4)
  stairs(m,10.55,15.31,-5.13,3.62,2.98)
  for(const [x,z,w,d,y] of [[8.165,-3.085,4.77,0,3.62],[17.718,-4.794,0,4.251,6.6],
    [16.562,-6.865,2.401,0,6.6],[4.261,-6.931,2.951,0,3.62],[13.515,-6.934,5.845,0,3.62]]){
    for(const h of [.165,.798,1.06])m.box(h>1?steel:green,x,y+h,z,w+.057,.059,d+.057)
    const n=Math.ceil((w+d)/.433)
    for(let i=0;i<=n;i++)m.pipe(green,x+w*(i/n-.5),y+.516,z+d*(i/n-.5),.044,1.036)
  }
  for(const [x,z,h] of [[5.982,-3.346,3.47],[10.358,-3.346,3.47],[17.438,-6.28,6.42]]){
    m.pipe(white,x,h*.5,z,.384,h)
    m.pipe(green,x,.665,z,.613,.929)
  }
  plaque(m)
  const overlay=new Module()
  for(const s of signs){
    const u=9.715+6.746*s
    for(let k=0;k<=12;k++){
      const v=-7.41-2.997*k
      if(k===6||k===7)continue
      m.pipe(white,u,1.723,v,.428,3.138)
      m.pipe(cream,u,.545,v,.699,.677)
      m.pipe(cream,u,3.121,v,.627,.274)
    }
    const side=new Module()
    for(let k=0;k<12;k++){
      const v=-8.91-2.997*k
      if(k===6||k===7)continue
      for(const y of [.942,1.392])m.box(green,u,y,v,.067,.068,3.013)
      for(let j=-5;j<6;j++)m.box(green,u,.824,v+.232*j,.041,1.16,.04)
    }
    side.box(slate,u-.59*s,1.632,-27.46,.43,2.932,4.96)
    side.box(green,u,3.2,-25.35,.313,.179,36.883)
    side.finish(m.root,'Lower gallery')
    // Upper storey and weathered standing seam metal roof.
    const x=9.715+3.85*s
    top.box(cream,9.715+6.78*s,7.382,-25.2,.493,.462,37.51)
    top.box(green,9.715+6.91*s,7.657,-25.2,.318,.197,37.567)
    top.box(roof,x,8.856,-25.91,8.493,.209,37.154,0,0,-s*.292)
    for(let j=0;j<60;j++)top.box('#4d9490',x,8.998,-7.62-.614*j,8.472,.078,.048,0,0,-s*.292)
    for(const v of [-7.443,-44.384])top.box(white,x,8.89,v,8.568,.428,.211,0,0,-s*.292)
    for(const v of [-7.09,-43.76])for(let j=0;j<28;j++){
      const h=2.49-j*.078
      top.box(j<4?'#54676a':white,9.715+(.129+j*.249)*s,7.21+h/2,v,.251,h,.218)
    }
    for(let j=0;j<10;j++){
      const v=-8.89-j*3.635
      top.box(cream,9.715,7.115,v,13.58,.244,.24)
      top.box('!#ffe7c1',9.715+s*3.571,6.959,v,2.924,.057,.182)
    }
  }
  top.box('#b3b3a4',9.715,7.397,-25.252,13.673,.31,36.946)
  top.box(green,9.715,10.127,-25.91,.421,.309,37.16)
  top.box('#3c666c',9.715,10.341,-25.292,3.86,.927,33.016)
  top.box('#79a8a2',9.715,10.845,-25.292,4.368,.159,33.391)
  for(let k=0;k<41;k++)for(const s of signs)top.box(cream,9.715+1.951*s,10.358,-9.172-.807*k,.064,.859,.123)
  top.add(crown,cream,9.715,7.572,-6.772,4.578,4.219,.528)
  const face=print(label('中 環 7 號 碼 頭','CENTRAL PIER No. 7','#214637','#eeebd9',636))
  for(const s of signs){
    top.box(cream,9.715,7.93,-25.887+18.687*s,7.753,1.37,.16)
    top.panel(face,9.715,7.93,-25.887+18.785*s,7.463,1.171,0,s>0?0:Math.PI)
  }
  for(let k=-2;k<=3;k++){
    const u=k*5.68+8.614
    overlay.box('#37706e',u,10.04,-4.37,5.687,.203,6.013)
    overlay.box(white,u,9.907,-1.433,5.686,.326,.213)
    overlay.box(white,u,9.63,-4.171,.184,.357,6.217)
    overlay.box('!#fbe5bd',u,9.403,-4.317,.119,.064,2.482)
    if(k===0||k===1)continue
    overlay.pipe(cream,u,4.944,-2.674,.434,9.676)
    overlay.pipe(white,u,.635,-2.674,.693,.853)
  }
  m.finish(scene,'Central Star · apron and stairs')
  return {clock:clock(scene),roof:top.finish(scene,'Central Star · sea roof'),
    porch:overlay.finish(scene,'Central Star · stair canopy')}
}

function waitBench(m:Module,x:number,z:number,side:number){
  for(const s of signs){
    const v=z+s*1.39
    m.box(iron,x-.18*side,4.163,v,.088,1.017,.077,0,0,side*.17)
    m.box(iron,x+.19*side,3.824,v,.074,.429,.078)
    m.box(iron,x,4.263,v,.54,.069,.083)
  }
  for(let j=-2;j<=2;j++)m.box(mahogany,x+j*.097,4.067,z,.083,.087,3.067)
  for(let j=0;j<3;j++)m.box(mahogany,x-(.236+.024*j)*side,4.311+j*.127,z,.079,.098,3.084,0,0,.17*side)
}

function lifeBuoy(m:Module,u:number,z:number){
  const y=4.617
  m.add(hoop,'#cc4a28',u,y,z,.848,.848,.875,0,-half)
  for(let i=0;i<4;i++){
    const a=Math.PI*i/2+.387
    m.box('#f1ead4',u,y+.371*Math.sin(a),z+.371*Math.cos(a),.117,.152,.113,-a)
  }
  m.box(green,u+.083,y-.125,z,.061,.842,.136)
}

function galleries(scene:T.Group){
  const glass=frontGlass('#b4d7db')
  const sides=signs.map(s=>{
    const wall=new Module(),u=9.715+6.749*s
    for(let k=0;k<=12;k++){
      const v=-7.41-k*2.997
      if(k!==7||s>0){
        wall.pipe(white,u,5.393,v,.393,3.584)
        wall.pipe(cream,u,3.898,v,.569,.535)
        wall.pipe(cream,u,6.959,v,.59,.314)
      }
      if(k===12||s<0&&(k===6||k===7))continue
      wall.panel(glass,u-.192*s,5.318,v-1.495,2.943,3.249,0,-s*half)
      for(const y of [3.738,4.64])wall.box(green,u-.292*s,y,v-1.504,.089,.086,3.015)
      wall.box(steel,u-.216*s,5.033,v-1.491,.049,2.776,.061)
      for(const y of [4.237,5.953])for(const d of signs){
        wall.box(iron,u-.229*s,y,v-1.495+.074*d,.057,.237,.044,.76*d)
        wall.box(steel,u-.245*s,y+.067,v-1.495+.142*d,.109,.066,.067)
      }
    }
    // The shallow projecting gable sits over the central pair of bays.
    const hood=u+1.342*s
    wall.box(white,u+.753*s,7.834,-27.43,1.776,1.566,4.464)
    wall.add(crown,white,hood,8.447,-27.43,4.59,3.628,1.33,0,s*half)
    wall.add(crown,green,hood+s*.073,8.447,-27.43,3.496,2.967,.97,0,s*half)
    for(const d of signs){
      const v=-27.43+1.968*d
      wall.box(cream,u+.589*s,6.969,v,1.949,.174,.18)
      wall.box(white,u+.672*s,6.364,v,1.81,.103,.127,0,0,.732*s)
      wall.box(white,u,5.265,v,.289,3.393,.294)
    }
    wall.box('#345451',hood+s*.342,7.873,-27.43,.103,1.246,3.701)
    wall.panel(print(label('中 環　7','CENTRAL','#fff7da','#275446',386)),hood+s*.403,7.866,-27.43,3.479,1.07,0,s*half)
    if(s===1){
      wall.box(green,u-.175,6.659,-27.452,.274,.819,4.413)
      wall.panel(print(label('尖 沙 咀','TSIM SHA TSUI','#fff7da','#225a70',412)),u-.326,6.656,-27.452,4.039,.725,0,-half)
      for(const z of [-23.895,-35.873])lifeBuoy(wall,u-.416,z)
    }
    return wall.finish(scene,s<0?'Central Star · harbour windows':'Central Star · east windows')
  })
  const far=new Module()
  for(let k=0;k<8;k++){
    const u=3.843+1.693*k
    far.box(iron,u-.846,5.235,-43.286,.082,3.069,.11)
    far.panel(glass,u,5.11,-43.312,1.688,2.89)
    for(const y of [3.777,4.593])far.box(steel,u,y,-43.134,1.71,.077,.114)
  }
  far.finish(scene,'Central Star · lookout')
  return sides
}

function approach(m:Module){
  const entry=print(label('↑　往 尖 沙 咀　上 層','To Tsim Sha Tsui  /  Upper Deck','#fffee1','#283c79',656))
  m.box('#293849',8,6.487,-8.137,6.228,.808,.181)
  m.panel(entry,8,6.489,-8.031,6.086,.719)
  m.panel(print(label('出 口　↑','EXIT','#fffedd','#1c623c',308)),7.761,6.479,-8.232,2.426,.833,0,Math.PI)
  for(const x of [4.87,11.29]){
    m.pipe(cream,x,5.38,-8.115,.378,3.65)
    m.pipe(green,x,4.045,-8.115,.472,.777)
  }
  for(const y of [4.331,4.562]){
    m.box(green,4.16,y,-8.113,1.328,.075,.052)
    m.box(green,13.894,y,-8.113,4.783,.075,.053)
  }
  // Tiled pale floor, bronze compass and direction rings at the landings.
  for(const w of [1.44,2.51,2.834])m.add(new T.RingGeometry(.481,.5,40),brass,8,3.636,-7.155,w,w,1,-half)
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    m.box(brass,8+Math.sin(a)*.742,3.633,-7.155+.742*Math.cos(a),.035,.013,1.469,0,a)
  }
}

function ticketing(scene:T.Group,m:Module){
  const hut=new Module(),steelBlue='#496779',glass=frontGlass('#b8e8de')
  hut.box('#9ba694',14.188,4.202,-15.917,3.643,1.144,3.33)
  hut.box(iron,14.188,3.743,-15.917,3.71,.18,3.423)
  hut.box(steel,14.188,4.738,-15.917,3.996,.108,3.612)
  hut.box('#698479',14.188,6.317,-15.917,3.911,.713,3.634)
  for(const s of signs){
    const x=14.188+s*1.752
    hut.box(green,x,5.427,-17.542,.118,1.343,.118)
    hut.box(green,x,5.427,-14.298,.118,1.343,.118)
    hut.panel(glass,x,5.386,-15.917,3.264,1.228,0,s*half)
    hut.box('#92b0ac',14.188,5.418,-15.922+s*1.635,3.562,.071,.066)
  }
  hut.panel(glass,14.188,5.386,-14.3,3.51,1.238)
  hut.box('#2b3636',14.205,5.107,-14.983,.618,.439,.209)
  hut.box('#889292',14.204,4.926,-14.997,.182,.382,.211)
  hut.box('#506670',13.158,4.988,-15.212,.736,.349,.74)
  const strip=print(label('往 尖 沙 咀','To Tsim Sha Tsui','#ffffff','#146295',387))
  hut.panel(strip,14.188,6.323,-14.086,3.783,.651)
  hut.panel(strip,12.214,6.323,-15.917,3.56,.651,0,-half)
  for(const u of [12.794,13.795,14.796,15.61]){
    hut.box(steelBlue,u,4.202,-14.219,.062,.914,.075)
    hut.box(steelBlue,u,5.363,-14.272,.057,1.225,.052)
  }
  hut.box(white,14.176,6.767,-15.911,3.958,.139,3.731)
  for(let i=0;i<9;i++)hut.box(cream,14.177,6.847,-17.496+i*.4,3.839,.073,.069)
  const office=hut.finish(scene,'Central Star · ticket office')
  const floor=print(paint(416,160,c=>{
    c.textAlign='center'
    for(const [i,[bg,top,bottom]] of [['#d19c3b','月票','PASS'],['#325e8e','八達通','OCTOPUS'],['#325e8e','八達通','OCTOPUS'],['#2b6550','代幣','TOKEN']].entries()){
      c.fillStyle=bg;c.fillRect(104*i,0,104,160)
      c.fillStyle='#fff5de'
      c.font='bold 28px sans-serif'
      c.fillText(top,104*i+52,121,98)
      c.font='bold 16px sans-serif'
      c.fillText(bottom,104*i+52,146,98)
      for(let j=0;j<3;j++){
        const x=104*i+52,y=12+j*28
        c.beginPath();c.moveTo(x-24,y+13);c.lineTo(x,y);c.lineTo(x+24,y+13)
        c.lineTo(x+24,y+19);c.lineTo(x,y+6);c.lineTo(x-24,y+19);c.fill()
      }
    }
  }))
  m.panel(floor,9.55,3.644,-14.39,5.591,2.274,-half)
  // Four real lanes and room on the left for people leaving the ferry.
  // Keep the game approach centred on the wider Octopus reader lane.
  for(const x of [7.657,8.76,10.854,12.014]){
    m.box(steelBlue,x,4.087,-15.981,.217,.917,.886)
    m.box('#89a6aa',x,4.521,-15.984,.229,.143,.927)
    m.box(iron,x,4.634,-15.703,.204,.105,.316,.31)
    m.box('#ebe2a8',x,4.688,-15.678,.144,.061,.237,.31)
    m.box('!#84e6ab',x,4.354,-15.513,.144,.075,.039)
    m.pipe(steel,x,4.285,-15.94,.109,.279,0,half)
    for(let k=0;k<3;k++){
      const a=k*2*Math.PI/3
      m.pipe(steel,x,4.296+.177*Math.sin(a),-15.94+.177*Math.cos(a),.041,.379,half-a)
    }
  }
  const dividing=new Module()
  for(const v of [-13.254,-15.531,-17.783,-20.04]){
    dividing.pipe(green,7.662,4.136,v,.067,1.04)
    dividing.pipe(steel,7.662,4.689,v,.095,.06)
  }
  for(const y of [4.24,4.61])dividing.box(green,7.662,y,-16.665,.072,.07,6.881)
  dividing.box(iron,9.705,6.435,-15.825,3.51,.786,.17)
  dividing.panel(print(label('八 達 通','OCTOPUS','#234b69','#f2ead4',390)),9.705,6.438,-15.724,3.41,.696)
  for(const x of [8.21,11.21])dividing.pipe(steel,x,6.986,-15.812,.059,.49)
  dividing.box(iron,6.024,6.411,-15.821,2.038,.751,.157)
  dividing.panel(print(label('出 口','EXIT','#fffde1','#358458',228)),6.026,6.413,-15.914,1.923,.692,0,Math.PI)
  dividing.panel(print(label('禁 止 進 入','NO ENTRY','#fffde1','#ab4335',260)),6.026,6.413,-15.727,1.923,.692)
  for(const x of [4.669,11.756])dividing.pipe(green,x,5.377,-16.367,.165,3.491)
  dividing.box(steel,8.209,6.963,-16.356,7.319,.092,.164)
  for(const x of [5.279,6.758,8.21,11.21])dividing.box(steel,x,6.963,-16.072,.064,.062,.724)
  for(const x of [5.279,6.758])dividing.pipe(steel,x,6.986,-15.812,.059,.49)
  return {office,reader:dividing.finish(scene,'Central Star · turnstile signs')}
}

export function centralHall(scene:T.Group){
  const m=new Module()
  const windows=galleries(scene)
  const vestibule=new Module()
  approach(vestibule)
  const arch=vestibule.finish(scene,'Central Star · first floor entrance')
  const {office,reader}=ticketing(scene,m)
  for(const z of [-21.342,-25.32,-30.53,-34.33,-38.11])waitBench(m,13.744,z,-1)
  for(const z of [-21.342,-30.53,-34.33,-38.11])waitBench(m,4.294,z,1)
  for(const x of [6.21,11.46])for(let i=0;i<12;i++){
    const z=-20.3-i*1.741
    if(x<7&&i>2&&i<6)continue
    m.box('#bb994b',x,3.628,z,.132,.013,1.714)
  }
  for(let j=0;j<7;j++)m.box('#b89949',3.019+j*.302,3.636,-27.398,.13,.028,2.556)
  for(const s of signs) {
    m.box('#485b53',3.888,3.699,-27.4+1.498*s,2.325,.151,.168)
    for(const x of [2.837,3.672,4.433]){
      m.pipe(green,x,4.241,-27.4+1.495*s,.087,1.299)
      m.pipe(steel,x,4.879,-27.4+1.495*s,.118,.123)
    }
    for(const h of [4.107,4.794])m.box(green,3.757,h,-27.4+1.493*s,2.193,.074,.075)
  }
  m.finish(scene,'Central Star · waiting gallery')
  const pool=paint(48,48,c=>{
    for(let x=0;x<48;x++)for(let y=0;y<48;y++){
      const d=1-((x-24)/24)**2-((y-24)/24)**2
      if(d>0){c.fillStyle='#ffe4a2';c.globalAlpha=d*d;c.fillRect(x,y,1,1)}
    }
  })
  const amber=new T.MeshBasicMaterial({map:pool,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const lights=new Module()
  for(let i=0;i<9;i++)for(const u of [6.1,12.65])
    lights.panel(amber,u,3.661,-10.263-i*3.753,8.351,6.138,-half)
  lights.finish(scene,'Central Star · floor lamps')
  return {windows,arch,office,reader,update:(hour:number,rain:boolean)=>{
    amber.opacity=.067+.381*nightfall(hour)+(rain?.067:0)
  }}
}
