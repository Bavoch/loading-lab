import { inlineLoadersBatch2 } from './batch2.js';
import { inlineLoadersBatch3 } from './batch3.js';
import { codingLoaders } from './coding.js';
import { geometricLoaders } from './geometric.js';
import { atelierLoaders } from './atelier.js';
import { chromaticLoaders } from './chromatic.js';
import { typographyLoaders } from './typography.js';
import { sphereLoaders } from './spheres.js';
import { kineticLoaders } from './kinetic.js';

// 随文字使用的 loading。html 为图标部分（为空表示动效作用在文字本身）；
// init 可选，接收卡片根节点，返回清理函数。
const star = 'M12 1C12.6 8 16 11.4 23 12C16 12.6 12.6 16 12 23C11.4 16 8 12.6 1 12C8 11.4 11.4 8 12 1Z';
const infinity = 'M12 8C14 11.5 20 11.5 20 8C20 4.5 14 4.5 12 8C10 11.5 4 11.5 4 8C4 4.5 10 4.5 12 8';
const ripple = [2, 1, 2, 1, 0, 1, 2, 1, 2].map((d) => `<i style="--d:${d * 0.12}s"></i>`).join('');

const baseInlineLoaders = [
  { id: 'spark', name: '四角星', text: '正在思考', nativeGeometry: true,
    html: '<svg class="ld ld-spark pri" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1C13 8 16 11 23 12C16 13 13 16 12 23C11 16 8 13 1 12C8 11 11 8 12 1Z"/></svg>' },
  { id: 'glyph', name: '符号轮转', text: 'Pondering…', nativeGeometry: true,
    html: '<span class="ld ld-glyph pri" data-glyph>✻</span>',
    init(root, { slow }) {
      // 往返序列，避免末帧跳回首帧的突变
      const frames = '·✢✳✶✻✽✻✶✳✢';
      const el = root.querySelector('[data-glyph]');
      let i = 0;
      const t = setInterval(() => { el.textContent = frames[++i % frames.length]; }, 130 * slow);
      return () => clearInterval(t);
    } },
  { id: 'pair', name: '双星公转', text: '调用工具', nativeGeometry: true, html: '<span class="ld ld-pair"><i></i><i></i></span>' },
  { id: 'square-dash', name: '方框描边', text: '建立索引', nativeGeometry: true,
    html: `<svg class="ld" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><rect class="trk" x="2" y="2" width="20" height="20" rx="4"/><rect class="dash" pathLength="100" stroke-dasharray="24 76" x="2" y="2" width="20" height="20" rx="4"/></svg>` },
  { id: 'infinity', name: '无限循环', text: '等待响应', nativeGeometry: true,
    html: `<svg class="ld ld-inf" viewBox="0 0 28 24" fill="none" stroke-width="2" stroke-linecap="round"><path class="trk" d="M14 12C17.5 18.8 26 18.8 26 12C26 5.2 17.5 5.2 14 12C10.5 18.8 2 18.8 2 12C2 5.2 10.5 5.2 14 12"/><path class="dash" pathLength="100" stroke-dasharray="30 70" d="M14 12C17.5 18.8 26 18.8 26 12C26 5.2 17.5 5.2 14 12C10.5 18.8 2 18.8 2 12C2 5.2 10.5 5.2 14 12"/></svg>` },
  { id: 'quad', name: '四格轮转', text: '扫描文件', nativeGeometry: true, html: '<span class="ld ld-quad"><i></i><i></i><i></i><i></i></span>' },
  { id: 'ripple', name: '点阵涟漪', text: '生成向量', nativeGeometry: true, html: `<span class="ld ld-rip">${ripple}</span>` },
  { id: 'moon', name: '月相', text: '模型推理中', nativeGeometry: true, html: '<span class="ld ld-moon"><i></i></span>' },
  { id: 'shimmer', name: '文字流光', html: '', text: '<span class="shimmer">Thinking</span>' },
  { id: 'scramble', name: '字符解码', html: '', text: '<span class="mono" data-scramble="Resolving">Resolving</span>',
    init(root, { slow }) {
      // 乱码自左向右逐位定格，停留后重来
      const el = root.querySelector('[data-scramble]');
      const target = el.dataset.scramble;
      const chars = 'abcdefghijklmnopqrstuvwxyz<>/{}=';
      let f = 0;
      const t = setInterval(() => {
        const fixed = Math.floor(f / 2);
        f = fixed > target.length + 12 ? 0 : f + 1;
        el.textContent = [...target].map((c, i) => (c === ' ' || i < fixed ? c : chars[(Math.random() * chars.length) | 0])).join('');
      }, 45 * slow);
      return () => clearInterval(t);
    } },
  { id: 'pie', name: '扇形计时', text: '运行测试', html: '<span class="ld ld-pie"><i></i></span>' },
  { id: 'stripe', name: '条纹进度', text: '安装依赖', nativeGeometry: true, html: '<span class="ld ld-stripe"></span>' },
  { id: 'triangle', name: '三角聚合', text: '规划任务',
    html: '<span class="ld ld-tri"><i style="--r:0deg"></i><i style="--r:120deg"></i><i style="--r:240deg"></i></span>' },
  { id: 'swim-fish', name: '游鱼', text: '穿梭检索', nativeGeometry: true,
    html: '<svg class="ld ld-fish" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path class="ld-fish-wave" pathLength="100" d="M23 3H1"/><path class="ld-fish-wave ld-fish-wave-b" pathLength="100" d="M23 21H1"/><g class="ld-fish-rig"><path class="ld-fish-tail" d="M9.4 12L3.4 7.6Q5.2 12 3.4 16.4Z"/><path d="M22 12C19 7.2 13.4 7.2 9 12C13.4 16.8 19 16.8 22 12Z"/></g></svg>' },
  { id: 'firecracker', name: '连珠脆响', text: '连珠处理', nativeGeometry: true,
    html: `<svg class="ld ld-cracker" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">${[
      [7, 8, 0, 0],
      [17, 8, 45, 0.28],
      [17, 16, 0, 0.62],
      [7, 16, 45, 0.96],
    ].map(([cx, cy, deg, delay]) =>
      `<g class="ld-pop-burst" transform="translate(${cx} ${cy}) rotate(${deg})" style="--d:${delay}s"><circle class="ld-pop-core" r="2.1"/><path class="ld-pop-ray" pathLength="100" d="M0 -2.6V-6.6"/><path class="ld-pop-ray" pathLength="100" d="M2.6 0H6.6"/><path class="ld-pop-ray" pathLength="100" d="M0 2.6V6.6"/><path class="ld-pop-ray" pathLength="100" d="M-2.6 0H-6.6"/></g>`
    ).join('')}</svg>` },
];

