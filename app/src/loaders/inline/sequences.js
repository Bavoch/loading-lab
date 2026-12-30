import { tau, sin, cos, wave, ease, repeat, polar, study, mix, phase, sweep } from './study-core.js';

export const sequences = [
  // 每一对弧面稍晚接替上一对，中心与外缘分时转向，保持内侧留白。
  study('pinion', '旋瓣', '正在思考', 2.4, (_, node) => {
    const petals = repeat(4, () => node('path'));
    return (t) => {
      const turn = tau * (0.205 * t + 0.295 * ease(t));
      petals.forEach((petal, i) => {
        const v = t - (i % 2) * 0.13;
        const fold = wave(v);
        const axis = turn + (tau * i) / 4;
        const twist = 1.34 * fold;
        const point = (r, u, offset = 0) => polar(r, axis + twist * (u - 0.6) + offset);
        const tip = point(11, 1);
        const root = point(2.5, 0);
        petal.setAttribute(
          'd',
          `M${root}C${point(5.2, 0.31, -0.73)} ${point(11, 0.84, -0.5 - 0.06 * fold)} ${tip}C${point(9.7, 0.75, 0.52 + 0.09 * fold)} ${point(5.1, 0.29, 0.64)} ${root}Z`,
        );
        petal.setAttribute('opacity', 0.83 + 0.17 * cos(tau * (v - 0.03 + (i % 2) * 0.5)));
      });
    };
  }),

  // 两组三角形共享六边形的六条半径。内点向外补齐六边形，外点再收进下一组三角形。
  study('lattice', '六点换阵', '分析代码', 1.6, (_, node) => {
    const dots = repeat(6, () => node('circle'));
    return (t) => {
      const a = phase(t - 0.08);
      const roll = 0.19 * a + 0.81 * ease(a);
      const rise = sweep((a - 0.015) / 0.585);
      const fall = sweep((a - 0.4) / 0.585);
      dots.forEach((dot, i) => {
        const outer = i % 2 === 0;
        const u = outer ? 1 - fall : rise;
        const r = 4.55 + 4.6 * u;
        const theta = ((i - 1.5 + roll) * tau) / 6;
        const [x, y] = polar(r, theta);
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', y);
        dot.setAttribute('r', 2 + 0.16 * (1 - u));
        dot.setAttribute('opacity', 1 - 0.36 * u);
      });
    };
  }),

  // 两滴墨在中心合成一颗圆点，完全重合时换轴，再沿垂直方向分开。
  study('confluence', '融墨', '深入分析', 2.4, (_, node) => {
    const drops = repeat(2, () => node('circle'));
    const neck = node('path');
    return (t) => {
      const spread = wave(2 * t);
      const x = 7 * spread;
      const r = 3.7 + 1.5 * (1 - sweep(x / 4));
      const h = r * (1 - sweep((x - 1) / 4.6));
      const bend = h * h / r;
      const axis = t < 0.5 ? 'rotate(-35)' : 'rotate(55)';
      neck.setAttribute('transform', axis);
      neck.setAttribute('d', `M${-x} ${-h}Q0 ${-bend} ${x} ${-h}V${h}Q0 ${bend} ${-x} ${h}Z`);
      drops.forEach((drop, i) => {
        drop.setAttribute('transform', axis);
        drop.setAttribute('cx', i ? x : -x);
        drop.setAttribute('r', r);
      });
    };
  }),
  // 每处连接沿行伸展，分开时圆点保持原位；下一列在末行散开前接续。
  study('ligature', '点列', '生成回复', 2.4, (path) => {
    const dots = repeat(3, () => repeat(3, () => path({ 'stroke-width': 4 })));
    const run = (x) => sweep(x / 0.15) - sweep((x - 0.23) / 0.15);
    return (t) =>
      dots.forEach((row, j) =>
        row.forEach((dot, i) => {
          const a = run(phase(t - j * 0.093 - i * 0.022));
          const b = run(phase(t - 0.5 - (2 - i) * 0.093 - j * 0.022));
          const x = (i - 1) * 8,
            y = (j - 1) * 8;
          dot.setAttribute(
            'd',
            `M${x - (i ? a * 4 : 0)} ${y - (j ? b * 4 : 0)}L${x + (i < 2 ? a * 4 : 0) + 0.001} ${y + (j < 2 ? b * 4 : 0)}`,
          );
          dot.setAttribute('stroke-width', 3.9 - 1.82 * (a + b));
          dot.setAttribute('opacity', 0.56 + 0.44 * sweep((a + b) / 0.72));
        }),
      );
  }),
  // 中央四格与外侧十二格共享一对连续波峰；每转半圈抵达相同的像。
  study('whorl', '旋阵', '检索文件', 1.6, (_, node) => {
    const cells = repeat(16, (i) => {
      const x = (i % 4) * 6 - 9,
        y = Math.floor(i / 4) * 6 - 9;
      return [
        node('rect', { x: x - 2, y: y - 2, width: 4, height: 4 }),
        Math.atan2(y, x) / Math.PI - 0.033 * Math.hypot(x, y),
      ];
    });
    return (t) => {
      for (const [cell, p] of cells) {
        const f = (1 + cos(tau * (t - p))) / 2;
        cell.setAttribute('opacity', 0.15 + 0.85 * f * f);
      }
    };
  }),

  // 转到球面侧缘时，经线沿视角自然减弱，圆周本身不动。
  study('meridians', '经线', '搜索网页', 2.4, (path, node) => {
    node('circle', { r: 9.5, stroke: 'currentColor', 'stroke-width': 2, fill: 'none', opacity: 0.73 });
    const meridians = repeat(3, () => path({ 'stroke-linecap': 'butt' }));
    return (t) =>
      meridians.forEach((meridian, i) => {
        const a = Math.PI * phase(t + i / 3);
        const x = 9.5 * cos(a),
          y = 9.5;
        const k = 0.55228475,
          b = x * k;
        meridian.setAttribute('d', `M0 ${-y}C${b} ${-y} ${x} ${-y * k} ${x} 0S${b} ${y} 0 ${y}`);
        meridian.setAttribute('opacity', Math.pow(sin(a), 2.4));
      });
  }),

  // 每组三笔相差半拍，笔画在最短处接替相邻圆点。
  study('systole', '星簇', '推理中', 1.6, (path) => {
    const rays = repeat(6, () => path());
    return (t) => {
      const f = phase(t + 0.035);
      const spin = 0.18 * 2 * f + 0.82 * ease(2 * f);
      for (let i = 0; i < 6; i++) {
        const u = phase(f - (i % 2) * 0.5);
        const rad = sweep(u / 0.38) - sweep((u - 0.4) / 0.4);
        const r1 = 7.7 - 5.3 * rad,
          r2 = 7.7 + 2.3 * rad;
        const a = ((i + spin) * tau) / 6;
        const [x, y] = polar(r1, a),
          [X, Y] = polar(r2 + 0.002, a);
        const p = rays[i];
        p.setAttribute('d', `M${x} ${y}L${X} ${Y}`);
        p.setAttribute('stroke-width', 3.8 - 1.5 * rad);
        p.setAttribute('opacity', 0.45 + 0.55 * rad);
      }
    };
  }),

  // 三条等距横线中的亮段保持向右，短线离开前，下一条短线已从左端写入。
  study('monotype', '行序', '读取代码', 1.6, (path) => {
    const rows = [-6, 0, 6].map((y, i) => {
      const x = [-9, -6, -9][i],
        w = [15, 15, 12][i];
      path({ d: `M${x} ${y}h${w}`, opacity: 0.2 });
      return [path(), x, w, y];
    });
    return (t) =>
      rows.forEach(([mark, x, w, y], i) => {
        const f = phase(t - i / 3);
        const a = sweep((f - 0.25) / 0.54),
          b = sweep(f / 0.54);
        mark.setAttribute('d', `M${x + w * a} ${y}H${x + w * b}`);
        mark.setAttribute('opacity', sweep(f / 0.1) - sweep((f - 0.69) / 0.1));
      });
  }),
  // 四个分区各自接住上一块让出的空位，外框大小与分隔线宽度保持不变。
  study('mosaic', '方格重排', '编排任务', 2.4, (_, node) => {
    const blocks = repeat(4, (i) => node('rect', { x: -10, y: -10, transform: `rotate(${90 * i})` }));
    return (t) => {
      const seams = repeat(4, (i) => 3.1 * cos(tau * (t - i / 4)));
      blocks.forEach((block, i) => {
        const right = seams[i] - 1.25;
        const bottom = -seams[(i + 3) % 4] - 1.25;
        block.setAttribute('width', right + 10);
        block.setAttribute('height', bottom + 10);
        block.setAttribute('opacity', 0.64 + 0.32 * cos(tau * (t - i / 4 + 0.18)));
      });
    };
  }),

  // 两个对角空位同时沿外框行进，前一格尚未归位时下一格就开始让位。
  study('slide', '移格', '解析代码', 1.6, (_, node) => {
    const tile = () => node('rect', { x: -3, y: -3, width: 6, height: 6 });
    const edge = repeat(6, tile);
    const center = tile();
    const track = [
      [-8, -8],
      [0, -8],
      [8, -8],
      [8, 0],
      [8, 8],
      [0, 8],
      [-8, 8],
      [-8, 0],
    ];
    return (t) => {
      const progress = t * 2;
      const first = Math.floor(progress) * 2;
      const u = phase(progress);
      edge.forEach((cell, i) => {
        const k = i % 3;
        const n = (first + Math.floor(i / 3) * 4 + k + 1) % 8;
        const [x, y] = track[n];
        const [a, b] = track[(n + 7) % 8];
        const move = k === 2 ? 0 : sweep((u - k * 0.35) / 0.65);
        cell.setAttribute('transform', `translate(${mix(x, a, move)} ${mix(y, b, move)})`);
        const proximity = cos((tau * (k + 0.5 - 2 * u)) / 3);
        cell.setAttribute('opacity', 0.36 + 0.64 * ((1 + proximity) / 2) ** 2);
      });
      center.setAttribute('opacity', 0.4 + 0.26 * wave(progress));
    };
  }),

  // 中行领先半格，亮区沿错列网格形成向右推进的折线。
  study('stagger', '错列寻迹', '检索资料', 1.6, (_, node) => {
    const dots = [3, 4, 3].flatMap((count, row) =>
      repeat(count, (i) => {
        const x = (i - (count - 1) / 2) * 6;
        return {
          dot: node('circle', { cx: x, cy: (row - 1) * 5.5 }),
          delay: (x + 9 + (row === 1 ? 0 : 3)) / 24,
        };
      }),
    );
    return (t) => {
      dots.forEach(({ dot, delay }) => {
        const weight = wave(t - delay + 0.5) ** 3;
        dot.setAttribute('r', 1.45 + 0.95 * weight);
        dot.setAttribute('opacity', 0.26 + 0.74 * weight);
      });
    };
  }),

  // 笔尖沿星线依次抵达四角。向内传递的暗部先收进中心，外点随后补亮。
  study('stellar', '星核', '生成结果', 1.6, (_, node) => {
    const core = node('path', { d: 'M0 -4.6Q.8 -.8 4.6 0Q.8 .8 0 4.6Q-.8 .8 -4.6 0Q-.8 -.8 0 -4.6Z' });
    const points = repeat(4, (i) => {
      const xy = polar(9, (tau * i) / 4);
      const diag = polar(7.5, (tau * (i + 0.5)) / 4);
      return [xy, diag].map(([x, y], k) => node('circle', { cx: x, cy: y, r: k ? 1.65 : 1.95 }));
    });
    return (t) => {
      const a = 0.22 * t + 0.78 * ease(t);
      core.setAttribute('transform', `rotate(${a * 90}) scale(${0.82 + 0.42 * wave(t)})`);
      points.forEach((pair, i) =>
        pair.forEach((point, j) => {
          const w = wave(t - (i + 0.5 * j) / 2);
          point.setAttribute('opacity', 0.18 + 0.82 * w * w);
        }),
      );
    };
  }),
];
