import * as T from 'three'
import { Module, repeated, seeded, type Art } from './art'
import { vegetation } from './avenue'
import { nightStops } from './eastLinksLayout.ts'
import { hotelDoor } from './modyActivity'
import { brass, centerSign, finishes, hotelPlaque, iron, ivory, lettering, palm, sides, steel, streetLight, type Finishes } from './modyFixtures'
import type { Point } from './road.ts'

const stop=nightStops[1],pi=Math.PI
const fern=new T.IcosahedronGeometry(.5,1)

// The two leaves slide behind fixed sidelights. Luggage and the porter use
// the same clock as the door, across the full uninterrupted 2.96 m opening.
function lobbyDoors(parent:T.Group,f:Finishes) {
  const leaves=sides.map(s=>{
    const m=new Module()
    m.panel(f.glass,0,1.79,0,1.47,3.1)
    for(const k of sides) {
      m.box(brass,.712*k,1.79,0,.052,3.13,.061)
      m.box(brass,0,1.79+1.52*k,0,1.46,.081,.061)
      m.box(brass,-.5*s,1.35+k*.35,.082,.044,.042,.14)
    }
    m.pipe(brass,-.5*s,1.35,.14,.039,.74)
    m.box('#edd699',0,1.6,.016,1.42,.047,.025)
    return m.finish(parent,'Mody · lobby door '+s,-24+s*.74,-12.2)
  })
  return (time:number)=>{
    const open=hotelDoor(time)
    leaves.forEach((leaf,i)=>leaf.position.set(-24+sides[i]*(.74+1.48*open),0,-12.2))
  }
}

