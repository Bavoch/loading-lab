const {sin,cos,PI,abs,pow,min,max,hypot,exp}=Math
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const S=(t,a,b)=>.5-.5*cos(PI*ramp(t,a,b))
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
// 同一颗点从状态行进入微距，再贴着镜头越过画面。
shot(0,6,'night',s=>{
  const field=add(s,'plane')
  const lines=[76,94,77].map((n,i)=>line(field,n,i*280))
  const [think,,inspect]=lines
  const glyphs=[...think.label.textContent]
  think.label.innerHTML=glyphs.map(c=>'<span>'+c+'</span>').join('')
  const chars=[...think.label.children]
  think.label.style.overflow='hidden'
  return t=>{
    const pull=E(t,.18,1.17), start=S(t,0,.76)
    const list=E(t,1.78,2.65), down=E(t,2.53,3.28), close=E(t,3.28,4.18)
    const arc=sin(PI*close), pivot=S(t,4.17,5.67)
    const drift=S(t,4,5.96), focus=E(t,5.31,5.98), through=pow(ramp(t,5.57,6),3.6)
    const [xx,yy]=trackCircle(inspect.icon,0)
    const k=(6.35-1.22*start)*(1-pull)+pull*(1.56-.16*S(t,1.03,2.08)-.39*list+.18*down)
    const z=lerp(k,5.56-.97*pivot+.42*drift,close)*(1+.014*kick())+3.55*focus+74*through
    const x=think.aim*(pull-.07*sin(PI*pull))*(1-close)+xx*focus
    const y=280*(.83*list+1.17*down)+yy*focus
    camera(field,x,y,z, -30*(1-pull)+3*sin(PI*list)-17*arc+8*sin(PI*drift)-16*sin(PI*focus),24*sin(PI*pull)-22*arc,12*sin(PI*list)-17*arc)
    chars.forEach((ch,i)=>{
      const cue=[.31,.49,.702,.928][i],q=out(t,cue,cue+.36)
      ch.style.transform='translateY('+112*(1-q)+'%)'
    })
    lines.forEach(({row,icon,label},i)=>{
      const u=[1,out(t,1.965,2.44),out(t,2.46,2.92)][i]
      const v=[1-list,list-down,down][i]
      alpha(row,u*(.19+.81*v)*(i<2?1-E(t,3.2,3.75):1))
      if(i>0)typeIn(lines[i],t,[0,2.1,2.64][i])
      if(i===2)alpha(label,1-E(t,3.44,3.83))
    })
  }
},.239)


// 从一枚点内部出发，沿图形列俯冲。在方阵中央将镜头转向字槽。
let rectEdge
shot(6,12.22,'green',s=>{
  const track=add(s,'plane')
  const step=253
  const paper=add(track,'','',{position:'absolute',left:'-3800px',top:px(step/2),background:'var(--paper)',width:'7600px',height:'6000px'})
  const rows=[97,67,88,65,86].map((n,i)=>line(track,n,step*i,'dark'))
  return t=>{
    const open=out(t,0,.46), pan=E(t,.58,1.28), reset=E(t,1.51,1.945)
    const jumps=[1.977,2.52,3.05,3.966].map((t0,i)=>E(t,t0-(i===0?.26:.172),t0+(i===0?.25:.182)))
    const dy=jumps.reduce((a,b)=>a+b,0)
    const drift=sin(PI*dy/4)
    const ride=pan-reset

    const back=E(t,4.25,5.08), dive=E(t,5.46,6.1)
    const draw=sin(PI*back)
    const x=rows[0].aim*ride+rows[4].aim*(back-dive)-45*drift+35*draw
    const y=step*dy
    const advance=E(t,1.42,1.87)
    alpha(paper,S(t,.17,.32))
    paper.style.transform='translateY('+px(620*(1-advance))+')'
    rectEdge=rows[4].icon.querySelectorAll('rect')[3]
    const zoom=(.32+5.23*open-.56*S(t,.15,1.47)-3.63*ride-.86*drift+.65*S(t,3.36,4)-4.06*back+5.54*dive)
    const roll=22*(1-open)-7*sin(PI*pan)+22*drift-7*draw
    camera(track,x,y,zoom*(1+.027*kick()),roll,-25*drift-13*draw,16*sin(PI*pan)+16*drift)
    rows.forEach(({label,icon,row},i)=>{
      const d=abs(dy-i)
      const vis=i===0?ride:i===4?back-dive:0
      alpha(label,S(vis,.12,.87))
      if(i===0)alpha(icon,.04+.96*open)
      if(i!==0)alpha(row,S(t,1.7,1.9)*(1-.76*S(d,.29,1.2))*(i===4?1:1-S(t,4.19,4.48)))
    })
  }
},.093)

