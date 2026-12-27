// Service seconds are independent of local clock presentation and trip pacing.
export const hours=[7,12,14,18,21]
export const periods=['清晨','中午','午後','黃昏','晚上']
export const timeModes=['normal','lapse','fixed'] as const
export const newDay=()=>({
  recovering:false, hour:14, day:0, timeMode:'normal' as typeof timeModes[number],
  dusk:false, rain:false, rainAmount:0, weatherSince:0,
  shop:{worker:'文利店員',porter:'送貨員',elapsed:0,received:0,packed:0,stocked:0},
})
type Day=ReturnType<typeof newDay>
export function setHour(d:Day,hour:number) {
  d.hour=hour<0?(hour%24+24)%24:hour%24
  d.dusk=d.hour>=17.5 || d.hour<6
}
// Normal follows service seconds, including skipped waits. A time lapse lasts
// one minute of play regardless of the ride multiplier. Neither alternative
// changes boarding times, the stock ledger, or the weather transition.
export function advanceDay(d:Day,dt:number,playSeconds=dt){
  const h=d.hour+(d.timeMode==='fixed'?0:d.timeMode==='lapse'?playSeconds/2.5:dt/900)
  d.day+=Math.floor(h/24)
  setHour(d,h)
  d.weatherSince+=dt
  if(d.rain||d.weatherSince>=36)d.recovering=false
  d.rainAmount=Math.max(0,Math.min(1,d.rainAmount+(d.rain?dt:-dt)/3))
  // The stockroom is part of the city simulation. The visible receiving,
  // opening and clearance actions keep their original duration. Stock remains
  // on display until collection, including while the camera is on another line.
  const s=d.shop
  s.elapsed+=dt
  const cycle=1200, hold=cycle-112, t=s.elapsed%cycle
  s.received=3*Math.floor(s.elapsed/cycle)+[13.6,27.6,41.6].filter(a=>t>=a).length
  s.packed=3*Math.floor(s.elapsed/cycle)+(t>=hold+96.7?3:0)
  s.stocked=[17.18,31.18,45.18].filter((a,i)=>t>=a && t<hold+76.01+i*6).length
}
export function deliveryTime(s:Day['shop']) {
  const t=s.elapsed%1200
  return t<68?t:t<1156?68:t-1088
}
export function clockFace(hour:number) {
  const minutes=Math.floor(hour*60+1e-8)%1440
  return [Math.floor(minutes/60),minutes%60].map(x=>String(x).padStart(2,'0')).join(':')
}
export function period(hour:number) {
  return hour<6 ? 4 : hour<10?0 : hour<13?1 : hour<17.5?2 : hour<20?3:4
}
