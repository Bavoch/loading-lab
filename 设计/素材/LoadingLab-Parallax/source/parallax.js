// PARALLAX · 帧号从零开始，前景和摄影机使用同一时钟。
const {sin,cos,hypot,sqrt,pow,abs,PI,max,min,atan2,exp}=Math
const tau=PI*2, rad=PI/180
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const fl=(t,a,b)=>(1-cos(PI*ramp(t,a,b)))/2
const reach=(t,a,b)=>pow(ramp(t,a,b),3)
const steps=(f,points,pre=6,post=9)=>points.reduce((s,k)=>s+E(f,k-pre,k+post),0)
const accents=(f,points,decay=7)=>points.reduce((s,k)=>s+(f>=k?exp(-(f-k)/decay):0),0)
const push=(f,k,d=17)=>fl(f,k-4,k+1)*(1-fl(f,k+1,k+d))
const at=(t,from,to)=>t>=from&&t<to
const fade=(el,v)=>{el.style.visibility=v>.002?'visible':'hidden';alpha(el,v)}
const blur=(el,z)=>el.style.filter=z>.2?'blur('+px(z)+')':'none'
const rgba=(r,g,b,a)=>'rgba('+[r,g,b,a].join(',')+')'
const nl=(start,end,build,cls='night')=>shot(start,end,cls,s=>{
  const draw=build(s)
  return t=>draw(t,t*60)
},0)
function optics(root){
  const vault=add(root,'src')
  const output=document.createElement('canvas')
  output.width=W;output.height=H;output.className='optics'
  root.append(output)
  const ctx=output.getContext('2d',{alpha:false})
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  // 使用原有光学组件的实时像素缓冲，按需要重投影，保留同一时刻的相位。
  function lens(id,res,phase=t=>t,begin=-1,end=100){
    const obj=symbol(vault,id,res,'pale')
    obj.phase=phase
    obj.clip=t=>at(t,begin,end)
    const glass=obj.querySelector('canvas')
    if(glass.width!==res)throw Error('采样尺寸异常 '+id+' / '+glass.width)
    return glass
  }
  function stroke(glass, x,y,d,angle=0,opacity=1,soft=0,ratio=1){
    if(d<.4||opacity<.001)return
    const h=d*.6
    ctx.save()
    ctx.translate(960+x,540+y)
    ctx.rotate(angle*rad)
    ctx.scale(1,ratio)
    ctx.globalAlpha=clamp(opacity)
    if(soft>.25)ctx.filter='blur('+px(soft)+')'
    ctx.drawImage(glass,-h,-h,d*1.2,d*1.2)
    ctx.restore()
  }
  // 同一帧按快门窗口采样多个相邻机位，快速贴面掠过时压低边缘频闪。
  const exposure=document.createElement('canvas')
  exposure.width=W;exposure.height=H
  const sum=exposure.getContext('2d',{alpha:false})
  function camera(f,fn,count=1,bg='#050608'){
    for(let i=0;i<count;i++){
      ctx.fillStyle=bg
      ctx.fillRect(0,0,W,H)
      const frame=f+(i-(count-1)/2)*.56/count
      fn(frame/60,frame)
      if(count>1){
        sum.globalAlpha=1/(i+1)
        sum.drawImage(output,0,0)
      }
    }
    if(count>1)ctx.drawImage(exposure,0,0)
  }
  return {ctx,lens,stroke,camera,output}
}


const S=fl,each=seq
const peak=(t,b,w)=>exp(-((t-b)**2)/(w*w))
const camera=(rig,x,y,k,angle=0,tilt=0,yaw=0)=>{
  rig.style.transform='perspective(1880px) rotateZ('+angle+'deg) rotateX('+tilt+'deg) rotateY('+yaw+'deg) scale('+k+') translate('+px(-x)+','+px(-y)+')'
}
function line(rig,n,y,cls='lime',size=160) {
  const row=add(rig,'plane')
  move(row,0,y)
  const icon=symbol(row,n,920,cls)
  move(icon,0,0,size/920)
  const label=center(row,'status',gallery[n-1].text,{fontSize:px(size)})
  const w=label.offsetWidth
  const x=w/2+size
  move(label,x,0)
  return {row,icon,label,x,aim:(w+.5*size)/2,y}
}
function typeIn(line,t,origin) {
  const {label,x}=line
  const q=out(t,origin,origin+.42)
  move(label,x+42*(1-q),0)
  label.style.clipPath='inset(0 '+(1-q)*100+'% 0 0)'
}
function trackCircle(node,i){
  const c=node.querySelectorAll('circle')[i]
  return [c.cx.baseVal.value,c.cy.baseVal.value].map(v=>160*v/24)
}