// 延用方格靠左下的实测屏幕边界，把块面打开成一整块排字区。
shot(11.6,16.48,'night',s=>{
  const rig=add(s,'plane')
  const pitch=460
  const entries=[16,22,38,42,33,28].map((id,i)=>{
    const a=symbol(rig,id,320,i===3?'lime':'pale',[.16,.47,-.33,0,.68,.07][i])
    move(a,0,(i-2)*pitch)
    return a
  })
  return local=>{
    const t=local-.4
    const cut=E(t,-.24,.22)
    if(cut<1){
      const {left,top,right,bottom}=rectEdge.getBoundingClientRect()
      const r=1-cut
      s.style.clipPath='inset('+[top,1920-right,1080-bottom,left].map(n=>px(n*r)).join(' ')+')'
    }else s.style.clipPath='none'
    const entrance=out(t,-.13,.75)
    const roll=S(t,.28,1.75)
    const next=E(t,1.68,2.29)
    const spread=E(t,2.97,3.66)
    const pass=E(t,3.73,4.29)
    const swell=sin(roll*PI),arch=sin(PI*next)
    const aim=lerp(-389,0,entrance)+swell*(-268+570*roll)+125*arch+90*sin(PI*spread)
    const y=(next-.41*spread+4.6*pass)*pitch
    const z=1.08+.97*(1-entrance)+.61*swell-.55*spread+.19*arch
    camera(rig,aim,y,z*(1+.017*kick()),-10*(1-entrance)-6*swell+12*arch-8*sin(PI*spread)+11*pass,12*arch-17*sin(PI*spread),-9*swell+21*arch)
    entries.forEach((a,i)=>{
      const visible=i===2?1-.8*next:i===3?.94*next:0
      const layer=S(t,.54,1.8)*S(t,1.51,1.83)
      const fold=S(t,3.14,3.61)
      const u=i===2?visible: i===3?max(visible,.36*layer):.34*fold
      alpha(a,u*S(t,-.18,.022))
    })
  }
},1.38)


// 提问是示范行文。回复区的文案、间距和图形共同组成 1em 状态行。
shot(15.8,24,'night conversation',s=>{
  const track=add(s,'plane')
  const request=center(track,'request','怎样让加载动效不打断阅读？')
  const rows=[96,53,79].map(n=>line(track,n,0))
  const wide=(request.offsetWidth-40)/2+146
  move(request,wide+260,-455)
  return local=>{
    const t=local-.2
    const enter=out(t,-.2,.52)
    const view=E(t,1.19,2.27), retreat=E(t,2.47,3.32)
    const lean=E(t,4.63,5.56), settle=E(t,5.62,6.33)
    const push=E(t,7.26,8.001), snap=sin(PI*push)
    const x=rows[0].aim*view+(wide-rows[0].aim)*retreat-lean*(wide-rows[1].aim)-settle*(rows[1].aim-rows[2].aim)-push*rows[2].aim
    const y=-220*(retreat-lean)
    const k=6.21-.93*S(t,.15,1.71)-3.86*view-.85*retreat+.75*lean+.13*settle+4.8*push
    camera(track,x,y+455*(enter-1),k,-132*(1-enter)-13*(1-view)+11*sin(PI*view)+2*sin(PI*lean)+23*snap,18*sin(PI*view)-19*snap,16*sin(PI*lean))
    alpha(s,S(t,-.17,.061))
    alpha(request,retreat*(1-lean))
    const step=E(t,3.784,4.223)+E(t,5.89,6.29)
    rows.forEach(({row,label,icon},i)=>{
      const r=i-step, p=abs(r)
      move(row,0,r*193)
      alpha(row,1-S(p,.08,.93))
      alpha(label,S(view,.28,.88)*(1-S(push,.12,.71)))
      row.style.clipPath=p<.001?'none':'inset('+px(-103-r*193)+' -1560px '+px(-103+r*193)+' -500px)'
    })
  }
},.62)


