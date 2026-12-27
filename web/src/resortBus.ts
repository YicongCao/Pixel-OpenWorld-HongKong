import * as T from 'three'
import { board, print, type CoachBuilder } from './airportCoach.ts'
import { resortSigns } from './resortBusSigns.ts'
export { updateResortBus } from './resortBusSigns.ts'

export const resortOrange=0xf46a22
const orange=resortOrange,amber=0xff9429,oxide=0xbe491b
const trim=0x181e29,smoke=0x323645,steel=0xabb9bd,ash=0x687680
const cream=0xd6cbb8,ivory=0xf1e4cf
const pi=Math.PI,sides=[-1,1]

// The ramp of glazing along the offside stair replaces part of the waist
// panel. Its ends continue into the two window bands of the standard chassis.
export function resortWaist(){
  const y=2.415,h=3.175
  const rear=new T.Shape().moveTo(-5.725,y).lineTo(.883,y).lineTo(1.414,h).lineTo(-5.725,h)
  const pane=new T.Shape().moveTo(.883,y).lineTo(2.309,y).lineTo(2.84,h).lineTo(1.414,h)
  const front=new T.Shape().moveTo(2.309,y).lineTo(5.625,y).lineTo(5.625,h).lineTo(2.84,h)
  return [rear,pane,front]
}

// UE6X4 / UE6X5: chocolate fabric inserts, pale shoulder wings, a gap
// between the head pad and the tapered external grab handles.
export function resortSeat({box,rod,part}:Omit<CoachBuilder,'batch'>){
  const cocoa=0x77534b,linen=0xc6ad85
  const profile=new T.Shape().moveTo(-.251,.35).lineTo(-.27,.899)
    .quadraticCurveTo(-.272,.971,-.213,.96).lineTo(.213,.96)
    .quadraticCurveTo(.272,.971,.27,.899).lineTo(.251,.35).closePath()
  const back=new T.ExtrudeGeometry(profile,{depth:.08,curveSegments:3,bevelEnabled:false})
  part(back.rotateY(pi/2).rotateZ(.132).translate(-.179,.039,0),smoke)
  box(trim,0,.356,0,.482,.107,.519)
  box(cocoa,.012,.419,0,.465,.062,.507)
  box(cocoa,-.167,.709,0,.087,.529,.366,.132)
  box(0x8c6755,-.205,.948,0,.076,.038,.387,.132)
  const shape=new T.Shape().moveTo(-.18,.925).lineTo(-.158,1.129)
    .quadraticCurveTo(-.149,1.18,-.081,1.18).lineTo(.081,1.18)
    .quadraticCurveTo(.149,1.18,.158,1.129).lineTo(.18,.925).closePath()
  const pad=new T.ExtrudeGeometry(shape,{depth:.088,curveSegments:3,bevelEnabled:false})
  part(pad.rotateY(pi/2).rotateZ(.125).translate(-.167,.026,0),0x6e4e46)
  for(const s of sides){
    box(linen,-.176,.692,s*.22,.092,.485,.085,.133)
    box(linen,.008,.421,s*.224,.434,.049,.067)
    box(trim,-.038,.603,s*.269,.36,.048,.04)
    box(smoke,-.038,.631,s*.269,.31,.016,.044)
    box(trim,-.047,.498,s*.232,.056,.086,.043,.188)
    box(0xc34923,-.047,.542,s*.232,.039,.012,.037,.188)
    rod(trim,-.282,1.043,s*.222,.019,.195,.124,-s*.312)
    rod(trim,-.296,1.131,s*.175,.02,.068,0,pi/2)
    box(ash,-.308,.793,s*.198,.022,.032,.043,.132)
  }
  box(0x464856,-.293,.778,0,.024,.019,.416,.132)
}

