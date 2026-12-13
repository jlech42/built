// Optional offline export. Serve a current build, then run this file with
// Playwright, Chrome and FFmpeg installed. See the Golden Gate README.
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,writeFile,copyFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {duration,titleTime} from './motion.js'

const {chromium}=createRequire(import.meta.url)('playwright')
const url='http://127.0.0.1:'+(Number(process.env.PORT)||8768)+'/capture.html'
const fps=24, hz=44100, master=process.argv[2]
const dir=new URL('../public/lift/',import.meta.url)
const browser=await chromium.launch({channel:'chrome',headless:true})
const work=await mkdtemp(join(tmpdir(),'built-lift-'))
try{
  const page=await browser.newPage()
  // Isolate the renderer from the playback loop. Frames never depend on
  // the monitor refresh rate, GPU speed or real time between draws.
  await page.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(url)
  await page.evaluate(async duration=>{
    const {createScene}=await import('./projects/golden-gate/lift/render.js')
    const motion=await import('./projects/golden-gate/lift/motion.js')
    if(duration!==motion.duration)throw Error('Rebuild the site before exporting')
    window.canvas=document.querySelector('canvas')
    window.scene=await createScene(canvas)
  },duration)
  const sizes=[[1440,810,'poster.jpg'],[490,1030,'portrait.jpg']]
  for(const [w,h,file] of sizes){
    const data=await page.evaluate(({w,h,titleTime})=>{
      scene.resize(w,h,1)
      scene.draw(titleTime,1)
      return canvas.toDataURL('image/jpeg',.84).split(',')[1]
    },{w,h,titleTime})
    await writeFile(join(work,file),Buffer.from(data,'base64'))
  }
  const samples=await page.evaluate(async ({hz,duration})=>{
    const {study}=await import('./projects/golden-gate/lift/sound.js')
    const {createTrack}=await import('./engine/audio/soundtrack.js')
    const ctx=new OfflineAudioContext(2,duration*hz,hz)
    const mixer=createTrack(ctx,study)
    await Promise.all([...study.layers,...study.cues].map(part=>mixer.load(part.name)))
    for(let i=0;i<duration*30;i++)mixer.update(i/30,1,i/30)
    const audio=await ctx.startRendering()
    const interleaved=new Int16Array(audio.length*2)
    for(let side=0;side<2;side++){
      const wave=audio.getChannelData(side)
      for(let i=0;i<wave.length;i++)interleaved[2*i+side]=Math.max(-1,Math.min(1,wave[i]))*32767
    }
    let s=''
    const bytes=new Uint8Array(interleaved.buffer)
    for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
    return btoa(s)
  },{duration,hz})
  await writeFile(join(work,'mix.raw'),Buffer.from(samples,'base64'))
  await page.evaluate(()=>scene.resize(1920,1080,1))
  const video=(size,quality,limit,gop,file)=>[
    '-vf','scale='+size+':flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709',
    '-c:v','libx264','-preset','medium','-crf',String(quality),'-maxrate',limit+'k',
    '-bufsize',(2*limit)+'k','-pix_fmt','yuv420p','-g',String(gop),
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:a','aac','-b:a','144k','-movflags','+faststart',file
  ]
  const args=['-nostdin','-v','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0',
    '-f','s16le','-ar',String(hz),'-ac','2','-i','mix.raw',...video('1280:720',21,1950,16,'film.mp4')]
  if(master)args.push(...video('1920:1080',17,9700,24,'master.mp4'))
  const encoder=spawn(process.env.FFMPEG||'ffmpeg',args,{cwd:work,stdio:['pipe','inherit','inherit']})
  await once(encoder,'spawn')
  const exit=once(encoder,'close')
  let failure
  encoder.stdin.on('error',err=>{failure=err})
  try{
    for(let i=0;i<duration*fps;i++){
      const data=await page.evaluate(t=>{
        scene.draw(t,0)
        return canvas.toDataURL('image/jpeg',.976).split(',')[1]
      },i/fps)
      if(failure)throw failure
      if(!encoder.stdin.write(Buffer.from(data,'base64')))await once(encoder.stdin,'drain')
      if(i%(5*fps)===0)console.log('Rendered',i/fps,'s')
    }
  }finally{
    encoder.stdin.end()
    const [code]=await exit
    if(code!==0)throw Error('FFmpeg failed with exit code '+code)
  }
  if(master)await copyFile(join(work,'master.mp4'),master)
  for(const file of ['film.mp4','poster.jpg','portrait.jpg'])await copyFile(join(work,file),new URL(file,dir))
  console.log('Exported',duration*fps,'frames and two posters. Rebuild to include them in dist.')
}finally{
  await browser.close()
  await rm(work,{recursive:true,force:true})
}
