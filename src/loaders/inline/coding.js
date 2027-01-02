// 附件的 32 格坐标保留不变；适度加粗笔画，让缩到 1em 后仍能辨认。
const inks = { main: 'currentColor', mid: 'var(--code-mid)', track: 'var(--code-track)' };
const shape = (tag, cls, attrs, ink = 'main', solid = false) => `<${tag}${cls ? ` class="ld-code-${cls}"` : ''} ${attrs} ${solid ? 'fill' : 'stroke'}="${inks[ink]}"${solid ? '' : ` stroke-width="2.4" stroke-linecap="round" stroke-linejoin="${tag === 'rect' ? 'miter' : 'round'}"`}/>`;
const line = (cls, x1, y1, x2, y2, ink = 'main', extra = '') => shape('line', cls, `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}`, ink);
const path = (cls, d, ink = 'main', extra = '') => shape('path', cls, `d="${d}" ${extra}`, ink);
const circle = (cls, cx, cy, r, ink = 'main', solid = false, extra = '') => shape('circle', cls, `cx="${cx}" cy="${cy}" r="${r}" ${extra}`, ink, solid);
const rect = (cls, x, y, width, height, ink = 'main', solid = false) => shape('rect', cls, `x="${x}" y="${y}" width="${width}" height="${height}"`, ink, solid);
const group = (cls, body, extra = '') => `<g${cls ? ` class="ld-code-${cls}"` : ''} ${extra}>${body}</g>`;
const delay = seconds => `style="animation-delay:${seconds}s"`;
const loader = (id, name, text, body) => ({ id: `coding-${id}`, name, text,
  html: `<svg class="ld ld-code ld-code-${id}" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">${body}</svg>` });
// 直接以展示尺寸绘制，描边与坐标不再依赖预览层补偿。
const loader24 = (id, name, text, body) => ({ id: `coding-${id}`, name, text, nativeGeometry: true,
  html: `<svg class="ld ld-code ld-code-${id}" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">${body.replaceAll('stroke-width="2.4"', 'stroke-width="2"')}</svg>` });
const fork = 'M11.5 6 V9 C11.5 13,21 11.5,21 16 C21 20.5,11.5 19,11.5 23 V26';
const triangle = '16,7 25,22.5 7,22.5';
const infinity = 'M16 16 C12.5 11,6.5 11,6.5 16 C6.5 21,12.5 21,16 16 C19.5 11,25.5 11,25.5 16 C25.5 21,19.5 21,16 16 Z';