function body(bus:T.Group,deck:T.Group,side:T.Group,b:CoachBuilder){
  const {part,box,rod,batch}=b
  const roof=deck.getObjectByName('canopy')!
  for(const key of ['Upper right','Upper right glass'])roof.add(deck.getObjectByName(key)!)

  function sash(x:number,y:number,width:number,h:number){
    const slant=.699*h
    const profile=new T.Shape().moveTo(x,y).lineTo(x+width,y)
      .lineTo(x+width+slant,y+h).lineTo(x+slant,y+h)
    const strip=new T.ExtrudeGeometry(profile,{depth:.041,bevelEnabled:false})
    part(strip.translate(0,0,1.21),orange)
  }
  sash(1.413,1.097,.782,1.318)
  batch(side,'R8 · lower stair sash')
  sash(.458,3.175,.956,1.229)
  for(const x of [.887,2.308])box(trim,x+.261,2.795,1.219,.048,.925,.046,-.61)
  box(trim,1.877,2.794,1.191,.045,.755,.066)
  roof.add(batch(deck,'R8 · upper stair sash'))

  for(const s of sides){
    box(orange,5.507,3.765,s*1.193,.224,1.298,.109,.079)
    box(orange,5.592,2.457,s*1.196,.127,.324,.086,.077)
    box(oxide,-.094,3.162,s*1.235,11.066,.017,.009)
    box(orange,-.104,4.382,s*1.235,11.097,.08,.035)
    for(let j=0;j<7;j++)box(0xa0411e,-5.56+j*.048,2.767,s*1.242,.017,.688,.007)
    const frame=batch(deck,s>0?'R8 · upper offside':'R8 · upper kerbside')
    if(s>0)roof.add(frame)

    for(const x of [-4.625,-2.148,-.43,1.3,3.145]) {
      box(oxide,x,.69,s*1.233,.012,.748,.009)
      if(x<0)box(steel,x+.118,.993,s*1.238,.095,.034,.012)
    }
    for(const x of [-4,-2.75,3.8]){
      const arch=new T.Shape()
      arch.absarc(x,.49,.559,pi,0,true).absarc(x,.49,.59,0,pi,false)
      part(new T.ExtrudeGeometry(arch,{depth:.039,bevelEnabled:false})
        .translate(0,0,s*1.216-.019),trim)
    }
    box(trim,-5.465,.851,s*1.237,.412,.812,.021)
    for(let i=0;i<10;i++)box(smoke,-5.466,.481+i*.082,s*1.251,.379,.026,.018)
    for(const x of [-4.921,3.143]){
      rod(trim,x,.859,s*1.242,.049,.01,0,pi/2)
      rod(amber,x,.859,s*1.253,.035,.015,0,pi/2)
    }
    box(ash,5.43,2.153,s*1.322,.012,.207,.063)
    box(steel,5.43,1.998,s*1.322,.013,.074,.063)
    for(const [a,c] of (s>0?[[-5.54,5.565]]:[[-5.54,.093],[1.188,4.436]])){
      box(0x8c837e,(a+c)/2,.734,s*1.142,c-a,.741,.011)
      box(cream,(a+c)/2,1.091,s*1.134,c-a,.027,.038)
    }
    batch(s>0?side:bus,s>0?'R8 · offside hatches':'R8 · kerbside hatches')
  }
  // Light clusters and a stepped curved grille. All lamps face the real
  // travel axis, independently of the two reversible route signs.
  function fascia(profile:T.Shape,x:number,ink:number){
    part(new T.ShapeGeometry(profile,6).rotateY(x>0?pi/2:-pi/2).translate(x,0,0),ink)
  }
  function lip(x:number,y:number,h:number,d:number,ink:number){
    const profile=new T.Shape().moveTo(-d,y+.119).quadraticCurveTo(0,y-.119,d,y+.119)
      .lineTo(d,y+.119+h).quadraticCurveTo(0,y-.119+h,-d,y+.119+h)
    fascia(profile,x,ink)
  }
  box(orange,5.767,.645,0,.037,.655,2.342)
  lip(5.779,.917,.22,1.167,trim)
  lip(5.786,.579,.037,.886,oxide)
  lip(5.788,.547,.032,.849,0xff8e42)
  box(oxide,5.788,.451,0,.022,.151,1.057)
  box(ivory,5.801,.437,0,.019,.123,.487)
  batch(bus,'R8 · front apron')
  box(trim,5.628,2.767,0,.051,.843,2.347)
  box(trim,5.48,4.337,0,.086,.161,2.263)
  box(trim,-5.719,3.382,0,.055,.421,2.286)
  batch(deck,'R8 · destination cases')

  for(const s of sides){
    const pod=new T.Shape().moveTo(s*.819,1.015).lineTo(s*1.165,1.223)
      .lineTo(s*1.139,.54).quadraticCurveTo(s*.829,.581,s*.819,1.015)
    fascia(pod,5.793,trim)
    for(let i=0;i<3;i++){
      const z=s*(1.043-.044*i),y=.648+i*.177
      rod(smoke,5.811,y,z,.077,.032,pi/2)
      rod(steel,5.834,y,z,.061,.024,pi/2)
      rod(i===2?0xffdd7e:0xfff8e5,5.849,y,z,.048,.013,pi/2)
    }
    box(trim,-5.768,1.027,s*1.138,.017,1.086,.195)
    for(let i=0;i<4;i++){
      const y=.701+i*.211
      rod(ash,-5.792,y,s*1.131,.078,.042,pi/2)
      rod([0xc82f3a,0xdadbc3,0xfa9a31,0xc82f3a][i],-5.82,y,s*1.131,.061,.023,pi/2)
    }
  }
  fascia(new T.Shape().moveTo(-1.015,2.278).lineTo(1.015,2.278)
    .lineTo(1.015,1.66).lineTo(.746,1.048).lineTo(-.746,1.048).lineTo(-1.015,1.66),-5.746,trim)
  for(let i=0;i<16;i++)box(smoke,-5.761,1.091+i*.077,0,.017,.037,Math.min(2,1.479+i*.065))
  box(orange,-5.749,.453,0,.089,.185,2.415)
  box(amber,-5.806,.44,0,.028,.132,.514)
  box(trim,3.538,1.34,-1.233,1.667,.391,.047)
  box(trim,4.031,2.098,.771,.044,.303,.745)
  batch(bus,'R8 · lamps and engine cover')
}

