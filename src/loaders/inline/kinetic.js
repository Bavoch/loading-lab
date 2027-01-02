import { studies } from './studies.js';
import { sequences } from './sequences.js';
import { traces } from './traces.js';
import { mechanisms } from './mechanisms.js';
import { folds } from './folds.js';
import { clockFor } from './geometric.js';

const INK = 'currentColor';
const MID = 'var(--geo-mid)';
let instance = 0;

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function holdEase(u, start, end, ease = easeInOutCubic) {
  if (u <= start) return 0;
  if (u >= end) return 1;
  return ease((u - start) / (end - start));
}

const specs = [
  // 折纸翻面：方片在 2×2 精密格阵内沿共享折痕做单点透视翻折，起落与底格严丝合缝
  ['origami-tile', '折纸翻面', '展开结构', (svg, updaters, el) => {
    // 4 格以 (12, 12) 为折痕对称分布，每格 8.2×8.2，中缝 1.2px，总外框 3.2..20.8（对齐 18px 光学方框）
    const cells = [
      [3.2, 3.2], [12.6, 3.2], [12.6, 12.6], [3.2, 12.6],
    ];
    const ghosts = cells.map(([x, y]) => {
      const r = el('rect', {
        x, y, width: 8.2, height: 8.2,
        fill: MID,
      });
      svg.appendChild(r);
      return r;
    });
    // 翻折片路径内缩 0.6px 配合 1.2px 直角描边：落位时与底格像素级重合，立起 90° 时自然形成纸边厚度
    const flap = el('path', {
      fill: INK,
      stroke: INK,
      'stroke-width': 1.2,
      'stroke-linejoin': 'miter',
    });
    svg.appendChild(flap);

    updaters.push((t) => {
      const stepTotal = 4;
      const raw = ((t / 2.0) % 1) * stepTotal;
      const idx = Math.floor(raw);
      const local = raw - idx;
      // 落定保留极短清脆停顿，翻折衔接更利落
      const p = holdEase(local, 0.06, 0.9, easeInOutCubic);
      const theta = p * Math.PI;
      const c = Math.cos(theta); // 1 -> -1
      const s = Math.sin(theta); // 0 -> 1 -> 0

      // 内缩后路径半径：近轴 1.2，远轴 8.2（加 0.6 描边恰好对齐 11.4 与 3.2）
      const near = 1.2;
      const far = 8.2;
      const perspFar = s * 2.1;
      const perspNear = s * 0.25;

      let pts;
      if (idx === 0) {
        // 左上 -> 右上，折痕 x = 12
        const xNear = 12 - c * near;
        const xFar = 12 - c * far;
        pts = [
          [xNear, 3.8 - perspNear],
          [xFar, 3.8 - perspFar],
          [xFar, 10.8 + perspFar],
          [xNear, 10.8 + perspNear],
        ];
      } else if (idx === 1) {
        // 右上 -> 右下，折痕 y = 12
        const yNear = 12 - c * near;
        const yFar = 12 - c * far;
        pts = [
          [13.2 - perspNear, yNear],
          [20.2 + perspNear, yNear],
          [20.2 + perspFar, yFar],
          [13.2 - perspFar, yFar],
        ];
      } else if (idx === 2) {
        // 右下 -> 左下，折痕 x = 12
        const xNear = 12 + c * near;
        const xFar = 12 + c * far;
        pts = [
          [xNear, 13.2 - perspNear],
          [xFar, 13.2 - perspFar],
          [xFar, 20.2 + perspFar],
          [xNear, 20.2 + perspNear],
        ];
      } else {
        // 左下 -> 左上，折痕 y = 12
        const yNear = 12 + c * near;
        const yFar = 12 + c * far;
        pts = [
          [3.8 - perspNear, yNear],
          [10.8 + perspNear, yNear],
          [10.8 + perspFar, yFar],
          [3.8 - perspFar, yFar],
        ];
      }

      flap.setAttribute(
        'd',
        `M ${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L ')} Z`,
      );
      // 随倾角呈现克制的纸面受光层次：平放最亮，立起至 90° 时微沉
      flap.setAttribute('opacity', (0.7 + 0.3 * Math.abs(c)).toFixed(3));

      // 底格余韵随翻折进度平滑过渡：刚掀开的格位缓缓退暗，前一格留下微弱轨迹
      ghosts.forEach((gNode, gi) => {
        let op = 0.28;
        if (gi === idx) {
          op = 0.62 - 0.26 * p;
        } else if (gi === (idx + 3) % 4) {
          op = 0.44 - 0.14 * p;
        } else if (gi === (idx + 1) % 4) {
          op = 0.28 + 0.18 * p;
        }
        gNode.setAttribute('opacity', op.toFixed(3));
      });
    });
  }],
];

const shapes = [...specs, ...studies, ...sequences, ...traces, ...folds, ...mechanisms];
export const kineticLoaders = shapes.map(([id, name, text, build]) => ({
  id: `kinetic-${id}`,
  name,
  text,
  nativeGeometry: true,
  html: `<svg class="ld ld-geometric" data-kinetic="${id}" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"></svg>`,
  init(root, { slow }) {
    const svg = root.querySelector('[data-kinetic]');
    const doc = svg.ownerDocument;
    const prefix = `ld-kn-${++instance}-`;
    const updaters = [];
    const el = (tag, attrs = {}) => {
      const node = doc.createElementNS('http://www.w3.org/2000/svg', tag);
      for (let [key, value] of Object.entries(attrs)) {
        if (key === 'id') value = prefix + value;
        if (typeof value === 'string') value = value.replace(/url\(#([^)]*)\)/g, (_, ref) => `url(#${prefix}${ref})`);
        node.setAttribute(key, String(value));
      }
      return node;
    };
    svg.replaceChildren();
    build(svg, updaters, el);
    const update = updaters.length ? (t) => updaters.forEach((fn) => fn(t)) : null;
    update?.(0.6);
    return clockFor(doc).add(svg, update, slow);
  },
}));
