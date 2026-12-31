import { Module } from './art'
import { gap,local } from './road'
import { tstFoot,tstLanding } from './starTstLayout'
import { bar,brass,cream,emblem,green,grille,half,ink,iron,pine,putty,sides,sign,
  steel,wood,yellow,type AddPart,type Surface } from './starTstParts'

const pi=Math.PI

// The public ground floor fronts the old east-west pedestrian lane at z=46.
// Preserve its passenger outlet at (266,51). From the plaza Central is to
// the north, Wan Chai to the south, opposite the old scenic model.
export function headhouse(add:AddPart,light:Surface,windows:Surface,spill:Surface){
  const face=new Module(),inside=new Module(),slab=new Module(),pools=new Module()
  for(const x of [246.46,250.26,253.05,258.13,262.02,269.48,274,278.5,283.53]){
    inside.box(putty,x,2.595,50.63,.417,4.77,.5)
    inside.box(pine,x,.806,50.63,.467,1.172,.55)
    inside.box(cream,x,4.77,50.63,.683,.39,.892)
    inside.box(iron,x,.31,50.63,.54,.17,.565)
  }
  inside.box(putty,265,4.938,51.181,38.28,.371,5.1)
  inside.box(cream,265,4.871,49.012,38.35,.371,.526)
  inside.box(green,265,4.744,48.771,38.38,.115,.12)
  for(let j=0;j<12;j++){
    const x=247.66+j*3.101
    inside.box(green,x,4.696,51.42,.098,.11,4.383)
    inside.box(light,x+1.15,4.676,50.93,1.62,.051,.214)
    pools.panel(spill,x+1.15,.245,49.76,5.06,8.5,-pi/2)
    inside.panel(spill,x+1.15,4.667,50.93,3.15,2.39,pi/2)
    inside.box('#bbbeb3',x,4.021,49.337,.266,.179,.233)
  }
  // Approach signs are separate enamel panels so the destination remains
  // legible when the roof above the stair is hidden.
  sign(inside,'往中環（上層）','TO CENTRAL    UPPER DECK',255.58,3.604,50.11,4.437,1.021,pi)
  sign(inside,'往灣仔','TO WAN CHAI',272.01,3.604,50.11,3.557,1.021,pi)
  sign(inside,'出口','EXIT',265.84,3.442,50.33,2.282,.853,pi,pine)
  for(const x of [254.06,257.13,265.09,266.58,270.63,273.41])
    inside.pipe(iron,x,4.242,50.144,.037,1.016)
  for(const x of [250.61,260.71,268.79,276.7,281.72]){
    inside.pipe(steel,x,.568,49.783,.12,.708)
    inside.pipe(brass,x,.827,49.783,.128,.073)
  }
  add(inside,'forecourt canopy')
  add(pools,'forecourt lighting',false,true)
  face.box(cream,265,7.242,52.02,38.21,4.423,.432)
  for(let k=0;k<9;k++){
    const x=248.32+k*4.172
    grille(face,x,7.332,51.751,3.784,2.426,5)
    for(let i=-2;i<=2;i++){
      if((k*5+i+2)%7===0)continue
      const u=x+i*.7568
      face.box(windows,u,7.583,51.716,.664,1.046,.014)
      face.box(windows,u,8.348,51.716,.664,.268,.014)
      if((i+k)%3===0)face.box(pine,u+.105,7.298,51.70,.36,.49,.017)
    }
    face.box(putty,x,6.023,51.674,3.952,.221,.389)
  }
  for(const [h,w] of [[5.191,.13],[5.54,.119],[9.477,.16]]){
    face.box(green,265,h,51.61,38.284,w,.272)
    face.box(cream,265,h-.157,51.73,38.302,.119,.327)
  }
  face.box(cream,265.61,7.641,51.388,11.435,3.457,.511)
  face.box(green,265.61,9.282,51.075,11.519,.137,.157)
  const star=emblem()
  face.panel(star,269.884,7.591,51.083,2.33,2.33,0,pi)
  sign(face,'天  星  小  輪','STAR FERRY',264.245,7.515,51.082,7.769,1.973,pi,cream,pine)
  add(face,'plaza windows')
  // Leave a clear slot for the flight of stairs at the northern end.
  slab.box(cream,269.655,9.542,65.56,29.24,.444,28.255)
  slab.box(cream,250.43,9.542,55.34,9.266,.444,7.818)
  slab.box(cream,252.13,9.542,69.41,5.957,.444,20.576)
  for(let j=0;j<5;j++){
    const x=255.8+j*4.293
    slab.pipe(steel,x,12.275,52.37,.081,5.312)
    slab.pipe(putty,x,9.831,52.37,.283,.51)
    slab.pipe(brass,x,14.998,52.37,.123,.147)
    for(const d of sides)bar(slab,iron,[x,11.82,52.37],[x+d*1.472,9.755,52.37],.017)
  }
  for(const x of [254.77,272.7,279.06]){
    slab.box(putty,x,10.247,65.475,5.418,1.365,8.412)
    slab.box(cream,x,10.92,65.475,5.825,.161,8.764)
    for(let j=0;j<6;j++)slab.box(iron,x,9.99+j*.133,61.238,4.8,.06,.14)
  }
  for(const z of [55.45,58.43])for(let i=0;i<9;i++)
    slab.box(light,248.8+i*3.924,9.284,z,1.982,.068,.186)
  add(slab,'plaza roof')

  const wing=new Module()
  wing.box(putty,276.29,4.73,68.88,15.38,9.114,21.942)
  wing.box(putty,258.737,4.73,71.32,18.971,9.114,17.06)
  for(const h of [2.614,7.446]){
    grille(wing,284.048,h,68.995,20.979,2.693,24,true)
    grille(wing,266.692,h,79.923,33.924,2.753,38)
    grille(wing,276.18,h,57.795,14.84,2.675,16)
    grille(wing,258.51,h,62.71,17.9,2.675,20)
  }
  for(const h of [1.04,4.822,9.314]){
    wing.box(cream,284.041,h,68.709,.69,.353,22.436)
    wing.box(pine,284.38,h-.135,68.709,.124,.119,22.462)
    wing.box(cream,266.701,h,79.996,35.029,.368,.691)
    wing.box(pine,266.701,h-.135,80.341,35.09,.121,.143)
  }
  for(let j=0;j<8;j++){
    const z=58.475+j*2.912
    wing.box(cream,284.12,4.757,z,.328,9.091,.238)
    wing.box(green,284.143,.889,z,.357,1.293,.285)
  }
  sign(wing,'天 星 小 輪','STAR FERRY',284.574,4.966,69,7.279,1.42,half,pine)
  sign(wing,'天 星 小 輪','STAR FERRY',273.441,4.966,80.433,7.279,1.42,0,pine)
  add(wing,'Wan Chai wing')

  const lobby=new Module()
  // Tiled dado, cork notice case and ticket machines inside the concourse.
  for(const x of [246.823,248.502,250.181,259.531,261.21,264.28,266.018]){
    const z=x<253?52.543:55.924
    lobby.box(putty,x,2.502,z,1.648,4.56,.483)
    lobby.box(pine,x,.973,z-.262,1.648,1.503,.092)
    lobby.box(wood,x,2.76,z-.286,1.507,1.652,.081)
    for(let j=0;j<3;j++){
      const u=x-.446+j*.446
      lobby.box(j===1?'#b7d8d4':cream,u,2.778,z-.336,.392,1.377,.034)
      for(let n=0;n<7;n++)lobby.box(n===0?green:steel,u,3.348-n*.132,z-.358,.31,.039,.019)
    }
  }
  for(const x of [260.076,261.314,262.552]){
    lobby.box(steel,x,1.271,54.966,1.051,2.105,.606)
    lobby.box(pine,x,1.405,54.646,.937,1.505,.057)
    lobby.box(ink,x,1.736,54.588,.716,.502,.109)
    lobby.box('!#94b9ae',x,1.761,54.522,.58,.327,.026)
    lobby.box(ink,x,1.083,54.53,.582,.204,.108)
    lobby.box(yellow,x,1.354,54.55,.242,.078,.067)
  }
  add(lobby,'entry concourse',true)
}

