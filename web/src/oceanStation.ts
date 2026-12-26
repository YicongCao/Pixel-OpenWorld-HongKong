import * as T from 'three'
import { Module, type Art, print, label, repeated } from './art'
import { stopPole } from './avenue'
import { roundel } from './railModels'
import { ocpA,southStops,h3Stops,h4Stops } from './southLayout'
import { local } from './road'

// Ground exit A looks towards the interchange. The stair/lift threshold is
// the scene boundary. No ground paths join elevated exit B.
export function oceanStation(parent:T.Group,art:Art) {
  const group=new T.Group()
  parent.add(group)
  const m=new Module()
  const ink='#153b47',white='#ede9d7',metal='#b6bcaf',steel='#879ca4',green='#b2c547',dark='#293d42'
  const lights='!#fff1bc'
  const name=print(label('海洋公園站','Ocean Park Station','#fffde6',ink,512))
  const floor=new T.MeshLambertMaterial({map:repeated(art.paving,3,2)})
  m.box(floor,0,.071,-4,7.53,.28,9.7)
  m.box(ink,0,2.3,-8.38,7.46,4.58,.42)
  m.box(white,0,4.14,-4.83,7.54,.187,8.29)
  for(let i=0;i<14;i++){
    const h=.177*(i+1),z=-3.11-i*.326
    m.box(metal,.95,.22+h*.5,z,4.31,h,.33)
    m.box('#f3e6a7',.95,.23+h,z+.141,4.28,.016,.052)
  }
  for(const x of [-1.17,1,3.08]){
    m.box(metal,x,2.33,-5.23,.091,.086,5.31,.498)
    for(let j=0;j<5;j++)m.pipe(metal,x,.794+.535*j,-3.29-j*1.02,.069,1.14)
  }
  for(const x of [-3.46,3.46]){
    m.box(ink,x,1.6,-4.9,.14,2.99,7.59)
    for(let i=0;i<4;i++)m.box(white,x,2.12,-1.2-i*2.34,.51,4.25,.39)
    m.box(metal,x,3.95,-4.81,.081,.24,7.95)
  }
  m.box(metal,-2.36,2.22,-5.66,2.04,4.2,5.1)
  for(const s of [-1,1]){
    m.box(dark,-2.36+s*.437,1.34,-3.08,.859,2.32,.131)
    m.box('#74929d',-2.36+s*.445,1.36,-2.985,.789,2.17,.084)
  }
  m.box(lights,-2.34,2.73,-3.012,.31,.12,.06)
  for(let i=0;i<4;i++){
    m.box(lights,.7,3.989,-1.51-i*1.52,4.41,.096,.21)
    m.box(metal,0,4.404,-1.42-i*1.94,7.51,.34,.167)
  }
  for(let j=0;j<12;j++)m.box(j%2?'#eff0ce':'#e4e1c0',0,4.398,-1.12-j*.663,7.55,.165,.648)
  m.box(ink,0,3.542,-1.06,7.64,1.05,.38)
  m.box(green,0,4.103,-1.07,7.65,.152,.39)
  m.panel(name,.05,3.55,-.853,3.135,.829)
  m.panel(roundel(),-2.38,3.56,-.849,.806,.806)
  m.panel(print(label('A','','#fffef5','#284667',128)),2.487,3.55,-.847,.84,.861)
  // Structural frame behind the portal and service deck.
  for(let i=0;i<8;i++){
    const x=-55+i*15
    if(i>3)m.box('#adae9f',x,4.5,-16,2.21,9.22,3.3)
    if(i>3)m.box('#958f83',x,8.7,-16,3.99,.85,9.8)
    m.box(dark,x,9.81,-16,15,1.51,11.32)
    for(const side of [-1,1]){
      // Clear-span steel lattice over the turning lane on the interchange side.
      if(i<=3) {
        const z=-16+side*4.58
        m.box(ink,x,7.55,z,15,.37,.36)
        for(let j=0;j<6;j++)m.box(steel,x-6.25+j*2.5,8.32,z,3.031,.198,.282,0,0,(j%2?1:-1)*.569)
      }
      m.box(metal,x,10.83,-16+side*5.56,15,.82,.185)
      if(i>=2&&i<6) {
        m.box('#446e7a',x,13.15,-16+side*5.56,15,4.22,.18)
        m.box(green,x,11.22,-16+side*5.7,15,.29,.226)
        for(let k=0;k<7;k++)m.box(white,x-7.5+k*15/7,13.2,-16+side*5.61,.159,4.47,.48)
      }
    }
    if(i>=2&&i<6)m.box('#93bcbf',x,15.77,-16,15,.54,14.5)
  }
  m.finish(group,'Ocean Park · A',ocpA.x,ocpA.z,Math.PI/2)
  const roads=[['海洋公園','Ocean Park'],['香島道','Island Road'],['淺水灣道','Repulse Bay Road'],
    ['赤柱廣場','Stanley Plaza'],['赤柱村道','Stanley Village Rd'],['東頭灣道','Tung Tau Wan Rd'],
    ['赤柱村道','Stanley Village Rd'],['淺水灣道','Repulse Bay Road'],['香島道','Island Road']]
  for(const [i,s] of southStops.entries()){
    const pole=new Module(),p=local(s,1.6,-.56)
    const shared=h3Stops.includes(s)&&h4Stops.includes(s)
    stopPole(pole,0,0,s.x,s,roads[i],shared?'H3  H4':h3Stops.includes(s)?'H3':'H4')
    pole.finish(group,'South · '+s.id,p.x,p.z,s.yaw)
  }
  const bounds=group.children.map(obj=>({obj,box:new T.Box3().setFromObject(obj)}))
  return (p:T.Vector3)=>{
    group.visible=p.x>2200
    if(group.visible)for(const {obj,box} of bounds)obj.visible=box.distanceToPoint(p)<150
  }
}
