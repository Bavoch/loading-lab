// ORBIT • 所有动效都来自 lab/src 下的原始组件，转场与机位相互独立。
const {sin,cos,PI,abs,hypot,pow,sqrt,exp,max,min,atan2}=Math
const tau=2*PI, rad=PI/180
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const bell=(t,c,d)=>exp(-(((t-c)/d)**2))
const tip=(t,c)=>out(t,c-.045,c+.11)*(1-E(t,c+.11,c+.35))
const seqEase=(t,cues,width=.54)=>cues.reduce((v,c)=>v+E(t,c-width*.69,c+width*.31),0)
const fl=(t,a,b)=>.5-.5*cos(PI*ramp(t,a,b))
const focus=(el,b)=>el.style.filter=b>.32?'blur('+px(b)+')':'none'
const state=(el,vis)=>el.style.visibility=vis?'visible':'hidden'
const orbit=(el,x,y,k=1,z=0,yaw=0,pitch=0)=>{
  el.style.transform='translate('+px(x)+','+px(y)+') rotate('+z+'deg) rotateY('+yaw+'deg) rotateX('+pitch+'deg) scale('+k+')'
}
const tint=(el,name)=>{el.style.setProperty('--foreground','var(--'+name+')');el.style.setProperty('--primary','var(--'+name+')');el.style.color='var(--'+name+')'}
function etch(p,r,count,cls='',boldEvery=6,len=17,thin=1.6){
  const d=seq(count,i=>{
    const a=tau*i/count,R=r+(i%boldEvery?len*.34:len)
    return 'M'+[r*cos(a),r*sin(a)]+'L'+[R*cos(a),R*sin(a)]
  }).join('')
  const box=r+len+4
  return center(p,'etch '+cls,'<svg width="'+box*2+'" height="'+box*2+'" viewBox="'+[-box,-box,2*box,2*box].join(' ')+'"><path fill="none" stroke="currentColor" stroke-width="'+thin+'" d="'+d+'"/></svg>')
}
function ring(p,r,width,cls=''){
  const box=r+width+3
  return center(p,cls,'<svg width="'+box*2+'" height="'+box*2+'"><circle cx="'+box+'" cy="'+box+'" r="'+r+'" fill="none" stroke="currentColor" stroke-width="'+width+'"/></svg>')
}
// 第一圈从像素脸的眨眼打开。推轨时锁住右侧那一颗，切到明场时保持形状和相位。
shot(0,4,'night',s=>{
  const rig=add(s,'wheel')
  const face=symbol(rig,69,960,'lime',.01)
  const idx=[77,84,85,21,81,67,76,86,97,96,83,58,100,88,92,79]
  const keys=idx.map((id,i)=>symbol(rig,id,i?142:624,'pale'))
  const scale=etch(rig,344,144,'pale',9,19,2)
  const inner=ring(rig,322,1.35)
  const outer=etch(rig,579,192,'pale',12,10,2)
  const pointer=center(rig,'lime','',{background:'currentColor',width:'9px',height:'9px',borderRadius:'50%'})
  return t=>{
    const open=.49*out(t,.01,.82)+.16*E(t,.27,.65)+.35*E(t,.66,1.43)
    const follow=E(t,2.99,3.94)
    const plunge=pow(fl(t,3.12,4),1.9)
    const angle=-.42+.17*t+.22*seqEase(t,[.39,.76,1.04],.34)-.31*seqEase(t,[2.39,2.75,3],.29)
    const a=angle*(1-follow), R=462
    const f=1+.16*(1-open)-.112*fl(t,1,2.5)+.112*follow+4.36*plunge
    const tr=sin(PI*follow)
    rig.style.transform='perspective(1900px) rotateZ('+(-14*tr)+'deg) rotateY('+(-28*tr)+'deg) scale('+f+') translate('+px(-R*cos(a)*follow)+','+px(-R*sin(a)*follow)+')'
    const b=.98*pow(.42,open)+.012*sin(4*t)+.032*tip(t,1)+.04*tip(t,2.38)
    move(face,0,0,b,-6*(1-open))
    const unfold=out(t,.24,1.56)
    const show=E(t,.36,1.09)*(1-E(t,3.64,3.98))
    move(scale,0,0,1+.74*(1-unfold),-angle*28);alpha(scale,.62*show)
    move(inner,0,0,1+1.2*(1-unfold));alpha(inner,.27*show)
    move(outer,0,0,1+.45*(1-unfold),angle*55);alpha(outer,.38*show)
    move(pointer,321*cos(angle),321*sin(angle),show)
    keys.forEach((el,i)=>{
      const v=a+i*tau/idx.length
      const enter=out(t,.22+(i%4)*.135,1.43+(i%4)*.11)
      const rr=R+350*(1-enter)
      const q=i===0?1:1-E(t,3.43,3.88)
      const pop=tip(t,2.36+(i%3)*.32)
      const mag=(i?1:142/624)*(1+.12*pop-.18*(1-enter))
      move(el,rr*cos(v),rr*sin(v),mag,-22*(1-enter)+8*sin(v)*follow)
      alpha(el,enter*q)
      tint(el,(i===0&&t>=2.97)||pop>.64?'acid':'paper')
    })
  }
},0)