function grandStanford(parent:T.Group,f:Finishes) {
  const m=new Module(),rnd=seeded(16)
  const {granite,brassLight,warm,glass}=f
  // Recessed entrance and lobby below the fluted stone portico.
  m.box('#543d36',-27,2.5,-19.9,22,5,4)
  m.box('#a18169',-27,.098,-12.85,22,.237,9.3)
  for(let k=0;k<24;k++)m.box(f.lobby,-37.54+.917*k,.134,-12.85,.902,.174,9.29)
  for(let k=0;k<9;k++)m.box('#875f49',-27,.218,-16.31+k*.91,21.92,.011,.019)
  const carpet=new T.MeshLambertMaterial({color:'#843635',emissive:'#521912'})
  m.box(carpet,-24,.219,-14.48,3.34,.021,5.2)
  for(let i=0;i<6;i++)m.box('#b09165',-24,.23,-12.22-.91*i,3.1,.011,.031)
  for(const d of sides)m.box(brass,-24+d*1.56,.23,-14.48,.056,.013,5.1)
  for(const x of [-32.03,-20.08,-17.12]){
    const w=x<-30?11.87:2.89
    m.box(granite,x,2.29,-14.39,w,4.27,4.26)
    for(let j=1;j<=6;j++)m.box('#ac9178',x,j*.58+.22,-12.246,w,.026,.043)
  }
  for(const s of sides){
    const x=-24+3.18*s
    m.box(granite,x,2.34,-12.21,1.35,4.31,.59)
    m.box(ivory,x,3.89,-12.13,1.57,.19,.78)
    m.pipe(brass,x,2.06,-11.9,.36,.14)
    m.pipe(brassLight,x,2.17,-11.82,.295,.104)
    m.panel(f.wash,x,2.61,-11.84,1.69,2.61)
    m.panel(f.wash,x,1.86,-11.82,1.44,1.34)
    m.panel(glass,-24+2.21*s,1.82,-12.34,1.52,3.2)
    palm(m,x+.31*s,-11.49,1.59)
    m.box('#a77648',-24+2.9*s,2.16,-14.8,.11,4.3,4.65)
    for(let i=0;i<8;i++){
      m.box(brass,-24+2.76*s,2.38,-12.87-i*.46,.082,3.86,.083)
      m.box(f.bronze,-24+2.69*s,1.67,-12.87-i*.46,.087,.96,.39)
    }
  }
  for(let j=0;j<15;j++){
    const t=(j-7)*.064,x=-24+5.86*Math.sin(t),y=3.94-5.86*(1-Math.cos(t))
    m.box(granite,x,y,-11.89,.406,.42,.91,0,0,-t)
    m.box(brassLight,x,y-.16,-11.42,.406,.038,.052,0,0,-t)
    m.box(ivory,x,y+.17,-11.62,.406,.112,.21,0,0,-t)
    if(j%2)m.pipe(brassLight,x,y-.213,-11.86,.114,.037)
  }
  // Warm chandelier, flower stand and a luggage trolley beyond the threshold.
  for(let i=0;i<22;i++){
    const t=i*2.4,d=.17+.023*i
    m.pipe(brassLight,-24+d*Math.cos(t),3.47,-15+d*Math.sin(t),.081,1.07-d)
  }
  for(let i=0;i<=10;i++){
    const x=-26.45+i*.49
    m.box(i%2?f.bronze:warm,x,2.36,-17.68,.38,2.71,.29)
    m.box(brass,x,.94,-16.98,.069,1.49,.09)
  }
  m.box('#693433',-24,.68,-17.19,5.2,1.07,.89)
  m.box(brass,-24,1.25,-17.19,5.28,.069,.98)
  for(const x of [-32.8,-31.64]){
    for(const s of sides){
      m.pipe(brass,x+s*.46,1.12,-11.04,.05,1.38)
      m.pipe(iron,x+s*.38,.318,-10.84,.182,.092,pi/2)
    }
    for(let j=-4;j<=4;j++){
      const a=.35*j
      m.box(brass,x+.46*Math.sin(a),1.78+.44*Math.cos(a),-11.04,.178,.054,.06,0,0,-a)
    }
    m.box('#8a3943',x,.454,-11.04,1.03,.13,.57)
    m.box(brass,x,.403,-11.04,1.06,.078,.62)
  }
  m.panel(f.wash,-30.46,1.98,-12.21,4.51,3.29)
  m.panel(hotelPlaque(true),-30.46,2.04,-12.18,2.98,1.87)
  for(const x of [-37.25,-32.44,-27.92,-20.08,-16.74]){
    m.pipe(granite,x,3.61,-8.78,.93,6.84)
    for(let i=0;i<8;i++)m.pipe('#b69777',x,.39+i*.85,-8.78,.952,.042)
    for(let i=-4;i<=4;i++)m.pipe('#b29a80',x+.461*Math.sin(i*.32),4.46,-8.78+.461*Math.cos(i*.32),.038,4.36)
    m.pipe(ivory,x,6.66,-8.78,1.006,.29)
    m.pipe(brass,x,6.48,-8.78,.98,.058)
  }
  m.box(granite,-27,6.25,-10.53,22.06,1.44,2.44)
  m.box(granite,-32.84,4.84,-10.53,10.34,1.38,2.44)
  m.box(granite,-18.21,4.84,-10.53,4.48,1.38,2.44)
  m.box('#744d3b',-24,4.66,-13.28,7.4,1.81,1.57)
  m.box(f.bronze,-24,5.26,-10.56,7.83,.17,2.33)
  m.box(brassLight,-24,5.18,-9.36,7.77,.06,.113)
  for(let j=0;j<=14;j++){
    const x=-37.59+1.52*j
    if(x> -27.65&&x< -20.39){
      m.pipe(brassLight,x,5.11,-9.79,.161,.069)
      m.panel(f.wash,x,4.72,-10.01,2.02,1.97)
      continue
    }
    m.box(j%2?iron:'#a88a74',x,5.61,-9.28,j%2?.081:.023,2.64,.082)
    if(j%2===0)for(let k=0;k<6;k++)m.box('#644f37',x,4.59+.143*k,-9.19,.43,.071,.23)
    m.pipe(brassLight,x,4.098,-9.96,.176,.065)
  }
  m.box(ivory,-32.84,4.22,-9.27,10.43,.146,.32)
  m.box(ivory,-18.21,4.22,-9.27,4.48,.146,.32)
  m.box(ivory,-27,6.94,-13.12,22.39,.42,11.41)
  for(const y of [6.91,7.24,7.59])m.box('#b2997e',-27,y,-7.53,22.49,.172,.64)
  m.box('#644e43',-27,7.29,-7.91,22.24,.58,.67)
  m.box(brassLight,-27,6.794,-7.54,22.1,.039,.096)
  // Street plaque is on a planter, independent of the structural lintel.
  m.box(granite,-34.84,.57,-8.91,4.08,.72,.89)
  m.box('#342e2a',-34.84,1.77,-9.1,3.93,1.65,.126)
  m.panel(hotelPlaque(false),-34.84,1.84,-9.024,3.88,1.59)
  for(let i=0;i<8;i++)m.add(fern,'#405b36',-36.55+.49*i,1.04,-8.71,.71,.48,.71)
  for(let i=0;i<3;i++){
    const x=-19.42+i*.94
    m.pipe(steel,x,3.2,-8.24,.063,5.94)
    m.pipe(brass,x,6.23,-8.24,.124,.144)
    for(let k=0;k<4;k++)m.box(['#e5dbc2','#973d32','#cf3732'][i],x+.067+k*.122,5.26-k*.156,-8.25+.056*Math.sin(k),.15,1.49,.055,0,-.3)
  }
  // Pale fins and inset sea-green windows. The landward rooms differ from
  // the continuous curtain wall on the facing office buildings.
  m.box('#577574',-27,22.15,-15.36,21.97,29.37,14.51)
  for(let i=0;i<10;i++){
    const x=-36.81+i*2.18
    m.box(granite,x-1.06,22.2,-8.04,.32,29.29,.53)
    for(let j=0;j<10;j++){
      const y=8.84+j*2.92
      m.box(rnd()<.22?warm:i%3?'#427575':'#3d5f66',x,y,-8.095,1.83,2.24,.139)
      m.box('#6f9e95',x,y-.75,-7.986,1.82,.53,.13)
      m.box(steel,x,y-.48,-7.87,1.85,.046,.117)
      if(i%4===0||j%3===0)m.box(ivory,x,y+1.31,-7.91,1.94,.34,.18)
    }
  }
  m.box(ivory,-27,36.93,-15.14,22.42,.48,14.88)
  m.finish(parent,'Mody · Grand Stanford')
  return lobbyDoors(parent,f)
}