// 从取景框边缘沿一颗运动中的点后退，层叠的六点归回行内位置。
nl(0,4,s=>{
  const rig=add(s,'plane')
  const hero=line(rig,77,0)
  hero.icon.phase=t=>t+.928
  const duplicates=seq(10,i=>{
    const clone=symbol(rig,77,720,i%2?'pale':'ice')
    clone.phase=t=>t+.928+i*.071
    return clone
  })
  return (t,f)=>{
    const [x,y]=trackCircle(hero.icon,2)
    const l=1-E(f,4,58), snap=steps(f,[23,45,60],5,11)
    const layers=fl(f,21,65)*(1-fl(f,86,137))
    const swing=fl(f,35,127)
    const back=E(f,114,163), glide=E(f,204,238)
    const q=back-glide, lift=sin(PI*glide)
    const turn=-49+16*snap+18*layers-24*sin(PI*swing)+87*glide
    const z=5.37+11.8*l+4.8*pow(l,4)-1.25*layers-3.96*q+.22*sin(t*4.5)-.3*glide
    camera(rig,x*l+q*hero.aim, y*l+16*layers*sin(PI*swing),z,turn,15*l-34*layers+19*lift,(-43+86*swing)*layers+29*lift)
    duplicates.forEach((a,i)=>{
      const j=i+1
      const spread=j*32*layers
      const xx=(.8-swing*1.65)*spread,yy=.29*spread*sin(swing*tau)
      a.style.transform='translate3d('+px(xx)+','+px(yy)+','+px(-j*122)+') rotate('+(-7*j*layers)+'deg) scale('+(160/720)+')'
      alpha(a,.45*layers*(1-i*.087))
    })
    alpha(hero.label,fl(q,.36,.91))
    typeIn(hero,t,2.23)
  }
})
// 六点换行以同一轴线衔接。沿弧形排布的点阵与方格从侧面接连掠过。
nl(4,8.5,s=>{
  const rail=add(s,'plane')
  const ids=[97,90,67,88,65,86,21]
  const slots=ids.map((n,i)=>{
    const el=symbol(rail,n,960,i===0||i===4?'lime':i===1||i===5?'pale':'ice',.2)
    el.phase=t=>t+.031*i
    return el
  })
  const incoming=Array.from(slots[0].querySelectorAll('circle'))
  return (t,f)=>{
    const entrance=out(f,0,35)
    const settled=E(f,-1,17)
    incoming.forEach((dot,i)=>{
      const j=[4,3,2,1,0,5][i]
      const a=(j-1.5)*PI/3
      const dist=j%2?4.55:9.15
      for(const [key,value] of Object.entries({cx:dist*cos(a),cy:dist*sin(a),opacity:j%2?1:.64,r:j%2?2.16:2})){
        if(key==='r')dot.setAttribute(key,lerp(value,2,settled))
        else dot.setAttribute(key,lerp(value,+dot.getAttribute(key),settled))
      }
    })
    const angle=steps(f,[58,91,122,153,184,234],12,15)
    const streak=sin(PI*angle)**2
    const fly=fl(f,220,268)
    const d=1-.23*streak+.079*kick()+.073*cos(t*4.8)+.71*reach(f,248,270)
    const rock=fl(f,25,91)-fl(f,111,179)
    const bank=86*(1-entrance)-33*rock+25*sin(PI*fl(f,156,253))-30*fly
    rail.style.transform='perspective(1770px) rotateZ('+bank+'deg) rotateX('+(-29*streak+12*rock)+'deg) scale('+d+')'
    slots.forEach((el,i)=>{
      const u=i-angle,a=.794*u
      const x=1580*sin(a),y=-65*u+120*sin(a)*cos(t*2.4),z=1270*(cos(a)-1)
      const k=lerp(.818/d,.945+.06*sin(t*2.3+i)+.061*kick(),i===0?entrance:1)
      const spin=-46*u*(.56+streak*.44)+(i===6?30*fly:0)
      el.style.transform='translate3d('+[px(x),px(y),px(z)].join(',')+') rotateY('+(-a/rad*.8)+'deg) rotateZ('+spin+'deg) scale('+k+')'
      const show=(1-fl(abs(u),.75,1.78))*(1-.77*fl(abs(u),.55,1.22))
      fade(el,show*(i?fl(f,28,53):1)*(i<6?1-fly:1))
    })
  }
})
// 晶棱的六个尖角和下一帧方块的轮廓在同一组轴线上。
nl(8.5,10,s=>{
  const {lens,stroke,camera}=optics(s)
  const crystal=lens(82,1072,t=>.3+t)
  return (_,f)=>camera(f,(t,n)=>{
    const relax=out(n,0,38), ring=fl(n,0,29)-fl(n,49,85)
    const z=1.78-.998*relax+.218*fl(n,53,90)
    const d=797*z*(1+.05*kick()*ring)
    const rot=60*steps(n,[15,30,60],6,12)+60*fl(n,0,85)
    const drift=sin(PI*fl(n,0,88))
    const x=250*sin(t*5.1)*drift,y=97*cos(4.1*t)*drift
    for(let i=0;i<6;i++){
      const a=(rot+60*i)*rad
      const r=d*(1.72-.72*ring)
      stroke(crystal,x+r*cos(a),y+r*sin(a),d*.95,rot+60*i,.89*ring)
    }
    stroke(crystal,x,y,d,rot)
  },3)
})

