import { sixteen, centered } from './square-grid.js';
import { study, tau, sin, cos, wave, ease, repeat, polar, sweep, dash } from './study-core.js';

// 101–120。原点固定在画框中心，重复单元共用角度、间距与笔画。
const turn = (item, t) => item.setAttribute('transform', `rotate(${360 * t})`);
const tone = (item, a) => item.setAttribute('opacity', a);
const draw = (item, d) => item.setAttribute('d', d);
const solid = (node, d) => node('path', { d });
function dot(node, r = 2) {
  const mark = node('circle', { r });
  return (x, y, alpha = 1) => {
    mark.setAttribute('cx', x);
    mark.setAttribute('cy', y);
    tone(mark, alpha);
  };
}
const arc = (r, a, b) => `M${polar(r, a)}A${r} ${r} 0 0 1 ${polar(r, b)}`;

export const mechanisms = [
  // 两束相对的亮点沿固定点环交接，中心始终留空。
  study('paired-halo', '对点', '定位线索', 1.6, (_, node) => {
    const ring = repeat(8, () => dot(node, 1.95));
    return t => ring.forEach((place, i) =>
      place(...polar(8, tau * i / 8), 0.24 + 0.76 * wave(t - i / 4) ** 2));
  }),

  study('disc-cleft', '分圆', '拆分内容', 2.4, (_, node) => {
    const halves = [-1, 1].map(s => solid(node, `M0 -8.5a8.5 8.5 0 0 ${s > 0 ? 1 : 0} 0 17Z`));
    tone(halves[0], 0.55);
    return t => halves.forEach((half, i) => {
      const s = 2*i - 1;
      half.setAttribute('transform', `rotate(30) translate(${1.3*s} ${s*2.4*cos(tau*t)})`);
    });
  }),

  // 圆头线段的两端沿对角方向轮流延伸。
  study('diagonal-cadence', '斜排', '排列词元', 1.6, path => {
    const strokes = repeat(3, () => path({ 'stroke-width': 3.4 }));
    return t => strokes.forEach((line, i) => {
      const u = wave(t - i / 5);
      dash(line, (i-1)*5.6, 0, 1.4 + 5.6*u, -Math.PI * 0.38);
      tone(line, 0.48 + 0.52*u);
    });
  }),

  study('inset-grid', '内环', '匹配特征', 2.4, (_, node) => {
    const cells = sixteen.map((shape, i) => {
      const x = i%4 - 1.5, y = Math.floor(i/4) - 1.5;
      const cell = node('rect', centered(shape));
      const radial = Math.hypot(x, y);
      return t => tone(cell, 0.18 + 0.82 * wave(t - radial * 0.38) ** 1.5);
    });
    return t => cells.forEach(update => update(t));
  }),

  // 一段半圆与一段浅弧围成的实面，留出中间透底的梭形。
  study('lune', '弧面', '生成图像', 2.4, (_, node) => {
    const lune = solid(node, 'M-9 0A9 9 0 0 1 9 0Q0 -7 -9 0Z');
    const echo = solid(node, 'M-9 0A9 9 0 0 0 9 0Q0 7 -9 0Z');
    tone(echo, 0.32);
    return t => {
      const a = t + 0.035 * sin(tau * 2*t);
      turn(lune, a);
      turn(echo, a);
    };
  }),

  study('diamond-rows', '菱阵', '聚合要点', 2.4, (_, node) => {
    const rows = [1,2,3,2,1].map(n => repeat(n, () => dot(node, 1.9)));
    return t => rows.forEach((row, i) => {
      const u = wave(t - Math.abs(i-2)*0.18);
      row.forEach((place, j) => place((j-(row.length-1)/2)*(6+2*u), (i-2)*(4+u), 0.48+0.52*u));
    });
  }),

  // 四个象限只改变外角曲率，中缝固定。
  study('quadrants', '方圆', '调整形状', 2.4, (_, node) => {
    const tiles = repeat(4, i => {
      const tile = solid(node, '');
      turn(tile, i/4);
      return tile;
    });
    return t => tiles.forEach((tile, i) => {
      const r = 1 + 7.7 * wave(t - (i%2)*0.28);
      draw(tile, `M1.2 1.2H10V${10-r}a${r} ${r} 0 0 1 ${-r} ${r}H1.2Z`);
    });
  }),

  study('soft-joint', '开弦', '拟合路径', 1.6, path => {
    const upper = path({ 'stroke-width': 2.6 });
    const lower = path({ 'stroke-width': 2.6, opacity: 0.56 });
    return t => {
      const h = 3.2 + 4.4 * wave(t);
      draw(upper, `M-9 -2.3Q0 ${2.3-2*h} 9 -2.3`);
      draw(lower, `M-9 2.3Q0 ${2*h-2.3} 9 2.3`);
    };
  }),

  study('isometric-steps', '斜切面', '分层处理', 2.4, (_, node) => {
    const strips = repeat(3, i => {
      const x = (i-1)*7;
      return solid(node, `M${x-2.5} -5l5 -3v13l-5 3Z`);
    });
    return t => strips.forEach((strip, i) => {
      const u = cos(tau*(t-i/3));
      strip.setAttribute('transform', `translate(0 ${2.6*u})`);
      tone(strip, 0.68-0.32*u);
    });
  }),

  study('arc-interval', '弧距', '同步进度', 2.4, path => {
    const pair = [path(), path()];
    return t => pair.forEach((line, i) => {
      const a = tau*t/2 + i*Math.PI;
      const half = 0.52 + 0.78*wave(t);
      draw(line, arc(8.5, a-half, a+half));
    });
  }),

  // 中心留白左右往复，两边短线交替收成等径圆点。
  study('dot-dash', '点线对位', '对齐文本', 1.6, path => {
    const rows = [-1,1].map(() => [path({ 'stroke-width': 4 }), path({ 'stroke-width': 4 })]);
    return t => rows.forEach(([a,b], i) => {
      const gap = (i ? -1 : 1) * 4.5 * cos(tau*t);
      dash(a, (gap-11.5)/2, i ? 3.5 : -3.5, (4.5+gap)/2);
      dash(b, (gap+11.5)/2, i ? 3.5 : -3.5, (4.5-gap)/2);
    });
  }),

  // 四格共用同一内角，直角缺口绕中心行进。
  study('corner-void', '缺角', '补全片段', 2.4, (_, node) => {
    const tiles = repeat(4, i => {
      const tile = node('rect', { x: 1.2, y: 1.2, width: 8, height: 8, rx: 1 });
      turn(tile, i/4);
      return tile;
    });
    return t => tiles.forEach((tile, i) => {
      const k = 1 - 0.8 * wave(t - i/4) ** 3;
      tile.setAttribute('transform', `rotate(${90*i}) scale(${k})`);
      tone(tile, 0.4 + 0.6*k);
    });
  }),

  // 左右两列绕各自中点交替换向，整体中心固定。
  study('paired-axis', '双列', '比对结果', 2.4, (_, node) => {
    const pairs = repeat(2, () => [dot(node, 2.3),dot(node, 2.3)]);
    return t => pairs.forEach(([a,b], i) => {
      const angle = Math.PI * (0.5 + sweep(2*t-i));
      const x = i ? 5.5 : -5.5;
      const [dx,dy] = polar(3.8, angle);
      a(x+dx,dy);
      b(x-dx,-dy);
    });
  }),

  study('parallel-wave', '等距波', '合成音频', 2.4, path => {
    const lines = repeat(3, i => path({ opacity: i === 1 ? 1 : 0.52, 'stroke-width': 2.3 }));
    return t => {
      const samples = repeat(17, i => 2.35*sin(tau*(i/16-t)));
      lines.forEach((line, i) => draw(line, 'M'+samples.map((y,j) => [j-8, y+(i-1)*5.6]).join('L')));
    };
  }),

  study('cut-plane', '切隙', '解析结构', 2.4, (_, node) => {
    const a = solid(node, ''), b = solid(node, '');
    tone(b, 0.54);
    return t => {
      const x = 2.9*cos(tau*t);
      draw(a, `M-9 -9H${x+1.6}L${x-4.4} 9H-9Z`);
      draw(b, `M9 -9H${x+4.4}L${x-1.6} 9H9Z`);
    };
  }),

  // 三个同径点依次转过三角形的边中线，过渡时保持等边。
  study('intriangle', '三点内接', '归纳关系', 2.4, (_, node) => {
    const dots = repeat(3, () => dot(node, 2.6));
    const vertices = repeat(3, i => polar(8.3, tau*(i/3-0.25)));
    return t => {
      const p = ease(t);
      dots.forEach((place, i) => {
        const [x,y] = vertices[i], [u,v] = vertices[(i+1)%3];
        const k = 1 + 0.38 * wave(p);
        place((x+(u-x)*p)*k, (y+(v-y)*p)*k);
      });
    };
  }),

  // 三层弧线同向弯曲，外层略短，弧间保留等量透底空间。
  study('folded-ring', '弧层', '提取特征', 2.4, path => {
    const layers = repeat(3, i => path({ 'stroke-width': 2.6, opacity: i === 1 ? 1 : 0.55 }));
    return t => layers.forEach((line, i) => {
      const h = 2.8*cos(tau*t);
      const y = (i-1)*5.8;
      const w = i === 1 ? 9 : 6.4;
      draw(line, `M${-w} ${y+h}Q0 ${y-3*h} ${w} ${y+h}`);
    });
  }),

  study('raster-fold', '折列', '整理数据', 2.4, (_, node) => {
    const dots = repeat(9, () => dot(node, 1.9));
    return t => dots.forEach((place,i) => {
      const x = i%3-1, y = Math.floor(i/3)-1;
      const offset = 2.6*cos(tau*t);
      place(6.3*x, 6*y + (x === 0 ? -offset : offset/2));
    });
  }),

  study('parallel-lozenges', '双菱', '关联片段', 2.4, (_, node) => {
    const pieces = repeat(2, () => solid(node,'M0 -7L5 0L0 7L-5 0Z'));
    return t => pieces.forEach((piece,i) => {
      const s = i ? 1 : -1, y = 3.5*cos(tau*t);
      piece.setAttribute('transform', `translate(${s*5.7} ${s*y})`);
      tone(piece, 0.73 - 0.27*s*sin(tau*t));
    });
  }),

  // 等距径向笔画在圆点和短线之间依次过渡。
  study('radial-type', '环刻', '正在推理', 1.6, path => {
    const ticks = repeat(8, () => path({ 'stroke-width': 2.5 }));
    return t => ticks.forEach((tick,i) => {
      const a = tau*i/8, u = wave(t-i/8)**2;
      dash(tick, ...polar(8-1.5*u,a), 0.12+2.36*u, a);
      tone(tick, 0.28+0.72*u);
    });
  }),
];