// 透视滚筒。相邻图形沿同一曲面掠过，两侧按焦距退到暗部。
shot(4,8,'light',s=>{
  const group=add(s,'wheel')
  const list=[77,84,100,76,85,96,80,25,88,97,67,79,65,86,21,58,81,83]
  const symbols=list.map((v,i)=>symbol(group,v,760,'dark'))
  const ticks=[-1,1].map(d=>seq(45,i=>center(group,'dark','',{background:'currentColor',width:px(i%5?2:4),height:px(i%5?12:35)})))
  const dots=[-1,1].map(d=>seq(15,i=>symbol(group,list[(i+(d+1)*4)%list.length],138,'dark')))
  return u=>{
    const env=fl(u,.09,1.21)*(1-fl(u,3.14,4))
    const drift=seqEase(u,[.99,1.95,2.44,2.87,3.44],.62)
    const z=1-.38*env, tilt=env*(-17+10*sin(u*2.21))
    const lens=1+.045*kick()*env+.03*tip(u,.46)
    group.style.transform='rotate('+tilt+'deg) scale('+z*lens+')'
    const delta=(i,n)=>((i-drift+n*1.5)%n)-n*.5
    symbols.forEach((el,i)=>{
      const j=delta(i,list.length), yaw=j*tau/18
      const k=1/(1+1.22*(1-cos(yaw)))
      const v=abs(j)<2.42 && cos(yaw)>0
      state(el,v);if(!v)return
      const x=sin(yaw)*2850*k
      const weight=1-E(abs(j),.32,1.82)
      orbit(el,x,0,k*(.78+.22*weight),0,-yaw/rad*1.31)
      alpha(el,(.36+.64*weight)*(1-E(abs(j),1.50,2.35))*(i===0||i===5?1:env))
      focus(el,3.5*E(abs(j),.77,3))
    })
    const yy=515+320*(1-env)
    for(let n=0;n<2;n++){
      const side=n?1:-1
      dots[n].forEach((el,i)=>{
        const j=(i+drift*side*1.53+22.5)%15-7.5
        move(el,j*253,side*yy,1-.15*(j/7)**2)
        alpha(el,env*(.59+.38*attack()))
      })
      ticks[n].forEach((el,i)=>{
        const j=(i+drift*side*5+67.5)%45-22.5
        move(el,j*83,side*(yy-124),1+.4*attack())
        alpha(el,env*(i%5?.37:.9))
      })
    }
  }
},4)


