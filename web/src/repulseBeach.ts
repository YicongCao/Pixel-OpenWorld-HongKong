import * as T from 'three'
import {Module,label,paint,print,repeated,seeded,type Art} from './art'
import {gap,local} from './road'
import {place,tree} from './southCoast'
import {repulseEnd,repulseRamps,repulseWalk,southStops,type Node} from './southLayout'
import {repulseGreen} from './repulseSignal'
import {car} from './coachRoadside'

const origin=southStops[2],sine=Math.sin(origin.yaw),cosine=Math.cos(origin.yaw)
const white='#e9e6cc',ink='#2d4049',metal='#a3b4ae',yellow='#e8ae34',green='#477e77'
const sides=[-1,1]
const coral=new T.DodecahedronGeometry(.51),leaf=new T.IcosahedronGeometry(.5)
const caption=(top:string,en:string,bg=green)=>print(label(top,en,white,bg,512))
function point({x,z,y=.22}:Node){
  const dx=x-origin.x,dz=z-origin.z
  return {x:dx*cosine-dz*sine,z:dx*sine+dz*cosine,y}
}
const nodes=[...repulseWalk,...repulseEnd.slice(1)].map(point)
const paving=(art:Art,r=25,s=1)=>new T.MeshLambertMaterial({
  color:'#c2baa5',map:repeated(art.paving,r,s)})

function signal(m:Module){
  function light(rows:string[]){
    return print(paint(18,24,c=>{
      c.fillStyle='#161e22'
      c.fillRect(0,0,18,24)
      c.fillStyle='#ffffff'
      rows.forEach((row,j)=>[...row].forEach((dot,i)=>{
        if(dot==='#')c.fillRect(i*3,j*3,3,3)
      }))
    }))
  }
  const stop=light(['..##..','..##..','.####.','.#.##.','.####.','..##..','..##..','..##..'])
  const go=light(['...##.','...##.','..##..','.####.','.#.#.#','..##..','.#..#.','#...##'])
  for(const sign of sides){
    const u=9.1-sign*2.618,v=sign<0?-.2:12,angle=sign<0?0:Math.PI
    for(const [j,bulb] of [stop,go].entries()){
      const y=2.872-.473*j
      m.panel(bulb,u,y,v-.136*sign,.353,.423,0,angle)
      m.box(ink,u,y+.217,v-.182*sign,.447,.032,.159)
    }
    m.box(white,u,1.367,v+.102*sign,.138,.199,.02)
    m.box(ink,u,1.335,v+.119*sign,.081,.079,.018)
    for(let j=-3;j<=3;j++){
      m.box('#dca442',9.1+j*.413,.234,v+sign*.451,.399,.024,.59)
      for(let k=-1;k<=1;k++)m.box('#ebbb54',9.1+j*.413+k*.12,.248,v+sign*.451,.04,.015,.53)
    }
  }
  return (clock:number)=>{
    const walk=repulseGreen(clock)
    stop.color.set(walk?'#4d2225':'#ff3c28')
    go.color.set(walk?'#47ff90':'#133029')
  }
}

