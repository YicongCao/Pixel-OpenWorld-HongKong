import {expoGreen,oncoming} from './expoTraffic'
import {canal,lockCar,lockAxis} from './lockhartLayout'
import {deliveryPeriod} from './lockhartActivity'
import {sailing} from './starSailing'
import {deliveryPose,stallHours} from './marketDay'
import {stallOrigin} from './stallLayout'
import { modySound,type ModyScene } from './modySound'
import { bbiBelow } from './lantauBBILayout'
import { resortCab } from './resortCabs'
import {lineMotion} from './flyoverRailLayout'
import {streamCars} from './flyoverFlow'
import {lines} from './transit'
import { wanTramState } from './wanTramLayout'
import { pads, pitch, busy, onCourt, bounceTime, practiceSeconds, footballPlay } from './southornPlay'
import { mongKokTraffic } from './mongKokLayout'
import { airLocal } from './airportLayout'
import { apronMotion,groundBuses } from './airportTraffic'
import { atDis,disLake } from './resortLayout'
import { gap,clamp } from './road'
import type { RailTrip } from './rail'
export type AudioFrame = {
  modyScene?:ModyScene|null
  insideWest?:boolean
  marketSeconds?:number
  highway?:number,clock:number, hour:number, day:number, rain:boolean, marketCrowd:number, events:{playing:boolean,marketVisitors:number,wiping:boolean},
  tunnel:number, wet:number, rail: RailTrip|null, dt: number, time: number, listener: { x: number, y: number, z: number }, paused: boolean,
  seat: 'street' | 'lower' | 'upper' | 'open', walking: boolean, distance: number,
  buses: { x: number, z: number, speed: number, doors: number }[],
  ring: boolean, deliveryX: number, deliveryPhase: number,
}

// No audio graph or playback before the first user gesture.
export function ambience() {
  let sound: ReturnType<typeof streetSound> | undefined
  let muted = false, paused = false
  return {
    async enable() {
      sound ??= streetSound(new AudioContext())
      if (sound.ctx.state !== 'running') await sound.ctx.resume()
    },
    mute(value: boolean) {
      muted = value
      sound?.gate(!muted && !paused)
    },
    update(frame: AudioFrame) {
      paused = frame.paused
      sound?.gate(!muted && !paused)
      sound?.update(frame)
    },
  }
}