// Recessed restaurants, not decals on the exterior. Leave a clear setback
// between the façade, the glass, the counter seats and the back bar.
function arcade(m:Module,f:Finishes,width:number,n:number) {
  const w=width/n
  m.box('#3e2d2d',width/2,2.42,-3.65,width,4.84,.27)
  m.box('#b59475',width/2,.099,-1.85,width,.236,3.7)
  m.box('#644b38',width/2,4.58,-1.36,width,.47,4.55)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w
    m.box('#442e25',x,1.29,-2.99,w-.19,2.12,.81)
    m.box(f.bronze,x,2.14,-3.21,w-.52,1.64,.39)
    for(let j=0;j<3;j++){
      m.box(brass,x,1.37+j*.55,-2.88,w-.38,.084,.43)
      for(let k=0;k<7;k++){
        const u=x+(k-3)*.43,y=1.63+j*.55
        m.box(['#8d6e36','#7b3a30','#dad5b2','#3a4f46'][(i+k+3*j)%4],u,y,-2.97,.16,.37,.142)
        m.box('#e0bd78',u,y,-2.885,.133,.148,.03)
      }
    }
    for(const s of sides){
      const u=x+.96*s
      m.pipe(iron,u,3.78,-1.35,.042,1.32)
      m.pipe(brass,u,3.09,-1.35,.364,.24)
      m.pipe(f.brassLight,u,2.929,-1.35,.32,.139)
      m.panel(f.wash,u,2.63,-1.127,2.54,3.35)
      m.box('#8a4c3d',u,.655,-1.32,.58,.109,.56)
      for(const r of sides)m.box(iron,u+.199*r,.413,-1.32,.058,.382,.44)
      m.box('#77382e',u+s*.23,.918,-1.32,.082,.53,.54)
    }
    m.box(f.lobby,x,.183,-1.49,w-.039,.101,2.97)
    m.pipe('#373d46',x,.59,-1.32,.135,.75)
    m.box('#ac7645',x,1.01,-1.32,1.4,.099,.71)
    m.pipe(ivory,x+.25,1.158,-1.36,.127,.207)
    m.box('#dad4b7',x-.39,1.24,-1.29,.281,.362,.059,.12)
    m.panel(f.glass,x,1.85,-.204,w-.24,3.24)
    for(const k of [-1,0,1])m.box(iron,x+k*w*.47,1.87,-.135,.076,3.38,.12)
    m.box(steel,x,.79,-.14,w-.18,.081,.14)
    m.box(f.rose,x-w*.5+.107,2.31,0,.253,4.56,.48)
    m.box(f.bronze,x,4.22,.097,w-.13,.057,.17)
  }
}