// 在重拍上从晶面切到同一外轮廓的等轴方块，三片分开后，机位穿进叠页的间隙。
nl(10,12,s=>{
  const block=symbol(s,21,887,'ice',.396)
  const sides=Array.from(block.querySelectorAll('polygon'))
  const aisle=add(s,'plane')
  const pages=seq(9,i=>symbol(aisle,83,1024,i===4?'pale':'ice'))
  pages.forEach((p,i)=>p.phase=t=>.48+t*1.2+.09*i)
  return (t,f)=>{
    const split=E(f,20,49), rush=E(f,76,120)
    const side=fl(f,18,62)*(1-fl(f,69,112))
    move(block,0,0,1+.13*fl(f,0,23)+2.65*split,-38*split)
    sides.forEach((el,i)=>{
      const a=-PI/2+tau*i/3
      el.setAttribute('transform','translate('+[cos(a)*13*split,sin(a)*13*split].join(' ')+')')
    })
    fade(block,1-fl(f,28,49))
    const turn=steps(f,[53,66,81,94],6,9)
    const roll=-29*side+72*rush+4*turn
    aisle.style.transform='perspective(1600px) rotateZ('+roll+'deg) rotateY('+(-48*side)+'deg) rotateX('+(24*side)+'deg)'
    pages.forEach((el,i)=>{
      const j=i-4
      const delta=j+1.52*sin(PI*fl(f,38,111))
      const fly=fl(f,17+abs(j)*1.5,43+abs(j)*1.5)
      const z=-abs(delta)*159
      const mag=(.79+.245*rush+2.47*reach(f,98,120))*(1+.064*kick())
      el.style.transform='translate3d('+px(delta*885)+','+px(-91*delta)+','+px(z)+') scale('+mag*fly+')'
      fade(el,fly*(1-fl(abs(delta),.4,3.2))*(j===0?1:side))
    })
  }
})


