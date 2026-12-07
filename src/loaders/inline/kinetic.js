import { clockFor } from './geometric.js';

const INK = 'currentColor';
const MID = 'var(--geo-mid)';
const TRACK = 'var(--geo-track)';
const TAU = Math.PI * 2;
let instance = 0;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInQuad = (t) => t * t;

function holdEase(u, start, end, ease = easeInOutCubic) {
  if (u <= start) return 0;
  if (u >= end) return 1;
  return ease((u - start) / (end - start));
}

const specs = [
  // 1 · 沙漏翻时：沙面从上腔漏入下腔，落尽后整器阻尼翻转 180° 无缝接续
  ['sandglass', '沙漏翻时', '估算耗时', (svg, updaters, el) => {
    const g = el('g');
    const topSand = el('path', { fill: INK, opacity: 0.85 });
    const botSand = el('path', { fill: INK, opacity: 0.85 });
    const stream = el('line', {
      x1: 12, y1: 12, x2: 12, y2: 19,
      stroke: INK, 'stroke-width': 1.5, 'stroke-linecap': 'round',
    });
    const frame = el('path', {
      d: 'M 6 4 H 18 L 12 12 L 18 20 H 6 L 12 12 Z',
      stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
    });
    const caps = el('path', {
      d: 'M 5 4 H 19 M 5 20 H 19',
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round',
    });
    g.append(topSand, botSand, stream, frame, caps);
    svg.appendChild(g);

    updaters.push((t) => {
      const u = (t / 2.4) % 1;
      // 0..0.64 漏沙，0.64..0.72 短暂停顿，0.72..0.96 翻转 180°，0.96..1 稳态停顿
      const drain = clamp(u / 0.64, 0, 1);
      const sandT = easeInOutSine(drain);
      const flip = holdEase(u, 0.72, 0.96, easeInOutCubic);

      // 上腔沙面从 y=5.5 降至 y=11.5，宽度按等腰三角比例收缩
      const topH = (1 - sandT) * 5.2;
      const topY = 11.4 - topH;
      const topW = topH * 0.72;
      if (topH > 0.25) {
        topSand.setAttribute('d', `M ${(12 - topW).toFixed(2)} ${topY.toFixed(2)} H ${(12 + topW).toFixed(2)} L 12 11.6 Z`);
        topSand.setAttribute('opacity', '0.88');
      } else {
        topSand.setAttribute('opacity', '0');
      }

      // 下腔沙堆从底部 y=19.2 堆起
      const botH = sandT * 5.0;
      const botPeakY = 19.2 - botH;
      const botBaseW = Math.min(4.6, 1.4 + sandT * 3.4);
      if (botH > 0.25) {
        botSand.setAttribute(
          'd',
          `M ${(12 - botBaseW).toFixed(2)} 19.2 L 12 ${botPeakY.toFixed(2)} L ${(12 + botBaseW).toFixed(2)} 19.2 Z`,
        );
        botSand.setAttribute('opacity', '0.88');
      } else {
        botSand.setAttribute('opacity', '0');
      }

      const streamOn = u > 0.03 && u < 0.63;
      stream.setAttribute('opacity', streamOn ? (0.45 + 0.35 * Math.sin(u * 40)).toFixed(3) : '0');
      stream.setAttribute('y2', botPeakY.toFixed(2));
      g.setAttribute('transform', `rotate(${(flip * 180).toFixed(2)} 12 12)`);
    });
  }],

  // 2 · 牛顿摆珠：4 颗刚体圆珠交替传递动量，中间双珠在受撞瞬间微颤
  ['pendulum', '牛顿摆珠', '连锁推理', (svg, updaters, el) => {
    const bar = el('line', {
      x1: 4, y1: 4, x2: 20, y2: 4,
      stroke: MID, 'stroke-width': 1.8, 'stroke-linecap': 'round',
    });
    svg.appendChild(bar);
    const pivots = [6.6, 10.2, 13.8, 17.4];
    const r = 1.75;
    const len = 12.2;
    const rods = pivots.map((px) => {
      const l = el('line', {
        x1: px, y1: 4, x2: px, y2: 4 + len,
        stroke: TRACK, 'stroke-width': 1.4, 'stroke-linecap': 'round',
      });
      svg.appendChild(l);
      return l;
    });
    const balls = pivots.map((px) => {
      const c = el('circle', { cx: px, cy: 4 + len, r, fill: INK });
      svg.appendChild(c);
      return c;
    });

    updaters.push((t) => {
      const u = (t / 1.7) % 1;
      const phase = u * TAU;
      const s = Math.sin(phase);
      const maxAng = 0.56;
      // 左珠仅在 s < 0 时摆出，右珠仅在 s > 0 时摆出
      const leftAng = s < 0 ? s * maxAng : 0;
      const rightAng = s > 0 ? s * maxAng : 0;
      // 撞击瞬间（s 过零点）让中间两珠做极轻微的共振微颤
      const impact = Math.exp(-Math.pow(s / 0.14, 2));
      const dir = Math.cos(phase) >= 0 ? 1 : -1;
      const jitter = impact * 0.035 * dir;

      const angles = [leftAng, jitter, jitter * 0.7, rightAng];
      angles.forEach((ang, i) => {
        const px = pivots[i];
        const bx = px + Math.sin(ang) * len;
        const by = 4 + Math.cos(ang) * len;
        rods[i].setAttribute('x2', bx.toFixed(2));
        rods[i].setAttribute('y2', by.toFixed(2));
        balls[i].setAttribute('cx', bx.toFixed(2));
        balls[i].setAttribute('cy', by.toFixed(2));
        const active = (i === 0 && leftAng < -0.02) || (i === 3 && rightAng > 0.02);
        balls[i].setAttribute('opacity', active ? '1' : '0.78');
      });
    });
  }],

  // 3 · 折纸翻面：方片在 2×2 格阵内沿共享边依次折页翻转，保留淡雅落位底格
  ['origami-tile', '折纸翻面', '展开结构', (svg, updaters, el) => {
    const cells = [
      [4, 4], [12, 4], [12, 12], [4, 12],
    ];
    const ghosts = cells.map(([x, y]) => {
      const r = el('rect', {
        x: x + 0.6, y: y + 0.6, width: 6.8, height: 6.8, rx: 1.2,
        fill: MID,
      });
      svg.appendChild(r);
      return r;
    });
    const flap = el('path', { fill: INK });
    svg.appendChild(flap);

    updaters.push((t) => {
      const stepTotal = 4;
      const raw = ((t / 2.2) % 1) * stepTotal;
      const idx = Math.floor(raw);
      const local = raw - idx;
      const p = holdEase(local, 0.12, 0.88, easeInOutCubic);
      const theta = p * Math.PI;
      const rawC = Math.cos(theta); // 1 -> -1
      // 在 90° 侧影附近保留最小厚度，避免翻页瞬间画面发空
      const c = Math.sign(rawC || 1) * Math.max(0.14, Math.abs(rawC));
      const s = Math.sin(theta); // 0 -> 1 -> 0
      const persp = s * 1.65;
      const sz = 6.8;

      // 4 段翻折路径：右翻、下翻、左翻、上翻
      let pts;
      if (idx === 0) {
        // 轴 x = 12, y in [4.6, 11.4]
        const x1 = 12 - c * sz;
        pts = [[12, 4.6], [x1, 4.6 - persp], [x1, 11.4 + persp], [12, 11.4]];
      } else if (idx === 1) {
        // 轴 y = 12, x in [12.6, 19.4]
        const y1 = 12 - c * sz;
        pts = [[12.6, 12], [19.4, 12], [19.4 + persp, y1], [12.6 - persp, y1]];
      } else if (idx === 2) {
        // 轴 x = 12, y in [12.6, 19.4]
        const x1 = 12 + c * sz;
        pts = [[12, 12.6], [x1, 12.6 - persp], [x1, 19.4 + persp], [12, 19.4]];
      } else {
        // 轴 y = 12, x in [4.6, 11.4]
        const y1 = 12 + c * sz;
        pts = [[4.6, 12], [11.4, 12], [11.4 + persp, y1], [4.6 - persp, y1]];
      }

      flap.setAttribute(
        'd',
        `M ${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L ')} Z`,
      );
      flap.setAttribute('opacity', (0.78 + 0.22 * Math.abs(rawC)).toFixed(3));

      ghosts.forEach((gNode, gi) => {
        const dist = (idx - gi + 4) % 4;
        gNode.setAttribute('opacity', dist === 0 ? '0.62' : dist === 1 ? '0.92' : '0.42');
      });
    });
  }],

  // 4 · 折光三棱：单束光线射入三棱镜，折射为三道微散光束以相位脉动流过
  ['prism-refract', '折光三棱', '解析语义', (svg, updaters, el) => {
    const tri = el('polygon', {
      points: '11.5,4.5 17.5,18.5 5.5,18.5',
      stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round',
      fill: 'color-mix(in srgb, currentColor 10%, transparent)',
    });
    const inTrack = el('line', {
      x1: 2, y1: 12.5, x2: 8.6, y2: 12.5,
      stroke: TRACK, 'stroke-width': 1.8, 'stroke-linecap': 'round',
    });
    const inRay = el('line', {
      x1: 2, y1: 12.5, x2: 8.6, y2: 12.5,
      stroke: INK, 'stroke-width': 1.8, 'stroke-linecap': 'round',
    });
    const outTargets = [
      [14.4, 11.3, 22, 8.2],
      [15.0, 12.8, 22, 12.8],
      [15.6, 14.3, 22, 17.4],
    ];
    const outTracks = outTargets.map(([x1, y1, x2, y2]) => {
      const l = el('line', {
        x1, y1, x2, y2, stroke: TRACK, 'stroke-width': 1.6, 'stroke-linecap': 'round',
      });
      svg.appendChild(l);
      return l;
    });
    const outRays = outTargets.map(([x1, y1, x2, y2]) => {
      const l = el('line', {
        x1, y1, x2, y2, stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round',
      });
      svg.appendChild(l);
      return l;
    });
    svg.insertBefore(inTrack, outTracks[0]);
    svg.insertBefore(inRay, outTracks[0]);
    svg.appendChild(tri);

    updaters.push((t) => {
      const u = (t / 1.8) % 1;
      // 入射段：0..0.48 亮起滑入
      const inPulse = Math.sin(clamp(u / 0.5, 0, 1) * Math.PI);
      const inHead = lerp(2, 8.6, easeOutCubic(clamp(u / 0.42, 0, 1)));
      const inTail = lerp(2, 8.6, easeInQuad(clamp((u - 0.14) / 0.42, 0, 1)));
      inRay.setAttribute('x1', inTail.toFixed(2));
      inRay.setAttribute('x2', inHead.toFixed(2));
      inRay.setAttribute('opacity', (0.25 + 0.75 * inPulse).toFixed(3));

      // 折射三束错相散出
      outRays.forEach((ray, i) => {
        const [x1, y1, x2, y2] = outTargets[i];
        const delay = 0.28 + i * 0.08;
        const local = clamp((u - delay) / 0.52, 0, 1);
        const head = easeOutCubic(clamp(local / 0.72, 0, 1));
        const tail = easeInQuad(clamp((local - 0.26) / 0.74, 0, 1));
        ray.setAttribute('x1', lerp(x1, x2, tail).toFixed(2));
        ray.setAttribute('y1', lerp(y1, y2, tail).toFixed(2));
        ray.setAttribute('x2', lerp(x1, x2, head).toFixed(2));
        ray.setAttribute('y2', lerp(y1, y2, head).toFixed(2));
        const op = Math.sin(local * Math.PI);
        ray.setAttribute('opacity', (op * (i === 1 ? 1 : 0.75)).toFixed(3));
      });
    });
  }],

  // 5 · 天平寻衡：极简杠杆两端轻悬几何砝码，阻尼微摆后于水平瞬间停顿
  ['balance-scale', '天平寻衡', '权衡方案', (svg, updaters, el) => {
    const fulcrum = el('polygon', {
      points: '12,13.5 9.2,19.5 14.8,19.5',
      fill: MID,
    });
    const beam = el('line', {
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round',
    });
    const leftPan = el('circle', { r: 2.3, fill: INK });
    const rightPan = el('rect', { width: 4.2, height: 4.2, rx: 0.9, fill: INK });
    const pivotDot = el('circle', { cx: 12, cy: 12, r: 1.4, fill: INK });
    svg.append(fulcrum, beam, leftPan, rightPan, pivotDot);

    updaters.push((t) => {
      const u = (t / 2.2) % 1;
      // 带中心水平停顿的对称摇摆
      const tilt = Math.sin(u * TAU) * 0.26 * (0.72 + 0.28 * Math.cos(u * TAU * 2));
      const half = 7.4;
      const dx = Math.cos(tilt) * half;
      const dy = Math.sin(tilt) * half;
      const lx = 12 - dx;
      const ly = 12 - dy;
      const rx = 12 + dx;
      const ry = 12 + dy;

      beam.setAttribute('x1', lx.toFixed(2));
      beam.setAttribute('y1', ly.toFixed(2));
      beam.setAttribute('x2', rx.toFixed(2));
      beam.setAttribute('y2', ry.toFixed(2));

      leftPan.setAttribute('cx', lx.toFixed(2));
      leftPan.setAttribute('cy', (ly - 3.6).toFixed(2));
      rightPan.setAttribute('x', (rx - 2.1).toFixed(2));
      rightPan.setAttribute('y', (ry - 5.7).toFixed(2));
    });
  }],

  // 6 · 丝带翻环：两条相位错开的闭合波带形成莫比乌斯式的立体翻卷感
  ['mobius-fold', '丝带翻环', '循环校验', (svg, updaters, el) => {
    const back = el('path', {
      stroke: MID, 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    });
    const front = el('path', {
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    });
    svg.append(back, front);

    const buildBand = (phase, twistSign) => {
      const steps = 36;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU;
        const twist = Math.sin(a * 1.5 + phase) * twistSign;
        const r = 7.2 + twist * 2.1;
        const x = 12 + Math.cos(a) * r;
        const y = 12 + Math.sin(a) * (r * 0.68) + Math.cos(a * 2 + phase) * 1.4;
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`);
      }
      return `${pts.join(' ')} Z`;
    };

    updaters.push((t) => {
      const phase = ((t / 2.2) % 1) * TAU;
      back.setAttribute('d', buildBand(phase + Math.PI, -1));
      front.setAttribute('d', buildBand(phase, 1));
    });
  }],

  // 7 · 游标卡尺：双爪沿刻度主尺相向收拢量测，内核方块随夹距轻度呼吸
  ['caliper', '游标卡尺', '精准度量', (svg, updaters, el) => {
    const rail = el('line', {
      x1: 3, y1: 12, x2: 21, y2: 12,
      stroke: TRACK, 'stroke-width': 1.8, 'stroke-linecap': 'round',
    });
    svg.appendChild(rail);
    [5, 8.5, 12, 15.5, 19].forEach((x) => {
      svg.appendChild(el('line', {
        x1: x, y1: 10.6, x2: x, y2: 13.4,
        stroke: MID, 'stroke-width': 1.4, 'stroke-linecap': 'round',
      }));
    });
    const leftJaw = el('path', {
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    });
    const rightJaw = el('path', {
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    });
    const core = el('rect', { rx: 1.1, fill: INK });
    svg.append(core, leftJaw, rightJaw);

    updaters.push((t) => {
      const u = (t / 2.0) % 1;
      // 0..0.42 收拢，0.42..0.56 定格读数，0.56..0.92 张开，0.92..1 停顿
      const close = u < 0.5
        ? holdEase(u, 0.04, 0.42, easeInOutCubic)
        : 1 - holdEase(u, 0.56, 0.92, easeInOutCubic);
      const halfSpan = lerp(7.6, 3.6, close);
      const lx = 12 - halfSpan;
      const rx = 12 + halfSpan;

      leftJaw.setAttribute('d', `M ${(lx - 1.4).toFixed(2)} 6.5 H ${lx.toFixed(2)} V 17.5 H ${(lx - 1.4).toFixed(2)}`);
      rightJaw.setAttribute('d', `M ${(rx + 1.4).toFixed(2)} 6.5 H ${rx.toFixed(2)} V 17.5 H ${(rx + 1.4).toFixed(2)}`);

      const cw = lerp(2.2, 4.0, close);
      const ch = lerp(5.2, 7.2, close);
      core.setAttribute('x', (12 - cw / 2).toFixed(2));
      core.setAttribute('y', (12 - ch / 2).toFixed(2));
      core.setAttribute('width', cw.toFixed(2));
      core.setAttribute('height', ch.toFixed(2));
      core.setAttribute('opacity', (0.35 + close * 0.65).toFixed(3));
    });
  }],

  // 8 · 双轮咬合：一大一小两枚极简几何齿轮对角咬合，按棘轮节拍精准步进
  ['gear-mesh', '双轮咬合', '协同执行', (svg, updaters, el) => {
    const makeGear = (cx, cy, rOuter, rInner, teeth, strokeColor) => {
      const g = el('g');
      g.appendChild(el('circle', {
        cx, cy, r: rInner, stroke: strokeColor, 'stroke-width': 1.8,
      }));
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * TAU;
        const x1 = cx + Math.cos(a) * (rInner + 0.6);
        const y1 = cy + Math.sin(a) * (rInner + 0.6);
        const x2 = cx + Math.cos(a) * rOuter;
        const y2 = cy + Math.sin(a) * rOuter;
        g.appendChild(el('line', {
          x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2),
          stroke: strokeColor, 'stroke-width': 2, 'stroke-linecap': 'round',
        }));
      }
      svg.appendChild(g);
      return g;
    };

    const big = makeGear(8.6, 15.2, 6.2, 3.8, 6, INK);
    const small = makeGear(16.4, 8.2, 4.5, 2.5, 4, MID);

    updaters.push((t) => {
      const steps = 6;
      const raw = ((t / 2.4) % 1) * steps;
      const idx = Math.floor(raw);
      const local = raw - idx;
      const stepped = idx + holdEase(local, 0.14, 0.86, easeInOutCubic);
      const degBig = stepped * (360 / 6);
      // 齿数比 6:4 = 1.5，反向咬合
      const degSmall = -stepped * (360 / 4) + 22;
      big.setAttribute('transform', `rotate(${degBig.toFixed(2)} 8.6 15.2)`);
      small.setAttribute('transform', `rotate(${degSmall.toFixed(2)} 16.4 8.2)`);
    });
  }],

  // 9 · 滴墨涟漪：水滴垂直落入微俯视水面，接触瞬间激起双层椭圆水纹渐隐
  ['ripple-drop', '滴墨涟漪', '凝聚灵感', (svg, updaters, el) => {
    const surface = el('ellipse', {
      cx: 12, cy: 16.5, rx: 8.6, ry: 3.3,
      stroke: TRACK, 'stroke-width': 1.5,
    });
    const ring1 = el('ellipse', {
      cx: 12, cy: 16.5, stroke: INK, 'stroke-width': 1.9,
    });
    const ring2 = el('ellipse', {
      cx: 12, cy: 16.5, stroke: MID, 'stroke-width': 1.7,
    });
    const drop = el('path', { fill: INK });
    svg.append(surface, ring2, ring1, drop);

    updaters.push((t) => {
      const u = (t / 1.8) % 1;
      // 0..0.40 水滴加速下落
      if (u < 0.40) {
        const f = u / 0.40;
        const y = lerp(4.6, 16.0, easeInQuad(f));
        const stretch = 1 + f * 0.42;
        const r = lerp(2.0, 2.3, Math.sin(f * Math.PI));
        drop.setAttribute(
          'd',
          `M 12 ${(y - r * 1.45 * stretch).toFixed(2)} ` +
          `Q ${(12 + r * 1.15).toFixed(2)} ${(y - r * 0.15).toFixed(2)} 12 ${(y + r * 0.95).toFixed(2)} ` +
          `Q ${(12 - r * 1.15).toFixed(2)} ${(y - r * 0.15).toFixed(2)} 12 ${(y - r * 1.45 * stretch).toFixed(2)} Z`,
        );
        drop.setAttribute('opacity', (f < 0.12 ? f / 0.12 : 1).toFixed(3));
      } else {
        drop.setAttribute('opacity', '0');
      }

      // 两道椭圆水纹自接触瞬间（0.36）向四周扩散并延续到下一滴下落期，保证画面始终充实
      const updateRing = (node, start, span, maxRx, maxRy) => {
        const local = ((u - start) + 1) % 1;
        if (local < span) {
          const p = easeOutCubic(local / span);
          node.setAttribute('rx', lerp(1.6, maxRx, p).toFixed(2));
          node.setAttribute('ry', lerp(0.65, maxRy, p).toFixed(2));
          const fade = local / span < 0.12 ? (local / span) / 0.12 : 1 - ((local / span - 0.12) / 0.88);
          node.setAttribute('opacity', clamp(fade, 0, 1).toFixed(3));
        } else {
          node.setAttribute('opacity', '0');
        }
      };
      updateRing(ring1, 0.36, 0.72, 8.6, 3.3);
      updateRing(ring2, 0.56, 0.72, 8.2, 3.1);
    });
  }],

  // 10 · 经纬织梭：3 根纵向经线与一枚水平梭子一压一挑穿织往返
  ['loom-shuttle', '经纬织梭', '编织上下文', (svg, updaters, el) => {
    const warpX = [7, 12, 17];
    const warpsBack = warpX.map((x) => {
      const l = el('line', {
        x1: x, y1: 4, x2: x, y2: 20,
        stroke: MID, 'stroke-width': 1.8, 'stroke-linecap': 'round',
      });
      svg.appendChild(l);
      return l;
    });
    const shuttle = el('line', {
      stroke: INK, 'stroke-width': 2.4, 'stroke-linecap': 'round',
    });
    svg.appendChild(shuttle);
    // 遮盖段用于表现“一压一挑”的前后拓扑遮挡
    const warpFront = warpX.map((x) => {
      const l = el('line', {
        x1: x, y1: 9, x2: x, y2: 15,
        stroke: INK, 'stroke-width': 1.8, 'stroke-linecap': 'round',
      });
      svg.appendChild(l);
      return l;
    });

    updaters.push((t) => {
      const u = (t / 2.0) % 1;
      const forward = u < 0.5;
      const p = easeInOutSine(forward ? u * 2 : (u - 0.5) * 2);
      const cx = forward ? lerp(4.5, 19.5, p) : lerp(19.5, 4.5, p);
      const y = forward ? 9.2 : 14.8;
      const halfLen = 2.8;
      shuttle.setAttribute('x1', (cx - halfLen).toFixed(2));
      shuttle.setAttribute('x2', (cx + halfLen).toFixed(2));
      shuttle.setAttribute('y1', y.toFixed(2));
      shuttle.setAttribute('y2', y.toFixed(2));

      // 去程压中经线，回程压两侧经线，形成真实经纬编织感
      warpFront.forEach((l, i) => {
        const isOver = forward ? i === 1 : i !== 1;
        l.setAttribute('y1', (y - 2.6).toFixed(2));
        l.setAttribute('y2', (y + 2.6).toFixed(2));
        l.setAttribute('opacity', isOver ? '1' : '0');
        warpsBack[i].setAttribute('opacity', isOver ? '0.45' : '0.32');
      });
    });
  }],

  // 11 · 六叶光圈：6 条切线短刃绕外缘支点同步微旋，中心六边形光孔呼吸收放
  ['aperture-blade', '六叶光圈', '聚焦主体', (svg, updaters, el) => {
    const blades = Array.from({ length: 6 }, () => {
      const l = el('line', {
        stroke: INK, 'stroke-width': 1.85, 'stroke-linecap': 'round',
      });
      svg.appendChild(l);
      return l;
    });
    const core = el('circle', { cx: 12, cy: 12, r: 1.5, fill: MID });
    svg.appendChild(core);

    updaters.push((t) => {
      const u = (t / 2.1) % 1;
      const wave = u < 0.5
        ? holdEase(u, 0.05, 0.45, easeInOutCubic)
        : 1 - holdEase(u, 0.55, 0.95, easeInOutCubic);
      // 孔径在 3.2..6.2 间平稳开合，同时叶片带轻微公转角度
      const rInner = lerp(6.0, 2.8, wave);
      const rot = wave * 0.42;
      const bladeLen = 6.2;

      blades.forEach((l, i) => {
        const a = (i / 6) * TAU + rot;
        // 切点位于半径 rInner 处，刃身沿切线方向延展
        const tx = 12 + Math.cos(a) * rInner;
        const ty = 12 + Math.sin(a) * rInner;
        const dirX = -Math.sin(a);
        const dirY = Math.cos(a);
        const x1 = tx - dirX * 1.4;
        const y1 = ty - dirY * 1.4;
        const x2 = tx + dirX * bladeLen;
        const y2 = ty + dirY * bladeLen;
        l.setAttribute('x1', x1.toFixed(2));
        l.setAttribute('y1', y1.toFixed(2));
        l.setAttribute('x2', x2.toFixed(2));
        l.setAttribute('y2', y2.toFixed(2));
      });
      core.setAttribute('r', lerp(1.0, 1.9, wave).toFixed(2));
      core.setAttribute('opacity', lerp(0.22, 0.9, wave).toFixed(3));
    });
  }],

  // 12 · 骨牌递倾：5 根竖立牌片以角度倾倒传递波峰，随后依次优雅扶正
  ['domino-tilt', '骨牌递倾', '链式推导', (svg, updaters, el) => {
    const xs = [4.8, 8.4, 12, 15.6, 19.2];
    const sticks = xs.map((x) => {
      const l = el('line', {
        x1: x, y1: 18.5, x2: x, y2: 6.5,
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round',
      });
      svg.appendChild(l);
      return l;
    });

    updaters.push((t) => {
      const u = (t / 1.9) % 1;
      sticks.forEach((l, i) => {
        const phase = (u - i * 0.11 + 1) % 1;
        // 0..0.34 迅速倾倒，0.34..0.72 阻尼回正，其余直立停顿
        let tilt = 0;
        if (phase < 0.34) {
          tilt = easeInOutCubic(phase / 0.34);
        } else if (phase < 0.72) {
          tilt = 1 - easeInOutSine((phase - 0.34) / 0.38);
        }
        const deg = tilt * 28;
        l.setAttribute('transform', `rotate(${deg.toFixed(2)} ${xs[i]} 18.5)`);
        l.setAttribute('opacity', (0.38 + 0.62 * tilt).toFixed(3));
      });
    });
  }],
];

export const kineticLoaders = specs.map(([id, name, text, build]) => ({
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
