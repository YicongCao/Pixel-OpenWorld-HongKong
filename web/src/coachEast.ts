import {local} from './road'
import {type Blocks,beam,canopy} from './coachBlocks'
import {eastViaduct,eastHeight} from './eastLinksLayout'
import {deck,gardens,lots,streets} from './coachRoadside'

function northPortal(b:Blocks){
  const name='Kowloon · Hong Chong Road'
  const m=b.at(name,-180,-532)
  // Extend the original 710 mm concrete upstand with the outer parapet,
  // cap and reflectors, including each grade transition onto Salisbury Rd.
  for(let i=9;i<eastViaduct.length-9;i++){
    const a=eastViaduct[i-1],c=eastViaduct[i]
    const wall=b.at('Kowloon · flyover parapet',a.x,a.z)
    for(const s of [-1,1]){
      const u={...local(a,0,s*2.661),y:eastHeight(a.x,a.z,a.yaw)}
      const v={...local(c,0,s*2.661),y:eastHeight(c.x,c.z,c.yaw)}
      beam(wall,u,v,'#91a0a0',.127,.451,.908)
      beam(wall,u,v,'#e2e0ca',.216,.097,1.157)
      if(i%3===0){
        const p=local(a,0,s*2.562)
        wall.box('#48555b',p.x,u.y+.895,p.z,.168,.638,.139,0,a.yaw)
        wall.box('!#ffbc55',p.x,u.y+1.01,p.z,.182,.087,.145,0,a.yaw)
      }
    }
  }
  // Continuous bearing surfaces meet the older station, podium and raised
  // track. Stop on the landward side of the covered road tunnel.
  m.box('#878776',-223,-.673,-518,502,.96,503)
  m.box('#818477',62,-.671,-397,237,.938,226)
  m.box('#698067',-47,-.694,-656,272,.939,173)
  m.box('#3a7987',197,-1.028,-685,219,.514,251)
  m.box('#478692',291,-1.05,-491,309,.525,91)
  m.box('#a9ada0',99,-.12,-646,.96,1.38,167)
  for(let j=0;j<28;j++){
    m.box('#546568',99.86,-.41,-562.5-j*5.992,.788,1.288,.764)
    const phase=Math.sin(j*2.31)
    m.box('#89acac',129+j*2,-.759,-585-j*1.58,3.4+phase,.017,.277)
  }
  // Visible branches of the interchange. Match openings beside the original
  // through lanes, leaving the northern pedestrian bridge and both stairs.
  streets(b,name,[[-351,-591,.22,72,11.6],[-351,-639,-.277,64,8.2],
    [-236,-650,-.092,117,7.434],[-187,-624,-.52,54,6.27],[-197,-576,-.427,59,7.62],
    [-225,-547,-.616,64,7.52],[-181,-530,-.423,73,6.9],[-72,-498,-.012,88,7.721],
    [-14,-463,-1.255,60,6.27],[21,-443,-1.52,72,6.16]])
  deck(b,name,[[-407,-638,9],[-378,-611,9.21],[-345,-583,9.47],[-312,-562,9.51],
    [-283,-535,9.23],[-262,-507,8.972],[-239,-478,8.31]],9.6)
  deck(b,name,[[-325,-689,9.6],[-306,-656,9.29],[-280,-615,9.049,1],[-252,-581,9],
    [-222,-557,8.926],[-192,-535,8.97]],7.9)
  lots(b,name,[[-312,-568,.22,12],[-284,-576,-.027,9],[-231,-618,-.04,9],
    [-157,-618,-.494,7],[-70,-486,-.21,8],[-20,-440,-1.212,6],[19,-493,-1.49,5]])
  gardens(b,name,[[-329,-618,-.381,44,4],[-265,-619,.039,25,3.27],[-228,-642,-.28,53],
    [-179,-619,-.435,42],[-168,-551,-.47,35],[-186,-523,-.164,37],
    [-72,-502,-.046,51],[-27,-487,-.422,28],[7,-478,-1.416,71,4.766],
    [34,-452,-1.477,14,4.1],[21,-619,1.86,52,3.68]])
  for(const [x,z,a,w,n] of [[-347,-619,-2,29,7],[-314,-539,2.18,24,12],[-346,-553,1.98,26,10],
    [-291,-508,2.24,19,8],[-132,-472,-2.392,22,6],[-9,-493,-2.937,18,6],
    [20,-410,1.915,25,7],[47,-620,.37,26,5],[69,-659,-.75,32,7],[-79,-693,.31,29,12]]){
    b.building(name,{x,z,yaw:a},w,16,n,x< -210?2:3)
  }
  // Layered service-station and bus layover roofs below the station approach.
  for(const [x,z,yaw] of [[-328,-602,.413],[-202,-630,-.432],[-47,-472,-.521]]){
    const p={x,z,yaw}
    for(let j=-3;j<=3;j++){
      const q=local(p,j*3.161,0)
      m.box('#a2aaa0',q.x,2.61,q.z,.284,5.7,.414,0,yaw)
      m.box('#98abb2',q.x,5.291,q.z,3.157,.293,7.117,0,yaw)
      m.box('#386763',q.x,5.098,q.z,.167,.231,7.342,0,yaw)
    }
  }
}

function southPortal(b:Blocks){
  const name='Island · Gloucester Road'
  const m=b.at(name,917,-435)
  m.box('#7f827a',886,-.749,-589,201,.97,173)
  // A crossing viaduct with a clear span above the south portal.
  deck(b,name,[[963,-613,10.4],[935,-579,10.25],[909,-552,9.87],
    [882,-510,9.64],[872,-472,9.74],[862,-438,9.32],[861,-387,9.16]],10.48)
  streets(b,name,[[915,-528,-.878,78,7.3],[929,-477,-.915,63,9.87],
    [897,-410,-.96,43,6.211],[934,-357,-1.47,64,7.111],[918,-295,-.958,66,7.165],
    [895,-229,-1.473,87,8.8],[1010,-175,-1.42,58,7.72],[979,-207,.12,26,5.98]])
  gardens(b,name,[[886,-522,-1.056,34,4],[881,-476,-1.061,48,3.92],[915,-411,-.742,37],
    [958,-348,-1.292,51],[918,-320,-1.1,50],[893,-281,-1.535,54],
    [915,-203,-1.439,51],[974,-158,-1.525,42],[987,-88,-1.413,42]])
  lots(b,name,[[873,-587,-.337,8],[908,-505,-.712,9],[908,-389,-.851,7],
    [943,-309,-1.367,11],[917,-262,-.035,13],[935,-176,-1.66,9]])
  for(let i=0;i<15;i++){
    const a=i*.217
    canopy(m,{x:923+6.144*Math.cos(a),z:-427+13.14*Math.sin(a),y:-.242},3.41+i%4,i,i%3===0)
  }
}
export function coachEast(b:Blocks){
  northPortal(b)
  southPortal(b)
}