// 以排版滚筒接住上一镜的叠页，字号和透视随焦点深度联动。
nl(12,16,s=>{
  const drum=add(s,'plane')
  const tracks=[28,16,22,38,42,33,43]
  const words=tracks.map((n,i)=>symbol(drum,n,308,i===3||i===5?'lime':i===4?'ice':'pale',[.2,.52,.96,-1.15,.31,.3,.6][i]))
  return (t,f)=>{
    const q=out(f,0,43)
    const shift=E(f,69,95)
    const next=E(f,146,176)
    const index=2+shift+next
    const reach=E(f,213,244)
    const pan=sin(shift*PI)-sin(next*PI)
    const rise=sin(PI*fl(f,3,146))
    const zoom=1.03+1.26*(1-q)+.117*rise+.33*pan**2+.034*kick()+3.74*reach
    const turn=43*(1-q)+14*pan-9*rise-38*reach
    const aim=-409*(1-q)+94*pan-77*sin(t*3)*rise+416*reach
    drum.style.transform='perspective(1750px) rotateZ('+turn+'deg) rotateY('+(-22*(1-q)+32*pan-12*rise)+'deg) scale('+zoom+') translateX('+px(-aim)+')'
    words.forEach((el,i)=>{
      const r=i-index,a=r*.70
      const y=661*sin(a),z=661*(cos(a)-1)
      el.style.transform='translate3d(0,'+px(y)+','+px(z)+') rotateX('+(-a/rad)+'deg)'
      const near=1-fl(abs(r),.4,1.05)
      fade(el,(.33+.67*near)*(1-fl(abs(r),1.03,2.22))*(1-reach*(1-near)))
    })
  }
})
// 把光瞳中心对准经线，保留外圆的尺寸和最后一帧的方向。
nl(16,17,s=>{
  const {lens,stroke,camera}=optics(s)
  const iris=lens(87,1144,t=>2.2+t)
  return (_,f)=>camera(f,(t,n)=>{
    const u=(2.2+t)*tau/3.2
    const p=u-.16*sin(2*u), a=p-1.18
    const tilt=-.42+.28*sin(p)
    const r=.56+.09*cos(p)
    const h=.12*sin(p)+r*cos(a),v=-.084*cos(p)+r*sin(a)/(1.34-.27*cos(p))
    const dolly=fl(n,0,59), v2=steps(n,[22,45],6,9)/2
    const d=2380-1100*dolly-532*v2
    const roll=-40+62*dolly-22*v2
    const theta=tilt+roll*rad
    const x=-(h*cos(theta)-v*sin(theta))*d/2*(1-dolly)
    const y=-(h*sin(theta)+v*cos(theta))*d/2*(1-dolly)
    stroke(iris,x,y,d,roll)
  },f<40?3:1)
})
// 侧向滑过状态行，进入回复符号的点列。
const waterCut=1342/60
nl(17,waterCut,s=>{
  const stage=add(s,'plane')
  const list=[96,53,79].map((id,i)=>line(stage,id,0,i===0?'ice':i===1?'pale':'lime'))
  list.forEach(({icon},i)=>{icon.phase=t=>i===0?t:t+1.9})
  return (t,frame)=>{
    const f=frame-30
    const orbit=fl(f,-30,75), loose=E(f,36,101)
    const v=E(f,133,166),v2=E(f,196,224), step=v+v2
    const focus=E(f,239,270),push=reach(f,269,292)
    const arc=sin(PI*loose),lift=sin(PI*v)-sin(PI*v2)
    const x=lerp(list[0].aim,list[1].aim,v)-80*v2
    const punch=accents(f,[53,75,90,143,150,173,195,210],8)
    const z=5.343+.9*sin(PI*orbit)-3.91*loose+.12*step+.045*punch+.20*lift+4.02*focus+17.77*push
    const roll=-24+24*orbit+13*arc-11*lift+89*focus+21*push
    camera(stage,x*loose*(1-focus)**2.4,-18*arc,z,roll,26*arc-25*lift,-33*arc+24*lift+20*sin(PI*focus))
    list.forEach(({row,icon,label,x:dx},i)=>{
      const delta=i-step
      const place='translate3d(0,'+px(253*delta)+','+px(-abs(delta)*110)+') rotateX('+delta*22+'deg)'
      label.style.transform=place+' translateX('+px(dx)+')'
      icon.style.transform=place+' scale('+(160/920)+')'
      const vis=1-fl(abs(delta),.42,1)
      const adj=.24*(1-fl(abs(delta),1,1.69))*fl(f,96,132)*(1-fl(f,219,244))
      fade(icon,max(adj,vis))
      fade(label,max(adj,vis)*fl(loose,.32,.9)*(1-fl(focus,.18,.57)))
    })
  }
})
// 落在同一圆心的水镜。外沿在下一拍等径接到两滴墨重合的一帧。
nl(waterCut,24,s=>{
  const {lens,stroke,camera}=optics(s)
  const water=lens(95,1136,t=>2.4-98/60+t)
  return (_,f)=>camera(f,(t,n)=>{
    const swing=fl(n,17,78)
    const point=sin(PI*swing)
    const x=344*point*cos(t*4.5), y=93*point*sin(4.16*t)
    const d=610+270*sin(PI*fl(n,0,88))
    const tilt=-40+87*swing
    for(const dir of [-1,1]){
      const w=dir*(1432-567*point)
      stroke(water,x+w*cos(tilt*rad),y+w*sin(tilt*rad),d*.82,tilt,.67*point,7)
    }
    stroke(water,x,y,d,tilt-47)
  },2)
})