function office(m:Module,f:Finishes,width:number,count:number,h:number,seed:number) {
  const rand=seeded(seed),w=width/count
  m.box('#284856',width/2,(h+4.73)/2,-1.3,width,h-4.73,2.32)
  for(let i=0;i<=count;i++){
    m.box('#516671',w*i, .5*(h+5),.026,.074,h-5,.182)
    if(i===count)break
    for(let y=6.34;y<h-.9;y+=2.76){
      const x=w*(i+.5)
      const lit=rand()<(Math.floor(y)%3===0?.29:.12)
      m.box(lit?rand()<.4?f.warm:f.cool:rand()<.45?'#345663':'#456575',x,y,-.095,w-.038,2.03,.121)
      if(lit)m.box('#5a4939',x,y-.68,.004,w-.085,.38,.064)
    }
  }
  for(let y=5.25;y<h;y+=2.76)m.box(iron,width/2,y,.001,width,.079,.147)
  m.box(f.rose,width/2,4.866,.24,width,.5,1.17)
  m.box(brass,width/2,5.149,.78,width,.108,.147)
  m.box('#83919a',width/2,h,-1.24,width+.16,.23,3.62)
}

function empire(parent:T.Group,f:Finishes) {
  const m=new Module()
  arcade(m,f,22,5)
  office(m,f,22,15,31.8,68)
  m.box('#274953',11,18.27,-7.26,21.96,26.9,9.71)
  m.box('#726156',11,2.36,-7.85,21.96,4.73,8.18)
  for(const x of [.1,21.9]){
    m.box(f.rose,x,2.39,-1.52,.24,4.72,3.5)
    for(let j=0;j<8;j++)m.box('#506769',x,18.26,-.91-1.48*j,.262,26.74,.116)
  }
  // East to west along the pavement, as seen in the May 2022 street series.
  const moss='#607343'
  m.box('#574b36',4.23,3.92,0,8.49,.83,.49)
  m.panel(lettering([['PIZZA EXPRESS',66,84,'Georgia']]),4.39,3.91,.261,4.46,.655)
  m.box(moss,2.29,1.91,.08,2.27,3.33,.32)
  for(const s of sides)m.box(brass,2.29+s*1.07,1.91,.27,.046,3.35,.045)
  m.box(brass,2.29,1.52,.27,2.14,.046,.052)
  const seal=lettering([['PIZZA',45,34,'Georgia'],['EXPRESS',84,32,'Georgia']],moss,'#151c15')
  m.panel(seal,2.29,2.19,.273,1.36,.93)
  for(const d of [.692,.749])m.add(new T.TorusGeometry(d,.026,4,28),iron,2.29,2.18,.289,1,1,1)
  for(let j=0;j<4;j++)m.box(iron,6.64,1.38+j*.49,.031,4.05,.061,.096)
  for(let k=0;k<6;k++)m.box(iron,4.88+k*.716,1.91,.064,.055,3.12,.059)
  m.box('#18222d',10.96,2.28,-1.22,4.66,4.28,2.29)
  for(const s of sides) {
    const x=11+s*2.014
    m.box(f.rose,x,2.26,.24,.884,4.08,.99)
    m.box(steel,x,3.67,.32,.934,.172,1.16)
    m.box(f.granite,x,.59,.249,.942,.36,1.034)
    m.box(steel,11+s*.828,1.73,.149,.062,2.99,.069)
    m.panel(f.glass,11+s*.794,1.7,.177,1.51,2.86)
    m.pipe(steel,11+s*.177,1.32,.278,.045,.67)
    m.box(f.warm,11+s*1.142,2.47,.045,.139,1.57,.057)
  }
  m.box(f.rose,11,4.21,.327,5.29,.66,1.18)
  m.box('#423730',11,3.83,.777,3.42,1.13,.39)
  m.panel(lettering([['E M P I R E',32,49],['帝國中心',91,56]],'','#cdedff'),11,3.79,.985,2.69,1.065)
  m.panel(lettering([['68 MODY ROAD',62,53]],'','#252226'),13,2.75,.749,.76,.27)
  for(let i=-6;i<=6;i++){
    const a=i*.084
    m.box(f.rose,11+4.17*Math.sin(a),4.48+4.17*(Math.cos(a)-1),.86,.366,.244,.51,0,0,-a)
  }
  m.box('#53332c',15.49,3.76,.124,4.18,.654,.48)
  m.panel(lettering([['BLACK SUGAR',65,74,'Arial']]),15.68,3.74,.385,3.69,.697)
  for(let i=0;i<4;i++)m.box(steel,15.54,4.18+i*.071,.383,4.15,.034,.113)
  m.box('#724c32',15.8,.77,.36,2.36,.083,.54)
  for(const s of sides)m.box('#643e2b',15.8+s,.495,.36,.07,.49,.49)
  palm(m,14.05,.53,1.1)
  m.box('#342b2b',19.84,3.83,.052,4.37,.927,.443)
  m.panel(lettering([['STARBUCKS COFFEE',63,59,'Arial']]),19.84,3.825,.288,4.13,.718)
  m.panel(lettering([['E M P I R E   C E N T R E',63,86]],'#423533'),3.65,4.98,.857,6.89,.737)
  return m.finish(parent,'Mody · Empire Centre',16,-10.46)
}