// 状态只读一次；符号在自己的字身中运动，不占用文案的字位。
const vector = (id, name, text, shapes) => ({ id, name, text,
  html: `<svg class="ld ld-study ld-${id}" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">${shapes}</svg>` });
const piece = (id, name, text, body) => ({ id, name, text,
  html: `<span class="ld ld-study ld-${id}" aria-hidden="true">${body}</span>` });
const phrase = (id, name, body) => ({ id, name, html: '', text: `<span class="ld-phrase ld-${id}">${body}</span>` });
const pen = (d, cls = '') => `<path class="ld-stroke ${cls}" d="${d}" pathLength="100"/>`;
const dot = (x, y, r, cls = '') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const cell = (x, y) => `<rect x="${x}" y="${y}" width="3.5" height="3.5"/>`;
const arch = 'M2.1 10.8Q8 .6 13.9 10.8';
const meander = 'M2.5 13.2V3h10.7v8.9H6V6.5h3.7';
const facet = 'M8 13.2 5.7 2.8h4.6Z';
const terrace = 'M2 8 8 5.2 14 8l-6 2.8Z';

const newInlineLoaders = [
  // 形体：只改变轮廓的一项性质，让变形前后的字重相近。
  piece('soft-square', '方块呼吸', '构思回答', '<i></i>'),
  vector('axial-star', '星芒换轴', '提炼主旨', '<path d="M8 1.1Q8.9 7.1 14.9 8 8.9 8.9 8 14.9 7.1 8.9 1.1 8 7.1 7.1 8 1.1Z"/>'),
  piece('wandering-counter', '游心留白', '定位段落', '<i></i>'),
  vector('half-beat', '半圆错拍', '对比答案', '<path d="M3.1 7.6a4.9 4.9 0 0 1 9.8 0Z"/><path class="ld-accent" d="M3.1 8.4a4.9 4.9 0 0 0 9.8 0Z"/>'),
  vector('facet-pleat', '棱面张合', '展开论点', `<path class="ld-accent" d="${facet}"/><path opacity=".38" d="${facet}"/><path d="${facet}"/>`),
  vector('edge-flip', '菱面翻色', '转换视角', '<path d="M8 1.8 13.6 8 8 14.2 2.4 8Z"/>'),
  vector('cross-knot', '十字解结', '拆分语义', pen('M8 2.6V8H2.6') + pen('M13.4 8H8v5.4', 'ld-accent')),
  vector('corner-roll', '翻角移步', '推进任务', pen('M1.8 12.3h12.4', 'ld-faint') + '<rect x="2.4" y="6" width="5.6" height="5.6"/>'),

  // 点阵：区分空间上的换列、格位中的留白，以及时间上的进位。
  vector('three-in-line', '三星换列', '排列候选', dot(3.5, 4.4, 1.65) + dot(8, 8, 1.85, 'ld-accent') + dot(12.5, 11.6, 1.65)),
  vector('cardinal-dots', '四向散点', '发散思考', dot(8, 8, 2.05, 'ld-accent') + '<g>' + [[8, 2.5], [13.5, 8], [8, 13.5], [2.5, 8]].map(([x, y]) => dot(x, y, 1.25)).join('') + '</g>'),
  vector('checker-ink', '棋格反相', '编码文本', `<g>${cell(1.8, 3.8)}${cell(10.7, 3.8)}${cell(6.25, 8.7)}</g><g>${cell(6.25, 3.8)}${cell(1.8, 8.7)}${cell(10.7, 8.7)}</g>`),
  vector('morse-space', '点划易位', '解析信号', pen('M2.3 8H13.7') + pen('M13.7 8H2.3', 'ld-accent')),
  vector('offset-rows', '点列错半', '聚类样本', [5.5, 10.5].map(y => `<g>${[3.4, 8, 12.6].map(x => dot(x, y, 1.45)).join('')}</g>`).join('')),
  vector('pixel-type', '像素换笔', '重组字形', cell(1.75, 4) + cell(6.25, 4) + cell(6.25, 8.5) + cell(10.75, 4)),
  vector('core-weight', '环心换墨', '提取特征', '<circle class="ld-stroke" cx="8" cy="8" r="5.2"/>' + dot(8, 8, 2.65, 'ld-accent')),
  vector('binary-carry', '双位进位', '统计词频', '<rect x="2.2" y="5.6" width="4.5" height="4.8"/><rect class="ld-accent" x="9.3" y="5.6" width="4.5" height="4.8"/>'),

  // 线：让笔的起止、断口或弦心承担运动，而不是把同一条虚线套在不同边框上。
  piece('long-point', '由点成划', '撰写草稿', '<i></i>'),
  piece('yielding-corner', '弯角舒展', '平滑笔迹', '<i></i>'),
  vector('arch-bead', '弧上游点', '追踪引用', pen(arch, 'ld-faint') + pen(arch, 'ld-accent')),
  vector('inward-line', '回纹寻心', '追溯依据', pen(meander, 'ld-faint') + pen(meander)),
  vector('string-joint', '弦心起伏', '拟合趋势', pen('M2 8h6') + pen('M8 8h6') + dot(8, 8, 1.75, 'ld-accent')),
  vector('walking-gap', '游隙折行', '查找断点', pen('M3.6 2.8v9.4h9.9')),
  vector('marching-fold', '折锋递进', '逐项检查', '<svg x="2" y="2" width="12" height="12" viewBox="0 0 12 12" overflow="hidden">' + pen('m-5 2.6 3.3 3.4L-5 9.4m6-6.8L4.3 6 1 9.4m6-6.8L10.3 6 7 9.4m6-6.8L16.3 6 13 9.4m6-6.8L22.3 6 19 9.4', 'ld-accent') + '</svg>'),
  vector('broken-unison', '虚实易线', '提取纹理', pen('M2.5 5.4h11') + pen('M2.5 10.6h11')),

  // 光学：移动图形的交集、切口和投影，外围不另加拟物容器。
  vector('overprint', '双圆套印', '融合向量', dot(5.2, 8, 3.9) + dot(10.8, 8, 3.9, 'ld-accent')),
  piece('round-window', '圆窗过栅', '抽取频段', '<i><b></b></i>'),
  vector('isometric-lines', '等距叠面', '分层分析', pen('M2 8l6 2.8L14 8') + pen('M2 8l6 2.8L14 8') + pen(terrace, 'ld-accent')),
  vector('sliced-lozenge', '菱片错相', '重排特征', '<path d="m8 1.7 3.8 3.8H4.2Z"/><path d="M3.6 6.3h8.8L14.1 8l-1.7 1.7H3.6L1.9 8Z"/><path d="M4.2 10.5h7.6L8 14.3Z"/>'),
  vector('confocal', '共焦双椭', '调整焦距', '<ellipse class="ld-stroke" cx="8" cy="8" rx="5.8" ry="5.8"/><ellipse class="ld-stroke ld-accent" cx="8" cy="8" rx="5.8" ry="5.8"/>'),
  piece('shear-cut', '斜隙换向', '辨析边界', '<i></i><i></i>'),
  vector('inside-corner', '内方贴角', '遍历节点', '<rect class="ld-stroke ld-faint" x="2" y="2" width="12" height="12"/><rect x="3.5" y="3.5" width="4.3" height="4.3"/>'),
  piece('changing-bevel', '切角移边', '简化轮廓', '<i></i>'),

  // 两种时值、两种字形、两侧的虚实，各自只在交接的瞬间换相。
  vector('two-beat', '长音短拍', '同步音轨', pen('M3.4 5.7h9.2') + dot(8, 10.9, 1.7, 'ld-accent')),
  vector('binary-nib', '零一转写', '读取字节', '<rect class="ld-stroke" x="4.7" y="2.9" width="6.6" height="10.2" rx="3.3"/>' + pen('M5.8 5.1 8 3.1v9.8', 'ld-accent')),
  vector('threshold', '过轴变调', '换算单位', pen('M8 2.5v11', 'ld-faint') + dot(3.6, 8, 2.3)),

  // 字符：直接取标点和算符的骨架，不依赖不同系统的字库画出同一个符号。
  vector('paren-space', '圆括留隙', '理解语境', pen('M6.3 2.6Q2.5 8 6.3 13.4') + pen('M9.7 2.6Q13.5 8 9.7 13.4')),
  vector('colon-tail', '冒号垂尾', '分析句意', dot(8, 4.3, 1.55) + dot(8, 10, 1.55) + pen('M8.2 10q.25 2.1-2.1 3.4')),
  vector('not-equal', '等号添笔', '比对结果', pen('M3.2 5.9h9.6m-9.6 4.2h9.6') + pen('m5 13 6-10', 'ld-accent')),
  vector('slash-pair', '斜杠合字', '分析词法', pen('m2.8 12.6 5.4-9.2') + pen('m7.8 12.6 5.4-9.2', 'ld-accent')),
  vector('question-dot', '问笔续点', '推敲问题', dot(8, 13, 1.25) + pen('M8 9.5c0-2.9 3.4-2.5 3.4-5 0-3.1-5.6-3.3-6.7-.2')),
  vector('hash-weave', '井字错行', '解析标签', pen('m6.8 2.6-2 10.8m6.8-10.8-2 10.8') + pen('M3 5.8h10') + pen('M2.6 10.2h10')),
  vector('root-sign', '根号延笔', '演算公式', pen('m1.7 8.4 2-1.1L6.2 12l3-8.1') + pen('M9.2 3.9h4.9', 'ld-accent')),
  vector('percent-ink', '百分易墨', '估算占比', pen('m4.1 12.9 7.8-9.8') + dot(4.7, 4.9, 1.85) + dot(11.3, 11.1, 1.85)),
  piece('kern-pair', '字偶合排', '优化字距', '<i class="mono">A</i><i class="mono">V</i>'),
  vector('prompt-mark', '提示符候字', '生成脚本', pen('m2 4.4 3.7 3.5L2 11.4') + pen('M8.2 11.4h5.5', 'ld-accent')),

  // 文字本身即状态；位移发生在预留的字位内，旁边不用再排一个图标。
  phrase('last-cell', '末字续写', '起草回<span><i>信</i><b aria-hidden="true"></b></span>'),
  phrase('word-stress', '词间递墨', '<i>梳理</i><i>线索</i>'),
  phrase('word-space', '词界开合', '<i>识别</i><b aria-hidden="true"></b><i>词组</i>'),
  phrase('word-rule', '双字连底', '标注重点<i aria-hidden="true"></i>'),
  phrase('tracking-type', '字距吐纳', [...'Parsing'].map((c, i) => `<i class="mono" style="--place:${i - 3}">${c}</i>`).join('')),
  phrase('casefold-type', '首字换体', '<span class="mono"><i>R</i><b aria-hidden="true">r</b></span><i class="mono">eading</i>'),
];

