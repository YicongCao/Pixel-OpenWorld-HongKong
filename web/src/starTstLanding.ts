import * as T from 'three'
import { Module,label,print } from './art'
import { clamp,gap } from './road'
import { tstDoor,tstHinge,tstUpper } from './starTstLayout'
import { bar,brick,cream,fan,green,grille,half,ink,iron,lifering,pine,putty,seat,sides,
  sign,steel,wood,yellow,type AddPart,type Surface } from './starTstParts'

const deck=tstDoor.y,high=tstUpper,angle=Math.PI
const beacon=new T.SphereGeometry(.5,10,6)
const tire=new T.TorusGeometry(.361,.122,8,17)
const nose=new T.CylinderGeometry(1,1,1,24,1,false,0,Math.PI)

// The open end is on piles. Only the entrance from the pedestrian gallery
// penetrates the waterfront end of the upper floor.
export function landing(add:AddPart,light:Surface){
  const lower=new Module(),floor=new Module(),roof=new Module()
  lower.box('#596663',-4.7,.213,12.309,38.5,.866,10.31)
  lower.add(nose,'#596663',14.55,.213,12.309,4.267,.866,5.154)
  lower.box(pine,-4.7,1.414,12.36,38.42,1.556,9.947)
  for(let j=0;j<21;j++){
    const x=-23.236+j*1.851
    for(const v of [7.248,17.344]) {
      lower.pipe('#343e3e',x,-.191,v,.58,1.992)
      lower.pipe(iron,x,.459,v,.697,.18)
      lower.box(cream,x,2.65,v,.436,4.06,.423)
      lower.box('#56544c',x,1.252,v,.159,2.296,.442)
      if(v===7.248&&j%2)lower.add(tire,ink,x,1.043,v-.346,1,1,1)
    }
    lower.pipe(iron,x,.022,12.16,.55,2.07)
  }
  grille(lower,-4.7,3.43,17.323,38.23,1.73,39)
  for(const [x,w] of [[-16.134,15.5],[11.478,6.039]])grille(lower,x,3.431,7.266,w,1.934,Math.ceil(w))
  lower.box(iron,0,2.336,11.642,16.58,.384,8.721)
  lower.box('#3c4c4d',0,3.89,11.471,16.63,1.832,.211)
  lower.box(wood,-4.7,.804,7.06,38.3,.289,.29)
  add(lower,'fenders and piles',false,true)

  const plate=(x:number,w:number,z:number,d:number)=>{
    floor.box(putty,x,5.002,z,w,.412,d)
    floor.box('#b5b4a7',x,5.212,z,w-.015,.016,d-.016)
  }
  plate(-4.7,38.5,14.435,5.986)
  plate(-16.214,15.468,9.292,4.3)
  plate(11.515,6.07,9.292,4.3)
  floor.add(nose,putty,14.55,5.009,12.28,4.267,.422,5.154)
  for(let i=0;i<77;i++){
    const x=-23.81+.501*i
    floor.box('#969785',x,5.223,14.441,.012,.006,5.95)
  }
  for(const z of [11.946,12.956,13.963,14.977,15.992,16.992])floor.box('#979989',-4.67,5.222,z,38.33,.006,.012)
  for(const z of [14.099,14.244,14.389])floor.box('#ae9461',-4.672,5.226,z,36.25,.011,.053)
  for(const u of [-13.246,-11.008]){
    floor.box('#cfb057',u,5.23,14.36,.417,.019,5.392)
    for(let j=0;j<29;j++)floor.box('#8a7049',u,5.246,11.9+j*.171,.302,.018,.047)
  }
  floor.box(yellow,0,5.228,15.181,25.631,.015,.113)
  // The landing, support columns and transverse deck stay in the scene.
  // Their group bounds span the opening between the two inclined walks.
  add(floor,'concourse',false,true)
  roof.box(cream,-4.7,9.354,12.335,38.5,.38,10.732)
  roof.add(nose,cream,14.55,9.354,12.335,4.446,.38,5.366)
  roof.box('#b8c5bd',-4.7,9.571,12.335,38.22,.118,10.491)
  for(const v of [7.084,17.583]){
    for(const y of [9.162,9.532])roof.box(green,-4.7,y,v,38.5,.113,.354)
    roof.pipe(steel,13.416,11.195,v,.066,3.284)
  }
  for(let j=0;j<10;j++){
    const x=-21.828+j*3.722
    roof.box(putty,x,9.063,12.431,.227,.421,10.366)
    for(const z of [9.515,13.402])roof.box(light,x+1.56,9.043,z,1.748,.082,.24)
    roof.box(putty,x,9.894,16.314,.881,.607,.844)
    roof.box('#6a7777',x,10.181,16.314,.963,.102,.953)
  }
  for(const u of [-18.92,11.843]){
    roof.box(cream,u,10.762,11.947,4.856,2.489,6.644)
    roof.box(putty,u,12.034,11.947,5.12,.178,6.863)
    for(let j=0;j<6;j++)roof.box(iron,u,10.768+.164*j,8.597,3.59,.074,.118)
  }
  add(roof,'round jetty roof')
  const far=new Module()
  for(let i=0;i<14;i++){
    const f=angle*i/14,g=angle*(i+1)/14
    const edge=(t:number)=>[14.52+4.125*Math.sin(t),12.305+5.1*Math.cos(t)]
    const [x,z]=edge(f),[dx,dz]=edge(g)
    far.pipe(cream,x,4.772,z,.241,8.853)
    far.box(iron,x,.102,z,.45,2.018,.459)
    for(const y of [1.46,5.784])bar(far,cream,[x,y,z],[dx,y,dz],.238,1.434)
    for(const y of [3.369,7.535]){
      bar(far,'#406059',[x,y,z],[dx,y,dz],.103,2.397)
      bar(far,green,[x,y+.533,z],[dx,y+.533,dz],.131,.111)
      bar(far,cream,[x,y+1.153,z],[dx,y+1.153,dz],.179,.472)
    }
    for(const y of [5.052,9.131])bar(far,pine,[x,y,z],[dx,y,dz],.258,.214)
  }
  add(far,'rounded end')
  const rear=new Module()
  rear.box(cream,-23.901,7.025,12.212,.159,4.196,10.189)
  grille(rear,-23.803,7.596,12.234,9.802,2.043,11,true)
  add(rear,'gallery end')
  for(const [v,start,length] of [[17.38,-23.9,38.45],[7.243,-17.21,31.78]]){
    const wall=new Module(),n=Math.ceil(length/2.06)
    if(v>8){
      wall.box(pine,start+length/2,5.861,v,length,1.288,.166)
      wall.box(cream,start+length/2,8.967,v,length,.707,.198)
      for(let i=0;i<=n;i++){
        const x=start+i*length/n
        wall.box(cream,x,7.141,v,.155,4.134,.334)
        wall.box(green,x,5.867,v,.189,1.332,.379)
        if(i<n)wall.box(green,x+.5*length/n,7.577,v,.052,2.217,.139)
      }
      for(const y of [6.491,8.109,8.599])wall.box(pine,start+length/2,y,v,length,.074,.119)
    }else{
      // Leave the upper door and the descending ramps open over the water.
      for(const d of sides){
        const w=d<0?8.812:5.913,x=d*(8.48+w/2)
        wall.box(pine,x,5.86,v,w,1.283,.171)
        grille(wall,x,7.582,v,w,2.206,Math.floor(w))
        wall.box(cream,x,8.932,v,w,.815,.184)
      }
      for(const x of [-15.8,-9.28,9.28,14.419])wall.box(cream,x,7.045,v,.289,4.189,.413)
      wall.box(cream,-1.401,9.043,v,31.606,.479,.528)
      sign(wall,'天 星 小 輪','STAR FERRY',0,8.762,6.881,9.591,1.472,angle,pine)
    }
    add(wall,'windows '+v)
  }
}