function access(bus:T.Group,b:CoachBuilder){
  const {box,rod,batch}=b
  // A short luggage rack on the kerbside next to a low-floor bay. Keep
  // the front part of this window open for the downstairs camera.
  for(const x of [1.414,2.582]){
    for(const z of [-1.117,-.584]){
      rod(amber,x,1.324,z,.026,1.906)
      for(const y of [.51,1.221,1.794])rod(oxide,x,y,z,.039,.066)
    }
    for(const y of [.5,1.192,1.34,1.857])rod(steel,x,y,-.851,.023,.533,0,pi/2)
  }
  for(const y of [.445,1.166]){
    box(ash,1.991,y,-.856,1.187,.048,.559)
    box(trim,1.991,y+.024,-.856,1.115,.015,.478)
    for(const s of sides)rod(steel,1.991,y+.045,-.851+s*.274,.027,1.19,pi/2)
  }
  for(const x of [1.677,2.195]){
    const ink=x<2?0x2e656c:0xa44937
    box(ink,x,.768,-.847,.418,.519,.39)
    for(const s of sides){
      rod(steel,x+s*.071,1.053,-.847,.015,.127)
      rod(trim,x+s*.161,.503,-.847,.036,.36,0,pi/2)
      box(0x2b3036,x+s*.157,.769,-.645,.027,.522,.018)
    }
    box(trim,x,1.104,-.847,.197,.033,.043)
    box(0xe2bb80,x,.786,-.646,.105,.071,.019)
  }
  // A day bag with straps and a zipped outer pocket on the upper shelf.
  const green=0x61774e
  box(green,2.198,1.414,-.864,.438,.403,.342)
  box(0x81935c,2.198,1.361,-.669,.333,.21,.067)
  box(0xb89153,2.198,1.458,-.631,.327,.026,.019)
  for(const s of sides){
    box(trim,2.198+s*.138,1.551,-.844,.041,.176,.371)
    box(steel,2.198+s*.138,1.531,-.652,.048,.033,.018)
  }
  rod(amber,2.808,1.023,-1.089,.028,.507,pi/2)
  box(cream,3.126,.71,-.854,.076,.707,.581)
  rod(amber,3.126,1.034,-.853,.026,.542,0,pi/2)
  batch(bus,'R8 · luggage bay')

  const nearDoor=bus.getObjectByName('Lower seats') as T.InstancedMesh
  const priority=new T.MeshBasicMaterial({map:print(160,64,c=>{
    c.fillStyle='#9d382d';c.fillRect(0,0,160,64)
    c.fillStyle='#fff5d6';c.textAlign='center';c.font='bold 25px "PingFang HK",sans-serif'
    c.fillText('關愛座',80,28)
    c.font='bold 15px sans-serif';c.fillText('PRIORITY SEAT',80,52)
  })})
  const matrix=new T.Matrix4()
  for(let i=0;i<nearDoor.count;i++){
    nearDoor.getMatrixAt(i,matrix)
    const {x,y,z}=new T.Vector3().setFromMatrixPosition(matrix)
    if(Math.abs(x+.61)>.01)continue
    nearDoor.setColorAt(i,new T.Color(2.6,.65,.55))
    board(bus,priority,x-.197,y+1.058,z,pi/2,.269,.12,'R8 · priority seat')
      .rotation.set(0,pi/2,.125,'ZXY')
  }
  for(const x of [-5.151,-4.225,-2.974,-1.872,-.826]){
    for(const s of sides){
      rod(amber,x,1.727,s*.505,.022,.817)
      rod(amber,x,2.201,s*.603,.022,.247,0,s*.925)
      box(trim,x,1.491,s*.505,.083,.159,.061)
      box(0xce3431,x,1.511,s*.468,.044,.05,.016)
    }
  }
  rod(ash,3.799,2.322,-.594,.022,.128)
  rod(trim,3.799,2.187,-.594,.134,.068,pi/2)
  rod(ash,3.752,2.187,-.594,.118,.045,pi/2)
  rod(steel,3.726,2.187,-.594,.101,.012,pi/2)
  batch(bus,'R8 · stop bells and mirror')
}

