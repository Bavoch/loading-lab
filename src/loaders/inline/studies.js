// 以画布中心为原点。每个构造只创建一次节点，之后只更新随相位改变的几何量。
const tau = Math.PI * 2;
const { sin, cos } = Math;
const wave = (t) => 0.5 - 0.5 * cos(tau * t);
const ease = (t) => t - sin(tau * t) / tau;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const polar = (r, a) => [r * cos(a), r * sin(a)];

function study(id, name, text, period, build) {
  return [
    id,
    name,
    text,
    (svg, updates, el) => {
      const group = el('g', { transform: 'translate(12 12)', fill: 'currentColor' });
      svg.append(group);
      function node(tag, attrs) {
        const shape = el(tag, attrs);
        group.append(shape);
        return shape;
      }
      const path = (width, attrs) =>
        node(
          'path',
          width
            ? {
                fill: 'none',
                stroke: 'currentColor',
                'stroke-width': width,
                'stroke-linejoin': 'round',
                'stroke-linecap': 'round',
                ...attrs,
              }
            : attrs,
        );
      const draw = build(path, node);
      updates.push((seconds) => draw((seconds / period) % 1));
    },
  ];
}

const mix = (a, b, u) => a + (b - a) * u;
const phase = (t) => t - Math.floor(t);
const sweep = (t) => ease(Math.min(1, Math.max(0, t)));

// 圆头笔画用中心和半长定位，缩到零时自然过渡为同直径的点。
function dash(mark, x, y, half, angle = 0) {
  const [dx, dy] = polar(half, angle);
  mark.setAttribute('d', `M${x - dx} ${y - dy}L${x + dx} ${y + dy}`);
}

