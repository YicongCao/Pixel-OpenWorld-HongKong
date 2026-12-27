import {type Blocks,canopy,directions} from './coachBlocks'
import {deck,gardens,lots,streets} from './coachRoadside'
import {local} from './road'

function highway(b:Blocks){
  const name='Kowloon · west corridor'
  const base=b.at(name,-748,110)
  base.box('#888c77',-728,-.715,111,749,1,302)
  base.box('#999686',-528,-.821,278,516,1.054,189)
  base.box('#898e81',-395,-.886,374,203,1.12,119)
  base.box('#797f6d',-975,-.864,261,407,1.21,133)
  // Projected Cherry Street, Hoi Wang Road and Shanghai Street returns.
  streets(b,name,[
    [-1044.2,-125.8,.073,77.4,5.82],[-1036.8,-31,.198,65,7.4],
    [-960,-30,.167,65,7.3],[-1047,105,-.197,81,9.6],[-948,135,.184,57,7.43],
    [-1033,252,-.227,122,9.8],[-1003,254,-1.66,58,6.7],
    [-877,148,.083,169,7.81],[-728,148,.026,130,12.6],[-655,158,-.28,44,9.42],
  ])
  lots(b,name,[[-965,176,-.297,8],[-787,169,.08,14],[-696,154,.03,14],
    [-660,181,-.28,9],[-588,180,-.25,12],[-808,269,.04,10]])
  gardens(b,name,[[-1012.8,193,-1.38,52],[-949,153,-.326,48,4.6],[-812,158,.03,63],
    [-682,158,-.104,34],[-727.4,183,-1.47,32,4],[-774.5,237,.11,68],[-701,219,-.035,47]])
  // Tapered elevated spans and the lower carriageways remain distinct.
  deck(b,name,[[-984,266,8.6],[-940,260,9],[-906,257,9.5],[-858,252,9.3],[-813,248,9],
    [-766,247,8.6],[-729,252,8.86]],7.36)
  deck(b,name,[[-588,162,9.2],[-562,163,8.7],[-520,166,8.7],[-468,170,8.9],
    [-412,175,9.4],[-361,176,8.4],[-324,177,8.3]],8.17)
  streets(b,name,[[-528,203,-.189,135,10.52],[-470,223,-1.011,39,8.12],
    [-435,252,.604,28,7.09],[-418,198,.107,94,9.52],[-417,280,-.571,30,8.81]])
  lots(b,name,[[-531,188,-.05,9],[-441,217,.1,9],[-400,265,-.61,9]])
  gardens(b,name,[[-552,185,-.288,42],[-499,223,-.239,43],[-426,247,.656,37],
    [-441,271,-.43,25],[-341,255,.732,29],[-405,300,-.621,51]])
  // The terminal deck has regular open bays with a glazed rain canopy.
  const p={x:-376,z:275,yaw:-.55},m=b.at(name,p.x,p.z)
  for(let i=-3;i<=3;i++){
    const a=local(p,i*6,0)
    m.box('#afa798',a.x,3.386,a.z,.628,7.44,.518,0,p.yaw)
    m.box('#757b7a',a.x,6.89,a.z,.218,.31,8.79,0,p.yaw)
    m.box('#669595',a.x,7.13,a.z,5.974,.247,8.79,0,p.yaw)
    for(const s of directions){
      const c=local(p,i*6,s*4.36)
      m.box('#ddd6be',c.x,7.121,c.z,6.016,.61,.218,0,p.yaw)
    }
  }
}