function slopes(m:Module){
  const grit=new T.MeshLambertMaterial({color:'#c0baac',map:paint(256,48,c=>{
    const rnd=seeded(65)
    c.fillStyle='#e4dfce'
    c.fillRect(0,0,256,48)
    for(let i=0;i<2000;i++) {
      c.fillStyle=i%2?'#cecabc':'#f7f3e6'
      c.fillRect(rnd()*256,rnd()*48,rnd()*3+1,1)
    }
  })})
  for(const [k,[start,end]] of repulseRamps.entries()){
    const a=point(start),b=point(end),stair=k===0||k===2
    const bdy=stair?2.05:1.99
    const length=gap(a,b),dy=b.y-a.y,run=Math.hypot(length,dy)
    const theta=Math.atan2(dy,length),yaw=Math.atan2(a.z-b.z,b.x-a.x)
    const at=(t:number,z=0)=>({x:a.x+(b.x-a.x)*t+z*Math.sin(yaw),y:a.y+dy*t,z:a.z+(b.z-a.z)*t+z*Math.cos(yaw)})
    const beam=(offset:number,h:number,w:number,depth:number,color:string|T.Material,margin=0)=>{
      const shorten=offset===0?0:k===4?4.49:k===3?.78:2.94
      const p=at(.5,offset)
      m.box(color,p.x,p.y+h,p.z,run-2*margin-shorten,w,depth,0,yaw,theta)
    }
    if(stair){
      const count=k===0?12:17
      for(let i=0;i<count;i++){
        const p=at((i+.5)/count),q=at((i+.91)/count)
        m.box(i%2?'#bfb9a5':'#b3ac9b',p.x,p.y-.146,p.z,length/count+.01,.292,bdy*2,0,yaw)
        m.box(i%5===0||i===count-1?yellow:white,q.x,p.y+.006,q.z,.068,.012,bdy*2-.19,0,yaw)
        for(const s of sides)m.box('#646f6b',p.x+s*Math.sin(yaw)*1.845,p.y+.008,p.z+s*Math.cos(yaw)*1.845,
          length/count-.015,.019,.086,0,yaw)
      }
      beam(0,-.44,.598,4.36,'#716b5c')
    }else{
      beam(0,-.112,.224,bdy*2,grit,-.03)
      for(let i=1;i<length;i+=.83){
        const p=at(i/length)
        m.box('#9b998b',p.x,p.y+.003,p.z,.028,.012,bdy*2-.12,0,yaw,theta)
      }
    }
    for(const side of sides){
      const offset=bdy*side
      beam(offset,-.058,.4,.199,'#867e6b',.13)
      for(const [h,w] of [[.42,.042],[.78,.04],[1.022,.092]])
        beam(offset,h,w,w,h>1?metal:'#73807d',.44)
      const railing=length-(k===4?4.49:k===3?.78:2.94),posts=Math.ceil(railing/1.743)
      for(let j=0;j<=posts;j++){
        const p=at(((length-railing)/2+.44+(railing-.88)*j/posts)/length,offset)
        m.pipe(metal,p.x,p.y+.519,p.z,.063,1.045)
        m.pipe(ink,p.x,p.y+.157,p.z,.12,.119)
      }
    }
  }
}

function rail(m:Module,u0:number,u1:number,v:number,y:number){
  const n=Math.ceil((u1-u0)/1.95)
  for(let i=0;i<=n;i++){
    const u=u0+(u1-u0)*i/n
    m.pipe(ink,u,y+.566,v,.089,1.109)
    m.pipe(metal,u,y+.107,v,.14,.22)
  }
  for(const h of [.34,.66,1.069])m.box(h>1?metal:'#6d7978',(u0+u1)/2,y+h,v,u1-u0,.073,.073)
}