// 离散几何帧快切：预置 24×24 SVG 帧层，按固定节拍轮换显隐，兼顾小尺寸锐利度与减少动态降速。
const frameMorph = (id, name, text, frames, interval, svgAttrs = 'fill="currentColor"') => ({
  id,
  name,
  text,
  nativeGeometry: true,
  html: `<svg class="ld ld-morph ld-${id}" viewBox="0 0 24 24" ${svgAttrs} aria-hidden="true" focusable="false">${
    frames.map((body, idx) => `<g data-frame${idx === 0 ? ' class="is-on"' : ''}>${body}</g>`).join('')
  }</svg>`,
  init(root, { slow }) {
    const layers = root.querySelectorAll('[data-frame]');
    let i = 0;
    const t = setInterval(() => {
      layers[i].classList.remove('is-on');
      i = (i + 1) % layers.length;
      layers[i].classList.add('is-on');
    }, interval * slow);
    return () => clearInterval(t);
  },
});

const strokeAttrs = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

const pixelGlyphPatterns = [
  [1, 3, 4, 5, 7],
  [0, 2, 4, 6, 8],
  [1, 3, 5, 7],
  [0, 1, 2, 3, 5, 6, 7, 8],
  [0, 2, 6, 8],
  [0, 1, 2, 4, 6, 7, 8],
  [0, 2, 3, 4, 5, 6, 8],
  [2, 4, 6],
];