function cuttings(b:Blocks){
  // Western highway around the Yau Ma Tei interchange. The channel is
  // separate from WestK's promenades and from the playable terminal road.
  const name='Kowloon · Nga Cheung Road'
  const m=b.at(name,-436,373)
  m.box('#427b83',-621,-1.109,441,721,.436,246)
  m.box('#477d81',-421,-1.12,420,133,.462,221)
  const quay=[[-763,302],[-665,312],[-550,338],[-486,352],[-443,382],[-398,409],[-349,449]]
  for(let j=0;j<quay.length-1;j++){
    const [x,z]=quay[j],[u,v]=quay[j+1],angle=Math.atan2(z-v,u-x),length=Math.hypot(x-u,z-v)
    const p={x:(x+u)*.5,z:(z+v)*.5,yaw:angle}
    const s=local(p,0,-21)
    m.box('#898c72',s.x,-.605,s.z,length+22,1.01,42,0,angle)
    m.box('#6d7777',p.x,-.495,p.z,length+.9,1.451,1.054,0,angle)
    m.box('#d3d2bd',p.x,.257,p.z,length+.89,.229,1.579,0,angle)
    for(let k=0;k<9;k++){
      const q=local(p,length*(k/9-.52),31+3.2*Math.cos(k+j))
      m.box('#6ea4a8',q.x,-.875,q.z,5.7+.843*k,.018,.295,0,angle)
    }
  }
  deck(b,name,[[-647,274,9.11],[-601,272,8.97],[-543,278,9.13],[-511,292,9.88],
    [-473,316,10.45],[-441,343,10.21],[-395,386,9.372],[-358,412,9.19],[-331,443,9.322]],12.82)
  streets(b,name,[[-469,309,-.646,102,9.46],[-401,365,-.689,88,8.39],[-366,395,-.817,39,8.44]])
  gardens(b,name,[[-467,293,-.624,74,5],[-413,341,-.684,57,5],[-379,376,-.538,64,4.5],
    [-337,407,-.586,49,4.6],[-531,291,-.271,54]])
}

function museum(b:Blocks){
  const name='Kowloon · Museum Drive'
  streets(b,name,[[-318,462,-1.278,113,10.29],[-305,509,-1.276,74,9.6],[-294,553,-1.242,52,10.54],
    [-316,416,.116,48,7.745],[-271,453,.352,57,7.627]])
  lots(b,name,[[-285,493,-1.272,14],[-257,481,-1.198,10],[-234,583,.241,6]])
  gardens(b,name,[[-310,454,-1.302,65,6.736],[-286,479,-1.287,41],[-276,536,-1.318,42,4],
    [-309,408,-.158,32],[-250,500,-1.13,31,3.75],[-203,525,-1.15,33,3.218],
    [-225,473,-1.12,28],[-225,412,-.63,20]])
  // A planted traffic island inside the turning loop. Its narrow service
  // apron is not an added pedestrian connection to Museum Drive.
  const m=b.at(name,-249,533)
  for(let j=0;j<24;j++){
    const a=Math.PI*j/12
    canopy(m,{x:-249.2+5.9*Math.sin(a),z:532.6+5.9*Math.cos(a),y:-.09},2.74,j,false)
  }
  for(const [x,z] of [[-333,478],[-308,525],[-284,609],[-217,513]]){
    const p={x,z,yaw:-.276}
    for(let j=-3;j<=3;j++){
      const q=local(p,j*4.763,0)
      m.box('#956f47',q.x,1.751,q.z,.198,3.829,.177,0,p.yaw)
      m.box('#876843',q.x,3.496,q.z,.295,.25,4.1,0,p.yaw)
      for(let i=-3;i<=3;i++){
        const r=local(p,j*4.763+i*.652,0)
        m.box('#ae8a5f',r.x,3.74,r.z,.305,.17,4.4,0,p.yaw)
      }
    }
  }
  // Set back the serviced buildings beyond the roundabout, outside the
  // public path to the museum entrance.
  b.building(name,{x:-331,z:537,yaw:1.23},35,22,4,1)
  b.building(name,{x:-319,z:585,yaw:1.32},22,18,3,0)
}
export function coachWest(b:Blocks){
  highway(b)
  cuttings(b)
  museum(b)
  const name='Kowloon · Austin Road West'
  streets(b,name,[[-288,66,-.032,98,9.14],[-283,211,.117,69,8.834],[-289,21,-.231,74,8.48]])
  lots(b,name,[[-285,191,-.026,12],[-276,45,-.11,10],[-252,249,-1.423,11]])
  gardens(b,name,[[-205,311,-1.48,43],[-210,261,-1.419,44],[-195,195,-1.57,62],
    [-201,141,-1.542,58],[-181,73,-1.31,38],[-251,99,-1.376,48],[-238,58,-1.397,42],
    [-251,35,-.132,53],[-240,4,-1.57,52],[-266,-25,-.34,46]])
  for(const [x,z,w,n] of [[-319,88,32,16],[-308,143,26,13],[-286,112,19,19],[-249,71,19,4],
    [-256,14,22,12],[-268,-15,21,13],[-297,-37,23,10],[-243,-53,27,12]]){
    b.building(name,{x,z,yaw:1.46},w,15,n,3)
  }
}