export function paidArea(add:AddPart){
  const ticket=new Module(),waiting=new Module(),blade=new Module()
  for(const v of [12.658,14.304,15.951]){
    const reader=new Module()
    reader.box(steel,-12.13,5.814,v,1.109,1.197,.414)
    reader.box(iron,-12.13,6.371,v,1.057,.182,.441)
    reader.box('#363d37',-12.571,6.007,v,.235,.458,.303)
    reader.box('!#58f187',-12.696,6.085,v,.033,.145,.136)
    reader.box(yellow,-12.226,6.491,v,.253,.043,.29)
    reader.box(ink,-12.226,6.531,v,.158,.028,.207)
    reader.pipe(steel,-11.791,6.552,v,.06,.573)
    reader.box(iron,-11.791,6.826,v,.17,.307,.38)
    reader.box('!#9cd3cb',-11.884,6.826,v,.019,.195,.296)
    add(reader,'turnstile '+v)
  }
  ticket.box('#93968e',-12.213,5.864,16.941,2.084,1.356,.701)
  ticket.box('#364843',-12.213,7.237,16.941,2.053,1.478,.687)
  ticket.box(cream,-12.213,7.982,16.941,2.107,.16,.721)
  for(const x of [-13.192,-12.229,-11.239])ticket.pipe(steel,x,7.208,16.579,.054,1.47)
  sign(ticket,'往中環','TO CENTRAL',-12.103,8.168,13.802,3.938,.853,-half)
  for(const v of [12.374,15.082])ticket.pipe(steel,-12.103,8.854,v,.047,.668)
  add(ticket,'turnstiles')
  const rail=new Module()
  rail.box(cream,0,7.138,11.376,17.093,4.113,.144)
  rail.box(pine,0,5.969,11.262,17.091,1.477,.179)
  rail.box(pine,0,5.969,11.485,17.091,1.477,.179)
  grille(rail,0,7.597,11.496,16.45,1.746,19)
  grille(rail,0,7.597,11.251,16.45,1.746,19)
  sign(rail,'天 星 小 輪','STAR FERRY',0,7.486,11.09,4.483,1.147,angle,pine)
  for(const x of [-7.114,-.962,4.719])fan(rail,x,8.295,11.808)
  for(const x of [-4.661,2.376])lifering(rail,x,6.214,11.708)
  rail.box(pine,-10.981,5.844,11.376,5.16,1.262,.13)
  for(let k=0;k<5;k++)rail.pipe(steel,-8.52-k*1.249,6.016,11.38,.078,1.573)
  add(rail,'internal screen')
  for(const x of [-8.498,-4.631,.322,4.307,8.023]){
    for(let i=-1;i<=1;i++)seat(waiting,x+i*.718,16.15,1)
    waiting.box(iron,x,5.381,16.15,2.166,.076,.172)
  }
  add(waiting,'waiting seats',true,true)
  const bins=new Module()
  for(const x of [-18.73,-4.767,1.576,8.474]){
    bins.pipe(steel,x,5.663,12.061,.481,.884)
    bins.pipe('#447960',x,5.842,12.061,.504,.416)
    bins.pipe(ink,x,6.139,12.061,.446,.189)
  }
  add(bins,'concourse bins',true)
  // Two lamps mark the release, independently of the Octopus readers.
  const signal=new T.MeshBasicMaterial()
  for(const d of sides){
    blade.pipe(steel,9.221,8.718,13.499+d*.861,.039,1.05)
    blade.add(beacon,signal,9.112,8.062,13.493+d*1.402,.172,.156,.156)
  }
  const legends=['請稍候','請登船'].map((text,i)=>{
    const m=new Module()
    sign(m,text,i?'BOARD NOW':'PLEASE WAIT',9.21,8.062,13.491,2.381,.678,-half,cream,i?pine:brick)
    return add(m,'release '+i,true)
  })
  add(blade,'release indicator',true)
  return (open:number)=>{
    signal.color.set(open>=.999?'#77ff96':'#ff493e')
    legends.forEach((g,i)=>{g.visible&&=Number(open>=.999)===i})
  }
}