// 融墨完全重叠时直径是画幅的 10.4/24。以相同大小接水镜，再从交汇处穿入双线。
nl(24,26,s=>{
  const ink=symbol(s,78,1408,'pale')
  ink.phase=t=>1.2*t
  const beads=Array.from(ink.querySelectorAll('circle'))
  const line=symbol(s,81,1160,'lime')
  line.phase=t=>2.8+t
  return (t,f)=>{
    const spread=fl(f,3,29)
    const flip=E(f,52,68)
    const angle=(35-35*cos(t*PI))*.36-71*flip+61*E(f,77,120)
    const d=1+.17*spread+.079*sin(t*6.28)+2.83*reach(f,103,120)
    const light=f>=60
    s.className=light?'light':'night'
    ink.className='center '+(light?'dark':'pale')
    move(ink,0,0,d,angle)
    const enter=fl(f,114,120)
    move(line,0,0,3.62+2*(1-enter),-33-18*(1-enter))
    const edge=(Number(beads[0].getAttribute('r'))-abs(Number(beads[0].getAttribute('cx'))))*1408/24
    line.style.clipPath='circle('+px(max(0,edge-1)*d/(3.62+2*(1-enter)))+' at center)'
    fade(line,enter)
  }
})
// 双线穿引置于纵深不同的平面上，一次大幅横摇后收束成同一条曲线。
nl(26,28,s=>{
  const track=add(s,'plane')
  const threads=seq(17,i=>{
    const el=symbol(track,81,1160,'pale')
    el.phase=t=>4.8+t+(.05*(i-8))
    return el
  })
  return (t,f)=>{
    const open=out(f,0,48)
    const roll=E(f,25,75)
    const point=fl(f,0,44)*(1-E(f,69,117))
    const rush=reach(f,97,120)
    const rot=-33+33*open+17*point-35*sin(PI*roll)
    const z=1+2.62*(1-open)+1.4*rush
    track.style.transform='perspective(1540px) rotateZ('+rot+'deg) rotateY('+(-52*point+93*roll*point)+'deg) scale3d('+[z,z,z].join(',')+')'
    threads.forEach((el,i)=>{
      const j=i-8
      const x=j*58*point
      const y=(j*107-136*sin(PI*roll))*point
      const zz=-abs(j)*96*point
      const q=j===0?1:.51*(1-abs(j)*.087)*point
      el.style.transform='translate3d('+[px(x),px(y),px(zz)].join(',')+') scale('+(1+.082*kick()*point)+')'
      el.style.setProperty('--foreground',j===0?'var(--acid)':'var(--ice)')
      fade(el,q)
    })
  }
})


const spokeIds=[37,76,84,64,51,58,25,47,40,44]
function dial(s) {
  const table=add(s,'plane')
  const size=115, radius=294
  const glyphs=spokeIds.map((id,i)=>{
    const a=symbol(table,id,952,'pale')
    const theta=i*2*PI/spokeIds.length
    move(a,radius*sin(theta),-radius*cos(theta),size/952,theta*180/PI)
    return a
  })
  const heart=symbol(table,100,924,'lime')
  return {table,glyphs,heart,radius}
}