function terraces(m:Module,art:Art){
  const rnd=seeded(165)
  const sandstone=new T.MeshLambertMaterial({map:repeated(paint(160,80,c=>{
    c.fillStyle='#6f6554'
    c.fillRect(0,0,160,80)
    for(let j=0;j<5;j++)for(let i=-1;i<5;i++){
      const x=i*32+(j%2?16:0)
      c.fillStyle=['#a39878','#918369','#a29881','#847c66'][Math.floor(rnd()*4)]
      c.fillRect(x,j*16+1,31,15)
      c.fillStyle='#afa48d'
      c.fillRect(x,j*16+1,30,1)
      for(let k=0;k<18;k++){
        c.fillStyle=k%3?'#817357':'#b9b093'
        c.fillRect(x+rnd()*30,j*16+2+rnd()*13,rnd()*3,1)
      }
    }
  }),1,1)})
  // Retaining skin at the lip of the bus platform. The steps occupy the
  // gap between two recessed cheek walls, without a full-width collider.
  m.box('#7a715c',1,-3.144,17.34,126,6.48,1.38)
  m.box('#bbb39d',-3.5,.136,17.52,117,.165,.99)
  rail(m,-52,9.1,17.62,.22)
  rail(m,13.97,53,17.62,.22)
  m.box(paving(art,1,1),11.52,.135,17.451,4.84,.165,1.205)
  m.box('#786e57',1,-6.18,28,126,1.277,21.491)
  for(let i=-15;i<=15;i++){
    const u=i*4
    const h=5.56
    m.box(sandstone,u,-2.765,18.08,3.987,h,.097)
    m.box('#a89d85',u+1.926,-2.49,18.108,.126,5.087,.107)
    if(Math.abs(u-11.54)<5.8||u>53)continue
    m.box('#6b7a47',u,-2.88,21.04,4.009,4.319,5.345)
    m.pipe('#635c53',u+1.636,-.303,18.25,.13,.867)
    for(let j=0;j<7;j++){
      const p=u-1.77+j*.527
      m.add(leaf,['#415d40','#718943','#446e51'][j%3],p,-.75+rnd()*.419,21.15+rnd()*2.27,
        1+rnd(),.71+rnd(),1.788,0,rnd(),.178)
    }
    m.box(sandstone,u,-3.112,23.687,4.009,4.75,.377)
    m.box('#b6a789',u,-.746,23.72,4.009,.208,.455)
  }
  // Lower fill on either side of the stairs and beneath the long descent.
  for(let j=-15;j<=15;j++){
    const u=j*4, grade=Math.max(0,Math.min((u-13)/22.91,1))
    const drop=-1.78-grade*1.53,face=27.14+grade*5.6
    const h=5.73+drop
    m.box('#69744a',u,drop-h/2,(18+face)/2,4.012,h,face-18)
    m.box(sandstone,u,drop-h/2,face-.169,4.017,h,.45)
    for(let k=0;k<5;k++){
      const v=face+.65+rnd()*1.02
      if(Math.abs(u-36.74)<4.75)continue
      m.add(coral,k%3?'#948269':'#746754',u+1.58-k*.852,drop-.811,v,
        1.553,1.7+rnd()*1.245,1.5,0,rnd())
      m.add(leaf,['#567643','#768c4d','#486e41'][k%3],u+1.41-k*.809,drop+.076,v,1.39,.72+rnd(),1.46,.1,rnd())
    }
  }
  // Hard landings and tucked drains, with room for two rain umbrellas.
  m.box('#c5baa3',11.45,-1.662,25.259,5.01,.324,2.748)
  m.box('#c5baa3',37.414,-3.192,30.614,5.493,.324,2.570)
  m.box('#b6a687',37.414,-3.196,28.509,5.493,.312,2.29)
  for(const [u,v,y] of [[11.55,17.589,.22],[11.55,24.346,-1.5],[37.59,31.27,-3.03],[35.76,40.207,-5.45]]){
    for(let j=-3;j<=3;j++)m.box(yellow,u+j*.416,y+.013,v,.373,.029,.431)
  }
  rail(m,-57,31.72,37.78,-5.45)
  rail(m,40,61,37.78,-5.45)
  const route=caption('淺水灣泳灘','REPULSE BAY BEACH')
  m.box(ink,20.14,2.365,17.72,3.879,1.242,.193)
  for(const s of sides){
    m.pipe(metal,20.14+s*1.632,1.221,17.72,.083,2.664)
    m.panel(route,20.14,2.365,17.72+s*.103,3.809,1.182,0,s>0?0:Math.PI)
  }
}