export function stairway(add:AddPart){
  const run=gap(tstFoot,tstLanding),rise=tstLanding.y-tstFoot.y
  const base={...tstFoot,yaw:Math.atan2(tstFoot.z-tstLanding.z,tstLanding.x-tstFoot.x)}
  const tread=new Module(),count=28
  for(let j=0;j<count;j++){
    const top=(j+.5)*rise/count+.22
    const p=local(base,(j+.5)*run/count,0)
    tread.box(j%3?'#47675a':'#546e60',p.x,.5*(top+.22),p.z,run/count,top-.22,3.689,0,base.yaw)
    const lip=local(base,(j+.09)*run/count,0)
    tread.box(yellow,lip.x,top+.007,lip.z,.055,.015,3.667,0,base.yaw)
  }
  for(const s of sides){
    const rail=new Module()
    for(let j=0;j<count;j++){
      const top=(j+.5)*rise/count+.22
      const wall=local(base,(j+.5)*run/count,s*1.889)
      rail.box(pine,wall.x,(top+1.129)/2,wall.z,run/count+.005,top+.683,.116,0,base.yaw)
    }
    const a=local(base,0,1.886*s),b=local(base,run,1.886*s)
    bar(rail,brass,[a.x,1.289,a.z],[b.x,6.289,b.z],.093)
    bar(rail,green,[a.x,1.113,a.z],[b.x,6.113,b.z],.148)
    add(rail,'stair handrail '+s)
  }
  const head=local(base,run+1.271,-.081)
  tread.box(putty,head.x,5.091,head.z,2.56,.251,4.127,0,base.yaw)
  add(tread,'flight to Central',false,true)
}