// 镜头穿过声纹圆心，沿圆弧逐个接住旋瓣、星簇与三向换轴。
shot(28,40,'night',s=>{
  const {table,glyphs,heart,radius}=dial(s)
  const conclude=finale(s,table,glyphs,heart)
  return t=>{
    if(t>=4)return conclude(t-4)
    const steps=[E(t,.77,1.27),E(t,1.84,2.33),E(t,2.68,3.14)]
    const swing=steps.reduce((a,b)=>a+b)*36
    const pull=out(t,0,.62)
    const moveAround=steps.reduce((a,b)=>a+sin(PI*b),0)
    const release=E(t,2.91,3.62)
    const pan=E(t,2.94,4.05)
    const rr=radius*(1-E(t,3.116,3.68))
    const tilt=fl(t,0,.77)
    const k=7.93-1.87*moveAround-6.7*release+12.5*(1-pull)
    const aim=swing*rad
    const angle=-swing-82*pan-41*(1-tilt)+22*moveAround
    camera(table,rr*sin(aim),-rr*cos(aim),k*(1+.019*kick()),angle,19*moveAround-28*sin(PI*release),-35*moveAround+28*sin(PI*tilt))
    glyphs.forEach((a,i)=>{
      const diff=abs(i-swing/36),r=min(diff,10-diff)
      if(i===0||i===2) {
        const pct=100*(1-fl(t,3.22,3.89))
        const color='color-mix(in srgb,var('+(i===0?'--acid':'--ice')+') '+pct+'%,var(--paper))'
        a.style.setProperty('--foreground',color)
        a.style.setProperty('--primary',color)
      }
      alpha(a,max(release,.18+.82*(1-S(r,.45,1))))
    })
    move(heart,0,0,(168+7*kick())/924,0)
    alpha(heart,E(t,3.1,3.43))
  }
},0)