function street(m:Module,art:Art){
  const road=new T.MeshLambertMaterial({color:'#7f837c',map:repeated(art.asphalt,31,1.4)})
  const tile=paving(art,31,1)
  const y=-5.45
  m.box(tile,1,y-.152,39.388,126,.304,3.018)
  m.box(road,1,y-.222,43.276,126,.3,4.774)
  m.box(tile,1,y-.162,47.193,126,.324,3.079)
  m.box(tile,34.67,y-.176,48.7,4.543,.352,.823)
  for(const s of sides){
    const v=43.276+s*2.44
    m.box('#c9baa0',1,y-.086,v,126,.16,.172)
    for(let j=-8;j<=8;j++){
      const u=j*7.21-1.112
      if(Math.abs(u-34)<3.08)continue
      m.box(yellow,u,y-.048,v-.224*s,7.13,.02,.103)
      m.box(ink,u,y-.044,v-.223*s,.67,.021,.354)
      for(let k=-2;k<=2;k++)m.box('#646967',u+k*.13,y-.032,v-.223*s,.061,.009,.254)
    }
  }
  // Uncontrolled Beach Road crossing. No traffic lights, zebra or safe
  // island. A pair of tactile bands mark the two lowered kerbs.
  for(const s of sides)for(let j=-3;j<=3;j++){
    const u=33.92+j*.421,v=43.276+s*2.77
    m.box('#d6ae51',u,y+.012,v,.379,.024,.499)
    for(let k=-1;k<=1;k++)m.box('#eccd75',u+k*.121,y+.028,v,.046,.012,.446)
  }
  for(let i=0;i<14;i++){
    const x=-51+i*6.211
    m.box('#575959',x,y-.068,39.071,6.22,.133,3.238)
    m.box(white,x-3.064,y+.001,39.46,.088,.016,2.821)
    if(i%4!==1)car(m,{x,z:39.42,yaw:i%3?.011:-.05},y+.005,i)
    m.box('#d2c9ad',x-2.417,y+.061,39.32,.188,.123,1.43)
  }
  const address=caption('海灘道','Beach Road','#2a3843')
  m.box(ink,41.4,y+2.321,37.579,3.223,.902,.104)
  m.panel(address,41.4,y+2.321,37.641,3.19,.847)
  for(const side of sides)m.pipe(metal,41.4+side*1.386,y+1.273,37.573,.079,2.732)
  for(const u of [-48,-25,-2,21,47]){
    m.pipe(metal,u,-2.531,37.83,.119,5.921)
    m.box(ink,u,.356,38.39,.287,.18,1.514)
    m.box('!#fff4cb',u,.25,38.66,.194,.046,.832)
  }
  for(const [from,to] of [[-59,-25],[-14,13],[14,31],[38,61]]){
    rail(m,from,to,46.041,y)
    rail(m,from,to,48.399,y)
  }
  for(const [u,v] of [[-55,35],[-43,34.89],[-36,35],[-27,34.57],[-14,34.9],[6,34.65],[16,35.29],[49,34.362],[58,34.6]]){
    tree(m,u,y-.16,v,u)
    m.box('#797952',u,y-.17,v,8,.228,4.73)
  }
}

function paths(m:Module,art:Art){
  const tile=paving(art,4,1)
  const links=[19,20,21,22,23,24,25,26,27,28]
  for(const [j,k] of [...links.slice(1).map((i,j)=>[links[j],i]),[22,25],[29,30]]){
    const a=nodes[j],b=nodes[k],len=gap(a,b),yaw=Math.atan2(a.z-b.z,b.x-a.x)
    const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5
    const width=(k===25&&j===22)||j===21?4.79:4.13,y=a.y-(j%4)*.003
    const pad=j===29?.069:1.279
    m.box(tile,x,y-.179,z,len+pad*2,.358,width,0,yaw)
    for(const side of sides){
      const q=local({x,z,yaw},0,side*(width*.5-.166))
      m.box('#967f6b',q.x,y+.007,q.z,Math.max(.25,len-.144),.017,.143,0,yaw)
    }
  }
  m.box('#8b7969',-47.046,-5.816,57.127,4.976,1.63,4.91)
  const plate=caption('麗海堤岸路','SEAVIEW PROMENADE','#314451')
  m.box(ink,-50.28,-2.72,54.23,3.77,.892,.099)
  m.panel(plate,-50.28,-2.72,54.291,3.71,.86)
  for(const s of sides)m.pipe(metal,-50.28+s*1.552,-4.125,55.899,.077,3.647)
  rail(m,-51.1,-43.17,53.891,-4.876)
  const entrance=caption('淺水灣泳灘','REPULSE BAY BEACH')
  m.box(green,39.32,-2.856,49.741,5.267,1.285,.213)
  for(const s of sides){
    m.panel(entrance,39.32,-2.856,49.858+(s-1)*.118,5.148,1.171,0,s>0?0:Math.PI)
    m.pipe(metal,39.32+s*2.244,-4.255,49.741,.142,3.398)
  }
}

