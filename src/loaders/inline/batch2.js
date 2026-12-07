// 随文字组扩展（25 款）：面向对话助手、知识检索、内容创作、Agent 编排等各类 AI 工具。
const star4 = 'M12 1C12.6 8 16 11.4 23 12C16 12.6 12.6 16 12 23C11.4 16 8 12.6 1 12C8 11.4 11.4 8 12 1Z';
const hex = 'M8 1.5 13.6 4.75v6.5L8 14.5 2.4 11.25v-6.5Z';
const tri = 'M8 2.2 13.8 12.6H2.2Z';
const zigzag = 'M1.5 9.5H5.5L7.5 4.5L10.5 12L12.5 6.5L14.5 9.5H20.5';

const snakeOrder = [0, 1, 2, 5, 4, 3, 6, 7, 8].map((o) => `<i style="--o:${o}"></i>`).join('');
const diagOrder = [0, 1, 2, 1, 2, 3, 2, 3, 4].map((d) => `<i style="--d:${d}"></i>`).join('');
const dialTicks = Array.from({ length: 8 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
const bscanBars = Array.from({ length: 4 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
const bmatDots = [0, 3, 1, 4, 2, 5].map((i) => `<i style="--i:${i}"></i>`).join('');

const every = (fn, ms) => { const t = setInterval(fn, ms); return () => clearInterval(t); };

export const inlineLoadersBatch2 = [
  // A. 几何与折叠
  { id: 'split-square', name: '四象分合', text: '拆解问题', html: '<span class="ld ld-split"><i></i><i></i><i></i><i></i></span>' },
  { id: 'hex-rotate', name: '六边轮转', text: '构建图谱',
    html: `<svg class="ld ld-hex" viewBox="0 0 16 16" fill="none" stroke-width="1.5" stroke-linejoin="round"><path class="trk" d="${hex}"/><path class="dash" pathLength="100" stroke-dasharray="28 72" d="${hex}"/><circle class="dot" cx="8" cy="8" r="1.6"/></svg>` },
  { id: 'prism', name: '棱镜折射', text: '多维分析',
    html: `<span class="ld ld-prism"><svg viewBox="0 0 16 16" fill="none" stroke-width="1.4" stroke-linejoin="round"><path class="a" d="${tri}"/><path class="b" d="${tri}"/></svg></span>` },
  { id: 'cube-spin', name: '等轴微方', text: '空间建模', nativeGeometry: true,
    html: '<svg class="ld ld-cube" viewBox="0 0 24 24"><polygon class="f1" points="12,1 22,6 12,12 2,6"/><polygon class="f2" points="22,6 22,18 12,23 12,12"/><polygon class="f3" points="2,6 12,12 12,23 2,18"/></svg>' },
  { id: 'twin-bar', name: '双杠交错', text: '对齐结构', html: '<span class="ld ld-twin"><i></i><i></i></span>' },
  { id: 'corner-lock', name: '四角取景', text: '识别画面', html: '<span class="ld ld-frame"><i></i><i></i><i></i><i></i><b></b></span>' },

  // B. 精密机械与计时
  { id: 'clock-hands', name: '双针走时', text: '估算耗时', nativeGeometry: true,
    html: '<svg class="ld ld-clock" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><circle class="trk" cx="12" cy="12" r="10"/><path class="h" stroke="currentColor" d="M12 12V8"/><path class="m" stroke="var(--primary)" d="M12 12V5"/></svg>' },
  { id: 'dial-tick', name: '棘轮步进', text: '逐步推理', nativeGeometry: true, html: `<span class="ld ld-dial">${dialTicks}</span>` },
  { id: 'compass', name: '指南针', text: '定位来源',
    html: '<svg class="ld ld-compass" viewBox="0 0 16 16" fill="none"><circle class="trk" cx="8" cy="8" r="6" stroke-width="1.4"/><g class="needle"><polygon points="8,3 9.7,8 6.3,8" fill="var(--primary)"/><polygon points="8,13 9.7,8 6.3,8" fill="currentColor" opacity=".35"/></g></svg>' },

  // C. 轨迹与拓扑
  { id: 'triangle-dash', name: '三角描边', text: '验证逻辑', nativeGeometry: true,
    html: '<svg class="ld" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="trk" d="M12 3 22 21H2Z"/><path class="dash" pathLength="100" stroke-dasharray="28 72" d="M12 3 22 21H2Z"/></svg>' },
  { id: 'zigzag', name: '折线脉冲', text: '监测信号',
    html: `<svg class="ld" style="width:1.2em" viewBox="0 0 22 16" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path class="trk" d="${zigzag}"/><path class="dash" pathLength="100" stroke-dasharray="30 70" d="${zigzag}"/></svg>` },


  // D. 矩阵与像素秩序
  { id: 'matrix-snake', name: '蛇形游走', text: '逐段扫描', nativeGeometry: true, html: `<span class="ld ld-m3 ld-snake">${snakeOrder}</span>` },
  { id: 'matrix-diag', name: '对角扫描', text: '梳理脉络', nativeGeometry: true, html: `<span class="ld ld-m3 ld-diag">${diagOrder}</span>` },
  { id: 'matrix-corners', name: '四角呼应', text: '聚合上下文', nativeGeometry: true,
    html: '<span class="ld ld-m3 ld-corners"><i class="c"></i><i></i><i class="c"></i><i></i><i class="m"></i><i></i><i class="c"></i><i></i><i class="c"></i></span>' },
  { id: 'matrix-cross', name: '十字扫掠', text: '交叉比对',
    html: '<span class="ld ld-m3 ld-mcross"><i></i><i class="v"></i><i></i><i class="h"></i><i class="x"></i><i class="h"></i><i></i><i class="v"></i><i></i></span>' },
  { id: 'grid-shuffle', name: '三格移位', text: '重排顺序', html: '<span class="ld ld-shuf"><i></i><i></i><i></i></span>' },
  { id: 'bar-scan', name: '竖栏扫过', text: '检索目录', nativeGeometry: true, html: `<span class="ld ld-bscan">${bscanBars}</span>` },
  { id: 'two-by-three', name: '盲文微阵', text: '编码特征', html: `<span class="ld ld-bmat">${bmatDots}</span>` },

  // E. 光学、液体与层次
  { id: 'eclipse', name: '四点轮读', text: '并行校验', nativeGeometry: true, html: '<span class="ld ld-quad-dots"><i></i><i></i><i></i><i></i></span>' },
  { id: 'iris-wipe', name: '上下帘幕', text: '填充内容', nativeGeometry: true, html: '<span class="ld ld-wipe"><i><svg class="ld-wipe-outline" aria-hidden="true"><ellipse cx="50%" cy="50%" rx="50%" ry="50%"/></svg></i></span>' },

  { id: 'braille-fine', name: '盲文微转', text: '处理请求', nativeGeometry: true,
    html: '<span class="ld ld-glyph mono pri" data-b2-braille>⠋</span>',
    init(root, { slow }) {
      const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
      const el = root.querySelector('[data-b2-braille]');
      let i = 0;
      return every(() => { el.textContent = frames[++i % frames.length]; }, 90 * slow);
    } },
  { id: 'quote-morph', name: '引号交替', text: '引用出处', html: '<span class="ld ld-quote"><i>“</i><i>”</i></span>' },
  { id: 'text-breathe', name: '文字呼吸', html: '', text: '<span class="t-breathe">正在组织语言</span>' },
  { id: 'text-reveal', name: '文字渐显', html: '', text: '<span class="t-reveal">整理回答要点</span>' },
  { id: 'spark-twin', name: '双星闪烁', text: '激发灵感', nativeGeometry: true,
    html: '<svg class="ld ld-twins" viewBox="0 0 24 24"><path class="big" d="M8 7C9 12 11 14 16 15C11 16 9 18 8 23C7 18 5 16 0 15C5 14 7 12 8 7Z"/><path class="sml" d="M19 1C20 4 21 5 24 6C21 7 20 8 19 11C18 8 17 7 14 6C17 5 18 4 19 1Z"/></svg>' },
];