function interior(deck:T.Group,b:CoachBuilder){
  const roof=deck.getObjectByName('canopy')!
  const {box,rod,batch}=b
  const [aft,,fore]=resortWaist()
  for(const panel of [aft,fore]){
    const inside=new T.Shape(panel.getPoints().map(p=>new T.Vector2(-p.x,p.y)))
    b.part(new T.ShapeGeometry(inside).rotateY(pi).translate(0,0,1.129),cream)
  }
  box(cream,-.062,2.803,-1.129,11.102,.717,.015)
  box(cream,5.482,2.806,0,.027,.709,2.259)
  box(cream,-5.595,2.807,0,.041,.706,2.259)
  for(const x of [5.406,-5.54])rod(amber,x,3.304,0,.019,2.199,0,pi/2)
  box(ash,5.45,2.968,0,.054,.252,1.163)
  box(trim,5.425,2.965,0,.054,.209,1.116)
  for(const z of [-1.125,1.125])box(ash,-.081,3.147,z,11.031,.04,.037)
  roof.add(batch(deck,'R8 · saloon lining'))
  box(cream,1.949,2.664,.345,2.377,.411,.036)
  box(cream,3.122,2.668,.731,.045,.419,.824)
  for(const x of [.747,1.747,3.129]){
    rod(amber,x,3.021,.35,.027,.767)
    rod(amber,x,3.678,.35,.027,.608)
    rod(amber,x,4.124,.45,.027,.375,0,.606)
    for(const y of [2.849,3.385,3.913])rod(oxide,x,y,.35,.037,.064)
    box(trim,x,3.137,.319,.092,.15,.05)
    box(0xc83e2c,x,3.154,.289,.048,.045,.012)
  }
  box(amber,1.943,2.91,.35,2.414,.052,.051)
  // Mount the LCD on the second post, behind the front shoulder camera.
  box(ash,1.752,3.775,.737,.067,.365,.828)
  box(trim,1.718,3.775,.737,.021,.349,.805)
  const posts=batch(deck,'R8 · orange handrails and LCD')
  roof.add(posts)

  // Cool white overhead strips, twin vents in each service panel and two
  // condenser fans behind the roof hatch, all removed during cutaway views.
  // Recess the lighting into the ceiling. The top tread has the same
  // standing clearance as the aisle even at the outer edge of the stairs.
  box(cream,-.061,4.407,0,11.114,.03,2.214)
  for(const s of sides){
    box(ash,-.068,4.393,s*.605,11.08,.034,.144)
    box(ivory,-.048,4.389,s*.931,11.04,.024,.496)
    for(let i=0;i<9;i++){
      const x=-4.788+i*1.138
      box(trim,x,4.346,s*.98,.302,.087,.166)
      for(const j of sides){
        rod(ash,x+j*.069,4.295,s*.98,.057,.02)
        rod(trim,x+j*.069,4.281,s*.98,.043,.02)
      }
      box(ash,x+.354,4.352,s*.974,.179,.093,.046)
      box(trim,x+.354,4.299,s*.974,.153,.018,.026)
      box(ash,x,4.344,s*.751,.13,.075,.097)
    }
    for(const x of [-4.041,-1.06,1.921,4.902])box(steel,x,4.386,s*.294,.016,.018,.591)
  }
  box(0xdcdacd,-2.412,4.606,0,3.418,.067,1.922)
  box(ash,-2.412,4.64,0,3.283,.027,1.823)
  for(const x of [-3.187,-1.633]){
    rod(trim,x,4.657,0,.619,.023)
    rod(ash,x,4.672,0,.123,.024)
    for(let i=-6;i<=6;i++){
      const d=i*.087
      box(steel,x+d,4.683,0,.03,.014,Math.sqrt(.622**2-d*d)*2)
    }
  }
  box(cream,2.379,4.607,0,.902,.072,.896)
  box(0x85a1aa,2.379,4.647,0,.78,.036,.776)
  roof.add(batch(deck,'R8 · roof plant and vents'))
  for(const s of sides)box(0xfff9e9,-.066,4.369,s*.605,11.055,.012,.113)
  const lights=batch(deck,'R8 · strip lights')
  lights.material=new T.MeshBasicMaterial({vertexColors:true})
  lights.castShadow=false
  roof.add(lights)
}

export function resortBus(bus:T.Group,deck:T.Group,side:T.Group,b:CoachBuilder){
  body(bus,deck,side,b)
  access(bus,b)
  interior(deck,b)
  resortSigns(bus,deck,side,b)
}
