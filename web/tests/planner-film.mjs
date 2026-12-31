// Run after city-film.mjs --planner --film --ambience.
// Only encode captured frames and their stereo Web Audio output.
import assert from 'node:assert/strict'
import {readFile,stat} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
const windows=process.argv.includes('--window')
const coverage=process.argv.includes('--coverage')
const lockhart=process.argv.includes('--lockhart')
const north=process.argv.includes('--north')
const chater=process.argv.includes('--chater')
const prince=process.argv.includes('--prince')
const river=process.argv.includes('--river')
const airlake=process.argv.includes('--airlake')
const beach=process.argv.includes('--beach')
const cruise=process.argv.includes('--cruise')
const showcase=process.argv.includes('--showcase')
const passage=process.argv.includes('--passage')
const name=passage?'passage':showcase?'showcase':cruise?'cruise':beach?'beach':airlake?'airlake':river?'river':prince?'prince':chater?'chater':north?'north':lockhart?'lockhart':coverage?'coverage':windows?'window':'planner'
const cwd='../.local/'+name+'-film',file=name+'.mp4'
const {rate,total}=JSON.parse(await readFile(cwd+'/cuts.json','utf8'))
const seconds=total/rate
assert.equal((await stat(cwd+'/field.f32')).size,seconds*48000*8)
const credits='© OpenStreetMap contributors https://www.openstreetmap.org/copyright · HKSAR TD · Texture adapted from LN9267 https://commons.wikimedia.org/wiki/File:Haiphong_Road_13-04-2024.jpg CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/'
execFileSync('ffmpeg',[
  '-nostdin','-loglevel','error','-y','-framerate',String(rate),'-i','frame-%05d.jpg',
  '-f','f32le','-ar','48000','-ac','2','-i','field.f32',
  '-filter_threads','2','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-c:v','libx264','-threads','3','-crf',cruise?'22':'19','-preset',cruise?'slow':'medium',
  '-maxrate',passage?'1020k':showcase?'950k':cruise?'735k':windows?'1900k':'1190k','-bufsize','3000k',
  '-af','loudnorm=I=-19:TP=-2:LRA=11,afade=t=in:d=0.18,afade=t=out:st='+(seconds-.66)+':d=0.65',
  '-c:a','aac','-b:a',cruise?'112k':'144k','-ar','48000','-movflags','+faststart',
  '-metadata',passage?'title=香港像素漫遊 · 維港紅帆':showcase?'title=香港像素漫遊 · 廣東道至維港黃昏':cruise?'title=香港像素漫遊 · 自動巡遊':beach?'title=香港像素漫遊 · 淺水灣泳灘':airlake?'title=香港像素漫遊 · 機場至迪欣湖':river?'title=香港像素漫遊 · 沙田瀝源橋':prince?'title=香港像素漫遊 · 旺角東至太子':chater?'title=香港像素漫遊 · 中環至金鐘':north?'title=香港像素漫遊 · 會展至金鐘海濱':lockhart?'title=香港像素漫遊 · 銅鑼灣至灣仔':windows?'title=香港像素漫遊 · 車窗與海旁':coverage?'title=香港像素漫遊 · 紅磡與深水灣':'title=香港像素漫遊 · 由廣東道出發','-metadata','comment='+credits,file
],{cwd,stdio:'inherit'})
const media=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,width,height,nb_frames,duration,sample_rate,channels',
  '-print_format','json',file],{cwd,encoding:'utf8'}))
assert.equal(media.streams.length,2)
for(const s of media.streams){
  assert(Math.abs(Number(s.duration)-seconds)<.04)
  if(s.codec_type==='video')assert.equal(Number(s.nb_frames),total)
  else assert(s.codec_type==='audio'&&s.channels===2)
}
console.log(media)
