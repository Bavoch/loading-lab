// REFRACTION · 帧号从零开始，前景和摄影机使用同一时钟。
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

// 以正在移动的蓝色光弧为跟焦点，松开焦点露出整只光瞳，再俯冲至瞳孔。
nl(0,4,s=>{
  const {lens,stroke,camera}=optics(s)
  const iris=lens(87,1256,t=>.055+t*.815)
  const flank=lens(73,410,t=>.82+t*.76,.44,3.79)
  return (_,f)=>camera(f,(t,n)=>{
    const phase=(.055+.815*t)*tau/3.2
    const p=phase-.16*sin(phase*2)
    const a=p-1.18
    const tilt=-.42+.28*sin(p)
    const r=.56+.09*cos(p)
    const u=.12*sin(p)+r*cos(a),v=-.084*cos(p)+r*sin(a)/(1.34-.27*cos(p))
    const run=steps(n,[23,45,60],4,9)
    const wide=.16*run+.52*fl(n,10,108)
    const echo=steps(n,[143,165,180],4,9)
    const dive=reach(n,193,240)
    const roll=-38+15*run+12*sin(t*1.83)+16*echo+117*dive
    const angle=tilt+rad*roll
    const d=2860*pow(.283,wide)*(1+.046*sin(4*t))*(1+.055*echo)+2350*dive
    const track=1-fl(n,13,90)
    const x=-(u*cos(angle)-v*sin(angle))*d/2*track+293*sin(t*2.1)*wide*(1-fl(n,143,210))
    const y=-(u*sin(angle)+v*cos(angle))*d/2*track-79*sin(t*2.67)*wide*(1-fl(n,158,209))
    const opening=fl(n,50,107)*(1-fl(n,181,228))
    for(const sign of [-1,1]){
      const drift=sign*(1450-474*opening+echo*27)
      stroke(flank,drift+x*.33,-181*sign+59*sin(t),700+70*sin(t+sign),sign*71,.74*opening,7.8)
    }
    stroke(iris,x,y,d,roll)
  },f>214?4:1)
})

// 流光薄膜和极幕共用一条波峰。沿着银边平移，低鼓切入材质内部。
nl(4,6,s=>{
  const {lens,stroke,camera}=optics(s)
  const film=lens(70,1200,t=>.42+t*1.1)
  return (_,f)=>camera(f,(t,n)=>{
    const swing=out(n,0,49)
    const bank=fl(n,29,95)
    const flight=reach(n,94,120)
    const d=3200-2220*swing+302*bank+1450*flight
    const x=290-742*swing+910*bank-399*flight
    const y=-69+121*sin(3*t)
    const roll=-23+31*swing-35*bank+7*flight
    const l=fl(n,14,38)*(1-fl(n,80,102))
    for(const sign of [1,-1]){
      stroke(film,x+sign*(d*.94+131),y-sign*230,d*.88,roll+90*sign,.89*l,3)
    }
    stroke(film,x,y,d*(1+.028*kick()),roll)
  },(f<21||f>104)?3:1)
})
nl(6,8,s=>{
  const {lens,stroke,camera}=optics(s)
  const orb=lens(89,1192,t=>1.12+t*1.22)
  const veil=lens(99,560,t=>.25+t,.25,2.01)
  return (_,f)=>camera(f,(t,n)=>{
    const peel=out(n,0,59)
    const pass=E(n,31,99)
    const swing=E(n,85,119)
    const k=steps(n,[15,30,53,66,92],4,7)
    const x=170+355*peel-1018*pass+481*swing
    const y=160*sin(t*3.06)-102*(1-peel)
    const d=2770-1850*peel-89*pass+122*swing
    stroke(orb,x,y,d,-7+38*peel-9*k+24*swing)
    const foreground=fl(n,15,57)
    const v2=fl(n,87,120)
    const q=fl(n,39,110)
    stroke(veil,-1420+2420*q+1010*v2,380-708*q,975-517*sin(PI*q)+530*v2,-50+96*q,.9*foreground,1.5+20*(1-sin(PI*q)))
  },(f<23||f>89)?3:1)
})