const pixelGlyphCells = Array.from({ length: 9 }, (_, idx) => {
  const x = 3 + (idx % 3) * 7;
  const y = 3 + Math.floor(idx / 3) * 7;
  const on = pixelGlyphPatterns[0].includes(idx);
  return `<rect data-cell="${idx}" x="${x}" y="${y}" width="4" height="4" opacity="${on ? 1 : 0.16}"/>`;
}).join('');

const rapidMorphLoaders = [
  frameMorph('geo-cycle', '几何快切', '切换视角', [
    '<circle cx="12" cy="12" r="7.5"/>',
    '<rect x="5" y="5" width="14" height="14"/>',
    '<polygon points="12,3 21,12 12,21 3,12"/>',
    '<polygon points="12,3.5 21,18.5 3,18.5"/>',
    '<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5Z"/>',
    '<polygon points="12,3 19.8,7.5 19.8,16.5 12,21 4.2,16.5 4.2,7.5"/>',
    '<path d="M12 2C13 8.5 15.5 11 22 12C15.5 13 13 15.5 12 22C11 15.5 8.5 13 2 12C8.5 11 11 8.5 12 2Z"/>',
    '<polygon points="8,4 16,4 20,8 20,16 16,20 8,20 4,16 4,8"/>',
  ], 150),
  frameMorph('line-morph', '线框快变', '推导结构', [
    '<circle cx="12" cy="12" r="8"/>',
    '<rect x="4" y="4" width="16" height="16" stroke-linejoin="miter"/>',
    '<polygon points="12,3 21,12 12,21 3,12"/>',
    '<polygon points="12,4 20.5,19 3.5,19"/>',
    '<polygon points="5,4 19,4 5,20 19,20"/>',
    '<polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5"/>',
    '<path d="M5 5L19 19M19 5L5 19"/>',
  ], 150, strokeAttrs),
  frameMorph('tangram-cut', '切面重组', '重组方案', [
    '<polygon points="4,4 20,4 4,20"/><polygon opacity=".32" points="20,4 20,20 4,20"/>',
    '<path d="M12 4A8 8 0 0 0 12 20Z"/><path opacity=".32" d="M12 4A8 8 0 0 1 12 20Z"/>',
    '<rect x="4" y="4" width="8" height="8"/><rect opacity=".32" x="12" y="12" width="8" height="8"/>',
    '<rect x="4" y="5" width="16" height="6" rx="1.5"/><rect opacity=".32" x="4" y="13" width="16" height="6" rx="1.5"/>',
    '<circle opacity=".32" cx="12" cy="12" r="8"/><polygon points="12,5 19,12 12,19 5,12"/>',
    '<rect opacity=".32" x="5" y="4" width="6" height="16" rx="1.5"/><rect x="13" y="4" width="6" height="16" rx="1.5"/>',
    '<polygon points="4,4 20,4 12,12"/><polygon opacity=".32" points="12,12 20,20 4,20"/>',
    '<rect opacity=".32" x="4" y="4" width="16" height="16"/><circle cx="12" cy="12" r="5"/>',
  ], 160),
  {
    id: 'pixel-glyph',
    name: '方格幻形',
    text: '编码特征',
    nativeGeometry: true,
    html: `<svg class="ld ld-morph ld-pixel-glyph" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${pixelGlyphCells}</svg>`,
    init(root, { slow }) {
      const cells = root.querySelectorAll('[data-cell]');
      let i = 0;
      const t = setInterval(() => {
        i = (i + 1) % pixelGlyphPatterns.length;
        const active = pixelGlyphPatterns[i];
        cells.forEach((node, idx) => {
          node.setAttribute('opacity', active.includes(idx) ? '1' : '0.16');
        });
      }, 150 * slow);
      return () => clearInterval(t);
    },
  },
  {
    id: 'pixel-face',
    name: '像素表情',
    text: '构思创意',
    nativeGeometry: true,
    html: '<svg class="ld ld-pixel-face" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M7 3h10v2H7zM5 5h2v2H5zM17 5h2v2h-2zM3 7h2v10H3zM19 7h2v10h-2zM5 17h2v2H5zM17 17h2v2h-2zM7 19h10v2H7z"/><rect class="ld-pf-eye-l" x="9" y="9" width="2" height="2"/><rect class="ld-pf-eye-r" x="13" y="9" width="2" height="2"/><path class="ld-pf-m-smile" d="M7 13h2v2H7zM9 15h6v2H9zM15 13h2v2h-2z"/><rect class="ld-pf-m-flat" x="9" y="15" width="6" height="2"/><rect class="ld-pf-m-o" x="11" y="13" width="2" height="2"/></svg>',
  },
];