export const studies = [
  // 两端总宽恒定；长笔缩到一点的同时，对侧圆点接成长笔。
  study('quill', '双行易位', '交换上下文', 2, (path) => {
    const rows = repeat(2, () => path(4));
    return (t) =>
      rows.forEach((row, i) => {
        const gap = 4.5 * cos(tau * t + i * Math.PI);
        const y = i ? 4 : -4;
        row.setAttribute('d', `M-8 ${y}H${gap - 3.5}M${gap + 3.5} ${y}H8`);
      });
  }),

  // 角点收进中环，边点越过中环；两个点组在不同半径上完成换轴。
  study('torsion', '方阵换轨', '归类信息', 2, (_, node) => {
    const dots = repeat(8, () => node('circle'));
    const core = node('rect', { x: -2, y: -2, width: 4, height: 4, rx: 0.8 });
    return (t) => {
      const a = 0.16 * t + 0.84 * ease(t);
      core.setAttribute('transform', `rotate(${-180 * a})`);
      dots.forEach((dot, i) => {
        const corner = i % 2;
        const shift = wave(a);
        const r = corner ? mix(9.9, 6.2, shift) : mix(7, 9.7, shift);
        const [x, y] = polar(r, tau * (i / 8 + a / 4));
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', y);
        dot.setAttribute('r', 1.95 + (corner ? -0.42 : 0.42) * sin(tau * a));
      });
    };
  }),

  // 斜笔沿行进方向收短，换向经过直立位置时只有一粒圆点。
  study('plait', '斜笔轮替', '解析语句', 2.4, (path) => {
    const nibs = repeat(3, () => path(3.3));
    return (t) =>
      nibs.forEach((nib, i) => {
        const u = phase(t - i * 0.114);
        const s = 1 - 2 * (sweep(u / 0.27) - sweep((u - 0.5) / 0.27));
        dash(nib, (i - 1) * 6.6, 0, 5.8 * Math.abs(s), tau / 4 + s * 0.3);
      });
  }),

  // 对角的两道直角同时转移，中间的点保持原位。
  study('facet', '对角游标', '定位片段', 2.4, (path, node) => {
    node('circle', { r: 2.1 });
    const pair = repeat(2, () => path(2.6));
    return (t) =>
      pair.forEach((mark, i) => {
        const u = phase(t * 2);
        const r = 8 - 1.1 * wave(u);
        const length = 6.5 - 2.3 * wave(u);
        mark.setAttribute('d', `M${length - r} ${-r}H${-r}v${length}`);
        mark.setAttribute('transform', `rotate(${180 * i + 90 * (Math.floor(2 * t) + ease(u))})`);
      });
  }),

  // 六点沿两列弧线散开；上下两对先移，中间一对后到。
  study('mitosis', '六点展列', '比对信息', 2.4, (_, node) => {
    const beads = repeat(6, () => node('circle', { r: 2 }));
    return (t) =>
      beads.forEach((bead, i) => {
        const row = (i % 3) - 1,
          side = i < 3 ? -1 : 1;
        const u = wave(t - (row === 0 ? 0.105 : 0));
        bead.setAttribute('cx', side * (3.5 + (row === 0 ? 5.5 : 0.9) * u));
        bead.setAttribute('cy', row * (7 + u));
        bead.setAttribute('opacity', 0.55 + 0.45 * wave(t + row * 0.14 + side * 0.1));
      });
  }),

  // 三笔的中心沿内切圆平移，各自从切线转到径向。
  study('delta', '三向换轴', '分解任务', 2.4, (path) => {
    const pens = repeat(3, () => path(3.2));
    return (t) =>
      pens.forEach((pen, i) => {
        const u = wave(t);
        const a = tau * (i / 3 - 0.25 + (t * 0.3 + ease(t) * 0.7) / 3);
        const r = 5.2 + 1.3 * u;
        dash(pen, ...polar(r, a), 3.2 - 0.45 * u, a + (tau / 4) * (1 - u));
      });
  }),

  // 两组小方块沿不同轴线分合，短边始终保持同一圆角。
  study('elbows', '四方呼吸', '组合模块', 2.4, (_, node) => {
    const tiles = repeat(4, () => node('rect', { rx: 1.25 }));
    return (t) =>
      tiles.forEach((tile, i) => {
        const x = i % 2 ? 1 : -1,
          y = i < 2 ? -1 : 1;
        const u = wave(t),
          v = wave(t - 0.25);
        const w = 4 + 3 * u,
          h = 7 - 3 * u;
        tile.setAttribute('width', w);
        tile.setAttribute('height', h);
        tile.setAttribute('x', x * (w / 2 + 1.4 + 2 * v) - w / 2);
        tile.setAttribute('y', y * (h / 2 + 3.4 - 2 * v) - h / 2);
      });
  }),

  // 每隔一根刻线相互接替，四个短点与四个长笔交换位置。
  study('coil', '星刻交替', '生成灵感', 2, (path) => {
    const ticks = repeat(8, () => path(2.6));
    return (t) =>
      ticks.forEach((tick, i) => {
        const u = wave(t + i / 2);
        const a = tau * (i / 8 + 0.025 * sin(tau * t));
        dash(tick, ...polar(8.5 - 2 * u, a), 0.06 + 3.1 * u, a);
        tick.setAttribute('opacity', 0.42 + 0.58 * u);
      });
  }),

  // 七个点始终在蜂窝格上，横向笔画依照行序展开、归点。
  study('rill', '点划成行', '提取关键词', 2.4, (path) => {
    const rows = [
      [-3.5, -6],
      [3.5, -6],
      [-7, 0],
      [0, 0],
      [7, 0],
      [-3.5, 6],
      [3.5, 6],
    ];
    const marks = rows.map(() => path(3.4));
    return (t) =>
      marks.forEach((mark, i) => {
        const [x, y] = rows[i];
        const u = phase(t - y * 0.023 - x * 0.012);
        const f = sweep(u / 0.28) - sweep((u - 0.43) / 0.28);
        dash(mark, x, y, 1.1 * f);
        mark.setAttribute('opacity', 0.48 + 0.52 * f);
      });
  }),

  // 三行三列沿同一对角依次换向，中心始终留一方空白。
  study('vacancy', '织纹换向', '编排数据', 2.4, (path) => {
    const marks = repeat(8, () => path(2.6, { d: 'M-1.9 0H1.9' }));
    return (t) =>
      marks.forEach((mark, i) => {
        const index = i < 4 ? i : i + 1;
        const x = (index % 3) - 1,
          y = Math.floor(index / 3) - 1;
        const u = phase(t - 0.069 * (x + y));
        const a = sweep(u / 0.34) + sweep((u - 0.5) / 0.34);
        mark.setAttribute('transform', `translate(${x * 7} ${y * 7}) rotate(${-45 + 90 * a})`);
        mark.setAttribute('opacity', 0.55 + 0.45 * wave(u + 0.11));
      });
  }),

  // 同一条基线上，前后两笔之间始终只留一个等宽空隙。
  study('switchback', '行间留白', '整理段落', 2.4, (path) => {
    const rows = repeat(3, () => path(2.8));
    return (t) =>
      rows.forEach((row, i) => {
        const y = (i - 1) * 6;
        const x = 3.9 * cos(tau * (t - i * 0.18));
        row.setAttribute('d', `M-8.5 ${y}H${x - 3}M${x + 3} ${y}H8.5`);
      });
  }),

  // 两条折线以相同的曲率传递折点，彼此保持平行。
  study('ruled', '折线移心', '拟合曲线', 2, (path) => {
    const lines = repeat(2, () => path(2.7));
    return (t) =>
      lines.forEach((line, i) => {
        const a = tau * t;
        const y = i ? 3.4 : -3.4;
        const dy = 3.25 * cos(a);
        const x = 2.8 * sin(a);
        line.setAttribute('d', `M-8 ${y + dy}L${x} ${y - dy}L8 ${y + dy}`);
      });
  }),

  // 四个笔段缩成点后沿方形四角滑过，再在相邻边舒展开来。
  study('clover', '四边接笔', '遍历区域', 2, (path) => {
    const edges = repeat(4, () => path(3));
    return (t) =>
      edges.forEach((edge, i) => {
        const u = sweep((t - 0.12) / 0.76);
        const a = ((i + u) * tau) / 4;
        const r = 7 + 2 * wave(u);
        dash(edge, ...polar(r, a), 3.5 * (1 - wave(t)), a + tau / 4);
      });
  }),

  // 四点在九宫格的边与角之间依次交接，保留中心空格。
  study('exchange', '四点走格', '分配任务', 2.4, (_, node) => {
    const dots = repeat(4, () => node('circle', { r: 2.4 }));
    return (t) =>
      dots.forEach((dot, i) => {
        const u = t - (i % 2) * 0.135;
        const x = 7 * (sweep(u / 0.36) - 1);
        const y = -7 + 7 * sweep((u - 0.41) / 0.36);
        dot.setAttribute('transform', `rotate(${90 * i}) translate(${x} ${y})`);
      });
  }),

  // 斜对角的短笔成对翻向，四笔同时水平和同时竖直之间出现风车形。
  study('selvedge', '短笔成对', '对齐片段', 2.4, (path) => {
    const strokes = repeat(4, () => path(3.2));
    return (t) =>
      strokes.forEach((stroke, i) => {
        const x = i % 2 ? 5 : -5,
          y = i < 2 ? -5 : 5;
        const u = phase(t - (x * y < 0 ? 0.18 : 0));
        const a = sweep(u / 0.3) + sweep((u - 0.5) / 0.3);
        dash(stroke, x, y, 2.7, (a * tau) / 4);
      });
  }),
];