// 对角线高光牵动翻滚，三枚透镜在重音处交叉换位。
nl(8,10,s=>{
  const {lens,stroke,camera}=optics(s)
  const tile=lens(93,1176,t=>.12+t*1.15)
  return (_,f)=>camera(f,(t,n)=>{
    const settle=out(n,0,40), sweep=E(n,27,65), roll=E(n,57,102)
    const spin=-28+28*settle+74*sweep+61*roll
    const unit=1140-309*settle+146*roll+90*kick()
    const pushIn=reach(n,99,120)
    const focus=1.36*(1-settle)+1.2*pushIn
    const travel=1-sweep-roll
    const tilt=-29+20*sweep+33*roll
    for(const j of [-2,2,-1,1,0]){
      const relative=(j-travel)
      const q=fl(abs(relative),0,1.77)
      const mag=(1+focus)*(1-.27*q)
      const interval=(unit*1.14)*(1+focus)
      const x=cos(tilt*rad)*relative*interval,y=sin(tilt*rad)*relative*interval
      if(abs(x)>960+unit*.8*mag)continue
      stroke(tile,x,y,unit*mag,spin+j*45,.99-.48*q,q*5)
    }
  },(f<18||f>28&&f<102||f>109)?3:1)
})

// 贴着六面的高光翻越一条棱。周围的折射面拼成蜂巢，最后只留中央一颗。
nl(10,12,s=>{
  const {lens,stroke,camera}=optics(s)
  const crystal=lens(82,1128,t=>.22+.94*t)
  return (_,f)=>camera(f,(t,n)=>{
    const pull=out(n,0,50), bank=fl(n,17,96), close=E(n,75,117)
    const zoom=1.94-1.25*pull+.32*close
    const d=848*zoom
    const rotation=30+60*steps(n,[15,30,60,90],7,13)+30*bank
    const phase=rad*rotation
    const centerX=-305*(1-pull)+swing(n)*155
    function swing(n){return sin(n*.077)*sin(PI*fl(n,0,110))}
    const centerY=88*sin(t*3.4)*(1-close)
    const radius=d*(1.00+.06*attack()+.80*close)
    for(let i=0;i<6;i++){
      const th=phase+i*PI/3
      stroke(crystal,centerX+radius*cos(th),centerY+radius*sin(th),d*.99,rotation+60*(i+1),.92*(1-close))
    }
    stroke(crystal,centerX,centerY,d*(1+.074*kick()),rotation)
  },3)
})