// 同一条经线在转动中被另一面纬带接住，两个视口共用机位与轮廓中心。
shot(8,12,'light',s=>{
  const panels=['light','green','night'].map((cls,i)=>{
    const cover=add(s,'panel '+cls)
    const body=symbol(cover,[96,92,91][i],[760,753,760][i],i===2?'lime':'dark')
    const compass=etch(cover,422,132,i===2?'pale':'dark',11,23,2)
    const moonIds=[[21,81,44],[58,67,64],[55,25,45]][i]
    const moons=seq(6,j=>symbol(cover,moonIds[j%3],164,i===2?'pale':'dark'))
    return {cover,body,compass,moons}
  })
  return t=>{
    const a=E(t,.36,1.42), b=E(t,1.87,2.98)
    const turn=90*a+105*b-15*fl(t,3,4)
    const env=fl(t,0,.51)*(1-fl(t,3.2,4))
    const k=1+(.12+.23*fl(t,1,2)+.09*kick())*env+.48*bell(t,1.06,.35)+.86*bell(t,2.4,.35)
    const x=-379*sin(PI*t*.5)*env, y=92*sin(t*2.45)*env
    panels.forEach(({cover,body,compass,moons},i)=>{
      if(i){
        const v=i===1?a:b, angle=-24+56*v
        const cut=lerp(1320,-1320,v), l=cut-540*angle*rad, r=cut+540*angle*rad
        if(i===1)cover.style.clipPath='polygon('+px(960+l)+' 0,100% 0,100% 100%,'+px(960+r)+' 100%)'
        else cover.style.clipPath='polygon(0 0,'+px(960-l)+' 0,'+px(960-r)+' 100%,0 100%)'
      }
      move(body,x,y,k,turn-[0,90,180][i])
      move(compass,x,y,k,turn*.65+t*20);alpha(compass,.76*env)
      moons.forEach((moon,j)=>{
        const theta=tau*j/6+t*.65+turn*rad*.3
        const r=k*630+390*(1-env)
        move(moon,x+r*cos(theta),y+r*sin(theta),k*(1+.07*attack()),-turn)
        alpha(moon,.92*env)
      })
    })
  }
},8)

// 从符号拉回一行文字。行列沿滚轮换位，焦平面留在阅读行。
shot(12,16,'night',s=>{
  const rig=add(s,'wheel')
  const entries=[[79,16],[91,3],[81,38],[83,33],[87,28],[86,42]]
  const rows=entries.map(([id,label],i)=>{
    const row=add(rig,'wheel')
    const icon=symbol(row,id,i===4?990:760,i===4?'pale':'lime')
    if(i===4){icon.clip=t=>t>=12.45; icon.phase=t=>t-16+3.2}
    const word=symbol(row,label,192,'pale',[.4,.4,.3,1.1,.85,.6][i])
    return {row,icon,word}
  })
  return t=>{
    const q=fl(t,0,.71), end=E(t,3.05,4)
    const pos=1+seqEase(t,[.99,1.96,2.56],.51)
    const dr=1-.08*fl(t,.45,2.84)+.08*end
    const x=(-451+38*sin(2*t))*q*(1-end)
    const z=-6*sin(t*2.37)*q*(1-end)
    const roll=1-q+end
    rig.style.transform='perspective(1900px) rotateZ('+z+'deg) rotateY('+(13*sin(2*t+.8)*q*(1-end))+'deg) scale('+dr+') translateX('+px(x)+')'
    rows.forEach(({row,icon,word},i)=>{
      const j=i-pos,v=1-fl(abs(j),.04,.97)
      const factor=(.68+.32*v)
      const dy=298*j
      const show=1-E(abs(j),1.43,2.32)
      const k=lerp(196*(1+.037*kick()),i===4?964:760,roll)/(i===4?990:760)
      orbit(row,0,dy*(1+1.05*roll),factor,0,0,-22*j)
      move(icon,0,0,k)
      const ww=word.offsetWidth
      move(word,142+ww*.5+715*roll,-2,1-.16*roll)
      alpha(word,1-E(roll,.08,.67))
      alpha(row,(.19+.81*v)*show*(v+(1-v)*(1-roll)))
      focus(row,2.65*(1-v))
    })
  }
},12)