function beach(m:Module){
  const random=seeded(2252)
  m.box('#dbb983',1,-6.392,59.91,126,.817,23.713)
  m.box('#c4a375',1,-6.581,73.635,126,.386,4.88,.147)
  m.box('#72b7af',1,-6.854,77.933,126,.253,9.314)
  for(let i=0;i<455;i++){
    const u=random()*124-61,v=random()*22+49.39
    m.box(i%3?'#b69664':'#f5d9a5',u,-5.977,v,.167+random()*.537,.02,.066+random()*.141,0,random()*.19)
  }
  for(let i=0;i<155;i++){
    const u=random()*121-59
    m.box(i%3?'#9ad3cb':white,u,-6.643,75.99+random()*1.937,.72+random()*3.5,.025,.066+random()*.145)
    m.box('#8abcbe',u,-6.648,78.213+random()*8,1.029+random()*2.165,.024,.192)
  }
}

// Keep the walking circuit, sand furniture and tide at distinct levels.
// Each bay has a rolled mat, pair of sunbeds and a ten-panel parasol.
function sunbeds(m:Module){
  const cone=new T.ConeGeometry(1,.55,1,1,true,0,Math.PI/5)
  const frame=new T.ConeGeometry(1,.551,10)
  const buoy=new T.TorusGeometry(.319,.079,6,16)
  const sand=-5.98
  for(let i=0;i<8;i++){
    const u=i*11.379-41.27,v=68.99+1.153*Math.sin(i*3.31)
    const hue=['#35889b','#d5823f','#4d9182','#bd5345'][i%4]
    m.pipe(white,u,sand+1.24,v,.065,2.6)
    m.add(frame,white,u,sand+2.36,v,1.646,1,1.646)
    for(let k=0;k<10;k++){
      const a=k*Math.PI/5,b=a+Math.PI/10
      m.add(cone,k%2?hue:white,u,sand+2.402,v,1.673,1,1.673,0,a)
      m.box(k%2?hue:white,u+1.571*Math.sin(b),sand+2.06,v+1.571*Math.cos(b),1.023,.167,.051,0,b)
    }
    m.pipe(ink,u,sand+2.732,v,.069,.151)
    for(const s of sides){
      const x=u+s*.931
      m.box(white,x,sand+.28,v,1.079,.086,2.086)
      m.box(i%2?white:hue,x,sand+.345,v+.165,.913,.052,1.576)
      m.box(white,x,sand+.593,v-.931,1.072,.096,.914,.761)
      for(const d of sides)m.box('#756149',x,sand+.161,v+d*.678,.889,.28,.087)
      m.box(i%2?hue:'#78bfb5',x,sand+.569,v-.79,.894,.049,.576,.761)
    }
    m.pipe(hue,u+1.758,sand+.182,v+.872,.287,.972,Math.PI/2)
  }
  for(const [u,v] of [[-23.2,61.36],[24.95,57.223],[-5.85,54.236]]){
    m.pipe(white,u,sand+.792,v,.071,1.602)
    m.box('#b64436',u,sand+1.135,v,.812,.892,.109)
    m.add(buoy,'#f18337',u,sand+1.15,v+.159,1,1,1)
    for(const s of sides)for(const j of sides)m.box(white,u+.232*s,sand+1.15+.222*j,v+.171,.13,.221,.196,0,0,s*j*.77)
  }
  const x=44,v=61
  for(const s of sides)for(const j of sides){
    m.pipe(white,x+1.173*s,sand+1.747,v+1.219*j,.126,3.42)
    m.box(metal,x+1.19*s,sand+1.55,v,.079,3.434,.086,.71*j)
  }
  m.box(yellow,x,sand+3.255,v,3.167,.339,3.100)
  m.box('#bb4a38',x,sand+4.48,v-1.36,2.984,2.235,.17)
  m.box(white,x,sand+5.577,v,3.52,.231,3.474)
  m.panel(caption('救 生 站','LIFEGUARD','#b64337'),x,sand+4.906,v-1.257,2.795,.772)
  for(const s of sides){
    m.pipe(metal,x+1.316*s,sand+4.479,v+1.21,.088,2.086)
    m.box(white,x+1.307*s,sand+4.113,v,.076,.074,2.706)
    m.box(white,x+.522*s,sand+1.586,v-1.949,.061,3.344,.065,.299)
  }
  for(let i=0;i<11;i++)m.box(white,x,sand+.112+i*.296,v-2.4+i*.09,1.097,.072,.131)
  m.pipe(ink,x+1.307,sand+6.246,v+.915,.076,1.517)
  for(const s of sides)m.box(s<0?'#da4e36':yellow,x+1.869,sand+6.596+.152*s,v+.915,1.125,.309,.069)
  for(let j=-12;j<13;j++)m.add(coral,j%3===0?white:yellow,4.24*j,-6.627,90+Math.cos(j*.16)*6,.473,.474,.477)
}

