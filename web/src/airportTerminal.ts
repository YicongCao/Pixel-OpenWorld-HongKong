import * as T from 'three'
import { Module, paint, print, repeated, seeded, type Art } from './art'
import { airFloor } from './airportLayout'
import { amber, aqua, bar, dark, ink, light, navy, p, pane, pi, shell, sides, sign, steel, warm,
  type AirportKit, type Frame } from './airportKit'

const {bus,arrival,rail,check,curb}=airFloor
const deep='#0e2638',marble='#cbcabb'
const upper=(f:Frame)=>f.y>rail-.18&&f.z>13&&f.y<curb-.1
const lower=(f:Frame)=>f.y<=rail+.18&&f.z> -9
const landside=(f:Frame)=>f.x>26&&f.y<5
const leaf=new T.IcosahedronGeometry(.5,0)
const tub=new T.CylinderGeometry(.44,.37,.88,12)
const heading=(title:string,en:string)=>ink(title,en,navy,'#ffdb69',548)

function planter(m:Module,x:number,y:number,z:number,index:number){
  const r=seeded(index)
  m.add(tub,'#a9aaa4',x,y+.43,z,1,1,1)
  m.pipe(steel,x,y+.84,z,.92,.091)
  m.pipe('#524837',x,y+.896,z,.84,.034)
  for(let k=0;k<13;k++){
    const angle=k*2.4
    const d=.15+r()*.33
    const h=1.1+r()*.38
    m.add(leaf,['#4b714c','#71894a','#3b6d51'][k%3],x+d*Math.sin(angle),y+h,z+d*Math.cos(angle),.29,.97,.31,
      .84+r()*.29,angle)
  }
}

function seats(m:Module,x:number,y:number,z:number,n:number,facing=-1){
  m.box(dark,x,y+.32,z,n*.665,.113,.114)
  for(const s of sides)m.box(steel,x+s*(n*.292-.27),y+.17,z,.13,.34,.54)
  for(let j=0;j<n;j++){
    const u=x+.666*(j-(n-1)/2)
    const color=j%4===1?'#758e94':'#3e626a'
    m.box(color,u,y+.48,z,.586,.131,.51,.073*facing)
    m.box(color,u,y+.873,z-.33*facing,.581,.85,.119,-.16*facing)
    m.box(steel,u,y+1.29,z-.39*facing,.608,.063,.123)
    m.box(steel,u-.312,y+.65,z,.064,.077,.59)
  }
}

// Locally printed pictograms use the actual bilingual functions. The flight
// display is an illustration, never an external timetable or a live feed.
function board(depart:boolean){
  return print(paint(640,252,c=>{
    c.fillStyle='#12232e';c.fillRect(0,0,640,252)
    c.fillStyle=depart?'#e7b953':'#7ec9b9';c.fillRect(0,0,640,51)
    c.fillStyle='#09293f'
    c.font='bold 33px "PingFang HK", sans-serif'
    c.fillText(depart?'離港客機   Departures':'抵港客機   Arrivals',18,38)
    const ports=['台北  Taipei','東京  Tokyo','曼谷  Bangkok','倫敦  London','新加坡  Singapore','悉尼  Sydney']
    for(let j=0;j<6;j++){
      const y=54+j*33
      c.fillStyle=j%2?'#183b50':'#122e42';c.fillRect(0,y,640,31)
      c.fillStyle=j%2?'#65c2ce':'#ffdc93';c.fillRect(18,y+9,23,12)
      c.fillStyle='#fcf2d4';c.font='bold 21px "PingFang HK", sans-serif'
      c.fillText(ports[(j+(depart?1:3))%6],58,y+23)
      for(let u=322;u<606;u+=14) {
        if(u===406||u===448||u===560)continue
        c.fillStyle=u<500?'#afc8bf':j%4?'#d2ae51':'#58a48c'
        c.fillRect(u,y+9,(j+u)%4+4,12)
      }
    }
  }))
}

