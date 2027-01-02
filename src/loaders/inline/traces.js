import { study, wave, ease, mix, repeat, sweep, phase } from './study-core.js';

export const traces = [
  // 两股线共用交点。后股在每段抛物线的两端让出空隙，始终能看出前后次序。
  study('weft', '双线穿引', '合并分支', 2.4, (path) => {
    const front = path();
    const back = repeat(4, () => path());
    const dx = 14,
      halfWidth = 9,
      gap = 2.5 / dx;
    const reach = halfWidth + dx * (0.5 - gap);
    function segment(left, height, inset) {
      const a = Math.max(inset, (-halfWidth - left) / dx);
      const b = Math.min(1 - inset, (halfWidth - left) / dx);
      if (b <= a) return '';
      const x = (u) => left + dx * u;
      const y = (u) => 4 * height * u * (1 - u);
      // 用截取点的切线求控制点，线段进出画布时曲率不变。
      const control = y(a) + 2 * height * (b - a) * (1 - 2 * a);
      return `M${x(a)} ${y(a)}Q${x((a + b) / 2)} ${control} ${x(b)} ${y(b)}`;
    }
    return (t) => {
      const offset = dx * (2 * t - 1);
      let d = '';
      back.forEach((stroke, i) => {
        const left = offset + (i - 2) * dx;
        const height = (i % 2 ? 1 : -1) * 5.8;
        d += segment(left, height, 0);
        stroke.setAttribute('d', segment(left, -height, gap));
        stroke.setAttribute('opacity', 0.7 * sweep((reach - Math.abs(left + dx / 2)) / 3));
      });
      front.setAttribute('d', d);
    };
  }),

  // 圆角三角形的两段弧共用一条闭合路径，交替让出长度，保留等宽断口。
  study('trine', '三隅流转', '解析结构', 2.4, (path) => {
    const track = {
      d: 'M0 -9C2.9 -9 9 1.4 9 4.5Q9 7.2 5.4 7.2H-5.4Q-9 7.2 -9 4.5C-9 1.4 -2.9 -9 0 -9Z',
      pathLength: 100,
    };
    const lead = path(track);
    const tail = path({ ...track, opacity: 0.52 });
    return (t) => {
      const start = 100 * t;
      const span = 27 + 26 * wave(t);
      lead.setAttribute('stroke-dasharray', `${span} ${100 - span}`);
      lead.setAttribute('stroke-dashoffset', -start);
      tail.setAttribute('stroke-dasharray', `${80 - span} ${20 + span}`);
      tail.setAttribute('stroke-dashoffset', -start - span - 10);
    };
  }),

  // 沿周边保持六点的顺序，四个姿态之间只换行列，不让点在中途穿过彼此。
  study('ranks', '六点换行', '推导关系', 2.4, (_, node) => {
    const dots = repeat(6, () => node('circle', { r: 2 }));
    const poses = [
      [
        [-8, 8],
        [0, 8],
        [8, 8],
        [4, 0],
        [0, -8],
        [-4, 0],
      ],
      [
        [-8, 4],
        [0, 4],
        [8, 4],
        [8, -4],
        [0, -4],
        [-8, -4],
      ],
      [
        [-4, 0],
        [0, 8],
        [4, 0],
        [8, -8],
        [0, -8],
        [-8, -8],
      ],
      [
        [-4, 0],
        [-4, 8],
        [4, 8],
        [4, 0],
        [4, -8],
        [-4, -8],
      ],
    ];
    return (t) => {
      const step = Math.floor(t * 4);
      const u = ease(phase(t * 4));
      dots.forEach((dot, i) => {
        const [x, y] = poses[step][i];
        const [nextX, nextY] = poses[(step + 1) % 4][i];
        dot.setAttribute('cx', mix(x, nextX, u));
        dot.setAttribute('cy', mix(y, nextY, u));
        dot.setAttribute('opacity', 0.56 + 0.44 * wave(t - i / 6));
      });
    };
  }),
];