function garden(m:Module){
  // Low seats, perforated bins and external rinse columns between the
  // two ways through the beach. No invented commercial premises.
  const wash=-5.84
  m.box('#b9ad99',-3.95,wash-.169,54.821,14.568,.302,3.147)
  for(const x of [-9.04,-1.94]){
    for(let i=0;i<5;i++){
      m.box('#886344',x,wash+.48,55.577+.151*i,2.573,.069,.127)
      if(i<3)m.box('#9f7653',x,wash+.688+.158*i,55.589,2.581,.127,.076)
    }
    for(const s of sides)m.box(ink,x+.906*s,wash+.228,55.89,.167,.418,.681)
  }
  for(const x of [.56,1.91]){
    m.pipe('#99a9ac',x,wash+1.12,54.148,.171,2.264)
    m.box(white,x,wash+2.182,54.49,.151,.092,.751)
    m.pipe(ink,x,wash+2.092,54.793,.239,.069)
    m.pipe(metal,x,wash+.993,54.296,.082,.189,Math.PI/2)
    m.box(ink,x,wash+.004,54.77,.631,.016,.462)
    for(let j=-2;j<=2;j++)m.box(metal,x+.118*j,wash+.018,54.77,.031,.017,.425)
  }
  for(const x of [-7.19,-6.52]){
    m.pipe(green,x,wash+.471,55.79,.496,.911)
    m.pipe(ink,x,wash+.846,55.79,.523,.119)
    m.pipe(metal,x,wash+.923,55.79,.529,.074)
  }
  for(const [u,v] of [[-55,52],[54.5,52.73],[52.91,60.54]])tree(m,u,-6.06,v,u)
  // Keep the skyline open across the low verge by the promenade.
  for(const [u,v] of [[-31,51.88],[17.79,53.61]])for(let k=-3;k<=3;k++){
    m.add(leaf,k%2?'#637e3e':'#4b683e',u+k*.64,-5.63,v+.18*Math.sin(k),1.13,.98,.79,k)
  }
  const rand=seeded(784)
  for(const side of sides){
    for(let j=0;j<40;j++){
      const u=side*(53.9+rand()*10),v=49+rand()*25
      m.add(coral,j%3?'#8b795c':'#9c906b',u,-6.081+rand()*.344,v,1.49+rand()*3.194,.87+rand()*2.175,3.344,.087,rand())
      if(j%3===0)m.add(leaf,'#688246',u,-5.674,v,1.45,1.512,1.472,.327,rand())
    }
  }
}

export function repulseBeach(top:T.Group,art:Art){
  const m=new Module()
  const update=signal(m)
  terraces(m,art)
  slopes(m)
  street(m,art)
  paths(m,art)
  beach(m)
  sunbeds(m)
  garden(m)
  place(top,m,'walk','Repulse Bay terraces',origin,origin.yaw)
  return update
}