// A scalloped profile across the hall with skylight slots, steel tie rods
// and forked columns below. Roof panels and trusses clip independently.
function vaults(kit:AirportKit,base:number,z:number,isOpen:boolean) {
  const high=base+(isOpen?7.71:5.28),radius=isOpen?9:8.8
  const active=isOpen?upper:(f:Frame)=>f.y<rail-.12&&lower(f)
  const depth=isOpen?21:13
  const web=new Module()
  for(let i=-3;i<=1;i++) {
    if(!isOpen&&i<-1)continue
    const x=radius*(2*i+1)+(isOpen?-2.21:1.21)
    const ceiling=(u:number)=>high+2.35*Math.sqrt(1.0001-u*u)
    for(const v of [z,z+depth-.21]){
      for(let k=-10;k<10;k++) {
        const t=k/10,r=(k+1)/10
        const a=p(x+t*radius,ceiling(t),v),b=p(x+r*radius,ceiling(r),v)
        bar(web,a,b,shell,.231,.261)
        bar(web,p(a.x,a.y-1.1,v),p(b.x,b.y-1.1,v),steel,.109,.122)
        if(k%2===0)bar(web,p(a.x,a.y-1.1,v),b,'#c3ccca',.098)
        else bar(web,a,p(b.x,b.y-1.1,v),'#c3ccca',.098)
      }
    }
    const roof=new Module()
    for(let k=-10;k<10;k++) {
      const t=k/10,r=(k+1)/10
      const a=p(x+t*radius,ceiling(t)+.096,z+depth*.5)
      const b=p(x+r*radius,ceiling(r)+.096,z+depth*.5)
      bar(roof,a,b,Math.abs(k)===4?'#8ab9c0':k%3?'#bac4c3':'#d3d8cd',depth,.132)
      if(k%2===0)roof.box('#9aabab',a.x,a.y-.103,a.z,.099,.16,depth)
    }
    kit.place(roof,'scalloped shell '+i,f=>active(f)&&f.z<z+.41)
    const u=x-radius
    web.box('#b9c9c6',u,high-.47,z+depth*.5,.42,.53,depth)
    web.box(light,x-3.75,high-.72,z+depth*.5,.143,.13,depth-.27)
    for(const v of [z,z+depth-.21]){
      if(!isOpen&&u< -28)continue
      web.pipe('#c9d2d0',u,base+(high-base)*.37,v,.69,(high-base)*.74)
      web.pipe(steel,u,base+.41,v,.811,.83)
      web.pipe('#a5b8b6',u,base+1.79,v,.73,.122)
      for(const s of sides)bar(web,p(u,base+(high-base)*.7,v),p(u+1.67*s,high+.24,v),shell,.247,.253)
    }
  }
  kit.place(web,isOpen?'Terminal 1 · roof trusses':'arrivals · roof trusses',
    f=>active(f)&&f.z<z+(isOpen?5.41:.21))
}