// 相位决定读写顺序，位值决定扫描后保留的亮度。
function pixelScan(id, name, text, rows, phase, duration = 1.6) {
  const pixels = rows.flatMap((row, y) => [...row].map((bit, x) => {
    return `<rect x="${1 + 6 * x}" y="${1 + 6 * y}" width="4" height="4" style="--offset:${phase(x, y)}deg;--bit:${bit}"/>`;
  }));
  return {
    id, name, text, nativeGeometry: true,
    html: `<svg class="ld ld-pixel-scan ld-${id}" style="--sweep:${duration}s" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${pixels.join('')}</svg>`,
  };
}

const blockScan = pixelScan('block-scan', '分区扫描', '索引文件',
  ['1011', '0101', '1100', '0011'], x => x * 90);

const scanVariants = [
  pixelScan('scan-weave', '交错读写', '合并数据',
    ['1101', '0101', '1010', '1011'], (x, y) => (y % 2 ? 3 - x : x) * 90, 1.48),
  pixelScan('scan-diamond', '菱形扩散', '扩展关联',
    ['0110', '1001', '1001', '0110'],
    (x, y) => (Math.abs(x - 1.5) + Math.abs(y - 1.5) - 1) * 120, 1.32),
  pixelScan('scan-rain', '像素落雨', '读取数据',
    ['1011', '0110', '1100', '0011'],
    (x, y) => [45, 0, 67.5, 22.5][x] + y * 90, 1.68),
  pixelScan('scan-hourglass', '像素沙漏', '等待响应',
    ['1111', '0110', '0110', '1111'],
    (x, y) => y * 90 + (Math.abs(x - 1.5) - .5) * (y < 2 ? -18 : 18)),
];

