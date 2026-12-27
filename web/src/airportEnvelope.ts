import * as T from 'three'
import { Module, repeated, seeded, type Art } from './art'
import { airFloor } from './airportLayout'
import { aqua, bar, dark, glass, ink, light, navy, p, pi, shell, sides, sign, steel,
  type AirportKit, type Frame } from './airportKit'

const {arrival,check,rail}=airFloor
const gravel='#9d9e94'

// The apron and public roads have different local heights. Keep the lower
// supporting structures visible in the negative space between decks.
export function envelope(kit:AirportKit,art:Art){
  const yard=new Module()
  yard.panel(new T.MeshLambertMaterial({map:repeated(art.paving,69,53),color:'#aaa8a4'}),18,-.11,19,360,250,-pi/2)
  yard.box(gravel,-13,2.84,32.8,82,5.79,34)
  for(let i=-10;i<=20;i++){
    const x=i*8.3
    yard.box('#b9bcb3',x,.05,9.68,8.32,.232,3.74)
    yard.box('#daae57',x,.042,7.56,8.29,.028,.161)
    yard.box('#cec9bb',x,.036,-2.88,8.32,.063,.26)
    if(x>25) {
      yard.box('#8c9c9e',x,3.89,12.36,8.33,7.91,3.51)
      yard.box('#455d66',x,2.91,10.54,7.9,4.87,.22)
      yard.box('#839497',x,6.61,10.03,8.31,.42,1.98)
      yard.box(light,x,6.35,9.15,4.01,.072,.139)
      for(let k=0;k<5;k++)yard.box('#a4b6af',x+k*1.63-3.24,2.88,10.37,.111,5.22,.211)
    }
  }
  for(const z of [-20.51,-12.82])for(let i=-8;i<=2;i++){
    const x=i*10.18
    yard.box('#93978f',x,2.66,z,.94,5.32,.912)
    yard.box('#acb2b1',x,5.27,z,1.67,.96,3.81)
  }
  for(const v of [-26.61,-41.1]){
    yard.box('#697779',-27.6,4.53,v,91.5,9.14,7.62)
    for(let i=-13;i<=3;i++){
      const u=i*5.03
      yard.box(glass,u,5.36,v+3.77,4.95,6.72,.461)
      yard.box('#afb4ac',u,4.93,v+4.14,.213,8.94,.37)
      for(const y of [1.31,4.31,8.18])yard.box('#9aabb2',u,y,v+4.08,5.19,.33,.26)
    }
  }
  kit.place(yard,'ground services')

  const back=new Module()
  for(let i=-11;i<6;i++){
    const u=6.3*i
    back.box('#637d83',u,10.12,-26.08,6.32,20.32,6.48)
    for(let n=0;n<6;n++){
      const y=2.1+n*3.41
      back.box(n%2?'#507886':'#436779',u,y,-22.76,6.29,2.93,.49)
      back.box('#b8beb8',u,y+1.49,-22.32,6.37,.18,.67)
      for(const j of [-2,0,2])back.box('#97b0af',u+j,y,-22.4,.079,3.19,.218)
    }
    back.box('#a5b5b5',u,20.66,-26.14,6.32,.62,7.11)
  }
  kit.place(back,'rail · rear glazing',f=>f.z<33&&f.y>=arrival)
  // Lift a strip of the upper envelope out of the camera path on L5. Only
  // the portions bounding the escalator well remain above an ascending player.
  const sill=new Module()
  for(let i=-5;i<=5;i++){
    const u=i*5.36
    sill.box('#60777d',u,12.23,46.87,5.39,10.92,1.69)
    sill.box(glass,u,14.29,45.93,5.39,6.63,.74)
    sill.box('#b3b8aa',u,16.95,45.52,5.33,.36,.89)
    for(const j of sides)sill.box('#bac8c2',u+j*1.31,14.42,45.49,.133,6.72,.192)
  }
  sill.box('#b7bdb3',-11.39,17.26,43.57,82.91,.59,.48)
  for(const u of [-49,-42,-26.77,-21.71,-10.22,-5.43,5.79,14.32,24.12]){
    sill.pipe('#aab5aa',u,12.13,43.96,.812,11.14)
    for(const s of sides)bar(sill,p(u,14.49,43.97),p(u+s*1.74,17.48,43.97),steel,.33)
  }
  kit.place(sill,'L7 · mezzanine edge',f=>f.y>arrival+1.1&&f.z>9)
  const rear=new Module()
  rear.box('#acb6af',-13.34,9.93,50.14,85.32,7.24,.69)
  for(let i=-10;i<=5;i++){
    const u=i*5.34
    rear.box('#497079',u,10.4,49.68,5.26,5.99,.36)
    rear.box(steel,u+2.41,10.36,49.44,.19,6.41,.396)
    rear.box(light,u,12.37,49.36,5.23,.102,.06)
    rear.box('#b1c3bc',u,8.47,49.37,5.32,.111,.098)
  }
  rear.box('#9eabac',29.3,10.53,32.61,1.91,7.91,36.1)
  // The east turn is visible from the public loop. Continue the glazing,
  // two rails of frit and the high slotted soffit around that corner.
  for(let i=0;i<7;i++){
    const v=17.662+i*4.12
    rear.box(glass,28.295,9.66,v,.117,5.92,4.088)
    rear.box('#589396',28.214,8.442,v,.088,3.15,4.04)
    for(const d of [-1.613,-.806,0,.806,1.613]){
      rear.box(steel,28.121,9.698,v+d,.11,5.97,.069)
      rear.box('#7d9695',28.156,13.491,v+d,.33,1.497,.446)
    }
    for(const y of [7.62,7.826,10.133,11.116])rear.box('#bac9c8',28.06,y,v,.092,.082,4.108)
    rear.box('#dde0d5',28.017,6.823,v,.368,.39,4.123)
    rear.box(aqua,28.041,10.608,v,.17,.808,4.12)
    rear.box(shell,27.98,12.557,v,.598,.316,4.124)
    rear.box(light,27.728,12.361,v,.179,.097,3.738)
    rear.box(steel,27.961,9.718,v+2.06,.4,5.656,.211)
  }
  kit.place(rear,'arrivals · room edges',f=>f.z>2&&f.y<check-.4)

  const desk=new Module()
  desk.box('#88918b',22.87,2.52,-11.51,4.36,5.18,2.94)
  desk.box('#425866',22.91,3.24,-10.01,4.37,2.19,.322)
  for(const s of sides) {
    desk.box('#677471',24.62+s*1.68,2.27,-11.51,1.35,4.72,1.16)
    desk.box('#8ba1a9',24.62+s*1.68,4.74,-11.51,1.59,.31,1.43)
  }
  desk.box('#a0aea9',22.96,5.21,-11.54,5.09,.34,3.53)
  desk.box(light,22.96,5.018,-9.76,4.46,.097,.139)
  for(let k=0;k<=5;k++){
    desk.box('#779195',20.97+k*.74,3.49,-9.824,.071,2.69,.131)
    desk.box('#65838a',22.87,.628+k*.211,-9.873,4.26,.156,.184)
  }
  kit.place(desk,'downramp · side structure',f=>f.y<arrival+1.1&&f.x<24)
  const lifts=new Module(),cap=new Module()
  for(const u of [-45,-26,-7.11,8.36,19.84]){
    cap.pipe('#8f9896',u,6.02,28.01,.537,12.12)
    cap.pipe('#bac4bf',u,7.16,28.01,.677,1.18)
    cap.pipe(aqua,u,8.11,28.01,.563,.157)
    cap.box('#b8bcae',u,11.94,28.01,.97,.61,3.74)
    for(const s of sides)bar(cap,p(u,10.13,28.01),p(u+s*1.58,12.07,28.01),shell,.169)
  }
  const crosshead=cap
  for(const v of [26.4,29.62]){
    crosshead.box('#a7b6b8',-12.51,12.22,v,66.82,.31,.416)
    crosshead.box(light,-12.51,12.04,v,66.81,.034,.172)
  }
  for(let i=-10;i<6;i++)if(i<-8||i> -7)crosshead.box('#73878c',i*4.38,12.34,28.01,.17,.154,3.82)
  kit.place(crosshead,'arrivals · truss',f=>f.y<check-.3&&(f.z<30||f.x< -29.2||f.y>arrival+1.2))
  const post=new Module()
  post.box('#949e98',-33.59,9.24,28.65,1.02,5.21,1.3)
  post.box('#8b928d',-33.59,11.58,28.65,7.74,.61,1.51)
  kit.place(post,'landing support',f=>f.x< -28&&f.y<check)
  for(const x of [-3.25,11.41,21.12,31.63,39.94]) {
    // Keep the full crosshead under the sloping slab, even at its low end.
    const y=x<0?5.34:x<14?2.75:3.56-(x+.735-13.48)*3.34/29.3-.319
    lifts.box('#727e7e',x,y*.5-.04,-6.84,1.07,y,.95)
    lifts.box('#93a19d',x,y-.19,-6.84,1.47,.37,3.6)
  }
  kit.place(lifts,'pier heads',f=>f.y<check-.3)
  const crossing=new Module()
  for(let j=-4;j<=3;j++){
    const x=16.64*j+6.67
    crossing.box('#949b94',x,10.23,8.61,1.18,20.44,1.61)
    for(const s of sides)bar(crossing,p(x,16.54,8.61),p(x+s*2.56,20.24,8.61),steel,.68)
  }
  crossing.box('#9ba7a3',-17.1,19.78,5.46,158,1,8.6)
  crossing.box('#616e72',-17.1,20.62,.36,158,.2,.23)
  crossing.box('#a1a5a0',-20,20.19,13.9,141,.74,7.19)
  crossing.box('#67777b',-20,19.71,16.41,141,.86,.84)
  for(let i=-5;i<=3;i++){
    const u=i*16.64+6.67
    crossing.box('#82918d',u,12.96,14.02,1.14,13.9,1.4)
    for(const s of sides)bar(crossing,p(u,16.83,14.02),p(u+s*2.79,19.72,16.12),steel,.618)
  }
  // A lower parallel apron for the recessed approaches to Terminal 1.
  for(const y of [5.21,16.93]){
    crossing.box('#b1b3a4',-16,y-.731,19.28,166,1.42,19.23)
    crossing.box('#778184',-16,y+.031,20.91,164,.093,13.92)
    crossing.box('#99a7aa',-16,y+.39,28.18,164,.813,.57)
    for(let i=-22;i<12;i++)crossing.box(shell,i*4.29,y+.096,21.59,2.37,.089,.182)
  }
  crossing.box('#46616b',-21,18.82,-10.72,157,1.03,18.62)
  crossing.box('#bcc8c1',-21,19.38,-10.72,157,.24,17.64)
  for(let i=-13;i<9;i++){
    const u=i*6.24
    crossing.box('#7d9191',u,19.66,-8.77,.39,.58,15.37)
    crossing.box('#355666',u+2.93,19.56,-8.66,4.97,.28,7.29)
    for(let j=-2;j<=2;j++)crossing.box('#adc1c0',u+2.93,19.74,-8.66+j*1.45,5.28,.11,.138)
    crossing.box('#597582',u,18.07,-2.04,6.26,2.41,.431)
    crossing.box('#c4c7bc',u,19.68,-1.51,6.25,.49,.77)
  }
  kit.place(crossing,'L8 · portal piers',f=>f.y>check+.3)

  const office=new Module(),rng=seeded(279)
  const lobby='#436e7e'
  // The arrivals hall runs to u=29.3. Only start the offices beyond it.
  for(let i=-2;i<=7;i++){
    const x=12.18*i+64,y=12.3+rng()*6.12
    office.box(lobby,x,y*.5,28.84,12.27,y,19)
    for(let j=1.7;j<y-1.61;j+=3.19) {
      office.box(j<6?'#4b5c5f':'#639094',x,j,19.32,12.26,2.56,.44)
      office.box('#b3b7b0',x,j+1.32,18.96,12.2,.24,.87)
      for(const s of [-4.6,-1.52,1.52,4.6])office.box(steel,x+s,j,18.97,.131,2.98,.23)
    }
  }
  kit.place(office,'GTC · curved end offices',f=>f.x>14)
  // Enclose the vertical slice along the service courts. Shorter modules
  // remain below the ramp sight lines on the two air bridges.
  const wing=new Module()
  for(let j=-9;j<=6;j++){
    const u=j*7.63
    if(u> -8&&u<8)continue
    wing.box('#6f898a',u,3.97,14.44,7.65,8.12,2.6)
    wing.box('#77918b',u,7.23,12.49,7.74,.541,2.91)
    wing.box('#405969',u,6.49,12.66,7.48,1.02,.21)
    wing.box('#d3d0bb',u,5.77,12.66,7.71,.214,.94)
    for(let k=-2;k<=2;k++){
      wing.box('#233f4d',u+k*1.49,3.01,12.71,1.46,5.22,.21)
      wing.box('#a1aea8',u+k*1.49+.7,3.29,12.48,.141,6.44,.29)
    }
    wing.box(light,u,7.02,11.28,6.49,.096,.171)
  }
  kit.place(wing,'service court',f=>f.x<30)
  for(const [u,dir] of [[29,-1],[-55.41,1]]){
    const end=new Module()
    for(let j=0;j<12;j++){
      const v=15.98+j*3.06
      end.box('#8fa3a3',u,8.72,v,1.28,17.61,3.09)
      end.box('#3d6172',u+dir*.68,11.79,v,.19,9.69,3.04)
      end.box('#c0c5be',u+dir*.94,12.11,v,.33,11.18,.109)
      for(const y of [8.01,11.76,16.67])end.box('#a8b3ae',u+dir*.94,y,v,.36,.183,3.09)
      if(j%2===0)end.box(light,u+dir*1.12,11.45,v,.074,.144,2.91)
    }
    kit.place(end,'side gallery',f=>f.z>9&&f.y>5&&(f.x-u)*dir>23)
  }
  const ledge=new Module()
  ledge.box('#868b8c',-13.62,6.19,32.61,84.49,.64,36.4)
  ledge.box('#6d8991',-13.61,6.544,32.61,84.42,.064,36.24)
  for(let i=-10;i<5;i++){
    const u=5.19*i
    if(Math.abs(i)<=1)continue
    ledge.box('#879696',u,9.63,20.11,5.21,6.13,1.4)
    ledge.box('#476073',u,10.69,21.06,5.1,4.22,.53)
    ledge.box('#bdc5bf',u,12.72,20.78,5.18,.44,2.21)
    for(const s of sides)ledge.box('#89a5a4',u+s*1.33,10.56,21.33,.144,4.14,.23)
    for(let j=0;j<2;j++){
      ledge.box('#648080',u,6.64,31.2+j*1.39,4.92,.08,.64)
      ledge.box('#809a96',u,6.61,37+j*2.59,5.18,.079,.17)
    }
  }
  kit.place(ledge,'lower gallery',f=>f.z>16&&f.y>rail+.18)
  const viaduct=new Module()
  for(let i=-4;i<5;i++){
    const x=i*9.92
    if(!i)continue
    viaduct.box('#748981',x,3.33,10.58,1.23,6.69,1.89)
    viaduct.box('#9ca6a1',x,6.81,10.67,2.98,.89,3.7)
  }
  for(const s of sides)viaduct.box('#9da9a2',s*27.5,7.31,10.72,41,.928,4.81)
  for(const s of sides)viaduct.box('#50676e',s*16.22,7.87,10.74,18.14,.26,4.81)
  kit.place(viaduct,'link · side structure',f=>f.y>=rail-.1&&f.x> -14&&f.z<24)
  const spine=new Module()
  for(let j=-8;j<=7;j++){
    const x=j*6.15+5.21
    if(x> -7&&x<17)continue
    spine.box('#7f8989',x,2.31,-1.23,6.21,4.72,1.32)
    spine.box('#51696a',x,2.65,-.47,5.92,3.39,.29)
    spine.box('#8f9a96',x,4.57,-.24,6.14,.38,1.84)
    spine.box(light,x,4.34,.47,5.39,.079,.103)
    for(const s of sides)spine.box(steel,x+s*1.52,2.74,-.1,.129,3.87,.19)
  }
  kit.place(spine,'station · lower facade',f=>f.x<16&&f.z> -3)

  const railSign=new Module()
  const title=ink('一號客運大樓','Terminal 1',navy)
  sign(railSign,title,.49,15.82,23.26,5.57,1.23,pi)
  for(const s of sides)railSign.pipe(steel,.49+s*3.02,14.28,23.44,.134,3.82)
  railSign.box(aqua,.49,16.51,23.28,6.23,.19,.19)
  kit.place(railSign,'A · T1 link',f=>f.y>=rail-.12&&f.z<22&&f.y<check)
  const signs=new Module()
  for(const [u,z,y,cn,en] of [[-33.45,26.88,15.44,'接機大堂','Arrivals Hall'],
    [-35.49,48.63,9.86,'旅客登記','Check-in'],[-21.47,43.12,9.91,'旅客登記','Check-in']] as const) {
    sign(signs,ink(cn,en,navy),u,y,z,4.71,1.17,pi)
    for(const s of sides)signs.pipe(steel,u+s*2.54,y-1.46,z+.05,.092,3.34)
  }
  kit.place(signs,'transfer directions',f=>f.x< -28&&f.z>19&&f.y<check&&f.z>34)
  const strip=new Module()
  const buses=ink('巴士總站','Bus Terminus',navy)
  sign(strip,buses,35.43,4.45,-7.24,4.41,1.13,-pi/2)
  for(const s of sides)strip.pipe(steel,35.43,2.71,-7.24+s*2.51,.117,3.68)
  sign(strip,ink('機場站','Airport Station',aqua),35.65,4.45,-7.24,4.41,1.13,pi/2)
  strip.box(dark,35.43,5.1,-7.24,.219,.145,5.25)
  kit.place(strip,'GTC direction',f=>f.x>8&&f.x<33&&f.y<arrival)

  // The shielded hall below each entrance includes no playable areas.
  const linings=new Module()
  for(const u of [-6.6,6.7]){
    linings.box('#9da8a8',u,3.06,12.13,.31,6.11,3.92)
    linings.box(shell,u,6.21,12.13,.66,.42,4.41)
  }
  const local=(f:Frame)=>f.y<rail+.21
  kit.place(linings,'link threshold',local)
}
