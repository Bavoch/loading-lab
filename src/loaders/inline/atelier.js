import { clockFor } from './geometric.js';

const INK = 'currentColor';
const MID = 'var(--geo-mid)';
const TRACK = 'var(--geo-track)';
const TAU = Math.PI * 2;
let instance = 0;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
// 多项式平滑最小值，用于生成软体囊泡与圆壁、囊泡之间的自然圆润弧角
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeInOutQuart = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function holdEase(u, start, end, ease = easeInOutCubic) {
  if (u <= start) return 0;
  if (u >= end) return 1;
  return ease((u - start) / (end - start));
}

function describeArc(cx, cy, r, startRad, endRad) {
  const x1 = cx + Math.cos(startRad) * r;
  const y1 = cy + Math.sin(startRad) * r;
  const x2 = cx + Math.cos(endRad) * r;
  const y2 = cy + Math.sin(endRad) * r;
  const large = endRad - startRad > Math.PI ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

const specs = [
  // ==================== 已保留的 13 款（70–82） ====================

  // 70 · 折页翻书：中轴书脊稳固，两张纸页以余弦透视与拱起弧度错相翻过
  ['page-turn', '折页翻书', '翻阅文档', (svg, updaters, el) => {
    const base = el('path', {
      d: 'M 3 7 H 12 V 19 H 3 Z M 12 7 H 21 V 19 H 12 Z',
      stroke: MID, 'stroke-width': 1.7, 'stroke-linejoin': 'round',
    });
    const spine = el('line', {
      x1: 12, y1: 7, x2: 12, y2: 19, stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round',
    });
    const pages = [0, 0.5].map(() => {
      const p = el('path', {
        stroke: INK, 'stroke-width': 1.85, 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
        fill: 'color-mix(in srgb, currentColor 18%, transparent)',
      });
      svg.appendChild(p);
      return p;
    });
    svg.insertBefore(base, pages[0]);
    svg.appendChild(spine);

    updaters.push((t) => {
      const period = 2.0;
      pages.forEach((p, idx) => {
        const u = ((t / period) + idx * 0.5 + 0.15) % 1;
        const progress = u < 0.78 ? easeInOutCubic(u / 0.78) : 1;
        const angle = progress * Math.PI;
        const edgeX = 12 + Math.cos(angle) * 9;
        const lift = Math.sin(angle) * 4.2;
        const midX = 12 + Math.cos(angle) * 4.5;
        const topCtrlY = 7 - lift;
        const botCtrlY = 19 - lift;
        p.setAttribute(
          'd',
          `M 12 7 Q ${midX.toFixed(2)} ${topCtrlY.toFixed(2)} ${edgeX.toFixed(2)} ${(7 - lift * 0.5).toFixed(2)} ` +
          `V ${(19 - lift * 0.5).toFixed(2)} Q ${midX.toFixed(2)} ${botCtrlY.toFixed(2)} 12 19 Z`,
        );
        const fade = u < 0.08 ? u / 0.08 : u > 0.78 ? (1 - u) / 0.22 : 1;
        p.setAttribute('opacity', (0.25 + fade * 0.75).toFixed(3));
      });
    });
  }],

  // 71 · 箭纹微流：3 道极简折角随向前流动动态收锋提亮与舒展淡出
  ['chevron-flow', '箭纹微流', '流式推理', (svg, updaters, el) => {
    const paths = [0, 1, 2].map(() => {
      const p = el('path', { stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      svg.appendChild(p);
      return p;
    });
    updaters.push((t) => {
      const base = (t * 0.62) % 1;
      paths.forEach((p, i) => {
        const u = (base + i / 3) % 1;
        const x = lerp(3.5, 20.5, u);
        const mid = Math.sin(u * Math.PI);
        const depth = 2.6 + mid * 2.2;
        const halfH = 5.4 - mid * 0.8;
        p.setAttribute('d', `M ${(x - depth).toFixed(2)} ${(12 - halfH).toFixed(2)} L ${x.toFixed(2)} 12 L ${(x - depth).toFixed(2)} ${(12 + halfH).toFixed(2)}`);
        p.setAttribute('opacity', (Math.pow(mid, 0.85)).toFixed(3));
      });
    });
  }],

  // 72 · 交错编织：上下两列各 4 颗微珠如拉链般依次向中轴咬合、错位再松开
  ['zipper-weave', '交错编织', '融合序列', (svg, updaters, el) => {
    const xs = [4.5, 9.5, 14.5, 19.5];
    const topDots = xs.map((x) => {
      const c = el('circle', { cx: x, r: 1.75, fill: INK });
      svg.appendChild(c);
      return c;
    });
    const botDots = xs.map((x) => {
      const c = el('circle', { cx: x, r: 1.75, fill: INK });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const phase = t * 3.1;
      xs.forEach((x, i) => {
        const w = (Math.sin(phase - i * 0.78) + 1) * 0.5;
        const e = easeInOutSine(w);
        const offset = lerp(5.4, 1.4, e);
        const shift = lerp(0, 1.4, e);
        topDots[i].setAttribute('cx', (x - shift * 0.5).toFixed(2));
        topDots[i].setAttribute('cy', (12 - offset).toFixed(2));
        topDots[i].setAttribute('opacity', (0.35 + e * 0.65).toFixed(3));

        botDots[i].setAttribute('cx', (x + shift * 0.5).toFixed(2));
        botDots[i].setAttribute('cy', (12 + offset).toFixed(2));
        botDots[i].setAttribute('opacity', (0.35 + (1 - e) * 0.55).toFixed(3));
      });
    });
  }],

  // 73 · 弧线传珠：三锚点间的高低双弧抛接杂耍，落地瞬间微闪回传
  ['arc-toss', '弧线传珠', '接力处理', (svg, updaters, el) => {
    const xs = [4.5, 12, 19.5];
    const anchors = xs.map((x) => {
      const c = el('circle', { cx: x, cy: 17.5, r: 1.35, fill: MID });
      svg.appendChild(c);
      return c;
    });
    const ballA = el('circle', { r: 2.1, fill: INK });
    const ballB = el('circle', { r: 1.7, fill: INK });
    svg.append(ballB, ballA);

    updaters.push((t) => {
      const u = (t % 1.8) / 1.8;
      // 两球同轨错开 1/3 周期，最近时中心间距正好 5px，全程不接触
      const hop = (p) => {
        if (p < 0.5) {
          const q = p * 2;
          return [lerp(4.5, 12, q), 17.5 - Math.sin(q * Math.PI) * 9.5];
        }
        const q = (p - 0.5) * 2;
        return [lerp(12, 19.5, q), 17.5 - Math.sin(q * Math.PI) * 9.5];
      };
      const [ax, ay] = hop(u);
      const bp = (u + 1 / 3) % 1;
      const [bx, by] = hop(bp);

      ballA.setAttribute('cx', ax.toFixed(2));
      ballA.setAttribute('cy', ay.toFixed(2));
      ballB.setAttribute('cx', bx.toFixed(2));
      ballB.setAttribute('cy', by.toFixed(2));
      // 小球换位瞬间淡出，避免看见它从右端跳回左端
      ballB.setAttribute('opacity', (0.9 * Math.abs(Math.sin(bp * Math.PI))).toFixed(3));

      const hits = [Math.min(u, 1 - u), Math.abs(u - 0.5), Math.min(u, 1 - u)];
      anchors.forEach((a, i) => {
        const flash = Math.max(0, 1 - hits[i] * 8);
        a.setAttribute('opacity', (0.28 + flash * 0.72).toFixed(3));
        a.setAttribute('r', (1.2 + flash * 0.7).toFixed(2));
      });
    });
  }],

  // 74 · 往返折返：一颗亮珠在两片微挡板间往返撞击，挡板受撞产生弹性后坐与提亮
  ['ping-pong', '往返折返', '双向校验', (svg, updaters, el) => {
    const padL = el('line', { y1: 7.5, y2: 16.5, stroke: INK, 'stroke-width': 2.1, 'stroke-linecap': 'round' });
    const padR = el('line', { y1: 7.5, y2: 16.5, stroke: INK, 'stroke-width': 2.1, 'stroke-linecap': 'round' });
    const ball = el('circle', { r: 2.0, fill: INK });
    svg.append(padL, padR, ball);

    updaters.push((t) => {
      const u = (t % 1.45) / 1.45;
      const tri = u < 0.5 ? u * 2 : (1 - u) * 2;
      const bx = lerp(6.2, 17.8, tri);
      const by = 12 + Math.sin(u * TAU) * 2.2;
      ball.setAttribute('cx', bx.toFixed(2));
      ball.setAttribute('cy', by.toFixed(2));

      const hitL = u < 0.25 ? Math.exp(-u * 18) * Math.sin(u * 40) : 0;
      const uR = (u - 0.5 + 1) % 1;
      const hitR = uR < 0.25 ? Math.exp(-uR * 18) * Math.sin(uR * 40) : 0;
      const lx = 4.2 - Math.abs(hitL) * 1.8;
      const rx = 19.8 + Math.abs(hitR) * 1.8;
      padL.setAttribute('x1', lx.toFixed(2));
      padL.setAttribute('x2', lx.toFixed(2));
      padL.setAttribute('opacity', (0.38 + Math.exp(-u * 8) * 0.62).toFixed(3));

      padR.setAttribute('x1', rx.toFixed(2));
      padR.setAttribute('x2', rx.toFixed(2));
      padR.setAttribute('opacity', (0.38 + Math.exp(-uR * 8) * 0.62).toFixed(3));
    });
  }],

  // 75 · 轻羽落摆：双片极简短羽错相从上方左右摇曳缓降，模拟真实空气阻尼飘落
  ['leaf-drift', '轻羽落摆', '沉淀结果', (svg, updaters, el) => {
    const feathers = [0, 0.5].map(() => {
      const l = el('line', { x1: -3.4, y1: 0, x2: 3.4, y2: 0, stroke: INK, 'stroke-width': 2.1, 'stroke-linecap': 'round' });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      feathers.forEach((f, i) => {
        const u = ((t * 0.45) + i * 0.5) % 1;
        const y = lerp(4, 20, u);
        const sway = Math.sin(u * TAU * 1.5);
        const x = 12 + sway * 5.2;
        const tilt = Math.cos(u * TAU * 1.5) * 26;
        const fade = clamp(Math.min(u / 0.18, (1 - u) / 0.22), 0, 1);
        f.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt.toFixed(1)})`);
        f.setAttribute('opacity', fade.toFixed(3));
      });
    });
  }],

  // 76 · 潮汐液面：极简细圆框内柔和波动的清冽液面，随横波轻荡呼吸
  ['tide-cup', '潮汐液面', '积蓄语境', (svg, updaters, el) => {
    const defs = el('defs');
    const cp = el('clipPath', { id: 'tide-clip' });
    cp.appendChild(el('circle', { cx: 12, cy: 12, r: 8.2 }));
    defs.appendChild(cp);
    svg.appendChild(defs);

    const waveBack = el('path', { fill: 'color-mix(in srgb, currentColor 28%, transparent)', 'clip-path': 'url(#tide-clip)' });
    const waveFront = el('path', { fill: INK, 'clip-path': 'url(#tide-clip)' });
    const rim = el('circle', { cx: 12, cy: 12, r: 9.2, stroke: MID, 'stroke-width': 1.8 });
    svg.append(waveBack, waveFront, rim);

    const buildWave = (ph, baseY, amp) => {
      let d = `M 2 ${(baseY + Math.sin(ph) * amp).toFixed(2)} `;
      for (let i = 1; i <= 20; i++) {
        const x = 2 + i;
        const y = baseY + Math.sin((i / 20) * TAU + ph) * amp;
        d += `L ${x} ${y.toFixed(2)} `;
      }
      return d + 'L 22 23 L 2 23 Z';
    };

    updaters.push((t) => {
      const level = 12.2 + Math.sin(t * 1.4) * 2.2;
      waveFront.setAttribute('d', buildWave(t * 3.2, level, 1.5));
      waveBack.setAttribute('d', buildWave(-t * 2.4 + 1.5, level - 0.8, 1.8));
    });
  }],

  // 77 · 磁针矩阵：3×3 极简方向微针实时指向游走的隐形吸引子，呈现向量场秩序
  ['compass-field', '磁针矩阵', '对齐方向', (svg, updaters, el) => {
    const coords = [4, 12, 20];
    const needles = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const l = el('line', {
          x1: -2.1, y1: 0, x2: 2.1, y2: 0,
          stroke: INK, 'stroke-width': 1.7, 'stroke-linecap': 'round',
        });
        svg.appendChild(l);
        needles.push({ el: l, x: coords[c], y: coords[r] });
      }
    }

    updaters.push((t) => {
      const ax = 12 + Math.cos(t * 2.2) * 8.5;
      const ay = 12 + Math.sin(t * 2.2) * 8.5;
      for (const n of needles) {
        const deg = (Math.atan2(ay - n.y, ax - n.x) * 180) / Math.PI;
        const dist = Math.hypot(ax - n.x, ay - n.y);
        const proximity = clamp(1 - dist / 20, 0, 1);
        n.el.setAttribute('transform', `translate(${n.x} ${n.y}) rotate(${deg.toFixed(1)})`);
        n.el.setAttribute('opacity', (0.24 + proximity * 0.76).toFixed(3));
      }
    });
  }],

  // 78 · 三珠追影：3 颗微珠在隐形菱圆轨迹上做弹性追逐，首珠冲刺、尾珠收拢
  ['orbit-chase', '三珠追影', '协同推理', (svg, updaters, el) => {
    const dots = [0, 1, 2].map((i) => {
      const c = el('circle', { r: (2.2 - i * 0.28).toFixed(2), fill: INK, opacity: (1 - i * 0.26).toFixed(2) });
      svg.appendChild(c);
      return c;
    });
    const superEllipse = (a) => {
      const c = Math.cos(a), s = Math.sin(a);
      const r = 8.4;
      return [
        12 + Math.sign(c) * Math.pow(Math.abs(c), 0.78) * r,
        12 + Math.sign(s) * Math.pow(Math.abs(s), 0.78) * r,
      ];
    };
    updaters.push((t) => {
      const period = 2.0;
      dots.forEach((d, i) => {
        const u = ((t / period) - i * 0.085 + 1) % 1;
        const q = Math.floor(u * 4);
        const frac = easeInOutCubic((u * 4) % 1);
        const angle = ((q + frac) / 4) * TAU - Math.PI / 2;
        const [x, y] = superEllipse(angle);
        d.setAttribute('cx', x.toFixed(2));
        d.setAttribute('cy', y.toFixed(2));
      });
    });
  }],

  // 79 · 阶梯跃珠：小珠沿极简阶梯抛物跃落，同时阶梯无限向左上无缝传送
  ['step-roll', '阶梯跃珠', '逐步推进', (svg, updaters, el) => {
    const defs = el('defs');
    const cp = el('clipPath', { id: 'step-clip' });
    cp.appendChild(el('rect', { x: 2, y: 2, width: 20, height: 20, rx: 2 }));
    defs.appendChild(cp);
    svg.appendChild(defs);

    const g = el('g', { 'clip-path': 'url(#step-clip)' });
    const stairs = el('path', { stroke: MID, 'stroke-width': 2.0, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const ball = el('circle', { r: 2.35, fill: INK });
    g.append(stairs, ball);
    svg.appendChild(g);

    const stepW = 6;
    const stepH = 5;
    let stairD = 'M -6 2';
    for (let i = 0; i < 7; i++) {
      const x = -6 + i * stepW;
      const y = 2 + i * stepH;
      stairD += ` H ${x + stepW} V ${y + stepH}`;
    }
    stairs.setAttribute('d', stairD);

    updaters.push((t) => {
      const u = (t % 0.78) / 0.78;
      const tx = -u * stepW;
      const ty = -u * stepH;
      stairs.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)})`);

      const jumpX = lerp(9, 15, u) + tx;
      const baseLineY = lerp(9.4, 14.4, u) + ty;
      const arc = Math.sin(u * Math.PI) * 4.4;
      ball.setAttribute('cx', jumpX.toFixed(2));
      ball.setAttribute('cy', (baseLineY - arc).toFixed(2));
    });
  }],

  // 80 · 钉阵分流：微缩高尔顿板，双珠错相从顶落下遇三层微钉清晰左右轻弹分流
  ['pinball-drop', '钉阵分流', '概率采样', (svg, updaters, el) => {
    const pins = [
      [12, 7.5],
      [8.5, 12.5], [15.5, 12.5],
      [5, 17.5], [12, 17.5], [19, 17.5],
    ].map(([x, y]) => {
      const c = el('circle', { cx: x, cy: y, r: 1.25, fill: MID });
      svg.appendChild(c);
      return { el: c, x, y };
    });

    const routeL = [[12, 3], [12, 6.2], [8.5, 11.2], [5, 16.2], [3.2, 21]];
    const routeR = [[12, 3], [12, 6.2], [15.5, 11.2], [12, 16.2], [15.5, 21]];
    const balls = [routeL, routeR].map(() => {
      const c = el('circle', { r: 1.9, fill: INK });
      svg.appendChild(c);
      return c;
    });

    const evalRoute = (pts, u) => {
      const segs = pts.length - 1;
      const v = clamp(u, 0, 0.9999) * segs;
      const idx = Math.floor(v);
      const f = v - idx;
      const [x0, y0] = pts[idx];
      const [x1, y1] = pts[idx + 1];
      const x = lerp(x0, x1, f);
      const bounce = idx > 0 ? Math.sin(f * Math.PI) * 2.2 : 0;
      const y = lerp(y0, y1, f * f * 0.65 + f * 0.35) - bounce;
      return [x, y];
    };

    updaters.push((t) => {
      const routes = [routeL, routeR];
      const activeCoords = [];
      balls.forEach((b, i) => {
        const u = ((t * 0.58) + i * 0.5) % 1;
        const [x, y] = evalRoute(routes[i], u);
        const fade = clamp(Math.min(u / 0.14, (1 - u) / 0.18), 0, 1);
        b.setAttribute('cx', x.toFixed(2));
        b.setAttribute('cy', y.toFixed(2));
        b.setAttribute('opacity', fade.toFixed(3));
        activeCoords.push([x, y, fade]);
      });
      for (const p of pins) {
        let hit = 0;
        for (const [bx, by, fade] of activeCoords) {
          const d = Math.hypot(bx - p.x, by - p.y);
          hit = Math.max(hit, clamp(1 - d / 3.5, 0, 1) * fade);
        }
        p.el.setAttribute('opacity', (0.3 + hit * 0.7).toFixed(3));
        p.el.setAttribute('r', (1.2 + hit * 0.55).toFixed(2));
      }
    });
  }],

  // 81 · 七格蜂巢：中心 1 珠 + 外圈 6 珠组成蜂窝集群，外圈螺旋向心挤压呼吸，中心反向膨胀
  ['hex-pulse', '七格蜂巢', '聚合特征', (svg, updaters, el) => {
    const center = el('circle', { cx: 12, cy: 12, r: 2.1, fill: INK });
    const ring = Array.from({ length: 6 }, (_, i) => {
      const c = el('circle', { fill: INK });
      svg.appendChild(c);
      return { el: c, a: (i / 6) * TAU - Math.PI / 2, i };
    });
    svg.appendChild(center);

    updaters.push((t) => {
      const ph = t * 3.0;
      let sumIn = 0;
      for (const item of ring) {
        const w = (Math.sin(ph - item.i * (TAU / 6)) + 1) * 0.5;
        const dist = lerp(5.4, 8.6, easeInOutSine(w));
        sumIn += 1 - w;
        item.el.setAttribute('cx', (12 + Math.cos(item.a) * dist).toFixed(2));
        item.el.setAttribute('cy', (12 + Math.sin(item.a) * dist).toFixed(2));
        item.el.setAttribute('r', (1.4 + w * 0.75).toFixed(2));
        item.el.setAttribute('opacity', (0.28 + w * 0.72).toFixed(3));
      }
      const pulse = (Math.sin(ph) + 1) * 0.5;
      center.setAttribute('r', (1.85 + pulse * 0.65).toFixed(2));
      center.setAttribute('opacity', (0.5 + (sumIn / 6) * 0.5).toFixed(3));
    });
  }],

  // 82 · 三轨错降：3 条垂直微轨上胶囊滑块以干脆的楼层步进与微弹过冲依次错拍跃迁
  ['elevator-shaft', '三轨错降', '调度任务', (svg, updaters, el) => {
    const xs = [6, 12, 18];
    xs.forEach((x) => {
      svg.appendChild(el('line', { x1: x, y1: 3.5, x2: x, y2: 20.5, stroke: TRACK, 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
    });
    const cars = xs.map((x) => {
      const r = el('rect', { x: x - 1.55, width: 3.1, height: 5.4, rx: 1.55, fill: INK });
      svg.appendChild(r);
      return r;
    });
    const floors = [4.2, 9.3, 14.4, 9.3];

    updaters.push((t) => {
      const seg = 0.62;
      const total = seg * floors.length;
      cars.forEach((car, i) => {
        const ti = (t - i * 0.22 + total) % total;
        const u = ti / seg;
        const idx = Math.floor(u);
        const f = holdEase(u - idx, 0.22, 0.78, easeOutBack);
        const y = lerp(floors[idx], floors[(idx + 1) % floors.length], f);
        const moving = (u - idx) > 0.2 && (u - idx) < 0.8 ? 1 : 0;
        car.setAttribute('y', y.toFixed(2));
        car.setAttribute('opacity', (0.55 + moving * 0.45).toFixed(3));
      });
    });
  }],

  // ==================== 全新重做的 14 款（排在末尾 83–96） ====================

  // 83 · 光闸开合：上下两片对称圆拱闸门沿中缝轻柔启闭，露出中央同步呼吸的亮核
  ['shutter-breathe', '光闸开合', '筛选信息', (svg, updaters, el) => {
    const core = el('circle', { cx: 12, cy: 12, fill: INK });
    const topGate = el('path', { stroke: INK, 'stroke-width': 2.0, 'stroke-linecap': 'round' });
    const botGate = el('path', { stroke: INK, 'stroke-width': 2.0, 'stroke-linecap': 'round' });
    svg.append(core, topGate, botGate);

    updaters.push((t) => {
      const u = (t % 2.1) / 2.1;
      const open = u < 0.5
        ? holdEase(u, 0.08, 0.44, easeInOutCubic)
        : 1 - holdEase(u, 0.56, 0.92, easeInOutCubic);
      const cy = lerp(1.5, 6.2, open);
      topGate.setAttribute('d', `M 3.5 12 Q 12 ${(12 - cy * 1.75).toFixed(2)} 20.5 12`);
      botGate.setAttribute('d', `M 3.5 12 Q 12 ${(12 + cy * 1.75).toFixed(2)} 20.5 12`);
      topGate.setAttribute('opacity', (0.45 + open * 0.55).toFixed(3));
      botGate.setAttribute('opacity', (0.45 + open * 0.55).toFixed(3));
      core.setAttribute('r', (lerp(1.1, 2.7, open)).toFixed(2));
      core.setAttribute('opacity', (0.2 + open * 0.8).toFixed(3));
    });
  }],

  // 84 · 阶梯递进：4 条圆角水平短棒以错相波浪依次伸长与收短，饱满而富有呼吸韵律
  ['step-bars', '阶梯递进', '分层整理', (svg, updaters, el) => {
    const ys = [5.2, 9.7, 14.3, 18.8];
    const bars = ys.map((y) => {
      const r = el('rect', { x: 4, y: y - 1.2, height: 2.4, rx: 1.2, fill: INK });
      svg.appendChild(r);
      return r;
    });
    updaters.push((t) => {
      const ph = t * 2.8;
      bars.forEach((b, i) => {
        const w = (Math.sin(ph - i * 0.72) + 1) * 0.5;
        const len = lerp(5.2, 16, easeInOutSine(w));
        b.setAttribute('width', len.toFixed(2));
        b.setAttribute('opacity', (0.28 + w * 0.72).toFixed(3));
      });
    });
  }],

  // 85 · 嵌套方韵：内外两重圆角方框反相交替旋转 90° 并配合同步缩放呼吸，庄重极简
  ['nested-squares', '嵌套方韵', '收敛结构', (svg, updaters, el) => {
    const outer = el('rect', {
      x: -7.6, y: -7.6, width: 15.2, height: 15.2, rx: 2.6,
      stroke: MID, 'stroke-width': 1.9,
    });
    const inner = el('rect', {
      x: -3.8, y: -3.8, width: 7.6, height: 7.6, rx: 1.5,
      stroke: INK, 'stroke-width': 1.9,
    });
    svg.append(outer, inner);

    updaters.push((t) => {
      const period = 2.2;
      const u = (t % period) / period;
      const rot = holdEase(u, 0.14, 0.86, easeInOutQuart) * 90;
      const breath = Math.sin(clamp((u - 0.14) / 0.72, 0, 1) * Math.PI);
      outer.setAttribute('transform', `translate(12 12) rotate(${rot.toFixed(2)}) scale(${(1 + breath * 0.08).toFixed(3)})`);
      inner.setAttribute('transform', `translate(12 12) rotate(${(-rot).toFixed(2)}) scale(${(1 - breath * 0.16).toFixed(3)})`);
    });
  }],

  // 86 · 双囊互易：上下两行各由「长胶囊 + 圆珠」组成，两行反相平滑互换左右长度
  ['capsule-swap', '双囊互易', '均衡负载', (svg, updaters, el) => {
    const rows = [8.2, 15.8].map((y) => {
      const left = el('rect', { y: y - 1.9, height: 3.8, rx: 1.9, fill: INK });
      const right = el('rect', { y: y - 1.9, height: 3.8, rx: 1.9, fill: INK });
      svg.append(left, right);
      return { left, right };
    });

    updaters.push((t) => {
      const period = 2.0;
      rows.forEach((row, idx) => {
        const u = ((t / period) + idx * 0.5) % 1;
        const p = u < 0.5
          ? holdEase(u, 0.08, 0.44, easeInOutQuart)
          : 1 - holdEase(u, 0.56, 0.92, easeInOutQuart);
        const wL = lerp(11.6, 3.8, p);
        const gap = 2.6;
        const wR = 18 - gap - wL;
        row.left.setAttribute('x', '3');
        row.left.setAttribute('width', wL.toFixed(2));
        row.left.setAttribute('opacity', (0.42 + (1 - p) * 0.58).toFixed(3));
        row.right.setAttribute('x', (3 + wL + gap).toFixed(2));
        row.right.setAttribute('width', wR.toFixed(2));
        row.right.setAttribute('opacity', (0.42 + p * 0.58).toFixed(3));
      });
    });
  }],

  // 87 · 拱桥传递：左右固定双节点间架起半圆拱桥，亮弧从一端生长跃过拱顶汇入另一端
  ['arc-bridge', '拱桥传递', '连接上下文', (svg, updaters, el) => {
    const d = 'M 4.5 16 A 7.5 7.5 0 0 1 19.5 16';
    svg.appendChild(el('path', { d, stroke: TRACK, 'stroke-width': 2.0, 'stroke-linecap': 'round' }));
    const flow = el('path', {
      d, stroke: INK, 'stroke-width': 2.1, 'stroke-linecap': 'round',
      pathLength: 100,
    });
    const leftDot = el('circle', { cx: 4.5, cy: 16, r: 2.0, fill: INK });
    const rightDot = el('circle', { cx: 19.5, cy: 16, r: 2.0, fill: INK });
    svg.append(flow, leftDot, rightDot);

    updaters.push((t) => {
      const u = (t % 1.9) / 1.9;
      const head = holdEase(u, 0.05, 0.65, easeInOutCubic) * 100;
      const tail = holdEase(u, 0.35, 0.95, easeInOutCubic) * 100;
      const len = Math.max(0.5, head - tail);
      flow.setAttribute('stroke-dasharray', `${len.toFixed(2)} 105`);
      flow.setAttribute('stroke-dashoffset', (-tail).toFixed(2));
      const lGlow = clamp(1 - u * 2.8, 0, 1);
      const rGlow = clamp((u - 0.55) * 2.8, 0, 1) * clamp((1 - u) * 5, 0, 1);
      leftDot.setAttribute('opacity', (0.35 + lGlow * 0.65).toFixed(3));
      rightDot.setAttribute('opacity', (0.35 + rGlow * 0.65).toFixed(3));
    });
  }],

  // 88 · 菱窗呼吸：4 条独立斜边围成锐利空心菱形，同步向外平移舒张再精准合围
  ['diamond-iris', '菱窗呼吸', '聚焦要点', (svg, updaters, el) => {
    const segs = [
      { x1: 12, y1: 4.5, x2: 19.5, y2: 12, dx: 1, dy: -1 },
      { x1: 19.5, y1: 12, x2: 12, y2: 19.5, dx: 1, dy: 1 },
      { x1: 12, y1: 19.5, x2: 4.5, y2: 12, dx: -1, dy: 1 },
      { x1: 4.5, y1: 12, x2: 12, y2: 4.5, dx: -1, dy: -1 },
    ].map((s) => {
      const l = el('line', {
        x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y2,
        stroke: INK, 'stroke-width': 2.0, 'stroke-linecap': 'round',
      });
      svg.appendChild(l);
      return { el: l, ...s };
    });

    updaters.push((t) => {
      const u = (t % 2.0) / 2.0;
      const open = u < 0.5
        ? holdEase(u, 0.08, 0.44, easeInOutCubic)
        : 1 - holdEase(u, 0.56, 0.92, easeInOutCubic);
      const d = open * 2.0;
      for (const s of segs) {
        s.el.setAttribute('transform', `translate(${(s.dx * d).toFixed(2)} ${(s.dy * d).toFixed(2)})`);
        s.el.setAttribute('opacity', (1 - open * 0.52).toFixed(3));
      }
    });
  }],

  // 89 · 三轨游标：3 条水平细轨上圆润游标错相左右滑行，经中线时柔和提亮
  ['slider-wave', '三轨游标', '调校参数', (svg, updaters, el) => {
    const ys = [6, 12, 18];
    ys.forEach((y) => {
      svg.appendChild(el('line', { x1: 3.5, y1: y, x2: 20.5, y2: y, stroke: TRACK, 'stroke-width': 1.7, 'stroke-linecap': 'round' }));
    });
    const knobs = ys.map((y) => {
      const c = el('circle', { cy: y, r: 2.1, fill: INK });
      svg.appendChild(c);
      return c;
    });

    updaters.push((t) => {
      const ph = t * 2.6;
      knobs.forEach((k, i) => {
        const s = Math.sin(ph - i * 1.15);
        const x = 12 + s * 6.5;
        k.setAttribute('cx', x.toFixed(2));
        k.setAttribute('opacity', (0.45 + (1 - Math.abs(s)) * 0.55).toFixed(3));
      });
    });
  }],

  // 90 · 三角翻折：上下对称双三角沿水平中轴透视翻折重合再舒展，受光与背光自然过渡
  ['tri-fold', '三角翻折', '重组思路', (svg, updaters, el) => {
    const baseTri = el('polygon', { points: '5,12 19,12 12,19.5', fill: MID });
    const flapTri = el('polygon', { fill: INK });
    svg.append(baseTri, flapTri);

    updaters.push((t) => {
      const u = (t % 2.1) / 2.1;
      const fold = u < 0.5
        ? holdEase(u, 0.08, 0.44, easeInOutCubic)
        : 1 - holdEase(u, 0.56, 0.92, easeInOutCubic);
      const angle = fold * Math.PI;
      const tipY = 12 - Math.cos(angle) * 7.5;
      const widen = Math.sin(angle) * 1.2;
      flapTri.setAttribute('points', `${(5 - widen).toFixed(2)},12 ${(19 + widen).toFixed(2)},12 12,${tipY.toFixed(2)}`);
      flapTri.setAttribute('opacity', (0.95 - Math.sin(angle) * 0.35).toFixed(3));
    });
  }],

  // 91 · 三瓣同旋：3 段圆润粗弧步进旋转 120° 并伴随外扩呼吸再收拢，精密机械质感
  ['ring-wedges', '三瓣同旋', '分配权重', (svg, updaters, el) => {
    const arcs = [0, 1, 2].map(() => {
      const p = el('path', { stroke: INK, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
      svg.appendChild(p);
      return p;
    });

    updaters.push((t) => {
      const period = 1.65;
      const u = (t % period) / period;
      const p = holdEase(u, 0.1, 0.88, easeInOutQuart);
      const rot = p * (TAU / 3);
      const expand = Math.sin(clamp((u - 0.1) / 0.78, 0, 1) * Math.PI);
      const r = 6.8 + expand * 2.2;
      const span = 1.22 - expand * 0.18;
      arcs.forEach((a, i) => {
        const start = rot + i * (TAU / 3) - span / 2;
        a.setAttribute('d', describeArc(12, 12, r, start, start + span));
        a.setAttribute('opacity', (0.55 + (1 - expand) * 0.45).toFixed(3));
      });
    });
  }],

  // 92 · 双圆相交：左右两枚纯净圆环柔和相向交叠，交集区域精确裁切出清冽月牙高光
  ['venn-breathe', '双圆相交', '语义对齐', (svg, updaters, el) => {
    const defs = el('defs');
    const cp = el('clipPath', { id: 'venn-clip' });
    const clipCircle = el('circle', { cy: 12, r: 6.2 });
    cp.appendChild(clipCircle);
    defs.appendChild(cp);
    svg.appendChild(defs);

    const overlap = el('circle', {
      cy: 12, r: 6.2,
      fill: 'color-mix(in srgb, currentColor 38%, transparent)',
      'clip-path': 'url(#venn-clip)',
    });
    const cL = el('circle', { cy: 12, r: 6.2, stroke: INK, 'stroke-width': 1.9 });
    const cR = el('circle', { cy: 12, r: 6.2, stroke: MID, 'stroke-width': 1.9 });
    svg.append(overlap, cR, cL);

    updaters.push((t) => {
      const u = (t % 2.2) / 2.2;
      const merge = u < 0.5
        ? holdEase(u, 0.08, 0.44, easeInOutCubic)
        : 1 - holdEase(u, 0.56, 0.92, easeInOutCubic);
      const sep = lerp(4.6, 1.8, merge);
      cL.setAttribute('cx', (12 - sep).toFixed(2));
      cR.setAttribute('cx', (12 + sep).toFixed(2));
      clipCircle.setAttribute('cx', (12 - sep).toFixed(2));
      overlap.setAttribute('cx', (12 + sep).toFixed(2));
    });
  }],

  // 93 · 双弦共振：两端固定的两条柔韧弦线反相上下驻波共振，波峰最亮、交汇微暗
  ['sine-ribbon', '双弦共振', '频率对齐', (svg, updaters, el) => {
    const s1 = el('path', { stroke: INK, 'stroke-width': 1.95, 'stroke-linecap': 'round' });
    const s2 = el('path', { stroke: MID, 'stroke-width': 1.85, 'stroke-linecap': 'round' });
    const pinL = el('circle', { cx: 3.5, cy: 12, r: 1.4, fill: INK });
    const pinR = el('circle', { cx: 20.5, cy: 12, r: 1.4, fill: INK });
    svg.append(s2, s1, pinL, pinR);

    updaters.push((t) => {
      const a = Math.sin(t * 2.9 + 0.6);
      const amp = a * 9.8;
      s1.setAttribute('d', `M 3.5 12 Q 12 ${(12 - amp).toFixed(2)} 20.5 12`);
      s2.setAttribute('d', `M 3.5 12 Q 12 ${(12 + amp).toFixed(2)} 20.5 12`);
      s1.setAttribute('opacity', (0.48 + Math.abs(a) * 0.52).toFixed(3));
      s2.setAttribute('opacity', (0.32 + Math.abs(a) * 0.45).toFixed(3));
    });
  }],

  // 94 · 三层浮影：3 片等距俯视菱形薄片自下而上依次轻盈浮起提亮再落回，层次分明
  ['layer-lift', '三层浮影', '分层推理', (svg, updaters, el) => {
    const layers = [16.5, 12.5, 8.5].map((y, i) => {
      const p = el('polygon', {
        points: '12,-3.6 20,0 12,3.6 4,0',
        fill: 'color-mix(in srgb, currentColor 16%, transparent)',
        stroke: INK, 'stroke-width': 1.65, 'stroke-linejoin': 'round',
      });
      svg.appendChild(p);
      return { el: p, baseY: y, i };
    });

    updaters.push((t) => {
      const ph = t * 2.9;
      for (const ly of layers) {
        const w = (Math.sin(ph - ly.i * 0.95) + 1) * 0.5;
        const lift = easeInOutSine(w) * 2.2;
        ly.el.setAttribute('transform', `translate(0 ${(ly.baseY - lift).toFixed(2)})`);
        ly.el.setAttribute('opacity', (0.32 + w * 0.68).toFixed(3));
      }
    });
  }],

  // 95 · 巡角双珠：圆角方框微轨上对角双珠齐步干脆滑向下一角点并短暂停驻
  ['corner-orbit', '巡角双珠', '遍历边界', (svg, updaters, el) => {
    svg.appendChild(el('rect', { x: 4.5, y: 4.5, width: 15, height: 15, rx: 2.5, stroke: TRACK, 'stroke-width': 1.7 }));
    const d1 = el('circle', { r: 2.15, fill: INK });
    const d2 = el('circle', { r: 2.15, fill: INK, opacity: 0.55 });
    svg.append(d2, d1);

    const corners = [[4.5, 4.5], [19.5, 4.5], [19.5, 19.5], [4.5, 19.5]];
    const atCorner = (u) => {
      const v = ((u % 4) + 4) % 4;
      const i = Math.floor(v);
      const f = holdEase(v - i, 0.16, 0.84, easeInOutQuart);
      const a = corners[i], b = corners[(i + 1) % 4];
      return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
    };

    updaters.push((t) => {
      const step = t / 0.68;
      const [x1, y1] = atCorner(step);
      const [x2, y2] = atCorner(step + 2);
      d1.setAttribute('cx', x1.toFixed(2));
      d1.setAttribute('cy', y1.toFixed(2));
      d2.setAttribute('cx', x2.toFixed(2));
      d2.setAttribute('cy', y2.toFixed(2));
    });
  }],

  // 96 · 地平升落：地平线上方一轮极简太阳从容升起停驻再沉落，伴随顶弧微光淡出
  ['horizon-rise', '地平升落', '酝酿生成', (svg, updaters, el) => {
    const defs = el('defs');
    const cp = el('clipPath', { id: 'hor-clip' });
    cp.appendChild(el('rect', { x: 0, y: 0, width: 24, height: 16.5 }));
    defs.appendChild(cp);
    svg.appendChild(defs);

    const sky = el('g', { 'clip-path': 'url(#hor-clip)' });
    const halo = el('circle', { cx: 12, r: 7.4, stroke: MID, 'stroke-width': 1.5 });
    const sun = el('circle', { cx: 12, r: 4.8, fill: INK });
    sky.append(halo, sun);
    const line = el('line', { x1: 3, y1: 16.5, x2: 21, y2: 16.5, stroke: INK, 'stroke-width': 1.9, 'stroke-linecap': 'round' });
    svg.append(sky, line);

    updaters.push((t) => {
      const u = (t % 2.4) / 2.4;
      const rise = u < 0.5
        ? holdEase(u, 0.06, 0.44, easeInOutCubic)
        : 1 - holdEase(u, 0.56, 0.94, easeInOutCubic);
      const cy = lerp(21.5, 13.8, rise);
      sun.setAttribute('cy', cy.toFixed(2));
      sun.setAttribute('opacity', (0.35 + rise * 0.65).toFixed(3));
      halo.setAttribute('cy', cy.toFixed(2));
      halo.setAttribute('r', (lerp(5.2, 8.2, rise)).toFixed(2));
      halo.setAttribute('opacity', (rise * 0.48).toFixed(3));
    });
  }],
];

// 圆内三绒球软体蠕动：基于加权 Power Voronoi + smin 圆角场，3 颗囊泡在正圆内此消彼长、互相挤压蠕动
const CELL_RES = 96;
const CELL_HALF = CELL_RES / 2;
const CELL_COORDS = new Float32Array(CELL_RES * CELL_RES * 2);
for (let py = 0; py < CELL_RES; py++) {
  const ny = (py + 0.5 - CELL_HALF) / CELL_HALF;
  for (let px = 0; px < CELL_RES; px++) {
    const nx = (px + 0.5 - CELL_HALF) / CELL_HALF;
    const idx = (py * CELL_RES + px) * 2;
    CELL_COORDS[idx] = nx;
    CELL_COORDS[idx + 1] = ny;
  }
}

function parseRgb(colorStr) {
  const m = colorStr.match(/[\d.]+/g);
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [174, 179, 184];
}

const organicCellLoader = {
  id: 'atelier-organic-cells',
  name: '囊泡蠕动',
  text: '酝酿思路',
  nativeGeometry: true,
  html: `<span class="ld" aria-hidden="true"><canvas data-atelier-cells width="${CELL_RES}" height="${CELL_RES}" style="display:block;width:1em;height:1em"></canvas></span>`,
  init(root, { slow }) {
    const canvas = root.querySelector('[data-atelier-cells]');
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(CELL_RES, CELL_RES);
    const data = img.data;
    const R = 0.94;
    const wallT = 0.088;
    const sepT = 0.066;
    const fillet = 0.34;
    const aa = 0.036;

    const update = (t) => {
      const [cr, cg, cb] = parseRgb(getComputedStyle(canvas).color);
      const rot = t * 0.42;
      const baseAngles = [-2.25, -0.05, 1.55];
      const cx = [0, 0, 0];
      const cy = [0, 0, 0];
      const w2 = [0, 0, 0];

      // 三颗绒球错相膨胀与轻微偏心蠕动，形成真实的互相挤压感
      for (let i = 0; i < 3; i++) {
        const ph = t * 2.15 + i * (TAU / 3);
        const swell = Math.sin(ph);
        const a = baseAngles[i] + rot + Math.sin(t * 1.4 + i * 2.1) * 0.24;
        const rad = 0.34 - swell * 0.085;
        cx[i] = Math.cos(a) * rad;
        cy[i] = Math.sin(a) * rad;
        const w = 0.48 + swell * 0.145;
        w2[i] = w * w;
      }

      // 预计算两两质心间距的倒数
      const invD01 = 0.5 / (Math.hypot(cx[1] - cx[0], cy[1] - cy[0]) || 0.001);
      const invD12 = 0.5 / (Math.hypot(cx[2] - cx[1], cy[2] - cy[1]) || 0.001);
      const invD20 = 0.5 / (Math.hypot(cx[0] - cx[2], cy[0] - cy[2]) || 0.001);

      for (let i = 0, p = 0; i < CELL_RES * CELL_RES; i++, p += 4) {
        const x = CELL_COORDS[i * 2];
        const y = CELL_COORDS[i * 2 + 1];
        const r = Math.hypot(x, y);
        const dOut = r - R;
        if (dOut > aa) {
          data[p + 3] = 0;
          continue;
        }
        const outerAlpha = dOut < -aa ? 1 : 1 - smoothstep(-aa, aa, dOut);

        const wall = (R - wallT) - r;
        const p0 = (x - cx[0]) * (x - cx[0]) + (y - cy[0]) * (y - cy[0]) - w2[0];
        const p1 = (x - cx[1]) * (x - cx[1]) + (y - cy[1]) * (y - cy[1]) - w2[1];
        const p2 = (x - cx[2]) * (x - cx[2]) + (y - cy[2]) * (y - cy[2]) - w2[2];

        const m01 = (p1 - p0) * invD01 - sepT;
        const m10 = (p0 - p1) * invD01 - sepT;
        const m12 = (p2 - p1) * invD12 - sepT;
        const m21 = (p1 - p2) * invD12 - sepT;
        const m20 = (p0 - p2) * invD20 - sepT;
        const m02 = (p2 - p0) * invD20 - sepT;

        const c0 = smin(smin(wall, m01, fillet), m02, fillet);
        const c1 = smin(smin(wall, m10, fillet), m12, fillet);
        const c2 = smin(smin(wall, m20, fillet), m21, fillet);
        const hole = Math.max(c0, c1, c2);

        const solidAlpha = hole < -aa ? 1 : hole > aa ? 0 : 1 - smoothstep(-aa, aa, hole);
        const alpha = outerAlpha * solidAlpha;
        data[p] = cr;
        data[p + 1] = cg;
        data[p + 2] = cb;
        data[p + 3] = (alpha * 255) | 0;
      }
      ctx.putImageData(img, 0, 0);
    };

    update(0.6);
    return clockFor(canvas.ownerDocument).add(canvas, update, slow);
  },
};

export const atelierLoaders = [
  ...specs.map(([id, name, text, build]) => ({
  id: `atelier-${id}`,
  name,
  text,
  nativeGeometry: true,
  html: `<svg class="ld ld-geometric" data-atelier="${id}" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"></svg>`,
  init(root, { slow }) {
    const svg = root.querySelector('[data-atelier]');
    const doc = svg.ownerDocument;
    const prefix = `ld-at-${++instance}-`;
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
})),
  organicCellLoader,
];