const cloudGlyphs = Array.from({ length: 9 }, (_, i) => {
  const x = i % 3;
  const y = Math.floor(i / 3);
  return `<path transform="translate(${4 + 8*x} ${4 + 8*y})" style="--offset:${90*x + 45*y}deg" d="M-3 0H3M0-3V3"/>`;
});

const glyphCloud = {
  id: 'glyph-cloud',
  name: '字符云',
  text: '分析趋势',
  nativeGeometry: true,
  html: `<svg class="ld ld-glyph-cloud" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false">${cloudGlyphs.join('')}</svg>`,
};

const study24 = (id, name, text, shapes) => ({
  id, name, text, nativeGeometry: true,
  html: `<svg class="ld ld-${id}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${shapes}</svg>`,
});

const abstractInlineLoaders = [
  study24('dot-orbit', '圆点绕方', '整理上下文',
    '<g fill="none" stroke="currentColor" stroke-width="2"><rect class="ld-sq-frame" x="5" y="5" width="14" height="14"/></g><circle class="ld-sq-dot" cx="12" cy="5" r="2"/>'),
  study24('two-line-swap', '双线换位', '调整顺序',
    '<g class="ld-two-lines" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h16"/><path class="ld-tl-b" d="M4 15h16"/></g>'),
  study24('corner-fill', '方角回填', '补全信息',
    '<g class="ld-corner-fill"><rect x="4" y="4" width="7" height="7"/><rect class="ld-cf-b" x="13" y="13" width="7" height="7"/></g>'),
  study24('tri-turn', '三角翻面', '切换视角',
    '<g class="ld-tri-turn"><path d="M12 4 21 19H3Z"/><path class="ld-tt-b" d="M12 20 3 5h18Z"/></g>'),
  study24('bar-walk', '三栏交替', '并行处理',
    '<g class="ld-bars-walk"><rect x="4" y="14" width="4" height="6"/><rect x="10" y="10" width="4" height="10"/><rect x="16" y="6" width="4" height="14"/></g>'),
  {
    id: 'prism-shear',
    name: '斜方折影',
    text: '推演逻辑',
    nativeGeometry: true,
    html: '<svg class="ld ld-shear" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><rect class="ld-shear-b" x="5" y="5" width="14" height="14" rx="1.5"/><rect x="5" y="5" width="14" height="14" rx="1.5"/></svg>',
  },
  {
    id: 'axis-split',
    name: '双半错旋',
    text: '拆解语境',
    nativeGeometry: true,
    html: '<svg class="ld ld-split-rot" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><g class="ld-sr-rig"><path class="ld-sr-top" d="M4.5 11a7.5 7.5 0 0 1 15 0Z"/><path class="ld-sr-bot" d="M19.5 13a7.5 7.5 0 0 1-15 0Z"/></g></svg>',
  },
  {
    id: 'frame-breathe',
    name: '方框嵌套',
    text: '收敛焦点',
    nativeGeometry: true,
    html: '<svg class="ld ld-nest" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="5" y="5" width="14" height="14" rx="2"/><rect class="ld-nest-b" x="5" y="5" width="14" height="14" rx="2"/></svg>',
  },
  {
    id: 'tri-phase',
    name: '三矩易位',
    text: '编排序列',
    nativeGeometry: true,
    html: '<svg class="ld ld-tri-shift" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><rect x="9" y="4" width="6" height="6" rx="1"/><rect class="ld-ts-b" x="9" y="4" width="6" height="6" rx="1"/><rect class="ld-ts-c" x="9" y="4" width="6" height="6" rx="1"/></svg>',
  },
  {
    id: 'cross-phase',
    name: '十字错相',
    text: '交叉验证',
    nativeGeometry: true,
    html: '<svg class="ld ld-cross-phase" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g class="ld-cp-rig"><line class="ld-cp-h" x1="4" y1="12" x2="20" y2="12"/><line class="ld-cp-v" x1="12" y1="4" x2="12" y2="20"/></g></svg>',
  },
];

export const inlineLoaders = [...baseInlineLoaders, ...rapidMorphLoaders, ...inlineLoadersBatch2, ...inlineLoadersBatch3, ...newInlineLoaders, ...codingLoaders, ...geometricLoaders, ...atelierLoaders, ...chromaticLoaders, ...typographyLoaders, ...kineticLoaders, ...sphereLoaders, blockScan, ...scanVariants, glyphCloud, ...abstractInlineLoaders];