// 遵循品牌文件中逐行绘制的字形，每个像素先由一枚真实动效占位。
function letterSites(mark) {
  const points=[]
  for(const path of mark.querySelectorAll(':scope>svg>path')){
    for(const [,x,y,w] of path.getAttribute('d').matchAll(/M(\d+) (\d+)h(\d+)v1/g)){
      for(let i=0;i<+w;i++)points.push({x:(+x+i-30.5)*18,y:(+y-3)*18})
    }
  }
  if(points.length!==141)throw Error('字标几何已更新')
  return points.sort((a,b)=>a.x-b.x||a.y-b.y)
}
function signature(s) {
  const mark=center(s,'brand',logo)
  const caption=center(s,'status tagline','为 AI 工具设计的 101 款极简加载动效')
  const url=center(s,'address','github.com/Bavoch/loading-lab')
  const face=mark.querySelector('.brand-face')
  const strokes=[...mark.querySelectorAll(':scope>svg>path')]
  ;[mark,caption,url].forEach(a=>alpha(a,0))
  return {mark,caption,url,face,strokes}
}
function finale(s,table,glyphs,heart){
  const {mark,caption,url,face,strokes}=signature(s)
  const targets=letterSites(mark)
  const order=[86,97,17,83,75,76,21,77,96,88,79,30,92,39,78,81,12,74,25,80,91,9,67,71,90,65,94,1,41,85,27,34,15,5,14,19,45,24,57,29,35,64,66,23,53,18,6,60,63,47,58,50,8,51,48,37,26,36,44,84,31,40,11,55,2,7,20,100]
  let k=0
  const rings=[10,18,28,38,47].flatMap((cnt,r)=>each(cnt,j=>{
    const id=order[k%order.length],n=k++
    const base=r?164:952
    const a=r?symbol(table,id,base,'pale',n*.013):glyphs[j]
    if(r){
      alpha(a,0)
      a.phase=t=>t+.19*n
      a.clip=t=>t>3.9&&t<8.21
    }
    const theta=j*2*PI/cnt
    const rad=[294,487,682,866,1055][r]
    const twist=[.91,-.82,.64,-.55,.36][r]
    const finalX=rad*sin(theta+twist)
    return {a,n,r,j,cnt,theta,rad,twist,base,finalX}
  })).sort((a,b)=>a.finalX-b.finalX)
  return t=>{
    s.style.clipPath='none'
    const open=E(t,-.04,.93), wide=E(t,.78,1.81)
    const arc=sin(PI*open),float=sin(PI*wide)
    const close=E(t,1.87,3.19),lock=E(t,3.41,4.05)
    const turn=E(t,-.1,2.52), hit=kick()
    const bank=1.23-.44*open-.344*wide+1.015*close-.23*lock-.067*S(t,4,8.31)
    const size=bank*(1+.019*hit*(1-close))
    const dip=-89*E(t,3.95,4.91)
    const roll=-190-170*turn
    camera(table,-136*arc+115*float,-dip/size+143*arc-45*float,size,roll,-31*arc+21*float,16*float-11*arc)
    const ringTurn=E(t,0,2.356)

    rings.forEach(({a,n,r,j,cnt,theta,rad,twist,base},i)=>{
      const site=targets[i]
      const arrive=r===0?1:out(t,.05+.325*(r-1)+.12*j/cnt,.68+.325*(r-1)+.12*j/cnt)
      const delta=.18*(site.x/558)+.045*(site.y/54)
      const q=E(t,1.69+delta,2.992+delta)
      const phase=theta+twist*ringTurn-.42*(1-arrive)
      const length=rad*(.71+.29*arrive)
      const x=lerp(length*sin(phase),site.x,q)
      const y=lerp(-length*cos(phase),site.y,q)
      const beat=peak(t,.4*r+.47,.12)*.085
      const sz=lerp((r?129:115)*(1+beat+.022*hit),18.5,q)
      const late=E(t,3.48+.13*site.x/558,4+.08*site.x/558)
      move(a,x,y,sz*arrive/base,(phase*180/PI-360*Math.round(phase/(2*PI)))*(1-q))
      alpha(a,arrive*(1-late))
    })
    const shrink=E(t,1.82,2.84)
    move(heart,-387*shrink,0,(168+7*hit)/924)
    alpha(heart,1-S(t,2.04,2.48))
    alpha(mark,1)
    move(mark,0,dip,size)
    alpha(face,S(t,2.2,2.61))
    strokes.forEach((a,i)=>{
      const start=3.38+.032*i
      alpha(a,.15*S(t,2.99,3.34)+.85*S(t,start,start+.342))
    })
    const q=out(t,4.01,4.81), r=out(t,4.32,5.31)
    alpha(caption,q)
    move(caption,0,180+dip+31*(1-q),size/1.2)
    alpha(url,.78*r)
    move(url,0,263+dip+40*(1-r),size/1.2)
    for(const anim of mark.getAnimations({subtree:true}))anim.currentTime=(t<4?t+.1:4.1+min(t-4,2.91))*1000
  }
}



// 封面使用单独的机位和小图形组合，光瞳只占一个位置。
shot(40,42,'night',s=>{
  const {mark,caption}=signature(s)
  alpha(mark,1);alpha(caption,1)
  move(mark,0,-47,1.327)
  move(caption,0,123,1.169)
  const rows=[[76,97,81,86,87,67,84],[85,77,79,65,64,96,100]]
  rows.forEach((row,j)=>row.forEach((id,i)=>{
    const tint=(j===0?i===2||i===6:i===1||i===4)?'lime':(j===0?i===1:i===5)?'ice':'pale'
    const el=symbol(s,id,356,tint)
    el.phase=t=>t+([.04,.2,.04,.25,.16,.41,.27][i])
    const dx=(i-3)+(j===0?.12:-.12)
    const d=dx/3
    const x=dx*255, y=(j===0?-1:1)*(323+52*d*d)+d*36
    const a=18*d*(j===0?-1:1)+4
    move(el,x,y,(.54+.083*d*d)*(id===87?.966:1),a)
  }))
  return ()=>{}
},.03)