function mall(scene:T.Object3D,f:Finishes) {
  // Separate cutaway for both façades when the player rounds the corner.
  const group=orient(scene,'Mody · Tsim Sha Tsui Centre')
  const shell=new Module()
  shell.box('#284652',77.25,17.53,-13.62,39.42,34.95,16.6)
  shell.box('#4a6371',77.26,34.94,-14.12,40.04,.33,18.63)
  shell.box('#3a4b57',77.22,35.78,-12.55,18.03,1.96,7.1)
  shell.finish(group,'Mody · office core')
  for(const sea of [true,false]){
    const m=new Module(),w=sea?43.25:22.08
    arcade(m,f,w,sea?9:5)
    office(m,f,w,sea?28:14,34.61,sea?66:67)
    for(let i=0;i<w;i+=3.54){
      m.box(ivory,i+.16,2.36,.3,.307,4.28,.4)
      m.box('#555463',i+.16,.49,.3,.334,.58,.451)
      if(i+3.6>w)continue
      m.box(f.rose,i+1.9,3.997,.172,3.31,.652,.32)
      m.box(f.brassLight,i+1.9,3.65,.261,3.26,.056,.185)
      if(i%5<2.6)palm(m,i+.63,.38,1.21)
    }
    m.box('#b69071',w/2,.117,.723,w,.192,1.83)
    if(sea){
      // Outdoor café tables, pot plants and low paving trim sit inside the
      // shop line. The clear route and the columns belong to the public path.
      for(const x of [2.6,6.9,14.1,20.6,32.8]){
        m.pipe('#79604e',x,.646,.55,.069,.873)
        m.pipe('#865c41',x,1.12,.55,.663,.09)
        m.pipe(ivory,x,1.223,.55,.112,.113)
        for(const side of sides){
          const u=x+.594*side
          m.box('#976343',u,.671,.6,.432,.098,.418)
          for(const k of sides)m.box(iron,u+.177*k,.438,.6,.048,.44,.357)
          for(let j=0;j<3;j++)m.box('#744735',u+.18*side,.812+j*.145,.6,.069,.126,.426)
        }
      }
      for(let j=0;j<9;j++){
        const u=23.2+j*.55
        m.pipe('#99533c',u,.406,.67,.376,.414)
        m.add(fern,j%2?'#51753c':'#698c44',u,.71,.67,.53,.53,.53)
        m.add(fern,'#dc5342',u,.93,.67,.28,.267,.25)
      }
      m.box('#302f31',27.55,3.944,.59,16.53,1.19,.39)
      m.panel(centerSign(),27.55,3.94,.81,15.63,1.114)
      const steak=lettering([['WOOLOOMOOLOO',51,57,'Georgia'],['S T E A K H O U S E',96,32,'Georgia']],'#321e1b')
      m.panel(steak,40.01,3.69,.613,5.03,.924)
      m.finish(group,'Mody · Salisbury restaurants',98.98,-25.36,pi)
    }else m.finish(group,'Mody · lane gallery',55.74,-25.35,-pi/2)
  }
}