// 鼓点收住后，焦点从蓝色内环移向暖色焦斑。焦点之外的球体沿倾斜轨道越过前后景。
shot(16,20,'night',s=>{
  const focusOrb=symbol(s,87,990,'pale')
  focusOrb.style.zIndex=2
  focusOrb.phase=t=>3.2+t
  focusOrb.clip=t=>t<3.12
  const amber=symbol(s,101,1060,'pale')
  amber.phase=t=>t+.17
  const sat=[93,89,73,98,70,95].map((id,i)=>symbol(s,id,[286,272,262,220,162,195][i],'pale'))
  const rail=[0,1].map(i=>ring(s,840+360*i,1.2))
  const slices=[0,1,2].map(i=>etch(s,444+i*10,84,'',7,12,1.4))
  return t=>{
    const drift=fl(t,0,1.96)
    const hand=fl(t,1.22,3.13)
    const pass=fl(t,.96,2.67)
    const dive=pow(fl(t,3.06,4),2.6)
    const flight=1.26*fl(t,0,2.68)+.11*t
    const x=-497*drift-968*hand, y=146*drift-427*hand
    move(focusOrb,x,y,(964/990)*(1-.29*drift+.09*sin(t*3.17)),-15*drift)
    focus(focusOrb,11*hand);alpha(focusOrb,1-hand)
    const ax=1250-864*fl(t,.12,2.16)-386*hand,ay=-247+204*drift+64*hand
    const zoom=.35+.57*hand+.079*fl(t,2.4,3.43)+2.51*dive
    move(amber,ax+452*dive,ay*(1-dive)-570*dive,zoom,-28+29*hand+14*dive)
    focus(amber,7*(1-pass));amber.style.zIndex=4
    rail.forEach((r,i)=>{
      r.style.transform='translate('+px(-240*drift)+','+px(40-180*i)+') rotate('+(-19+10*sin(t*1.1))+'deg) scaleY('+(i?.53:.43)+')'
      alpha(r,.17*fl(t,.22,1.25)*(1-fl(t,2.45,3.39)))
    })
    sat.forEach((el,i)=>{
      const phase=i*tau/6+flight+.04
      const depth=sin(phase),k=1/(1-.32*depth)
      const a=-.38+.28*fl(t,0,3.4)
      const u=960*cos(phase)*k-465*pass, v=455*depth*k
      const X=cos(a)*u-sin(a)*v, Y=sin(a)*u+cos(a)*v
      const enter=out(t,.07+.075*i,1.3+.12*i), leave=fl(t,2.48+.044*i,3.68)
      const d=1+1.5*(1-enter)+.62*leave
      const scale=k*(.65+.14*depth)
      move(el,X*d,Y*d,scale)
      const near=(depth>.78)
      el.style.zIndex=near?6:-0
      focus(el,near?6.8:1.3+1.07*(1-depth))
      alpha(el,enter*(1-leave)*(.81+.15*depth))
    })
    slices.forEach((el,i)=>{
      const q=fl(t,2.17+i*.08,3.12+i*.08)*(1-fl(t,3.32,3.77))
      move(el,ax,ay,zoom*1.09,(-1)**i*12*t)
      alpha(el,q*(.18+.57*tip(t,2.36+.31*i)))
    })
  }
},0)

// 接住同心亮纹，让水镜外沿的波纹带出一圈材质。最后切分成下一段的 4×4 格点。
shot(20,24,'night',s=>{
  const waves=seq(4,j=>ring(s,420,2.4-j*.3))
  const dial=etch(s,450,120,'',10,21,2)
  const rim=ring(s,495,1.4)
  const sats=[70,82,101,73,89,98,87,99,72,93,101,87].map(id=>symbol(s,id,220,'pale'))
  const centerOrb=symbol(s,95,936,'pale')
  centerOrb.phase=t=>t+.15
  const boxes=seq(16,i=>center(s,'lime','',{background:'currentColor',width:'136px',height:'136px'}))
  const pattern=symbol(s,80,816,'lime')
  pattern.phase=t=>t
  return t=>{
    const pull=out(t,0,1.62)
    const aim=fl(t,.35,2.75),exit=E(t,3.18,4)
    const march=seqEase(t,[.38,.77,1,2.38,2.77,3],.28)
    const k=.98+1.85*(1-pull)-.33*aim+.15*fl(t,2.14,3.02)+.06*sin(4*t)
    const pitch=.78+.22*aim
    const roll=-.35+aim*.46
    const phase=.31*t+march*PI/24+.88*exit
    const R=619+680*(1-pull)+690*exit-105*aim
    const centerX=92*sin(1.9*t)*sin(PI*aim)
    move(centerOrb,centerX,0,k*(1-.72*exit))
    alpha(centerOrb,1-E(t,3.42,3.77))
    waves.forEach((w,i)=>{
      const v=ramp(t,.06+i*.21,1.68+i*.21)
      move(w,centerX,0,.81+1.63*(1-(1-v)**2))
      alpha(w,.53*fl(v,0,.14)*(1-v)**1.4)
    })
    move(dial,centerX,0,k,phase*16);alpha(dial,.52*aim*(1-exit))
    move(rim,centerX,0,k,-phase*21);alpha(rim,.27*aim*(1-exit))
    sats.forEach((el,i)=>{
      const a=i*tau/sats.length+phase, depth=sin(a)
      const z=1/(1-.17*depth*(1-aim)), u=R*cos(a)*z,v=R*sin(a)*pitch*z
      const mag=.86+.23*depth*(1-aim)+.21*tip(t,2.36+.31*(i%3))
      move(el,u*cos(roll)-v*sin(roll)+centerX,v*cos(roll)+u*sin(roll),mag*z)
      alpha(el,E(t,.22,1.08)*(1-exit))
      focus(el,3.7*abs(depth)*(1-aim))
    })
    boxes.forEach((el,i)=>{
      const X=(i%4-1.5)*204,Y=(Math.floor(i/4)-1.5)*204
      const q=E(t,3.10+.12*(i%4)/3+.11*Math.floor(i/4)/3,3.77)
      const v=atan2(Y,X)+1.02*(1-q)
      const r=hypot(X,Y)*(1+.62*(1-q))
      move(el,r*cos(v),r*sin(v),q*(1-.38*(1-q)),45*(1-q))
      alpha(el,q*(1-E(t,3.74,3.96))*(.43+.57*(1+cos(i*3.8))/2))
    })
    alpha(pattern,E(t,3.69,3.95))
  }
},0)