function island(kit:AirportKit) {
  const m=new Module(),bag=ink('自助行李託運','Self Bag Drop',aqua),desk=ink('旅客登記','Check-in',navy)
  const y=check
  for(const [i,[x,count]] of [[-43,5],[-30,4],[-17,4],[-6.7,3],[21,4]].entries()){
    const w=2.21*count
    m.box('#bcc3bd',x,y+.16,58.1,w+.24,.34,6.91)
    m.box('#afbab8',x,y+1.18,58.95,w+.16,1.98,1.14)
    m.box('#6b7f81',x,y+3.05,55.52,w+.36,.25,3.69)
    m.box(shell,x,y+3.21,55.52,w+.64,.112,3.91)
    m.box(light,x,y+2.95,53.61,w+.25,.083,.083)
    for(let k=0;k<count;k++){
      const u=x+(k-(count-1)/2)*2.21
      const c=k%3===2?warm:'#a98262'
      m.box(c,u-.42,y+.63,54.54,1.21,1.12,1.43)
      m.box(marble,u-.42,y+1.26,54.51,1.31,.14,1.57)
      m.box('#354954',u-.42,y+.27,53.82,1.22,.24,.071)
      m.box(steel,u-.46,y+1.39,54.66,.069,.32,.081)
      m.box(deep,u-.46,y+1.59,54.56,.58,.389,.118,-.11)
      m.box('#428da4',u-.46,y+1.61,54.49,.49,.29,.045,-.11)
      m.box('#8f9794',u+.58,y+.29,55.62,.932,.598,4.12)
      m.box('#303a3c',u+.58,y+.61,55.63,.71,.07,4.21)
      for(let j=0;j<13;j++)m.box('#516167',u+.58,y+.667,53.66+j*.319,.701,.024,.039)
      m.box('#889895',u+.88,y+1.79,56.52,.124,3.23,.13)
      m.box(dark,u,y+2.47,54.12,1.76,.832,.11)
      m.panel(i%2?desk:bag,u,y+2.47,54.043,1.64,.685,0,pi)
      if(k%2===0) {
        m.box('#dfb47c',u-.19,y+1.387,54.27,.164,.116,.097)
        m.box('#e7d7aa',u-.17,y+1.451,54.25,.231,.064,.144)
      }
    }
    for(let k=0;k<=count;k++){
      const u=x+(k-count/2)*2.21
      m.pipe(steel,u,y+.57,51.54,.056,.989)
      m.pipe(dark,u,y+.071,51.54,.29,.111)
      m.pipe('#405868',u,y+1.03,51.54,.136,.16)
      if(k<count&&k!==1)m.box(i%2?aqua:navy,u+1.11,y+.98,51.54,2.21,.106,.028)
    }
  }
  const plaque=heading('一號客運大樓','Terminal 1')
  sign(m,plaque,-14.63,y+5.13,56.1,8.18,1.64,pi)
  sign(m,board(true),-3.32,y+4.98,54.22,7.88,3.14,pi)
  for(const x of [-17.88,-11.44,-6.4,-.26])m.box(steel,x,y+7.48,x< -10?56.1:54.22,.071,3.31,.074)
  kit.place(m,'check-in islands',f=>upper(f)&&f.z<58)

  const side=new Module(),guide=ink('自助登記','Self Check-in','#176c7d')
  for(const u of [-24.44,-22.92,7.17,8.7,10.23,11.76]){
    const z=u<0?52.64:48.82
    side.box('#9caeb0',u,y+.62,z,.65,1.24,.64)
    side.box('#e6e6d5',u,y+1.27,z,.78,.89,.65,.1)
    side.box('#213c49',u,y+1.39,z-.34,.64,.62,.076,.12)
    side.box('!#81b5c4',u,y+1.39,z-.391,.51,.45,.049,.12)
    side.box(aqua,u,y+.46,z-.31,.686,.76,.087)
    side.box('#252e34',u,y+.93,z-.37,.38,.073,.123)
    side.panel(guide,u,y+.67,z-.37,.63,.22,0,pi)
    side.box('#687778',u,y+.081,z,.838,.162,.91)
  }
  kit.place(side,'check-in kiosks',f=>upper(f)&&f.z<50.41)
}

function checkIn(kit:AirportKit) {
  const floor=new Module(),y=check
  kit.deck(floor,-11.4,y,54.41,83,22.1)
  for(let k=-13;k<8;k++){
    const x=k*4.72
    floor.box('#9d998d',x,y+.002,54.41,.149,.013,22.08)
    floor.box('#c0b299',x,y+.006,47.93,4.72,.018,.25)
  }
  for(const v of [50.16,50.4,61.33])floor.box('#869895',-11.43,y+.002,v,82.98,.024,.098)
  for(const [x,w] of [[-43.8,17],[-23.76,6.39],[-7.32,9],[16.2,26.3]]){
    floor.box(steel,x,y+.19,43.6,w,.38,.22)
    floor.box(pane,x,y+.62,43.6,w,.92,.069)
    floor.box(dark,x,y+1.1,43.6,w,.092,.113)
  }
  kit.place(floor,'T1 L7',upper)
  island(kit)
  const windows=new Module()
  for(let i=-10;i<=6;i++) {
    const x=i*4.49-.29
    if(i<0||i%2===0&&i!==4)windows.box(steel,x,y+5.31,65.1,.17,10.64,.216)
    windows.box(pane,x+2.21,y+4.73,65.23,4.42,9.4,.098)
    windows.box('#8dabae',x+2.23,y+1.03,65.09,4.54,.14,.128)
    windows.box('#708990',x+2.23,y+7.96,65.09,4.57,.13,.075)
    if(i< -1||i>=6) {
      windows.box('#5a7275',x+2.23,y+1.87,65,4.41,3.75,.94)
      windows.box('#82938d',x+2.23,y+2.85,64.48,4.22,.691,.24)
    }
  }
  windows.box(dark,-9.86,y+.13,64.54,76.4,.31,.84)
  windows.box('#718789',-9.86,y+9.13,64.92,76.38,.37,.72)
  seats(windows,-8.64,y,61.25,12)
  seats(windows,16.79,y,61.25,6)
  for(const x of [-14.32,-3.17,6.19,13.94,20.41])planter(windows,x,y,62.67,x*84)
  kit.place(windows,'T1 · glazed end',upper)
  vaults(kit,y,55.64,true)
}