// Extended ventilated gallery. End before the hull corridor. Only the outer
// supports descend into the water, outside the older walkway on the quay.
export function approach(add:AddPart,light:Surface,spill:Surface){
  const slab=new Module(),piles=new Module()
  slab.box('#b8b8a7',246.75,5.025,78.126,5.15,.39,37.702)
  for(let j=0;j<61;j++)slab.box('#a2a191',246.75,5.222,59.5+j*.613,5.112,.006,.019)
  for(let j=0;j<8;j++)slab.box('#aaa690',244.446+j*.641,5.222,78.123,.016,.006,37.521)
  for(const x of [245.64,245.8,245.96])slab.box('#b89959',x,5.227,77.82,.059,.009,36.886)
  for(let j=0;j<8;j++){
    const z=61.18+j*4.636
    piles.box(putty,246.75,4.729,z,5.12,.478,.412)
    for(const x of [244.573,248.92]){
      if(x<246&&z<70)continue
      piles.box(z>84?iron:putty,x,1.803,z,.451,5.372,.545)
      piles.box(pine,x,1.077,z,.53,1.91,.606)
      piles.box(putty,x,4.362,z,.878,.308,.943)
    }
  }
  add(piles,'gallery columns')
  for(let i=0;i<12;i++)
    slab.panel(spill,246.76,5.239,61.8+i*3.04,5.1,5.95,-pi/2)
  add(slab,'gallery tiles')
  const roof=new Module(),directions=new Module()
  roof.box(cream,246.75,9.526,78.02,5.803,.385,37.88)
  for(let i=0;i<12;i++){
    const z=60.822+i*3.113
    roof.box(putty,246.75,9.141,z,5.211,.519,.228)
    roof.box(light,246.937,8.983,z+1.064,.217,.071,1.672)
  }
  for(const z of [64.3,76.738,89.156]){
    for(const d of sides)directions.pipe(steel,246.75+d*1.27,8.838,z,.039,1.148)
    sign(directions,'往中環（上層）','TO CENTRAL   UPPER DECK',246.75,8.023,z,3.236,.768,pi)
    sign(directions,'出口','EXIT',246.75,8.023,z+.092,3.236,.768,0,pine)
  }
  add(roof,'gallery roof')
  add(directions,'gallery signs',true)
  for(const d of sides){
    const m=new Module(),x=246.75+d*2.492
    m.box(green,x,5.886,77.623,.152,1.352,36.651)
    m.box(cream,x,8.961,77.623,.152,.751,36.651)
    for(let j=0;j<13;j++){
      const z=59.544+j*3.021
      m.box(cream,x,7.194,z,.282,4.158,.254)
      m.box(pine,x,5.86,z,.302,1.275,.276)
      if(j<12)for(const f of [.25,.5,.75])m.box(pine,x,7.524,z+3.021*f,.071,2.224,.042)
    }
    for(let j=0;j<12;j++){
      const z=61.054+j*3.021
      m.box(light,x-d*.115,8.756,z,.135,.093,1.714)
      m.panel(spill,x-d*.157,8.737,z,2.831,1.47,0,-d*half)
      if(j%3===1)sign(m,'出口','EXIT',x-d*.134,7.555,z,1.32,.536,-d*half,pine)
    }
    for(const height of [6.458,8.18,8.588])m.box(pine,x,height,77.623,.111,.078,36.65)
    add(m,'gallery windows '+d)
  }
}
