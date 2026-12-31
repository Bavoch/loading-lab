(()=>{
'use strict'
const W=1920,H=1080, clamp=x=>Math.max(0,Math.min(1,x))
const ramp=(t,a,b)=>clamp((t-a)/(b-a))
const E=(t,a,b)=>{const x=ramp(t,a,b);return x*x*x*(10-15*x+6*x*x)}
const out=(t,a,b)=>1-(1-ramp(t,a,b))**4
const lerp=(a,b,x)=>a+(b-a)*x
const px=x=>x+'px'
function add(parent,cls='',html='',styles={}){
  const el=document.createElement('div')
  el.className=cls
  el.innerHTML=html
  Object.assign(el.style,styles)
  parent.append(el)
  return el
}
const move=(el,x=0,y=0,k=1,angle=0)=>{
  el.style.transform='translate('+px(x)+','+px(y)+') rotate('+angle+'deg) scale('+k+')'
}
const alpha=(el,q)=>el.style.opacity=clamp(q)
const center=(p,cls='',html='',css={})=>add(p,'center '+cls,html,css)
const gallerySize=gallery.length
if(gallerySize!==101||gallery[100].id!=='chroma-capsule'||gallery[68].id!=='pixel-face'||gallery[99].id!=='kinetic-stellar')throw Error('请核对剪辑所用的展廊编号')

// 把每个镜头的多种时间源接入相同的帧时间，保留组件自身的运动函数和清理约定。
let current
clock.add=(node,paint,slow)=>{
  if(!paint)return ()=>{}
  const instance=current
  const slot=node.closest(".center")
  const update=t=>{
    if (slot && slot.clip && !slot.clip(t))return
    const time=slot?.phase?slot.phase(t):t
    paint(time/slow,time*1000)
  }
  instance.painters.add(update)
  return ()=>instance.painters.delete(update)
}
function onTimeline(inst,callback) {
  const old=[window.setInterval,window.setTimeout,window.clearInterval,window.clearTimeout,Math.random]
  const schedule=(fn,delay,repeat)=> {
    const id=++inst.id
    inst.timers.set(id,{fn,delay,repeat,next:inst.now+delay})
    return id
  }
  window.setInterval=(fn,delay)=>schedule(fn,delay,true)
  window.setTimeout=(fn,delay)=>schedule(fn,delay,false)
  window.clearInterval=window.clearTimeout=id=>inst.timers.delete(id)
  Math.random=()=>((inst.seed=(Math.imul(inst.seed,1664525)+1013904223)>>>0)/4294967296)
  try{return callback()}finally{
    ;[window.setInterval,window.setTimeout,window.clearInterval,window.clearTimeout,Math.random]=old
  }
}
function tickTimers(inst,ms){
  if(!inst.timers.size)return
  onTimeline(inst,()=>{
    let next
    while((next=[...inst.timers.entries()].sort((a,b)=>a[1].next-b[1].next)[0])&&next[1].next<=ms){
      const [id,task]=next
      inst.now=task.next
      if(task.repeat)task.next+=task.delay
      else inst.timers.delete(id)
      task.fn()
    }
  })
}
function symbol(parent,n,size,cls='',origin=null){
  const item=gallery[n-1]
  if(!item || (item.id.startsWith('chroma-') && ![82,87,95].includes(n)) || ['shimmer','typo-focus-mask'].includes(item.id))throw Error('非本片选用的类型 '+n)
  const slot=center(parent,cls)
  const art=add(slot,'loader-preview'+(isTextLoader(item)?' word':''),item.html.trim()||item.text,{fontSize:px(size)})
  if(item.id==='terminal')art.querySelector('.muted')?.remove()
  if(item.init){
    const cleanup=item.init(art,{slow:1})
    if(cleanup)current.clean.push(cleanup)
  }
  if(origin!==null)slot.dataset.origin=origin
  return slot
}
const scenes=[]
function shot(start,end,cls,build,offset=.6,timerLead=0) {
  const meta={start,end,cls,build,offset,timerLead}
  scenes.push(meta)
}
function mount(meta) {
  const root=document.createElement('section')
  root.className=meta.cls
  document.body.append(root)
  const inst=current={root,id:0,now:0,seed:617,timers:new Map(),painters:new Set(),clean:[]}
  inst.run=onTimeline(inst,()=>meta.build(root))
  inst.anims=root.getAnimations({subtree:true}).map(anim=>{
    anim.pause()
    const origin=anim.effect.target?.closest?.('[data-origin]')?.dataset.origin
    return [anim,origin==null?meta.offset:+origin]
  })
  current=null
  meta.inst=inst
}
function unmount(meta) {
  const inst=meta.inst
  onTimeline(inst,()=>inst.clean.forEach(fn=>fn()))
  inst.root.remove()
  meta.inst=null
}
function play(meta,t) {
  if(!meta.inst)mount(meta)
  const inst=meta.inst
  const s=t+meta.offset
  tickTimers(inst,(s+meta.timerLead)*1000)
  for(const paint of inst.painters)paint(s)
  for(const [a,origin] of inst.anims)a.currentTime=(t+origin)*1000
  inst.run(t)
}
let last=-1, frameIndex=0
const kick=()=>music?.kick[frameIndex]/255||0
const attack=()=>music?.attack[frameIndex]/255||0

window.renderAt=async t=>{
  frameIndex=Math.round(t*60)
  for(const m of scenes)if(m.inst&&(t<m.start||t>=m.end||t<last))unmount(m)
  for(const m of scenes)if(t>=m.start&&t<m.end)play(m,t-m.start)
  last=t
  await document.fonts.ready
}