function arrivals(kit:AirportKit){
  const y=arrival,m=new Module()
  kit.deck(m,-13.43,y,32.75,84.9,36.11,'#e7efec')
  for(let i=-11;i<=5;i++){
    const x=i*4.8
    m.box('#7b9693',x,y+.006,32.58,.081,.019,35.54)
    m.box('#7b9693',x,y+.019,22.71,4.74,.021,.14)
    // Keep the public walking loop south of Hall B clear of the stand-alone
    // columns. The tie beams retain their own posts either side of the aisle.
    if(i%3===1&&i!==1&&i!==4){
      m.pipe('#afbdba',x,y+2.67,29.39,.729,5.36)
      m.pipe(steel,x,y+.37,29.39,.8,.751)
      m.pipe(aqua,x,y+1.79,29.39,.756,.184)
    }
  }
  for(const v of [18.38,20.21,32.72,39.9])m.box('#adb7a3',-13.4,y+.009,v,84.18,.018,.112)
  for(let i=-5;i<=5;i++){
    const x=i*5.42
    m.box('#d2c7b4',x,y+3.81,45.56,5.461,7.64,.79)
    m.box('#3a5968',x,y+2.24,45.05,5.39,4.13,.32)
    m.box('#7ca2a3',x,y+1.72,44.87,5.31,3.51,.15)
    for(let k=-2;k<=2;k++)m.box(steel,x+k*1.081,y+1.77,44.78,.087,3.61,.19)
    m.box(shell,x,y+.974,44.7,5.4,.115,.092)
    m.box(aqua,x,y+3.74,44.74,5.44,.44,.132)
    m.box(light,x,y+3.46,44.57,3.14,.143,.17)
    if(i%3===0)planter(m,x,y,42.92,46+i*242)
  }
  sign(m,board(false),-4.31,y+4.85,43.68,7.06,2.86,pi)
  // The two receiving halls have overhead television screens. Draw a
  // small schematic camera image locally, without airline or flight data.
  m.box(deep,11.19,y+1.61,44.599,4.384,3.243,.148)
  for(const s of sides){
    m.box('#719093',11.19+s*1.762,y+1.59,44.483,.766,3.212,.088)
    m.box(light,11.19+s*2.054,y+1.57,44.418,.059,3.148,.044)
  }
  sign(m,heading('接機大堂 B','Arrivals Hall B'),11.19,y+4.69,44.21,7.86,1.68,pi)
  const tv=print(paint(176,92,c=>{
    c.fillStyle='#324855';c.fillRect(0,0,176,92)
    c.fillStyle='#92a2a2';c.fillRect(0,37,176,55)
    for(const x of [8,56,104,152]){
      c.fillStyle='#b7caca';c.fillRect(x,0,13,46)
      c.fillStyle='#5e8279';c.fillRect(x,24,13,16)
    }
    for(const [x,w,tone] of [[15,4,'#355664'],[133,5,'#e89c56'],[96,6,'#793636'],[76,8,'#66857c'],[40,11,'#503948']] as const){
      c.fillStyle='#383341';c.fillRect(x,31-w,w+3,w+5)
      c.fillStyle='#e0b17a';c.fillRect(x+1,35-w,w,w+4)
      c.fillStyle=tone;c.fillRect(x-2,41,w+8,w*3+1)
      c.fillStyle='#434151';c.fillRect(x-1,41+3*w,w+6,w*2)
      c.fillStyle='#c7a081';c.fillRect(x+w+8,44+w,w,w+8)
    }
  }))
  m.box(dark,18.45,y+4.29,43.486,6.152,3.291,.296)
  m.panel(tv,18.45,y+4.29,43.324,5.91,3.064,0,pi)
  for(const u of [16.42,20.48])m.pipe(steel,u,y+6.404,43.49,.079,1.069)
  m.box(navy,14.56,y+1.694,40.431,.913,3.383,.706)
  m.panel(ink('B','',navy,'#ffdc84',128),14.56,y+2.84,40.072,.883,.941,0,pi)
  m.pipe(steel,14.56,y+.112,40.431,1.174,.224)
  m.box('#749493',16.963,y+.007,36.618,21.086,.015,.289)
  for(const x of [-15.33,1.65,9.61,17]){
    const v=x<0?38.61:40.3
    for(let i=-3;i<=3;i++){
      m.pipe(steel,x+i*.94,y+.56,v,.081,1.11)
      if(i!==3)for(const h of [.41,1.08])m.box(h>1?dark:steel,x+(i+.5)*.94,y+h,v,.951,.071,.078)
    }
  }
  for(const x of [-11.41,13.52,21.14]) {
    seats(m,x,y,30.36,7)
    planter(m,x-3.03,y,30.44,31+x*16)
  }
  const welcome=new Module()
  sign(welcome,heading('抵港','Arrivals'),-2.62,y+3.87,26.17,5.4,1.21,pi)
  sign(welcome,board(false),4.12,y+3.68,26.17,6.33,2.43,pi)
  for(const x of [-4.94,-.31,1.33,6.91])welcome.pipe(steel,x,y+5.11,26.25,.061,.92)
  kit.place(welcome,'L5 · split board',f=>lower(f)&&f.z<27.44)
  for(let i=0;i<6;i++){
    const x=-19+i*1.31
    m.box('#e1d4bb',x,y+.64,34.39,1.29,1.27,.907)
    m.box('#788480',x,y+1.29,34.39,1.33,.128,1.22)
    m.box('#254554',x,y+1.56,34.19,.521,.32,.098,-.17)
    m.box('#6d9fa6',x,y+1.569,34.14,.471,.271,.029,-.17)
  }
  for(const x of [-14.68,13.58]){
    const booth=new Module(),v=18.96
    booth.box('#7e979c',x,y+.092,v,13.48,.181,5.67)
    booth.box('#d7c6a8',x,y+.683,v+1.83,12.89,1.26,1.08)
    booth.box('#65757b',x,y+1.42,v+1.87,13.14,.184,1.38)
    booth.box('#5a6b72',x,y+3.66,v,13.44,.22,5.62)
    booth.box(light,x,y+3.52,v+2.71,12.9,.082,.114)
    booth.box('#1f414d',x,y+1.76,v-2.31,13.28,3.51,.71)
    for(let i=-2;i<=2;i++){
      booth.box('#859b9d',x+i*2.51,y+1.92,v-1.79,2.36,2.23,.224)
      booth.box(dark,x+i*2.51,y+1.68,v+1.73,.65,.41,.11)
      booth.box('#7cb6b4',x+i*2.51,y+1.69,v+1.82,.54,.29,.076)
      booth.box(steel,x+i*2.51+1.09,y+1.81,v+2.15,.136,3.6,.171)
    }
    planter(booth,x+(x<0?7.47:-7.47),y,v+1.96,24+x*10)
    kit.place(booth,'arrival kiosks',f=>lower(f)&&(Math.abs(f.x-x)>11.7||f.z<20.83||f.z>28.76))
  }
  kit.place(m,'T1 L5 · arrivals',lower)
  vaults(kit,y,35.12,false)
  const lift=new Module()
  for(const x of [-34.41,-32.57])for(const z of [39.61,42.82]){
    lift.box(steel,x,12.69,z,.142,13.1,.146)
    lift.box(light,x,12.66,z-.124,.044,12.27,.042)
  }
  lift.box(pane,-33.49,12.76,41.22,1.85,12.01,3.28)
  lift.box('#425768',-33.49,18.86,41.22,2.07,.43,3.57)
  kit.place(lift,'lift truss',f=>f.x< -16&&f.z>28&&f.x> -28.5)
}

