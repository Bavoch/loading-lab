import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, renameSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'


const dir = dirname(fileURLToPath(import.meta.url))
const root = resolve(dir, 'lab')
const require = createRequire(import.meta.url)

const {chromium} = require(process.env.PLAYWRIGHT || 'playwright')
const film='parallax'
const [mode = 'stills', ...args] = process.argv.slice(2)

const fps=60, width=1920, height=1080
const work = process.env.REEL_WORK || mkdtempSync(join(tmpdir(),'lab-'+film+'-'))
mkdirSync(work,{recursive:true})
console.log(work)
const local = file => readFileSync(join(dir,file),'utf8')
const read = file => readFileSync(join(root,file),'utf8')
const styles = [...read('src/main.js').matchAll(/import '(.+?css)'/g)].map(m=>read('src/'+m[1])).join('\n')
const svg = read('docs/icon-dark.svg')
const musicFile='audio/'+film+'.json'
const music=existsSync(join(dir,musicFile))?JSON.parse(local(musicFile)):null
if(mode==='film'&&!music)throw Error('缺少音乐瞬态数据')
async function stage(browser) {
  const page = await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'})
  let error
  page.on('pageerror',e => {error=e; console.error(e)})
  page.on('console',m=>{if (m.type()==='error') console.error(m.text())})
  await page.route('**/*', route=>{
    const url = new URL(route.request().url())
    if(url.origin!=='http://reel.local') return route.abort()
    if(url.pathname==='/') return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><body></body></html>'})
    if(!url.pathname.startsWith('/src/') || !url.pathname.endsWith('.js'))return route.abort()
    let body = read(url.pathname)
    if(url.pathname.endsWith('/chromatic.js')){
      // 特写使用镜头运动前的画布尺寸，避免推轨后把 24px 的缓冲区放大。
      body = body.replace('canvas.getBoundingClientRect().width','canvas.offsetWidth')
        .replace('Math.min(144,','Math.min(1400,').replace('observer.observe(canvas);','resize();')
    }
    // 放大后仅边缘遮罩需要额外采样，保留展廊的表面法线和高光计算。
    if(url.pathname.endsWith('/optics.js')){
      body=body.replace('Math.ceil(96 / size)','Math.max(4, Math.ceil(96 / size))')
    }
    if(url.pathname.endsWith('/disc-geometry.js')){
      body=body.replace('Math.max(1, Math.ceil(96','Math.max(3, Math.ceil(96')
    }
    return route.fulfill({contentType:'text/javascript',body})
  })
  await page.goto('http://reel.local/')
  await page.addStyleTag({content:styles})
  await page.addStyleTag({content:local('stage.css')+'\n'+local(film+'.css')})
  await page.evaluate(async ({logo,music})=>{
    const {gallery}=await import('/src/gallery.js')
    const {clockFor}=await import('/src/loaders/inline/geometric.js')
    const {isTextLoader}=await import('/src/gallery-order.js')
    Object.assign(window,{logo,music,gallery,clock:clockFor(document),isTextLoader})
  },{logo:svg,music})
  await page.addScriptTag({content:local('stage.js')+'\n'+local(film+'.js')+'\n})()'})
  const cdp=await page.context().newCDPSession(page)
  return {page, async frame(t){
    if(error)throw error
    await page.evaluate(t=>window.renderAt(t),t)
    if(error)throw error
    const {data}=await cdp.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true})
    return Buffer.from(data,'base64')
  }}
}
const parts = Array.from({length:20},(_,i)=>({from:i*2,end:(i+1)*2,file:join(work,film+'-'+String(i).padStart(2,'0')+'.mp4')}))
// 只在甩镜和快速推轨区间增加快门采样，停留时不混合相邻帧。
const glides = [[.26,.75],[2.12,2.63],[3.54,3.99],[4.08,4.46],[5.29,5.79],[5.91,6.18],[6.9,7.29],[7.89,8.47],[10.4,10.75],[11.38,11.99],[12.09,12.38],[13.38,13.68],[14.79,15.14],[15.71,15.99],[18.34,18.96],[19.57,20.14],[20.85,21.16],[21.63,21.98],[24.8,25.22],[25.72,25.99],[26.01,26.34],[26.64,27.11],[27.78,28.28],[28.8,29.51],[29.89,30.38],[30.98,31.48],[32.21,33.49],[33.99,34.83]]
async function take(browser,part) {
  const {page,frame}=await stage(browser)
  const shutter=glides.some(([a,b])=>a<part.end&&b>part.from)
  const samples=shutter?5:1
  const processFrames=shutter?"tmix=frames=5:weights='1 2 3 2 1',select='eq(mod(n,5),4)',setpts=N/60/TB,":''
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps*samples),'-c:v','png','-threads','2','-i','-',
    '-vf',processFrames+'scale=out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p',
    '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
    '-r','60','-video_track_timescale','60000','-c:v','libx264','-threads','3','-crf','14','-preset','fast','-g','120','-bf','3',part.file],
    {stdio:['pipe','inherit','inherit']})
  const stop=once(ff,'exit')
  try{
    const start=Date.now()
    for(let f=part.from*fps;f<part.end*fps;f++){
      // 关键拍、硬切和反色瞬间不取上一拍的帧内样本。
      const blur=![4,8.5,10,12,16,17,20,21,24,25,26,28,29,32].includes(f/fps)&&glides.some(([a,b])=>f/fps>a&&f/fps<b)
      let data
      for(let k=0;k<samples;k++){
        if(!k||blur)data=await frame((f+(blur?(k-2)*.078:0))/fps)
        if(!ff.stdin.write(data))await once(ff.stdin,'drain')
      }
      if(f%120===0)console.log(film,part.from,part.end,'frame',f)
    }
    ff.stdin.end()
    const [code]=await stop
    if(code)throw Error('编码失败')
    console.log(film,part.from,'完成',((Date.now()-start)/1000).toFixed(1),'s')
  }finally{
    if(ff.exitCode==null)ff.kill()
    await page.close()
  }
}
function finish(){
  const list=join(work,film+'.txt')
  const target=join(dir,'..','Loading-Lab-Parallax.mp4')
  const staged=join(work,'out-'+process.pid+'.mp4')
  writeFileSync(list,parts.map(p=>"file '"+p.file+"'").join('\n'))
  execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',list,'-i',join(dir,'audio',film+'.wav'),
    '-t','40','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',
    '-af',JSON.parse(local('mix.json'))[film],'-metadata','title=Loading Lab / Parallax',staged])
  renameSync(staged,target)
}
if(mode==='finish')finish()
else {
  const browser=await chromium.launch({args:['--disable-lcd-text','--font-render-hinting=none','--force-color-profile=srgb']})
  try{
    if(mode==='film'){
      const jobs=parts.filter(p=>!args.length||args.includes(String(p.from)))
      const worker=async()=>{while(jobs.length)await take(browser,jobs.shift())}
      await Promise.all(Array.from({length:Number(process.env.REEL_JOBS || 3)},worker))
      if(!args.length){
        finish()
        if(!process.env.REEL_WORK)rmSync(work,{recursive:true})
      }
    }else{
      const {frame}=await stage(browser)
      const times=args.length?args.map(Number):Array.from({length:40},(_,i)=>i+.25)
      for(const t of times){
        const data=await frame(t)
        writeFileSync(join(work,'still-'+String(Math.round(t*1000)).padStart(5,'0')+'.png'),data)
      }
    }
  }finally{await browser.close()}
}