// 点列保持相位反相换色，沿三行文字的书写方向接到双线穿引。
shot(24,29.27,'light',s=>{
  const strip=add(s,'plane')
  const unit=226
  const symbols=[53,79,63,81].map((n,i)=>{
    const a=symbol(strip,n,1150,'dark')
    move(a,(i-1)*unit,0,160/1150)
    return a
  })
  const label=center(strip,'status',gallery[80].text)
  const aim=(label.offsetWidth+80)/2
  move(label,2*unit+160+label.offsetWidth/2,0)
  return t=>{
    const widen=E(t,.15,.82), nudge=E(t,1.23,1.91), shift=E(t,2.33,2.87)
    const grit=S(t,1.89,2.52), expose=E(t,3.35,4.16)
    const roll=sin(shift*PI)
    const zoom=6.25-3.64*widen+3.63*nudge-.62*grit+1.2*shift-.92*roll-5.23*expose-.14*S(t,3.32,5)
    const angle=-14*sin(PI*widen)+13*sin(PI*nudge)-26*roll-8*sin(PI*expose)
    const x=(nudge+shift)*unit+aim*expose
    camera(strip,x,0,zoom*(1+.016*kick()),angle, -19*sin(PI*nudge)+18*sin(PI*expose),27*sin(PI*widen)-27*sin(PI*nudge)+28*roll)
    symbols.forEach((a,i)=>{
      const inFocus=i===3?1:1-S(t,i===0?1.25:i===1?1.57:2.62,i===0?1.5:i===1?1.85:2.86)
      const entrance=i===3?S(t,1.87,2.25):1
      alpha(a,entrance*inFocus)
    })
    alpha(label,S(expose,.27,.89))
  }
},8.82)
// 十个符号绕同一圆心排布，机位沿圆周追随，离轴后才看清这个大圆。
const spokeIds=[85,64,66,84,51,58,25,47,40,44]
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
shot(28.68,40,'night',s=>{
  const {table,glyphs,heart,radius}=dial(s)
  const conclude=finale(s,table,glyphs,heart)
  return local=>{
    if(local>=3.32)return conclude(local-3.32)
    const t=local-.32
    const iris=E(t,-.32,.23)
    s.style.clipPath='circle('+px(1380*iris)+' at '+lerp(25,50,iris)+'% 50%)'
    const j0=E(t,.28,.794),j1=E(t,.998,1.602),j2=E(t,1.864,2.24)
    const swing=(j0+j1+j2)*36
    const release=E(t,1.83,2.565),twirl=E(t,1.99,3)
    const sweep=sin(PI*j0)+sin(PI*j1)+sin(PI*j2)
    const from=1-out(t,-.13,.36)
    const k=7.72-1.64*sweep-6.49*release+2.45*from
    const rr=radius*(1-E(t,2.054,2.65))
    const aim=swing*PI/180
    camera(table,rr*sin(aim),-rr*cos(aim),k*(1+.019*kick()),-swing-82*twirl+34*from,-11*from+12*sweep-22*sin(PI*release),-24*sweep)
    glyphs.forEach((a,i)=>{
      const inView=abs(i-swing/36)
      alpha(a,max(release,.26+.74*(1-S(min(inView,10-inView),.47,1))))
    })
    move(heart,0,0,(168+7*kick())/924,0)
    alpha(heart,E(t,2.07,2.39))
  }
},.56)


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
      a.clip=t=>t>3.52&&t<8.21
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


// 单独输出宣传封面。
shot(40,42,'night',s=>{
  const {mark,caption}=signature(s)
  alpha(mark,1);alpha(caption,1)
  move(mark,0,-53,1.308)
  move(caption,0,116,1.19)
  const items=[
    [76,97,81,86,96,84],
    [85,77,79,65,64,100]
  ]
  items.forEach((row,j)=>row.forEach((id,i)=>{
    const a=symbol(s,id,219,(j===0?i===2||i===5:i===0||i===3)?'lime':'pale')
    const x=(i-2.5)*297
    const y=(j===0?-1:1)*369
    move(a,x,y,1)
    a.phase=t=>t+[.04,.2,0,.25,.16,.41][i]
  }))
  return ()=>{}
},.04)