export const codingLoaders = [
  loader24('token-stream', '词元流送', '接收词元',
    // 两行结构完全一致，每拍右移一个完整步距（7px）；第一行领先第二行 0.26s 形成错落时差。
    [8.5,15.5].map((y,row)=>{
      const d = row ? '' : delay(-.26);
      return line('a01-in',-3.5,y,-.5,y,'main',d)+
        line('a01-mid',3.5,y,6.5,y,'main',d)+
        line('a01-mid',10.5,y,13.5,y,'main',d)+
        line('a01-out',17.5,y,20.5,y,'main',d);
    }).join('')),
  loader24('context-window', '上下文游窗', '读取上下文',
    [4,8,12,16,20].map((x,i)=>line('a02-t',x,8,x,16,'track',delay((i-2)*.25))).join('') +
    group('a02-win',path('', 'M4 6 H2 V18 H4')+path('', 'M8 6 H10 V18 H8'))),
  loader24('reasoning-orbit', '双轨推理', '深入推理',
    circle('a03-trk',12,12,10,'track')+
    group('a03-outer-g',circle('a03-outer-c',12,12,10))+group('a03-inner-g',circle('a03-inner-c',12,12,4.2,'mid'))),
  loader('ast-branch', '语法树分流', '遍历语法树',
    path('', 'M16 7 V15 H9.5 V24','track')+path('', 'M16 15 H22.5 V24','track')+
    path('a04-p','M16 7 V15 H9.5 V24')+path('a04-p','M16 7 V15 H22.5 V24')+
    [[16,7,'a04-n1'],[9.5,24.5,'a04-n2'],[22.5,24.5,'a04-n2']].map(([x,y,c])=>circle(c,x,y,1.75,'mid',true)).join('')),
  loader('diff-merge', '差异归并', '合并改动',
    line('a05-top',7,16,25,16)+line('a05-bot',7,16,25,16)+line('a05-mid',6.5,16,25.5,16,'main','style="transform-origin:16px 16px"')),
  loader24('syntax-scan', '语法逐行扫描', '检查语法',
    [4.5,9.5,14.5,19.5].map((y)=>[4.5,9.5,14.5,19.5].map((x,i)=>circle('a06-d',x,y,1,'track',true,delay((0.28+i*0.44-0.456).toFixed(3)))).join('')).join('')),
  loader('refactor-swap', '重构换序', '重构代码',
    [[10.5,25],[16,19],[21.5,22]].map(([y,x],i)=>line(`a07-${i+1}`,7,y,x,y)).join('')),
  loader('compile-lock', '编译合锁', '编译模块',
    ['M7 11.5 V7 H11.5','M20.5 7 H25 V11.5','M25 20.5 V25 H20.5','M11.5 25 H7 V20.5'].map((d,i)=>path(`a08-${['tl','tr','br','bl'][i]}`,d)).join('')+rect('a08-core',14.25,14.25,3.5,3.5,'main',true)),
  loader24('vector-matrix', '向量索引阵', '构建向量索引',
    [4,12,20].flatMap((y,r)=>[4,12,20].map((x,c)=>circle('a09-d',x,y,2,'main',true,delay((r+c)*.16)))).join('')),
  loader('caret-echo', '光标回声', '接续提示',
    line('a10-e1',11,10,11,22,'mid')+line('a10-e2',11,10,11,22,'mid')+line('a10-main',11,10,11,22)),
  loader('code-fold', '代码收行', '折叠代码',
    [9.25,13.75,18.25,22.75].map((y,i)=>line(`a11-${i+1}`,7,y,25,y)).join('')),
  loader('fork-rejoin', '分支回汇', '整合分支',
    line('',11.5,6,11.5,26,'track')+path('', 'M11.5 9 C11.5 13,21 11.5,21 16 C21 20.5,11.5 19,11.5 23','track')+path('a12-trace',fork)),
  loader('focus-crosshair', '注意力准心', '聚焦上下文',
    [[16,5.5,16,8.5],[16,23.5,16,26.5],[5.5,16,8.5,16],[23.5,16,26.5,16]].map(v=>line('',...v,'mid')).join('')+circle('a13-ring',16,16,8.5)+circle('a13-dot',16,16,1.3,'main',true)),
  loader24('ring-buffer', '环形缓冲', '缓冲数据',
    Array.from({length:8},(_,i)=>line('a14-t',12,3,12,6.5,'main',`transform="rotate(${i*45} 12 12)" ${delay(i===0?0:-1.2+i*.15)}`)).join('')),
  loader('autocomplete', '补全浮现', '补全代码',
    line('',6,16,11.5,16)+line('a15-ghost',12,16,26,16,'track')+line('a15-fill',12,16,26,16)),
  loader('sandbox-align', '沙箱对位', '准备沙箱',
    rect('',6.5,6.5,19,19,'track')+rect('a16-in',11.5,11.5,9,9)),
  loader('lint-align', '代码齐行', '整理缩进',
    [[9.25,18],[13.75,15],[18.25,22],[22.75,17]].map(([y,x],i)=>line(`a17-${i+1}`,7,y,x,y)).join('')),
  loader('latent-morph', '潜形轮换', '推演结构',
    shape('polygon','a18-poly','points="8.5,8.5 23.5,8.5 23.5,23.5 8.5,23.5"')),
  loader('async-queue', '异步传拍', '调度队列',
    circle('a19-l',11.5,16,1.7,'main',true)+circle('',16,16,1.7,'mid',true)+circle('a19-r',20.5,16,1.7,'main',true)),
  loader('retrieval-pulse', '检索扩散', '检索知识库',
    circle('a20-wave',16,16,9.5,'mid')+circle('',16,16,1.3,'main',true)+circle('a20-p1',21.5,11.5,1.4,'main',true)+circle('a20-p2',10.5,21,1.4,'main',true)),
  loader('bit-shift', '位块轮移', '搬移数据',
    rect('a21-1',7.5,7.5,7.5,7.5)+rect('a21-2',7.5,7.5,7.5,7.5,'mid')+rect('a21-3',7.5,7.5,7.5,7.5,'main',true)),
  loader24('parallel-tracks', '并行游轨', '并行执行',
    [5,12,19].map(x=>line('',x,2,x,22,'track')).join('')+[5,12,19].map((x,i)=>line(`a22-${i+1}`,x,10,x,14)).join('')),
  loader('dependency-trace', '依赖巡迹', '解析依赖',
    shape('polygon','',`points="${triangle}"`,'track')+shape('polygon','a23-path',`points="${triangle}"`)+[[16,7],[25,22.5],[7,22.5]].map(([x,y],i)=>circle(`a23-v${i+1}`,x,y,1.6,'mid',true)).join('')),
  loader('token-compress', '词元压合', '压缩词元',
    [7,11.5,16,20.5,25].map((x,i)=>line(`a24-${i+1}`,x,10,x,22)).join('')),
  loader24('synthesis-wave', '合成连波', '合成语音',
    [4,8,12,16,20].map((x,i)=>line('a25-b',x,4,x,20,'main',delay(i*.16))).join('')),
  loader('stepper-dial', '刻度步进', '逐步求解',
    circle('',16,16,10.5,'track')+line('a26-hand',16,16,16,7.5)+circle('',16,16,1.4,'main',true)),
  loader24('scope-brackets', '作用域开合', '匹配作用域',
    path('a27-l','M8 4 H5 V20 H8')+path('a27-r','M16 4 H19 V20 H16')+circle('a27-dot',12,12,2,'main',true)),
  loader24('matrix-sweep', '四阶阵扫描', '扫描矩阵',
    [3,9,15,21].flatMap((y,r)=>[3,9,15,21].map((x,c)=>circle('a28-d',x,y,2,'main',true,delay(r*.24+c*.12)))).join('')),
  loader('attention-heads', '双头注意力', '关联线索',
    group('',shape('ellipse','','cx="16" cy="16" rx="10" ry="3.4"','track')+circle('a29-a',16,16,1.8,'main',true)+circle('a29-b',16,16,1.8,'main',true),'transform="rotate(-22 16 16)"')),
  loader24('iterative-loop', '迭代回路', '迭代求解',
    path('','M12 12 C8 6 2 7 2 12 C2 17 8 18 12 12 C16 6 22 7 22 12 C22 17 16 18 12 12 Z','track')+path('a30-flow','M12 12 C8 6 2 7 2 12 C2 17 8 18 12 12 C16 6 22 7 22 12 C22 17 16 18 12 12 Z')),
  loader('call-stack', '调用栈递进', '执行调用栈',
    [0,-.8,-1.6].map(t=>path('a31-p','M16 12.5 L25 16 L16 19.5 L7 16 Z','main',delay(t))).join('')),
  loader('shard-unify', '分片归一', '汇集分片',
    group('a32-wrap',[[10.5,10.5,'tl'],[16,10.5,'tr'],[16,16,'br'],[10.5,16,'bl']].map(([x,y,c])=>rect(`a32-${c}`,x,y,5.5,5.5)).join(''))),
  loader24('checksum', '校验成弧', '校验数据',
    circle('',12,12,10,'track')+circle('a33-arc',12,12,10)+circle('a33-dot',12,12,2,'main',true)),
  loader('plane-glide', '双面交叠', '对照版本',
    rect('a34-a',10,10,12,12)+rect('a34-b',10,10,12,12)),
  loader('bezier', '曲线插值', '插值计算',
    path('a35-w','M7 16 C11.5 9.5,20.5 22.5,25 16')+circle('',7,16,1.6,'main',true)+circle('',25,16,1.6,'main',true)),
  loader('aperture', '光圈合焦', '捕获画面',
    group('a36-wrap',[[8,8,12.5,12.5],[24,8,19.5,12.5],[24,24,19.5,19.5],[8,24,12.5,19.5]].map((v,i)=>line(`a36-b${i+1}`,...v)).join(''))),
];
