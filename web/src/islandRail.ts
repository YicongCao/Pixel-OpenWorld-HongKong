import * as T from 'three'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'
import { admA, cabC, cenA, wacA5 } from './islandRailLayout'
import { roundel } from './railModels'
import { stations } from './railRoutes'

const ink='#21333e', trim='#babdb9', dark='#2b3339', lit='!#fff4d2'
const sides=[-1,1], pi=Math.PI
const letter=(s:string)=>print(label(s,'','#f6f3e9','#1c293b',160))
function granite() {
  const rng=seeded(1980)
  const map=paint(128,128,c=>{
    c.fillStyle='#594d43';c.fillRect(0,0,128,128)
    for(let i=0;i<8800;i++){
      c.fillStyle=['#83735f','#47413d','#382f2a','#706057'][Math.floor(4*rng())]
      c.fillRect(rng()*128,rng()*128,2,2)
    }
  })
  return new T.MeshLambertMaterial({map:repeated(map,2,2)})
}

// Each entrance is an independent scene cut at the top landing. Detail behind
// the trigger shows the first steps and handrails leading to the rail scene.
export function islandEntrances(scene:T.Object3D, art:Art) {
  const logo=roundel(),stone=granite()
  const floor=new T.MeshLambertMaterial({map:repeated(art.mosaic,4,3),color:'#c1b8ad'})
  for(const [id,p,exit] of [['CEN',cenA,'A'],['ADM',admA,'A'],['WAC',wacA5,'A5'],['CAB',cabC,'C']] as const) {
    const m=new Module()
    const cab=id==='CAB', adm=id==='ADM', bridge=id==='WAC', cen=id==='CEN'
    const wall=adm?stone:cab?'#e3e5ed':bridge?'#b2afa8':'#b9baba'
    const width=cab?4.46:adm?6.78:5.16
    const rise=cab?.54:0, h=3.85+rise
    const name=print(label(stations[id].name+'站',stations[id].en+' Station','#fffde6','#152734',448))
    m.box(floor,0,-.143,-1.08,7.396,.286,.66)
    m.box('#494549',0,-.116,-4.896,7.379,.316,7.135)
    m.box('#494549',0,.071,-2.539,width,.061,2.429)
    m.box('#4b4c54',0,.144,-5.536,width,.079,4.336)
    m.box(dark,0,1.778,-8.357,7.4,3.548,.22)
    m.box('#82736b',0,h/2,-8.162,width,h,.145)
    m.box('#443737',0,.571,-8.046,width,1.143,.141)
    m.box('#af3235',0,1.111,-7.937,width,.111,.137)
    m.panel(name,0,2.113,-8.071,2.381,.66)
    for(let i=0;i<5;i++) {
      const z=-1.28-i*1.494
      m.box(cen?'#505057':adm?'#d4c6ad':'#bdc0b9',0,h,z,7.369,.171,1.472)
      for(const s of sides) {
        if(adm||cen) m.pipe(lit,s*1.65,h-.103,z,.178,.039)
        else m.box(lit,bridge?s*1.655:s*.766,h-.136,z,bridge?.133:1.339,.094,bridge?1.289:.111)
        if(i===0) continue
        const x=s*(width/2+.12)
        if(!bridge) for(let j=0;j<5;j++) m.box(wall,x,h*(j+.5)/5,z,.231,h/5-.017,1.472)
        else {
          m.box(wall,x,.481,z,.2,.96,1.482)
          m.box(trim,x,1.094,z,.11,.063,1.494)
        }
      }
    }
    for(const s of sides) {
      const x=s*(1.846+width/4)
      if(!adm) for(let i=0;i<6;i++)
        m.box(wall,x,h*(i+.5)/6,-1.256,3.679-width/2,h/6-.014,.493)
      m.box(trim,s*(width/2-.138),rise+.911,-3.73,.066,.062,4.641)
      for(let i=0;i<4;i++)m.box(trim,s*(width/2-.081),rise+.801,-1.84-i*1.152,.13,.242,.052)
    }
    m.box(ink,0,h-.421,-1.248,width+.092,.763,1.68)
    m.panel(logo,-1.166,h-.417,-.392,.511,.511)
    m.panel(name,.312,h-.417,-.392,2.266,.639)
    m.panel(letter(exit),width/2-.365,h-.416,-.39,.492,.503)
    // Ribbed tactile strip, stainless comb plates and directional escalators.
    for(let i=-16;i<=16;i++) m.box('#dbc163',i*.13,.014,-.875,.104,.027,.201)
    const ledge=cab?2.777:1.59
    m.box('#9b998f',0,rise+.003,-ledge-.673,width,.178,1.386)
    if(cab) for(let i=0;i<4;i++){
      m.box('#959296',0,.063+i*.135,-1.266-.382*i,width,.135,.393)
      m.box('#dac88f',0,.133+i*.135,-1.114-.382*i,width,.013,.059)
    }
    const flights=bridge?3:2
    for(let i=0;i<flights;i++){
      const u=width/flights,x=u*(i+.5)-width/2, moving=bridge||!cab&&i===1
      for(let j=0;j<10;j++){
        const y=rise+.309-j*.062, z=-ledge-1.466-j*.233
        m.box(moving?'#50565b':'#aa9b89',x,y,z,u-.166,.126,.237)
        if(j%3===0)m.box('#c7a352',x,y+.071,z+.107,u-.201,.01,.018)
      }
      if(!moving)continue
      for(const s of sides) {
        const v=x+(u*.5-.09)*s
        m.box(trim,v,rise+.106,-ledge-2.611,.153,.855,3.622,-.264)
        m.box(dark,v,rise+.613,-ledge-2.594,.122,.107,3.657,-.264)
        m.pipe(trim,v,rise+.526,-ledge-.861,.542,.136,0,pi/2)
        m.pipe(dark,v,rise+.541,-ledge-.831,.561,.111,0,pi/2)
        m.box(i===0?'!#ec5955':'!#79d5ae',v,rise+.537,-ledge-.531,.109,.048,.061)
      }
    }
    if(adm) {
      const vertical=paint(156,466,c=>{
        c.fillStyle='#fff1d9';c.textAlign='center'
        c.font='bold 106px "PingFang HK",sans-serif'
        for(const [i,letter] of [...'金鐘站'].entries()) c.fillText(letter,78,114+117*i)
        c.font='bold 29px sans-serif';c.fillText('Admiralty',78,398,148);c.fillText('Station',78,436)
      })
      m.box(stone,0,1.891,-2.269,.853,3.79,.681)
      m.panel(print(vertical),0,2.062,-1.915,.617,1.622)
      m.panel(letter('A'),0,.91,-1.915,.53,.483)
      for(const s of sides)m.box(stone,s*3.42,.805,-2.695,.498,1.621,3.625)
    } else if(cab || cen) {
      const x=(cab?1:-1)*(width*.5+.37)
      m.box(trim,x,3.161,-.575,.106,.941,.942)
      for(const s of sides)m.panel(logo,x+s*.066,3.16,-.575,.756,.756,0,s*pi/2)
    } else {
      m.box(ink,2.91,2.831,-.811,1.39,.417,.22)
      m.panel(print(label('↗  升降機','Lift','#fadd66','#193146',312)),2.91,2.837,-.69,1.21,.373)
      m.panel(letter('A5'),-2.961,1.593,-.987,.613,.574)
    }
    m.finish(scene,'MTR · '+id+'-'+exit,p.x,p.z,-pi/2).position.y='y' in p?p.y:.22
  }
}