// 在重拍上从晶面切到同一外轮廓的等轴方块，三片分开后，机位穿进叠页的间隙。
nl(12,14,s=>{
  const block=symbol(s,21,930,'ice',.32)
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

// 琉璃沿对角线滑落。边缘镜像跟着同一光源，不另起动画时钟。
nl(14,16,s=>{
  const {lens,stroke,camera}=optics(s)
  const cut=lens(99,1240,t=>.68+t*1.29)
  return (_,f)=>camera(f,(t,n)=>{
    const q=out(n,0,53)
    const drift=fl(n,17,93)
    const spin=steps(n,[15,30,60,90],8,9)
    const ang=-43+43*q+22.5*spin
    const p=rad*(ang+45)
    const cx=(-165+314*drift)*sin(PI*fl(n,0,111))
    const cy=80*sin(t*4)
    const d=2480-1690*q+135*fl(n,57,109)+1445*reach(n,106,120)
    const interval=d*.969
    for(let i=0;i<4;i++){
      const a=p+i*PI/2
      stroke(cut,cx+interval*cos(a),cy+interval*sin(a),d*.94,ang+90*(i+1),.95*fl(n,2,34),.55)
    }
    stroke(cut,cx,cy,d*(1+.04*kick()),ang)
  },(f<17||f>103)?3:2)
})

// 平移沿银棱流光的波峰取景，18 秒没有切点。明暗线从极远处慢慢遮住银棱。
nl(16,20,s=>{
  const {lens,stroke,camera}=optics(s)
  const signal=lens(73,1136,t=>.18+t*.85,0,3.11)
  const eclipse=lens(98,1248,t=>1.13+t*.77,.76,4.01)
  return (_,f)=>camera(f,(t,n)=>{
    const pull=fl(n,5,110)
    const clicks=steps(n,[23,45,60],5,10)
    const cross=fl(n,81,207)
    const boost=fl(n,174,240)
    const d=2730-1400*pull-94*clicks
    const x=458-725*pull-1011*cross
    const y=74-133*sin(1.75*t)+201*cross
    stroke(signal,x,y,d,-43+24*pull+6*clicks,.999-fl(n,135,185),3.6*cross)
    const advance=steps(n,[143,165,180],8,11)
    const diameter=650+360*cross+119*advance+1760*pow(boost,3.1)
    const dx=1110-898*cross-260*boost
    const dy=331*(1-cross)-39*cross+1030*boost
    const focus=1-fl(n,100,156)
    stroke(eclipse,dx,dy,diameter,12-32*cross+11*advance,fl(n,53,94),focus*8)
  },f>215?2:1)
})

// 20 秒低音起时掠过暖色焦斑。抵达峰值后留七帧惯性，琥珀珠让出画面，跟焦到浮光。
nl(20,24,s=>{
  const {lens,stroke,camera}=optics(s)
  const amber=lens(101,1200,t=>.08+t*.91,0,3.12)
  const haze=lens(72,1072,t=>2.86+t*.96,.5,4.01)
  return (_,f)=>camera(f,(t,n)=>{
    const pull=out(n,6,109)
    const rise=steps(n,[23,45,60],5,10)
    const transit=fl(n,74,190)
    const lean=fl(n,7,110)
    const d=2570+318*push(n,7,38)-1390*pull-62*rise
    const x=-420+715*lean+995*transit
    const y=216-264*lean-227*transit
    stroke(amber,x,y,d,12-16*lean-6.7*rise,1-fl(n,145,187),3.5*transit)
    const meter=steps(n,[143,165,180],4,8)
    const closing=fl(n,156,222)
    const run=pow(fl(n,193,240),2.6)
    const diameter=742+144*transit+51*meter+1480*run
    const X=-1160+813*transit+347*closing-397*run
    const Y=-265+351*transit-86*closing+523*run
    stroke(haze,X,Y,diameter,-55+65*transit+39*closing+54*run,fl(n,50,112),6.5*(1-fl(n,97,155)))
  },(f>215||f<19)?2:1)
})


// 水镜的等相位副像逐层穿过，贴合下一个镜头中两滴墨合并时的真实直径。
nl(24,26,s=>{
  const {lens,stroke,camera}=optics(s)
  const water=lens(95,1152,t=>.12+1.2*t)
  return (_,f)=>camera(f,(t,n)=>{
    const drop=out(n,0,47)
    const drift=sin(PI*fl(n,0,119))
    const seat=fl(n,81,119)
    const x=drift*300*sin(3.82*t),y=drift*92*cos(3.67*t)
    const z=2670-1760*drop-300*seat+102*kick()*(1-seat)
    const tilt=-23+38*fl(n,12,88)
    for(const hit of [0,30,60,90]){
      const h=ramp(n,hit,hit+60)
      if(h===0||h===1)continue
      const orbit=rad*(tilt+hit*.6)
      for(const sign of [-1,1]){
        const w=(440+1530*(1-(1-h)**2))*sign
        stroke(water,x+w*cos(orbit),y+w*sin(orbit),max(1,800*h+506),0,.86*sin(PI*h)*(1-seat),7*h)
      }
    }
    stroke(water,x,y,z)
  },f<21?3:1)
})
nl(26,28,s=>{
  const {lens,stroke,camera}=optics(s)
  const glass=lens(95,864,t=>.12+t*1.2)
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
    const clear=1-fl(f,10,26)
    const sign=t<1?-35:55
    const light=f>=60
    const opacity=1-clear
    ink.className='center '+(light?'dark':'pale')
    move(ink,0,0,d,angle)
    alpha(ink,opacity)
    camera(f,()=>{
      for(const [i,dot] of beads.entries()){
        const delta=Number(dot.getAttribute('cx'))*1408/24*d
        const th=(sign+angle)*rad
        const diameter=Number(dot.getAttribute('r'))*1408/12*d
        stroke(glass,delta*cos(th),delta*sin(th),diameter,0,clear)
      }
    },1,light?'#f5f5f0':'#050608')
    const enter=fl(f,114,120)
    move(line,0,0,3.62+2*(1-enter),-33-18*(1-enter))
    const edge=(Number(beads[0].getAttribute('r'))-abs(Number(beads[0].getAttribute('cx'))))*1408/24
    line.style.clipPath='circle('+px(max(0,edge-1)*d/(3.62+2*(1-enter)))+' at center)'
    fade(line,enter)
  }
})

// 双线穿引置于纵深不同的平面上，一次大幅横摇后收束成同一条曲线。
nl(28,30,s=>{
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

// 跟住声纹圆心，快速改变视距，切回相同曲率的玻璃薄膜。
nl(30,32,s=>{
  const {lens,stroke,camera}=optics(s)
  const ribbon=lens(70,1140,t=>.04+t*1.3,.81)
  const wave=symbol(s,37,1010,'lime')
  wave.phase=t=>.28+t*1.32
  const copies=seq(8,i=>symbol(s,37,360,i%2?'ice':'pale'))
  return (t,f)=>{
    const q=out(f,0,52)
    const twist=steps(f,[15,30,53,66],7,6)
    const hand=E(f,54,68)
    const a=45*twist-20*hand
    const delta=fl(f,0,30)*(1-fl(f,50,92))
    const x=251*sin(4.48*t)*delta, y=100*cos(t*4)*delta
    const k=1+1.49*(1-q)-.19*delta+.044*kick()+1.9*reach(f,100,120)
    move(wave,x,y,k,a)
    fade(wave,1-hand)
    copies.forEach((el,i)=>{
      const angle=tau*i/8+a*rad*.35
      const r=729+380*(1-delta)
      move(el,x+cos(angle)*r,y+sin(angle)*r,.85,angle/rad*2)
      fade(el,delta*.66)
    })
    camera(f,()=>stroke(ribbon,x,y,968*k,-17*hand,hand))
  }
})


// 末段先从波峰退回纵深中的材质陈列，节拍加密后沿斜向轨道逐枚越过。
nl(32,34,s=>{
  const {lens,stroke,camera}=optics(s)
  const base=lens(89,1016,t=>t*1.34+2.86)
  const moon=lens(98,828,t=>t+.14)
  const shift=lens(72,510,t=>t+.07)
  const diamond=lens(99,475,t=>t+1.55)
  const glass=lens(82,390,t=>t+.33)
  const optic=lens(95,372,t=>t+.35)
  const chrome=lens(70,410,t=>t+.69)
  const group=[base,shift,diamond,moon,glass,optic,chrome]
  const cache=[]
  for(let i=-5;i<=8;i++)for(let j=-4;j<=4;j++){
    const id=((i+3*j)%group.length+group.length)%group.length
    cache.push({i,j,shape:group[id]})
  }
  return (_,f)=>camera(f,(t,n)=>{
    const pull=out(n,0,67), pitch=fl(n,0,57)*(1-E(n,77,119))
    const travel=steps(n,[30,60,90],14,14)
    const tilt=-28*pitch+16*sin(n*.064)*pitch
    const roll=tilt*rad
    const spacing=2740*pow(.147,pull)*pow(2.55,fl(n,73,120))
    const aimed=sin(PI*travel/3)*.57
    const ordered=[]
    for(const {i,j,shape} of cache){
      const x=(i-travel)*spacing,y=(j+aimed)*spacing
      const z=1/(1+pitch*(.00021*x-.00036*y))
      if(z<.12||z>2.5)continue
      const X=z*(cos(roll)*x-sin(roll)*y),Y=z*(cos(roll)*y+sin(roll)*x)
      const d=spacing*z*(.84+.04*kick())
      if(abs(X)>960+.7*d||abs(Y)>540+.7*d)continue
      ordered.push({X,Y,d,z,shape,i,j})
    }
    ordered.sort((a,b)=>a.z-b.z)
    for(const {X,Y,d,z,shape,i,j} of ordered){
      const k=fl(hypot(i-travel,j+aimed),.4,2.4)
      const fade=1-.32*k
      stroke(shape,X,Y,d,tilt+(j%2)*23+11*sin(t*3+j),fade,0,1-.085*pitch)
    }
  },3)
})

// 半拍换材质，四枚镜片共用一根轴线；最后一次敲击后，光瞳变成像素 O。
nl(34,36,s=>{
  const {lens,stroke,camera}=optics(s)
  const seqs=[98,73,101,87]
  const cuts=[0,30,60,90,120]
  const phases=[2.14,.81,.38,.5]
  const lenses=seqs.map((id,j)=>lens(id,1032,t=>phases[j]+1.23*(t-.5*j),j*.5,(j+1)*.5))
  return (_,f)=>{
    const idx=min(3,Math.floor((f+.00001)/30))
    const facing=idx%2?1:-1
    camera(f,(t,n)=>{
      const local=n-cuts[idx]
      const enter=sin(PI*ramp(local,0,30))
      const d=876+780*enter**2
      const scale=1+.064*push(local,0,7)
      const axis=facing*315*sin(tau*local/30)*enter
      const roll=30*idx+facing*enter*48
      const sh=lenses[idx]
      const echo=enter**2
      for(const sign of [1,-1]){
        stroke(sh,axis+sign*1190,sign*288,825,roll+90,.83*echo)
      }
      stroke(sh,axis,facing*105*enter,d*scale,roll)
    },3)
  }
})

// 片尾的棱镜仍在运动，字标按原比例从瞳孔处展开。
nl(36,40,s=>{
  const {lens,stroke,camera}=optics(s)
  const pupil=lens(87,1032,t=>1.115+t*1.23,0,.62)
  const pieces=[
    [99,-790,-444,465,-12,.62],[101,-341,546,386,8,1.15],
    [89,27,-578,452,15,1.68],[82,839,-392,510,23,1.82],
    [93,718,472,456,-10,.84],[73,-1022,197,472,-22,.32]
  ].map(([id,x,y,d,r,a])=>({x,y,d,r,a,art:lens(id,456,t=>a+t*.8)}))
  const mark=center(s,'brand',logo)
  mark.dataset.origin='0.09'
  const letters=[...mark.querySelectorAll(':scope>svg>path')]
  const face=mark.querySelector('.brand-face')
  const link=center(s,'link','github.com/Bavoch/loading-lab')
  return (t,f)=>{
    const unfold=E(f,0,52)
    const dx=-387*1.09*unfold
    const dy=-42*fl(f,28,87)
    const k=1.09-.056*fl(f,62,270)
    const pos=lerp(900,126*k,unfold)
    const field=out(f,13,107)
    camera(f,()=>{
      for(const {art,x,y,d,r,a} of pieces){
        const z=1+.56*(1-field)+.04*sin(a+t*.93)
        stroke(art,x*z,y*z+32*sin(t*.86+a),d*(.76+.24*field),r+13*sin(1.4*a+t*.81),field*.89)
      }
      stroke(pupil,dx,dy,pos,90-90*unfold,1-fl(f,14,31))
    },1)
    move(mark,dx+387*(pos/126)+387*(1.09-k)*unfold,dy,pos/126)
    alpha(face,fl(f,12,29))
    letters.forEach((path,i)=>{
      const v=out(f,33+1.3*i,57+1.5*i)
      const height=(1-v)*(i%2?-126:126)
      path.setAttribute('transform','translate(0 '+height+') scale(18)')
      alpha(path,v)
    })
    const w=out(f,50,109)
    move(link,0,105+32*(1-w),k*.91)
    alpha(link,.89*w)
    link.style.clipPath='inset(0 '+(50*(1-w))+'% 0 '+(50*(1-w))+'%)'
  }
})


// 单独的封面取景，不占用正片帧数。
nl(40,42,s=>{
  const {lens,camera,stroke}=optics(s)
  const iris=lens(87,1392,t=>t)
  const mark=center(s,'brand',logo)
  mark.dataset.origin='0'
  return (t,f)=>{
    const portrait=t>=1
    move(mark,portrait?-412:0,portrait?0:15,portrait?.788:1.018)
    const face=mark.querySelector('.brand-face')
    face.getAnimations({subtree:true}).forEach(a=>a.currentTime=0)
    camera(f,()=>stroke(iris,portrait?736:0,portrait?39:80,portrait?1430:3020,portrait?-18:16))
  }
})