function dropOff(kit:AirportKit,art:Art) {
  const m=new Module(),y=curb
  const roadway=new T.MeshLambertMaterial({map:repeated(art.asphalt,29,2)})
  m.panel(roadway,-21,y-.22,5.13,162,10.99,-pi/2)
  m.box('#8e9692',-21,y-.68,5.15,162,.87,11.07)
  kit.deck(m,-18.1,y,13.91,144,6.77)
  m.box(shell,-21,y-.111,10.54,162,.221,.149)
  for(let j=-17;j<=12;j++){
    const x=j*4.81
    m.box('#ded7b9',x,y-.185,5.43,2.65,.035,.101)
    m.box(amber,x,y-.181,10.16,4.87,.019,.119)
    m.box('#bfa860',x,y+.009,11.03,4.76,.029,.36)
    for(let k=0;k<3;k++){
      const u=x+k*1.61
      m.pipe('#98a4a6',u,y+.44,11.33,.176,.88)
      m.pipe(light,u,y+.77,11.33,.185,.078)
    }
    if(j%2===0) {
      m.pipe('#9da6a1',x,y+2.83,.16,.18,5.69)
      m.box(shell,x,y+5.61,.78,.206,.188,2.46)
      m.box(light,x,y+5.38,1.77,.523,.129,1.12)
    }
  }
  m.box('#809494',-21,y+.19,-.25,162,.831,.37)
  for(const h of [.64,.99])m.box(steel,-21,y+h,-.24,162,.132,.14)
  for(let j=-34;j<=22;j++)m.box('#627579',j*2.92,y+.743,-.24,.082,.69,.127)
  // Visible kerb edges and bridge ends join the cutaway down to L5.
  for(const s of sides){
    const u=s>0?20.95:-55.1
    m.box('#859596',u,y-.232,17.21,70.75,1.16,.32)
    m.box(steel,u,y+.57,17.21,70.75,.13,.23)
    m.box('#e0e7d9',u,y+1.06,17.21,70.75,.11,.27)
    for(let i=-11;i<=11;i++)m.box(dark,u+i*3.121,y+.58,17.25,.082,1.02,.091)
  }
  const marker=ink('一號客運大樓','Terminal 1','#18485d')
  const canopy=new Module()
  for(const u of [-51.9,-15.82,20.9]){
    for(const s of sides){
      m.pipe(steel,u+s*4.21,y+2.69,15.28,.26,5.43)
      m.box(pane,u+s*4.21,y+2.21,15.47,.079,4.33,3.21)
      m.box(shell,u+s*4.21,y+.49,15.47,.212,.982,3.35)
      m.box(dark,u+s*4.21,y+2.5,15.48,.226,.088,3.37)
    }
    for(let j=0;j<24;j++){
      const roof=(angle:number)=>p(u+angle*5.46,y+4.65+1.23*angle*angle,15.66)
      const a=roof(j/12-1),b=roof((j+1)/12-1)
      bar(canopy,a,b,j%3?'#b4bfbe':'#d3dbd6',6.12,.146)
      bar(canopy,{...a,z:12.59},{...b,z:12.59},light,.066,.079)
    }
    for(const s of sides){
      m.box('#adbfc3',u+s*4.21,y+5.25,15.66,.31,.194,6.14)
      m.box(light,u+s*4.21,y+5.13,15.66,.116,.071,5.92)
      m.box(steel,u+s*4.21,y+3.77,13.23,.289,.212,4.38)
      m.box(steel,u+s*7.34,y+3.77,11.89,6.36,.202,.23)
      sign(m,marker,u+s*7.34,y+3.01,11.89,4.99,1.26)
    }
  }
  kit.place(m,'L8 · departure kerb',f=>f.y>check+.4)
  kit.place(canopy,'L8 · scalloped canopy',f=>f.y>check+.4&&f.z>20.6)
}

