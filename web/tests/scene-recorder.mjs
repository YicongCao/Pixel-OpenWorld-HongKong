// Drive the game's own Web Audio graph on the frames exported by city-film.
// Use a separate OfflineAudioContext so recording never plays through a
// speaker and includes neither microphone nor other tabs. No imported audio.
export function recorder({rate,seconds}){
  const hz=48000,frames=hz/rate
  const audio=new OfflineAudioContext(2,seconds*hz,hz)
  let render,boundary=0
  window.AudioContext=class {
    constructor(){
      // At each boundary the offline graph is suspended *for scheduling*.
      // The game should keep emitting positional and one-shot events.
      return new Proxy(audio,{get(target,key){
        if(key==='state')return 'running'
        const val=Reflect.get(target,key,target)
        return typeof val==='function'?val.bind(target):val
      }})
    }
  }
  window.audioStep=async()=>{
    boundary+=frames
    const last=boundary>=audio.length
    const hold=last?null:audio.suspend(boundary/hz)
    if(!render)render=audio.startRendering()
    else await audio.resume()
    if(!last)await hold
    else {
      const output=await render
      const left=output.getChannelData(0),right=output.getChannelData(1)
      const pcm=new Float32Array(2*left.length)
      for(let i=0;i<left.length;i++){pcm[2*i]=left[i];pcm[2*i+1]=right[i]}
      const bytes=new Uint8Array(pcm.buffer)
      for(let i=0;i<bytes.length;i+=32768)await window.writeAudio(btoa(String.fromCharCode(...bytes.subarray(i,i+32768))))
    }
  }
}
