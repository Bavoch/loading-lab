import { study, tau, phase, sin, cos, wave, ease, repeat, mix, sweep } from './study-core.js';

export const folds = [
  // 由上一层前缘的高度反推缺口，层间留白能透出任意底色。
  study('folio', '叠页', '建立索引', 1.6, (_, node) => {
    const sheets = repeat(4, () => node('path'));
    return (t) => {
      const p = mix(t, ease(t), 0.51);
      sheets.forEach((sheet, i) => {
        const u = i + p;
        const enter = Math.min(1, u);
        const exit = Math.max(0, u - 3);
        const leave = sweep(exit / 0.65);
        const y = -1.1 + 5.4 * (u - 1 - exit) - 3.9 * (1 - enter);
        const scale = enter * (1 - 0.35 * leave);
        const w = 9 * scale,
          h = 3.7 * scale;
        const cut = Math.min(1, Math.max(0, u - 1));
        const depth = Math.max(0, 7.4 * enter - 3.9 * cut - 5.4 * exit);
        const shoulder = w - (depth * 9) / 7.4;
        const back = y - h - depth / 2;
        sheet.setAttribute(
          'd',
          `M0 ${y}L${w} ${y - h} ${shoulder} ${back} 0 ${y - depth} ${-shoulder} ${back} ${-w} ${y - h}Z`,
        );
        sheet.setAttribute('opacity', (1 - 0.3 * Math.max(0, u - 1)) * enter * (1 - leave));
      });
    };
  }),

  // 两侧共用一条波形，留白宽度恒定，外弧固定在 18px 光学圆周上。
  study('seam', '流隙', '融合内容', 2.4, (_, node) => {
    const halves = repeat(2, () => node('path'));
    return (t) => {
      const a = tau * t;
      const upper = 6.8 * sin(a);
      const lower = 6.8 * sin(a - 2.2);
      halves.forEach((half, i) => {
        const x = i ? 1.4 : -1.4;
        half.setAttribute('d',
          `M${x} -8.8C${x + upper} -4.4 ${x + lower} 4.4 ${x} 8.8A8.95 8.95 0 0 ${1 - i} ${x} -8.8Z`,
        );
        half.setAttribute('opacity', 0.77 + (i ? 1 : -1) * 0.21 * sin(a - 1.1));
      });
    };
  }),

  // 曲率随纬度递减，两端固定在 18px 光学球面边缘。中间的弧线向上滚动时不越过相邻纬带。
  study('zonal', '层流', '生成模型', 2.4, (_, node) => {
    const count = 5,
      r = 9;
    const strips = repeat(count + 1, () => node('path'));
    const point = (v) => {
      const a = Math.PI * (Math.max(0, Math.min(1, v)) - 0.5);
      return [r * cos(a), r * sin(a)];
    };
    return (t) => {
      const scroll = phase(3 * t);
      const bend = (0.5 * sin(tau * t)) / r;
      strips.forEach((band, i) => {
        const center = (i - scroll + 0.5) / count;
        const [x, y] = point(center - 0.29 / count);
        const [a, b] = point(center + 0.29 / count);
        const arc = `A${r} ${r} 0 0 1`;
        band.setAttribute(
          'd',
          b <= y
            ? ''
            : `M${-x} ${y}Q0 ${y + bend * x * x} ${x} ${y}${arc} ${a} ${b}Q0 ${b + bend * a * a} ${-a} ${b}${arc} ${-x} ${y}Z`,
        );
        band.setAttribute('opacity', 0.35 + 0.65 * wave(center + 0.09));
      });
    };
  }),
];