function square(parent:T.Group,f:Finishes,art:Art) {
  const m=new Module(),{tree}=vegetation(art),rnd=seeded(74)
  m.box('#908378',0,.079,-16.44,32.01,.239,16.63)
  m.box('#566e4a',0,.092,-28.13,32.08,.338,12.45)
  const tiles=new T.MeshLambertMaterial({map:repeated(art.paving,6,1)})
  m.box(tiles,27,.119,-9.26,22.02,.19,2.23)
  for(let i=0;i<26;i++){
    m.box('#a58a79',-15.75+1.26*i,.201,-15.41,.073,.015,14.28)
    m.box('#8e7f70',0,.206,-8.52-i*.54,31.92,.009,.049)
  }
  for(const x of [-13.2,-7.11,6.91,13.12]){
    tree(m,x,-12.26,x*230)
    m.box(f.rose,x,.498,-12.31,5.15,.6,3.71)
    m.box(ivory,x,.816,-12.32,5.39,.152,3.98)
    for(let i=0;i<30;i++){
      const y=.89+rnd()*.38,u=x+rnd()*4.31-2.18,v=-13.65+rnd()*2.79
      m.add(fern,i%3?'#41663c':'#849764',u,y,v,.97,.93,.99)
      if(i%4===1)m.add(fern,rnd()<.7?'#d37062':'#eebe87',u,y+.42,v,.38,.35,.45)
    }
    m.box(iron,x,.524,-10.415,1.57,.173,.174)
    m.box(f.warm,x,.488,-10.31,1.51,.057,.077)
  }
  for(let i=-3;i<=3;i++){
    const x=i*4.15
    tree(m,x,-19.35-(i%2)*.86,347+i*71)
    m.box('#bcb9a8',x,.521,-20.84,4.18,.736,1.52)
    m.add(fern,i%2?'#769343':'#516d46',x,1.41,-20.84,5.31,2.41,2.16)
  }
  // Small hinged bollards and double-band street lights on the far curb.
  for(const x of [-36,-29,-16,12,15,31.9,33.45,35]){
    m.pipe(iron,x,.713,-8.61,.128,.982)
    m.pipe(steel,x,1.19,-8.61,.139,.108)
    m.pipe('#d9b668',x,1.005,-8.61,.14,.076)
  }
  for(const x of [-34,-18,-5,11,25,35]){
    m.pipe(iron,x,3.28,-8.14,.119,6.21)
    m.pipe('#4e5857',x,.88,-8.14,.205,1.34)
    for(const y of [.34,1.41,5.7,6.3])m.pipe(brass,x,y,-8.14,.228,.083)
    for(let k=0;k<9;k++){
      const a=.31*k
      m.pipe(iron,x,6.34+.471*Math.sin(a),-7.67-.471*Math.cos(a),.067,.169,a)
    }
    m.pipe(iron,x,6.44,-7.21,.41,.091)
    m.pipe(f.brassLight,x,6.31,-7.21,.295,.19)
    m.panel(f.wash,x,6.27,-6.99,1.21,1.23)
    m.pipe(iron,x,6.2,-7.21,.339,.073)
  }
  m.finish(parent,'Mody · square')
}

function orient(scene:T.Object3D,name:string){
  const group=new T.Group()
  group.name=name
  group.position.set(stop.x,0,stop.z)
  group.rotation.y=stop.yaw
  scene.add(group)
  return group
}

export function modyStreet(scene:T.Object3D,art:Art) {
  const street=orient(scene,'Mody · street'),f=finishes()
  const lobby=grandStanford(street,f)
  const shops=empire(street,f)
  // The orbit crosses the office slab when looking down Mody Lane.
  // Only cut the foreground building, never the restaurants opposite.
  const bounds=new T.Box3(new T.Vector3(15.2,0,-23.5),new T.Vector3(38.8,32,-8.6))
  const ray=new T.Ray(),hit=new T.Vector3()
  const c=Math.cos(stop.yaw),s=Math.sin(stop.yaw)
  square(street,f,art)
  mall(scene,f)
  const light=streetLight(street)
  return (p:Point & {y?:number},yaw:number,time:number,hour:number,rain:number,close:boolean)=>{
    const d=Math.hypot(p.x-stop.x,p.z-stop.z)
    street.visible=d<(close?176:123)
    if(d<198)f.update(hour)
    if(!street.visible)return
    const x=p.x-stop.x,z=p.z-stop.z
    ray.origin.set(c*x-s*z,p.y??.22,s*x+c*z)
    ray.direction.set(Math.sin(yaw-stop.yaw),.4,Math.cos(yaw-stop.yaw)).normalize()
    shops.visible=close||!ray.intersectBox(bounds,hit)||ray.origin.distanceToSquared(hit)>52*52
    lobby(time)
    light(hour,rain,time)
  }
}