// 方格的间距与透视共用一组尺寸。正面直接承接旋阵，旋转露出另外五面。
function cube(parent,size,faces,tones) {
  const mount=add(parent,'wheel')
  const tiles=faces.map((id,j)=>{
    const square=add(mount,'facet','',{width:px(size),height:px(size),margin:px(-size/2),background:'var(--'+tones[j][0]+')'})
    square.style.transform=(j<4?'rotateY('+90*j+'deg)':'rotateX('+(j===4?90:-90)+'deg)')+' translateZ('+px(size/2)+')'
    const art=symbol(square,id,size,tones[j][1])
    return {square,art}
  })
  return {mount,tiles}
}
const cubeLooks=[['ink','lime'],['paper','dark'],['ink','pale'],['ink','lime'],['acid','dark'],['paper','dark']]
shot(24,28,'night',s=>{
  const field=add(s,'wheel')
  const side=816
  const body=cube(field,side,[80,75,71,86,74,88],cubeLooks)
  const mosaic=body.tiles[3].art.querySelector('rect')
  const satellites=seq(8,i=>{
    const group=add(s,'wheel')
    const small=cube(group,i%2?164:197,[86,77,83,88,92,67],cubeLooks.map((_,j)=>cubeLooks[(j+i)%6]))
    return {group,small}
  })
  const pulse=add(s,'panel green')
  const petal=symbol(s,76,800,'dark')
  petal.phase=t=>t-8+2.4
  return t=>{
    const a=E(t,.1,1.08),b=E(t,1.29,2.09),c=E(t,2.35,3.29)
    const env=fl(t,0,.95)*(1-fl(t,2.67,3.37))
    const spin=-90*(a+b+c)+sin(3*t)*14*env
    const tilt=env*(20+15*sin(3.4*t))+12*sin(PI*a)-42*sin(PI*b)
    const cant=env*(-16+23*fl(t,.83,1.81)-17*fl(t,2.3,2.72))
    const k=1-env*(.37+.11*sin(3*t)-.06*kick())
    body.mount.style.transform='perspective(1840px) translateZ(-408px) rotateZ('+cant+'deg) rotateX('+tilt+'deg) rotateY('+spin+'deg)'
    const zoom=pow(fl(t,3.45,4),4.9)
    const ratio=k+6.85*zoom
    const targetX=(-10+Number(mosaic.getAttribute('width'))/2)*34
    const targetY=(-10+Number(mosaic.getAttribute('height'))/2)*34
    const weight=fl(t,3.44,3.91)
    field.style.transform='scale('+ratio+') translate('+px(-targetX*weight)+','+px(-targetY*weight)+')'
    satellites.forEach(({group,small},i)=>{
      const angle=i*PI/4+.45*t+.1*(a+b+c)
      const d=1+.17*sin(angle+.6)
      const x=(886+424*(1-env))*cos(angle)*d
      const y=(589+399*(1-env))*sin(angle)*d
      const q=env*(.83+.19*cos(angle))*(1+.08*attack())
      group.style.transform='translate('+px(x)+','+px(y)+') scale('+q+')'
      small.mount.style.transform='perspective(780px) rotateZ('+(t*24+45*i)+'deg) rotateY('+(42*i-spin*.59)+'deg) rotateX('+(24+sin(t*2+i)*28)+'deg)'
      state(group,q>.01)
    })
    alpha(pulse,E(t,3.87,4))
    const open=out(t,3.858,4.52)
    move(petal,0,0,.12+.95*open,-57*(1-open))
    alpha(petal,open)
  }
},4)