function busStation(kit:AirportKit,art:Art) {
  const m=new Module(),y=bus
  m.panel(new T.MeshLambertMaterial({map:repeated(art.asphalt,28,13)}),104,-.021,-25,156,50,-pi/2)
  for(let j=0;j<4;j++){
    const z=-18.11-j*9.7
    const n=j===3?9:j===2?10:11
    const width=100-(11-n)*9.21
    kit.deck(m,46.5+width/2,y,z,width,5.29,'#cbcfc8',.22)
    for(let k=0;k<n;k++){
      const x=50+9.21*k
      m.box(shell,x,.036,z+5.57,3.21,.022,.107)
      m.box(amber,x,y+.012,z+2.34,9.21,.025,.325)
      if(!k)m.box('#0b6971',50.55,y+.17,z+2.56,8.1,.35,.139)
      else if(j||k!==5)m.box('#0b6971',x,y+.17,z+2.56,9.22,.35,.139)
      else m.box('#0b6971',x-.52,y+.17,z+2.56,1.69,.35,.139)
      if(j>1){
        m.pipe(steel,x,1.85,z,.17,3.77)
        m.box('#698e93',x+4.6,3.9,z,9.226,.17,5.72,.07)
        m.box('#e7c15c',x+4.6,3.77,z+2.77,9.21,.23,.143)
      }
    }
  }
  // Open the raised safety lip only at the two stopping doors.
  // Service loop and parking islands remain separate from the footpath.
  m.box('#777c80',100,.018,-7.32,77,.099,.16)
  for(let i=0;i<11;i++){
    const u=66.2+i*8.57
    m.box('#b1b6af',u,.14,-7.23,8.52,.286,3.18)
    m.box('#849590',u,.312,-7.26,8.34,.092,2.8)
    m.box('#487372',u,.399,-7.18,.87,.21,1.37)
    m.pipe(steel,u,3.1,-7.18,.139,5.41)
    m.box('#c6d5ce',u,5.79,-7.18,.23,.143,2.81)
    for(const s of sides){
      m.box(light,u,5.71,-7.18+s*1.17,.31,.122,.61)
      m.box('#465056',u+s*2.18,.398,-7.26,3.42,.118,2.37)
      m.box('#50745a',u+s*2.18,.728,-7.26,3.27,.73,2.25)
      for(let j=-2;j<=2;j++){
        m.add(leaf,(j+i)%2?'#6b8555':'#5b7349',u+s*2.18+j*.627,1.036,-7.28,.94,.526,2.02,0,j*.1)
      }
    }
  }
  for(let k=-1;k<=11;k++){
    const a=pi*k/11
    m.box(shell,61.09-5.3*Math.sin(a),.042,-5.55-5.3*Math.cos(a),.656,.024,.11,0,a)
  }
  for(let j=0;j<32;j++){
    const u=51.81+j*2.64
    m.box('#eab646',u,y+.009,-20.73,2.66,.021,.11)
    m.box('#c4c7ba',u,y+.013,-20.54,2.64,.041,.17)
    if(j%2===0) {
      m.box('#506266',u,.407,-20.56,.112,.38,.147)
      m.box('#506266',u,.594,-20.56,5.35,.091,.114)
    }
  }
  kit.place(m,'GTC · stands',landside)
  const bays=new Module()
  const gtc=heading('地面運輸中心','Ground Transportation Centre')
  const fly=ink('城巴機場快線','Cityflyer','#943627','#f4df9d')
  const airportLine=ink('A21　紅磡站','via Mong Kok','#fff6c9','#ac302e')
  const ride=ink('往市區','To city','#167b82')
  for(let j=0;j<=11;j++){
    const x=48+j*8.72
    bays.box(steel,x,2.83,-15.79,.233,5.39,.263)
    bays.box('#6d8883',x,.66,-15.79,.4,.92,.42)
    bays.box('#87a5a3',x+4.36,5.58,-16.29,8.74,.21,2.18,.081)
    bays.box('#315d66',x+4.36,5.48,-17.42,8.79,.34,.141)
    bays.box(light,x+4.36,5.31,-17.41,7.24,.076,.081)
    for(const s of sides){
      if(j||s>0)bar(bays,p(x,3.92,-15.77),p(x+s*2.27,5.45,-15.84),steel,.131)
    }
    const rideBay=j%3
    if(rideBay) {
      const u=x+(rideBay===1?2.96:1.06)
      sign(bays,rideBay===1?ride:fly,u,3.97,-17.51,4.47,1.18,pi)
      for(const s of sides)bays.box(steel,u+s*1.842,4.97,-17.46,.069,.862,.074)
    }
    for(let k=0;k<6;k++) {
      if(j===5&&k>=1)continue
      const u=x+k*.96+.5
      bays.box(steel,u,.76,-15.62,.069,1.07,.077)
      if(k<5)for(const h of [.59,1.27])bays.box(h>1?dark:steel,u+.48,h,-15.62,.97,.076,.092)
    }
  }
  sign(bays,airportLine,98.376,3.792,-17.54,3.679,1.136,pi)
  for(const s of sides)bays.box(steel,98.376+1.411*s,4.835,-17.52,.067,1.016,.086)
  sign(bays,gtc,51.23,3.84,-17.52,6.24,1.43,pi)
  for(const s of sides)bays.box(steel,51.23+2.92*s,4.86,-17.43,.13,1.08,.146)
  kit.place(bays,'GTC · boarding side',f=>landside(f)&&f.z< -12.71)
}

export function terminal(kit:AirportKit,art:Art) {
  checkIn(kit)
  arrivals(kit)
  dropOff(kit,art)
  busStation(kit,art)
}