function streetSound(ctx: AudioContext) {
  const rate = ctx.sampleRate
  let seed = 271
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function buffer(seconds: number, sample: (time: number) => number, channels = 1) {
    const result = ctx.createBuffer(channels, Math.round(seconds * rate), rate)
    for (let c = 0; c < channels; c++) {
      const data = result.getChannelData(c)
      for (let i = 0; i < data.length; i++) data[i] = sample(i / rate)
    }
    return result
  }
  const white = buffer(3.7, () => random() * 2 - 1)
  // Unequal firing intervals, a short exhaust pulse and a rattling decay.
  let firing = 0, interval = 0
  const motor = buffer(2.1, t => {
    if (t >= firing + interval) {
      firing = t
      interval = 0.027 + random() * 0.005
    }
    const d = t - firing
    return Math.min(1, t * 120, (2.1 - t) * 120) * Math.exp(-210*d) *
      (Math.sin(580*d) + (random() - 0.5) * 0.9)
  })
  // One button strike with inharmonic metal resonances.
  const bell = buffer(0.37, t => Math.exp(-16*t) * (Math.sin(5310*t) +
    0.44*Math.sin(9110*t) + 0.28*Math.sin(15120*t)))
  function gain(target: AudioNode, level = 0) {
    const node = ctx.createGain()
    node.gain.value = level
    node.connect(target)
    return node
  }
  function filter(target: AudioNode, type: BiquadFilterType, hz: number, q: number) {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = hz
    node.Q.value = q
    node.connect(target)
    return node
  }
  function loop(data: AudioBuffer, output: AudioNode) {
    const source = ctx.createBufferSource()
    source.buffer = data
    source.loop = true
    source.connect(output)
    source.start(0, random() * data.duration)
    return source
  }
  const master = gain(ctx.destination)
  // Stereo reflections off the two street walls. Normalisation is disabled so
  // changing the length of the diffuse tail doesn't change the direct level.
  const walls = ctx.createConvolver()
  walls.normalize = false
  walls.buffer = buffer(0.39, t => t < 0.023 ? 0 : (random() - 0.5) * 0.056 * Math.exp(-11*t), 2)
  walls.connect(filter(master, 'lowpass', 3200, -2))

  // Very early reflections arrive before the slower street reverb. Feed
  // only the listener's coach into these two short, filtered delays.
  const concrete=gain(filter(master,'lowpass',2300,-1))
  for(const [seconds,pan] of [[.014,-.71],[.037,.63]]) {
    const tap=ctx.createDelay(.1),side=ctx.createStereoPanner()
    tap.delayTime.value=seconds
    side.pan.value=pan
    concrete.connect(tap);tap.connect(side);side.connect(master)
  }
  function spatial() {
    const pan = ctx.createStereoPanner()
    const inlet = filter(pan, 'lowpass', 4800, -2)
    const dry = gain(master), wet = gain(walls), echo=gain(concrete)
    pan.connect(dry)
    pan.connect(wet)
    pan.connect(echo)
    return { inlet, place(dx: number, dz: number, inside: boolean, aboard = false) {
      const d = Math.hypot(dx, dz)
      const level = aboard ? 0.83 : 1 / (1 + (d / 7) ** 1.75)
      const t = ctx.currentTime
      pan.pan.setTargetAtTime(aboard ? 0 : 0.82 * dx / (d + 3), t, 0.066)
      dry.gain.setTargetAtTime(level * (inside && !aboard ? 0.36 : 1), t, 0.06)
      echo.gain.setTargetAtTime(aboard?.165:0,t,.08)
      wet.gain.setTargetAtTime(Math.sqrt(level) * (inside ? 0.06 : 0.28), t, 0.085)
      inlet.frequency.setTargetAtTime(inside ? 1040 : 780 + 6300 * level, t, 0.075)
    } }
  }
  function burst(to: AudioNode, hz: number, level: number, duration: number, delay = 0, q = 0.9) {
    const src = ctx.createBufferSource()
    src.buffer = white
    const t = ctx.currentTime + delay
    const band = filter(to, 'bandpass', hz, q)
    const env = gain(band)
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(level, t + Math.min(0.022, 0.036 * duration))
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    // Each transient uses a different section of the same dry noise.
    src.connect(env)
    src.start(t, random() * (white.duration - duration), duration)
  }

  const contact = buffer(.97,t=>Math.min(1,t*3200)*Math.exp(-6.1*t)*
    (.71*Math.sin(4278*t)+.43*Math.sin(6786*t)+.34*Math.sin(10942*t)+.27*Math.sin(17412*t)))
  const tramAudio=['east','west'].map(()=>{
    const channel=spatial(),steel=gain(channel.inlet)
    loop(white,filter(steel,'bandpass',671,3.5))
    return {channel,steel,hit:false}
  })
  let previousDelivery=0,previousClock=-1,nearCourt=false
  const street = spatial(), delivery = spatial(), ferry = spatial()
  const clatter=gain(master), carriage=gain(master), trainRoom=gain(master)
  loop(white,filter(clatter,'bandpass',831,1.71))
  loop(white,filter(carriage,'lowpass',168,-2))
  loop(white,filter(trainRoom,'bandpass',360,.41))
  let oldDoor=0, oldGate=0
  const rainfall=gain(master), drumming=gain(master)
  loop(white,filter(rainfall,'highpass',3600,-2))
  loop(white,filter(drumming,'bandpass',650,.74))
  const tide = gain(master), ferryDiesel = gain(ferry.inlet)
  loop(white, filter(tide,'bandpass',714,-1))
  loop(white, filter(ferryDiesel,'lowpass',105,-1))
  const wash = gain(ferry.inlet)
  loop(white, filter(wash,'lowpass',1930,-1))
  const rumble = gain(street.inlet), wind = gain(master)
  loop(white, filter(rumble, 'bandpass', 315, 0.54))
  loop(white, filter(wind, 'lowpass', 490, -1))

  // Through the glass the fan noise is mostly low frequencies. Keep the
  // wheels on their own stereo bus to track the baggage train across the sill.
  const groundService=spatial(), rollingCases=gain(groundService.inlet)
  const fans=gain(master), intake=gain(master), spray=gain(master)
  const whine=filter(intake,'bandpass',716,5.4)
  loop(white,filter(fans,'lowpass',153,-1))
  loop(white,whine)
  loop(white,filter(rollingCases,'bandpass',362,.75))
  loop(white,filter(spray,'bandpass',1710,.99))
  const fountain=atDis(90.36,0),busPark=atDis(-66.83,-4.164)

  // Wind turbulence and rail joints arrive through opposed side windows.
  // Both follow the same simulation second as the road and the train models.
  const pass=spatial(),passBy=gain(pass.inlet)
  const trackside=spatial(),underframe=gain(trackside.inlet)
  loop(white,filter(passBy,'bandpass',630,.87))
  loop(white,filter(underframe,'bandpass',274,1.53))
  function vehicle() {
    const channel = spatial()
    const exhaust = gain(channel.inlet), road = gain(channel.inlet)
    const engine = loop(motor, filter(filter(exhaust, 'lowpass', 940, -2), 'highpass', 59, 0))
    const tyres = loop(white, filter(road, 'bandpass', 890, 0.73))
    return { channel, exhaust, engine, road, tyres, speed: 0, doors: 0, distance: 0 }
  }
  const fleet: ReturnType<typeof vehicle>[] = []
  let audible = false, last = -1, ringing = false, foot = 0, footY = 0, phase = 0
  function gate(open: boolean) {
    if (audible === open) return
    audible = open
    last = -1
    const t = ctx.currentTime, previous = master.gain.value
    master.gain.cancelScheduledValues(t)
    master.gain.setValueAtTime(previous, t)
    master.gain.linearRampToValueAtTime(open ? 0.82 : 0, t + (open ? 0.08 : 0.02))
  }

  const passage=modySound(master,burst)
  function update(f: AudioFrame) {
    if (!audible || ctx.state !== 'running') {
      ringing = f.ring
      last = -1
      return
    }
    const t = ctx.currentTime
    const { x, z } = f.rail ? {x:-1400,z:-1400}:f.listener
    const continuous = last >= 0 && f.time >= last && f.time - last < 0.35
    passage(f,continuous)
    const r=f.rail
    const rolling=r?.phase==='seated'?Math.max(0,Math.min(1,(r.elapsed-1.2)/2,(13-r.elapsed)/2)):0
    trainRoom.gain.setTargetAtTime(r?.phase ? .036 : f.insideWest?.018:0,t,.13)
    carriage.gain.setTargetAtTime(rolling*.33,t,.19)
    clatter.gain.setTargetAtTime(rolling*(.029+.022*Math.sin(f.time*17.3)),t,.021)
    if(r && last>=0) {
      if(!oldDoor && r.doors>0) burst(master,1890,.104,.9)
      if(oldDoor>.01 && r.doors<=.01) burst(master,173,.38,.35)
      if(!oldGate && r.gate>0) burst(master,831,.12,.13,0,14)
    }
    oldDoor=r?.doors??0;oldGate=r?.gate??0
    const under = f.seat==='street' && f.listener.y < 0 || !!r || !!f.insideWest
    concrete.gain.setTargetAtTime(f.tunnel,t,.09)
    const rain=f.insideWest?0:f.wet*(1-f.tunnel)
    const inside = f.seat === 'lower' || f.seat === 'upper' || under
    const s=f.highway
    const subway=under&&!r&&bbiBelow(f.listener)
    const cabs=!r&&x< -1819&&x> -2037&&z>5474&&z<5800
    if(s!==undefined&&s>=1420&&s<14380){
      const time=f.clock%lines.a21.duration
      let nearest=80,side=0
      for(const vehicle of streamCars(time,s)){
        const dist=Math.hypot(vehicle.x-x,vehicle.z-z,vehicle.y-f.listener.y)
        if(dist<nearest){nearest=dist;side=vehicle.x-x}
      }
      pass.place(side,Math.sqrt(Math.max(0,nearest*nearest-side*side)),inside)
      passBy.gain.setTargetAtTime(subway?.23:.67+rain*.29,t,.056)
      const delta=Math.min(...[-1,1].map(d=>Math.abs(lineMotion(time,d).s-s)))
      trackside.place(-12,delta,inside)
      const near=s>3180&&s<6800&&delta<96
      underframe.gain.setTargetAtTime(near?1.08:0,t,.124)
      if(continuous&&near&&delta<46&&Math.floor(f.time*6)!==Math.floor(last*6))burst(trackside.inlet,417,.21,.106)
    }else if(cabs){
      let nearest=62,dx=0,dz=62,speed=0
      for(let i=0;i<3;i++){
        const cab=resortCab(f.clock,i)
        const d=Math.hypot(cab.x-x,cab.z-z)
        if(d<nearest){nearest=d;dx=cab.x-x;dz=cab.z-z;speed=cab.speed}
      }
      pass.place(dx,dz,inside)
      passBy.gain.setTargetAtTime((.24+rain*.31)*clamp(speed/10),t,.083)
      underframe.gain.setTargetAtTime(0,t,.066)
    }else{
      passBy.gain.setTargetAtTime(0,t,.084)
      underframe.gain.setTargetAtTime(0,t,.066)
    }
    rainfall.gain.setTargetAtTime(rain*(under?.002:inside?.016:.067),t,.12)
    drumming.gain.setTargetAtTime(rain*(under?0:inside?.113:.053),t,.19)
    const boat=sailing(f.clock),{x:fx,z:fz}=boat
    const then=previousClock
    const court=Math.hypot(x+164,z-489),fair=Math.hypot(x+171,z-506)
    const pulse=(seconds:number)=>Math.floor(last/seconds)!==Math.floor(f.time/seconds)
    if(continuous && !under) {
      if(f.events.playing&&court<34&&pulse(1.85)) {
        const force=.22/(1+court*.127)
        burst(master,141,force,.113)
        burst(master,910,force*.57,.096,.027)
      }
      if(fair<27&&f.events.marketVisitors>0&&pulse(2.39)){
        const amount=f.events.marketVisitors*.009/(1+fair*.21)
        burst(master,2110,amount,.24)
        burst(master,1860,amount*.72,.12,.092)
      }
      if(fair<18 && f.events.wiping && pulse(.66))burst(master,1553,.075,.32)
      if(Math.abs(x)<52&&Math.abs(z)<14) {
        if(f.hour<10&&f.hour>5&&pulse(3.7)){
          burst(master,3279,.058,.089,0,3.7)
          burst(master,3587,.045,.103,.11,4.1)
        }
        if(f.hour>=18&&pulse(5.9))burst(master,223,.17,.44,.02)
      }
    }
    // The market shutters, two traffic lanes and hand truck stay on the
    // simulation clock through timetable skips and saved games.
    const mk=!under&&x> -1011&&x< -868&&z< -183&&z> -307
    if(mk&&continuous){
      const stalls=clamp(1-Math.hypot(z+243.66,Math.max(0,x+915,-949-x))/19)
      const crowd=stalls*clamp(f.marketCrowd/26)
      if(stallHours(f.hour)==='trading'&&stalls){
        const gain=clamp(1-gap({x,z},stallOrigin)/13)
        const seconds=f.marketSeconds??0
        if(gain&&seconds>0&&seconds>=previousDelivery&&seconds-previousDelivery<.43){
          const a=deliveryPose(previousDelivery),b=deliveryPose(seconds)
          if(b.inMotion&&!b.delivered&&pulse(.33)){
            burst(master,347,gain*.14,.08)
            burst(master,895,gain*.092,.064,.066)
          }
          if(b.count>a.count){
            burst(master,2560,gain*.142,.12,0,7)
            burst(master,3405,gain*.083,.053,.063,6)
          }
          if(b.folding>a.folding&&pulse(.31))burst(master,682,gain*.17,.217)
        }
        if(gain&&f.wet&&pulse(.137))burst(master,1196+random()*1812,gain*f.wet*.061,.083)
      }
      if(crowd&&stallHours(f.hour)==='trading'&&pulse(1.037)){
        burst(master,1680,crowd*.052,.12)
        burst(master,2630,crowd*.037,.17,.092)
        if(random()>.58)burst(master,483,crowd*.094,.29,.15)
      }
      if(f.hour>6.25&&f.hour<11){
        const u=f.clock%32,cart=clamp(1-Math.hypot(z+230.21,x+912.36+.57*Math.min(u,6,32-u))/13)
        if(cart&&(u<6||u>26)&&pulse(.41)){
          burst(master,286,cart*.19,.133)
          burst(master,963,cart*.119,.134,.056)
        }
      }
    }
    if(continuous&&!under&&x>733&&x<956&&z> -45&&z<288){
      const lamp=clamp(1-Math.hypot(x-860,z-171)/23)
      if(lamp&&pulse(expoGreen(4,f.clock)?.142:.9))burst(master,1240,.072*lamp,.047,0,5)
      const sea=clamp(1-Math.hypot(x-751,z-265)/45)
      if(sea&&pulse(.94))burst(master,420+random()*328,.218*sea,.804)
      for(let i=0;i<16;i++){
        const car=oncoming(i,f.clock),level=clamp(1-gap({x,z},car)/15)
        if(level&&pulse(.171))burst(master,238+random()*55,level*.138,.25)
      }
    }
    if(continuous&&!under&&x>990&&x<1090&&z< -184&&z> -459){
      const bridge=clamp(1-gap({x,z},canal)/18)
      if(bridge&&pulse(.81))burst(master,128,bridge*.35,.58)
      for(let i=0;i<5;i++){
        const car=lockCar(i,f.clock)
        const pass=clamp(1-gap({x,z},car)/15)
        if(pass&&pulse(.152))burst(master,237+random()*78,pass*.15,.27)
      }
      const drop=clamp(1-gap({x,z},lockAxis(-293,-5.4))/14),u=f.time%deliveryPeriod
      if(drop&&f.hour>=6.25&&f.hour<10.75&&((u>1&&u<8)||(u>25&&u<32))&&pulse(.304)){
        burst(master,357,.198*drop,.087)
        burst(master,864,.091*drop,.08,.041)
      }
    }
    const wan=!under&&x>1040&&x<1190&&z<132&&z> -172
    const cars=wan?Object.values(wanTramState(f.clock)):null
    const realTime=continuous&&previousClock>=0&&f.clock-previousClock<.31&&f.clock>=previousClock
    for(const [j,sound] of tramAudio.entries()){
      const car=cars?.[j]
      if(!car){
        if(nearCourt)sound.steel.gain.setTargetAtTime(0,t,.043)
        sound.hit=false
        continue
      }
      const dx=car.x-x,dz=car.z-z
      sound.channel.place(dx,dz,inside)
      sound.steel.gain.setTargetAtTime(.014*car.speed,t,.046)
      if(realTime&&nearCourt&&car.bell>.4&&!sound.hit&&Math.hypot(dx,dz)<49){
        const hit=ctx.createBufferSource()
        hit.buffer=contact
        hit.connect(gain(sound.channel.inlet,.158))
        hit.start()
      }
      sound.hit=car.bell>.4
    }
    if(realTime&&wan&&nearCourt&&onCourt(f.hour,f.rain)){
      for(const [j,q] of pads.entries()){
        if(j%2&&!busy(f.hour,f.day))continue
        const dist=Math.hypot(x-q.x-5.317,z-q.z-.276)
        const bounce=(v:number)=>Math.floor((v+j*2.018-bounceTime)/practiceSeconds)
        if(dist<26&&bounce(f.clock)>bounce(previousClock)){
          const level=.484/(1+(dist/5)**2)
          burst(master,133,level,.149,0,3.1)
          burst(master,667,level*.26,.097,.014)
        }
      }
      const foot=footballPlay(f.clock)
      if(foot.age>=.26&&foot.age-.26<f.clock-previousClock){
        const dist=Math.hypot(x-pitch.x-foot.x,z-pitch.z-foot.z)
        if(dist<27)burst(master,195,(foot.shot?.452:.263)/(1+(dist/5.1)**2),.114)
      }
    }
    previousDelivery=f.marketSeconds??0
    previousClock=f.clock
    nearCourt=wan
    // The lake landing and the bus stop are separated by 68 stage
    // metres. Keep the water faint at the road, with a second audible
    // edge at the trees behind the shelter. Cut both below the pavement.
    const shoreDistance=gap({x,z},disLake)
    const outside=under?0:inside?.21:1
    const lake=Math.max(clamp(1-shoreDistance/49),.48*clamp(1-shoreDistance/108))*outside
    const garden=clamp(1-Math.hypot(x+1944,z-5849)/62)*outside
    const park=clamp(1-gap({x,z},busPark)/42)*outside
    const fronds=Math.max(park*.69,garden)*(1-rain*.66)
    if(fronds>0&&continuous&&f.hour>6&&f.hour<18.8&&pulse(6.71)){
      burst(master,2683,fronds*.101,.142,0,5)
      burst(master,3296,fronds*.064,.183,.129,4)
    }
    if(park>0&&continuous&&f.hour>=7&&f.hour<=23.3&&pulse(3.89)){
      // Wheels clack in pairs as luggage crosses the joints in the paving.
      for(let i=0;i<4;i++)burst(master,i%2?759:533,park*.093,.102,i*.283)
    }
    const plaza=clamp(1-(gap({x,z},fountain)-6)/22)
    spray.gain.setTargetAtTime(plaza*(.102+.013*Math.sin(f.time*1.75))+
      fronds*(.037+.011*Math.sin(f.time*.76)+.009*Math.cos(f.time*1.18)),t,.097)
    if(lake>0&&continuous&&pulse(3.17)){
      burst(master,296,lake*.086,.86)
      burst(master,917,lake*.058,.44,.37)
    }
    const terminal=z>10350&&z<10670&&x> -2720&&x< -2320
    const air=terminal?airLocal(f.listener):null
    const apron=air?clamp((air.v-44)/18)*clamp((f.listener.y-12)/5):0
    const motion=apronMotion(f.time)
    fans.gain.setTargetAtTime(apron*(.206+.115*motion.haul),t,.24)
    intake.gain.setTargetAtTime(apron*(.018+.021*motion.haul),t,.16)
    whine.frequency.setTargetAtTime(714+192*motion.haul,t,.22)
    rollingCases.gain.setTargetAtTime(apron*.178,t,.08)
    if(air&&apron>0){
      const dx=air.u-motion.baggageX+4.1
      groundService.place(dx,7.2,false)
      if(continuous&&Math.abs(dx)<19&&pulse(.469)){
        burst(groundService.inlet,812,apron*.101,.104)
        burst(groundService.inlet,502,apron*.079,.081,.063)
      }
    }
    const breezeAtShore=Math.max(0,1-Math.hypot(fx-x,fz-z)/52,1-Math.min(Math.hypot(295-x,Math.max(0,z-58,-295-z)),
      Math.hypot(542-x,463-z),Math.hypot(942-x,-60-z),
      Math.hypot(4276-x,-1273-z),Math.hypot(3158-x,-735-z),Math.hypot(2818-x,-437-z),
      Math.hypot(-3821-x,-1642-z))/63)
    const water = (under ? .035 : inside ? .34 : 1) * (breezeAtShore+.58*lake)
    tide.gain.setTargetAtTime(water*(.087+.027*Math.sin(f.time*1.31)), t, .23)
    ferry.place((fx-x)*.35,(fz-z)*.35,inside)
    const throttle=clamp(boat.speed/4.3)
    ferryDiesel.gain.setTargetAtTime(.24+.45*throttle,t,.24)
    wash.gain.setTargetAtTime(.014+.15*throttle,t,.16)
    if(realTime&&boat.age>=3.73&&boat.age-3.73<f.clock-then){
      burst(ferry.inlet,182,.48,.28)
      burst(ferry.inlet,482,.31,.17,.12)
    }
    if(realTime&&boat.age>=58.7&&boat.age-58.7<f.clock-then){
      burst(ferry.inlet,103,.89,.75,.03,7)
      burst(ferry.inlet,310,.37,.5,.06,6)
      burst(ferry.inlet,648,.16,1.4,.12,1)
    }
    last = f.time
    if (x>219) street.place(x-232,0,inside)
    else street.place(0, z - 3, inside)
    rumble.gain.setTargetAtTime(0.085 + 0.016 * Math.sin(f.time * 0.59), t, 0.2)

    // Vehicle slots keep their identity across frames, including while parked.
    const buses=terminal&&f.listener.y<4?[...f.buses,...groundBuses(f.clock)]:mk?
      [...f.buses,...mongKokTraffic(f.clock).map(v=>({...v,doors:0,speed:v.z< -240?5.8:5.2}))]:f.buses
    while (fleet.length > buses.length) {
      const tail = fleet.pop()!
      tail.engine.stop()
      tail.tyres.stop()
    }
    const aboveRoad=f.seat==='street'&&x>211&&x<249&&z> -388&&z< -364
      ?Math.min(1,Math.max(0,(f.listener.y-.22)/6.22)):0
    let breeze = aboveRoad*(.56+.12*rain)
    buses.forEach((bus, i) => {
      const active = continuous && !!fleet[i]
      const v = fleet[i] ??= vehicle()
      const dx = bus.x - x, dz = bus.z - z, d = Math.hypot(dx, dz)
      const aboard = f.seat !== 'street' && d < 6.2
      const roll = Math.min(1.3, Math.abs(bus.speed) / 7.65)
      const radial = active && f.dt > 0 ? (v.distance - d) / f.dt : 0
      const pitch = 1 + Math.max(-0.04, Math.min(0.04, radial / 343))
      if (aboard && f.seat === 'open') breeze = roll
      v.channel.place(dx, dz, inside, aboard)
      v.engine.playbackRate.setTargetAtTime((0.93 + 0.045 * i + roll * 0.84) * pitch, t, 0.18)
      v.exhaust.gain.setTargetAtTime((0.14 + 0.12 * roll) * (f.seat === 'lower' ? 1 : 0.8), t, 0.09)
      v.road.gain.setTargetAtTime((.14+.052*rain) * roll*(1-.73*aboveRoad), t, 0.085)
      if (active && d < 32) {
        const out = v.channel.inlet
        if (v.speed > 0.63 && bus.speed <= 0.63) burst(out, 1560, 0.26, 1.21)
        if ((v.doors === 0 && bus.doors > 0) || (v.doors === 1 && bus.doors < 1)) {
          burst(out, bus.doors > v.doors ? 910 : 640, 0.19, 0.9)
          burst(out, 220, 0.29, 0.28)
        }
        if ((v.doors > 0 && bus.doors === 0) || (v.doors < 1 && bus.doors === 1)) {
          burst(out, 182, 0.46, 0.28)
          burst(out, 760, 0.135, 0.17, 0.047)
        }
      }
      v.speed = bus.speed
      v.doors = bus.doors
      v.distance = d
    })
    wind.gain.setTargetAtTime(breeze * (1-.94*f.tunnel) * (0.22 + 0.046*Math.sin(f.time * 2.3)), t, 0.26)
    if (f.ring && !ringing) {
      const hit = ctx.createBufferSource()
      hit.buffer = bell
      hit.connect(gain(master, 0.088))
      hit.start()
    }
    ringing = f.ring

    // actor.ts advances through two footfalls per 1.45 m sprite cycle.
    const step = Math.floor(f.distance / 0.725)
    if (continuous && f.walking && step > foot) {
      const stone = f.seat === 'street'
      const stair = !stone && Math.abs(f.listener.y - footY) > 0.08
      const weight = step % 2 ? 1 : 0.88
      burst(master, stone ? 252 : 155, weight * 0.42, 0.18)
      burst(master, stone ? 1670 : 726, weight * 0.096, 0.158, 0.037)
      if (subway) {
        burst(master, 489, weight*.131, .226, .046)
        burst(master, 926, weight*.061, .32, .082)
      }
      if (stair) burst(master, 397, 0.35, 0.28, 0.01, 5)
    }
    if (!continuous || !f.walking || step !== foot) footY = f.listener.y
    foot = step
    // The carrier lifts at 1 s and sets the carton down at 7 s (walk.ts).
    delivery.place(f.deliveryX - x, -4.92 - z, inside)
    if (continuous && Math.hypot(x - f.deliveryX, z + 4.92) < 13) {
      if (phase < 1 && f.deliveryPhase >= 1) {
        for (const delay of [0, 0.12, 0.18]) burst(delivery.inlet, 1190, 0.12, 0.37, delay)
      }
      if (phase < 7 && f.deliveryPhase >= 7) {
        burst(delivery.inlet, 146, 0.58, 0.43)
        burst(delivery.inlet, 792, 0.14, 0.36, 0.044)
      }
    }
    phase = f.deliveryPhase
  }
  return { ctx, gate, update }
}