// The two sloping walks meet at a single platform. All longitudinal treads
// are fixed to the pier. Only the short transverse bridge folds upwards.
export function brow(root:T.Group,add:AddPart){
  const frame=new Module(),ramp=new Module(),plank=new Module()
  const lamps=new T.MeshBasicMaterial()
  const warning=print(label('小心上落','WATCH YOUR STEP',cream,brick,267))
  const y=(u:number)=>deck+(high-deck)*clamp((Math.abs(u)-1.54)/6.94)
  const gates:T.Group[]=[]
  for(const s of sides){
    const a=1.54*s,b=8.48*s
    bar(ramp,'#743427',[a,deck-.122,9.18],[b,high-.122,9.18],2.68,.214)
    for(const k of sides)bar(ramp,k<0?yellow:brick,[a,deck-.034,9.18+k*.649],[b,high-.034,9.18+k*.649],1.294,.062)
    for(let i=0;i<23;i++){
      const x=s*(1.61+i*.304)
      ramp.box('#673a35',x,y(x)+.017,9.18,.051,.037,2.613,0,0,s*.321)
      ramp.box('#e7b772',x+.009,y(x)+.034,8.493,.044,.018,1.249,0,0,s*.321)
    }
    for(const k of sides){
      const v=9.18+k*1.33
      for(const h of [.09,.382,.732,1.12])bar(ramp,h===1.12?steel:pine,[a,deck+h,v],[b,high+h,v],.069)
      for(let j=0;j<=6;j++){
        const x=a+j*(b-a)/6
        ramp.pipe(green,x,y(x)+.554,v,.077,1.165)
      }
      ramp.box(pine,(a+b)/2,deck-.311,v,6.931,.151,.159)
    }
    const arch=new Module()
    arch.box(cream,b,7.068,7.869,.41,4.142,.412)
    arch.box(cream,b,7.068,10.494,.41,4.142,.412)
    arch.box(putty,b,8.839,9.18,.495,.693,3.461)
    sign(arch,s>0?'往中環':'出口',s>0?'TO CENTRAL':'EXIT',b+.272*s,7.979,9.18,2.112,.602,s*half,pine)
    for(const k of sides){
      arch.box(green,b,6.057,9.18+k*1.317,.482,1.939,.452)
      arch.add(beacon,lamps,b+.256*s,7.188,9.18+k*1.317,.179,.179,.179)
      const door=new Module()
      for(const h of [.05,.985])door.box(green,0,h,0,.104,.091,1.222)
      for(let j=-3;j<=3;j++)door.box(green,0,.514,j*.182,.072,.962,.039)
      if(s>0)door.panel(warning,.064,.563,0,1.123,.583,0,half)
      const end=door.finish(root,'Star TST · sliding gate',b,9.18)
      end.position.y=high
      gates.push(end)
    }
    for(const k of sides)bar(arch,yellow,[b+s*.134,high+.019,9.18+k*1.024],[b+s*1.987,high+.019,9.18-k*1.024],.093,.022)
    add(arch,'boarding barriers '+s)
    frame.box(pine,s*1.667,5.736,7.731,.17,5.796,.212)
    frame.pipe(steel,s*1.667,7.578,7.749,.602,.371,0,half)
    frame.pipe(iron,s*1.667,7.578,7.749,.44,.419,0,half)
    frame.pipe(iron,s*1.667,5.228,7.671,.039,4.67)
    frame.box(green,s*1.512,3.467,8.551,.087,1.102,.069)
    frame.box(green,s*1.512,4.022,8.242,.084,.092,.691)
  }
  frame.box(pine,0,8.69,7.732,3.513,.329,.378)
  for(const h of [.08,.398,.76,1.119])ramp.box(green,0,deck+h,10.51,3.087,.072,.072)
  ramp.box(steel,0,deck-.156,9.178,3.148,.303,2.559)
  ramp.box('#914636',0,deck-.012,9.178,3.093,.032,2.547)
  ramp.box('#cab467',0,deck+.004,8.074,2.908,.027,.179)
  add(ramp,'inclined boarding walks',false,true)
  add(frame,'lift frame')
  const length=gap(tstHinge,tstDoor)
  plank.box('#633d31',0,-.061,-length/2,.013,.117,length)
  for(const d of sides){
    plank.box(d>0?brick:yellow,d*.538,-.063,-length/2,1.071,.118,length)
    plank.box(iron,d*1.083,-.106,-length/2,.136,.204,length)
    for(const y of [.121,.532,1.043])plank.box(y===1.043?steel:pine,d*1.064,y,-length/2,.059,.058,length)
    for(let j=0;j<5;j++)plank.pipe(pine,d*1.065,.52,-.123-j*(length-.246)/4,.072,1.071)
  }
  for(let j=1;j<12;j++)plank.box('#643732',0,.002,-length*j/12,2.1,.02,.037)
  plank.box('#f6d887',0,.01,-length+.09,2.131,.031,.146)
  const leaf=plank.finish(root,'Star TST · lifting gangway',0,7.95)
  leaf.position.y=deck
  return (open:number,time:number)=>{
    const k=T.MathUtils.smoothstep(open,.82,1)
    leaf.rotation.x=1.413*(1-T.MathUtils.smoothstep(open,0,.82))
    gates.forEach((g,i)=>{g.position.z=9.18+(i%2?1:-1)*(.607+1.21*k)})
    lamps.color.set(open>=.999?'#8bf6ab':open>0&&Math.sin(time*8.8)>0?'#ffb72b':'#ed4036')
  }
}