// 以分层环阵构成纵深，机位沿轴连续穿过。各圈带相反的角速度，保留中心的负空间。
shot(28,32,'green',s=>{
  const field=add(s,'wheel')
  const tubes=[76,84,81,85,67,97,92,100,65,21,86,77,58,83,88,96]
  const rings=seq(7,i=>seq(12,j=>symbol(field,tubes[(i*3+j%3*4)%tubes.length],294,i%3?'pale':'lime')))
  const mark=symbol(s,76,800,'dark')
  const core=symbol(s,100,780,'lime')
  const spindle=etch(s,405,108,'lime',9,20,2.3)
  const entrance=center(s,'','',{width:'2500px',height:'2500px',background:'var(--ink)',borderRadius:'50%'})
  entrance.style.zIndex=-1
  s.style.isolation='isolate'
  return t=>{
    const open=out(t,-.142,.52)
    const change=E(t,.57,1.15)
    const spin=E(t,.6,1.6)+E(t,1.46,2.18)+E(t,2.27,3.05)
    const leave=fl(t,3.22,4)
    const travel=.31*t+.55*seqEase(t,[.48,.98,1.94,2.45,2.89,3.39],.62)+.56*spin+2.4*leave
    const offset=sin(PI*fl(t,.64,3.65))
    const cx=offset*280*sin(2.13*t),cy=offset*104*cos(2.61*t)
    const target=out(t,2.52,3.82)
    const R=200*change+1270*E(t,.91,1.94)
    move(entrance,cx,cy,R/1250)
    move(mark,cx,cy,(.12+.95*open)*(1-.83*change),-57*(1-open)+104*change)
    alpha(mark,open*(1-E(t,.75,1.05)))
    move(core,cx,cy,target*(1+.046*kick()*(1-leave)),(1-target)*-145)
    alpha(core,target)
    move(spindle,cx,cy,target,spin*18);alpha(spindle,.58*target*(1-leave))
    rings.forEach((row,i)=>{
      const depth=i+1.8-travel
      const scale=1/max(.12,depth)
      const gap=.97+.033*sin(t*2+i)
      const r=700*scale*gap
      const rot=t*(i%2?-.61:.56)+.24*i+.36*spin
      const hue=(i%2?'paper':'acid')
      row.forEach((el,j)=>{
        const a=j*tau/12+rot
        const rx=r*cos(a),ry=r*sin(a)
        const x=cx*(1-.48*scale)+rx,y=cy*(1-.48*scale)+ry
        const envelope=(1-fl(t,2.64+.07*(i%3),3.92))*fl(t,.07,.98)
        const vis=(1-fl(depth,2.37,3.46))*fl(depth,.27,.57)*envelope
        const k=scale*(.70-.32*fl(depth,1,3))*(1+.05*attack())
        const see=vis>.005&&abs(x)<965+k*188&&abs(y)<545+k*188&&r>110+target*346
        state(el,see)
        if(!see)return
        tint(el,r<R-8?hue:'ink')
        move(el,x,y,k,a/rad+90)
        const clearance=122+target*360+(1-change)*449
        const fade=fl(r,clearance,clearance+114)*(.18+.82*fl(abs(R-r),0,r*.17))
        alpha(el,vis*fade)
      })
    })
  }
},0)


// 15×7 除去四角，101 件各出现一次。文字在两条独立轨道中，不与相邻符号争位。
shot(32,35.5,'night',s=>{
  const stage=add(s,'wheel')
  const words=[],symbols=[]
  const special=[100,69]
  gallery.forEach((item,i)=>{
    if(!special.includes(i+1))(isTextLoader(item)?words:symbols).push(i+1)
  })
  const cells=[]
  for(let j=-3;j<=3;j++)for(let i=-7;i<=7;i++){
    if(abs(j)===3&&abs(i)===7)continue
    const text=abs(i)===5
    const id=(j===0&&i===0)?100:(j===0&&i===-3)?69:text?words.shift():symbols.shift()
    const size=(id===69||id===100)?780:text?20:gallery[id-1].kind==='scene'?24:104
    const slot=symbol(stage,id,size,special.includes(id)?'lime':'pale',id===69?.07:null)
    const fixed=gallery[id-1].kind==='scene'
    if(fixed)slot.firstElementChild.style.zoom=4
    const w=slot.getBoundingClientRect().width
    cells.push({slot,i,j,id,k:text?min(fixed?.25:1,112/w):62/(size*(fixed?4:1))})
  }
  if(new Set(cells.map(c=>c.id)).size!==gallery.length||symbols.length||words.length)throw Error('展廊缺项')
  const unit=122
  return t=>{
    const wide=E(t,0,1.45), glide=fl(t,1.45,2.27), lock=E(t,2.17,3.5)
    const arch=sin(PI*wide),track=sin(PI*lock)
    const z=pow(780/62,1-wide+lock)*(1+.055*(1-glide)*wide*(1-lock))
    const aimX=1.48*arch*wide-3*fl(t,2.11,3.10),aimY=.96*arch*wide-.29*track
    const pan=18*arch-13*track
    const zoom=z*(1+.023*kick()*sin(PI*t/3.5))
    stage.style.transform='scale('+zoom+') perspective(1720px) rotateZ('+pan+'deg) rotateX('+(-19*arch-8*track)+'deg) rotateY('+(24*arch-20*track)+'deg) translate('+px(-aimX*unit)+','+px(-aimY*unit)+')'
    cells.forEach(({slot,i,j,id,k})=>{
      const dist=hypot(i,j)
      const hit=bell(t,.39+dist*.147,.13)
      const back=bell(t,3.19-hypot(i+3,j)*.113,.104)
      const flash=hit+back
      const opening=(id===100)?1:fl(t,.025+dist*.037,.42+dist*.07)
      const closing=(id===69)?1:1-fl(t,2.78-dist*.01,3.2)
      const on=opening*closing
      const biased=id===69?lock:id===100?1-wide:0
      const beat=1+.14*flash+.062*attack()*(1-biased)
      const dk=id===69?1+.27*sin(PI*lock):1
      move(slot,i*unit,j*unit,k*beat*dk*on,0)
      alpha(slot,on)
      if(!special.includes(id))tint(slot,flash>.38?'acid':'paper')
    })
  }
},4)

// O 始终沿用产品字标内嵌的像素脸，机位从它的中心退回字标中心。
shot(35.5,40,'night',s=>{
  const mark=center(s,'mark',logo)
  const paths=[...mark.querySelectorAll(':scope>svg>path')]
  const address=center(s,'address','github.com/Bavoch/loading-lab')
  return t=>{
    const q=E(t,.015,.84)
    for(const a of mark.getAnimations({subtree:true}))a.currentTime=1000*(.37+min(t,2.7))
    const size=lerp(780/168,1.188,q)-.088*fl(t,.87,4.7)-.022*ramp(t,.91,4.5)
    const shift=-50*fl(t,.53,1.6)
    move(mark,387*size*(1-q),shift,size)
    paths.forEach((path,i)=>{
      const phase=abs(i-.8)*.024
      const r=out(t,.447+phase,.94+phase)
      alpha(path,r)
      path.setAttribute('transform','translate(0 '+((i%2?1:-1)*112*(1-r))+') scale(18)')
    })
    const reveal=out(t,.91,1.85)
    move(address,0,117+28*(1-reveal)-9*fl(t,1.67,4.7),size/1.16)
    alpha(address,.87*reveal)
    address.style.clipPath='inset(0 '+(100*(1-reveal))+'% 0 0)'
  }
},.37)


// 封面单独排版，不占正片帧数。
shot(40,42,'night',s=>{
  const mark=center(s,'mark',logo)
  move(mark,0,0,1.166)
  const designs=[
    [86,-895,-466,220,-17],[77,-640,-289,154,11],[89,-408,-496,296,0],
    [21,-166,-317,151,0],[87,148,-365,334,0],[81,456,-318,176,-18],[100,686,-483,236,13],[92,920,-244,254,20],
    [95,-960,7,354,0],[84,-725,286,185,-19],[73,-464,515,279,0],
    [76,-256,275,146,18],[96,-56,498,192,-24],[101,221,350,362,0],[67,512,317,161,0],
    [83,736,506,208,-8],[70,870,215,262,0]
  ]
  designs.forEach(([id,x,y,size,a],i)=>{
    const el=symbol(s,id,size,[1,6,11,14].includes(i)?'lime':'pale')
    el.phase=t=>t+i*.263
    move(el,x,y,1,a)
  })
  return ()=>{}
},.12)

