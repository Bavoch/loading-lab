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
        const y = -1.3 + 6.1 * (u - 1 - exit) - 4.4 * (1 - enter);
        const scale = enter * (1 - 0.35 * leave);
        const w = 10.2 * scale,
          h = 4.2 * scale;
        const cut = Math.min(1, Math.max(0, u - 1));
        const depth = Math.max(0, 8.4 * enter - 4.4 * cut - 6.1 * exit);
        const shoulder = w - (depth * 10.2) / 8.4;
        const back = y - h - depth / 2;
        sheet.setAttribute(
          'd',
          `M0 ${y}L${w} ${y - h} ${shoulder} ${back} 0 ${y - depth} ${-shoulder} ${back} ${-w} ${y - h}Z`,
        );
        sheet.setAttribute('opacity', (1 - 0.3 * Math.max(0, u - 1)) * enter * (1 - leave));
      });
    };
  }),

  // 每组像素共用一条路径，合拢成方块时不会在接缝处露出底色。
  study('gather', '归格', '汇总线索', 2.4, (_, node) => {
    const blocks = repeat(4, (i) => {
      const col = i % 2,
        row = Math.floor(i / 2);
      const transform = `translate(${12 * col - 6} ${12 * row - 6})`;
      return { mark: node('path', { transform }), diagonal: col + row };
    });
    // 横纵间距相差四分之一周期，合拢时先形成横条，展开时先形成竖条。
    const halfGap = (p) => 1 - sweep(p / 0.16) + sweep((p - 0.5) / 0.16);
    return (t) => {
      for (const { mark, diagonal } of blocks) {
        const p = phase(t - diagonal * 0.045);
        const dx = halfGap(p),
          dy = halfGap(phase(p - 0.25));
        const x = -4 - dx,
          y = -4 - dy;
        mark.setAttribute(
          'd',
          `M${x} ${y}h4v4h-4ZM${dx} ${y}h4v4h-4ZM${x} ${dy}h4v4h-4ZM${dx} ${dy}h4v4h-4Z`,
        );
        mark.setAttribute('opacity', 0.42 + 0.56 * wave(t + 0.17 - diagonal * 0.14));
      }
    };
  }),

  // 曲率随纬度递减，两端固定在球面边缘。中间的弧线向上滚动时不越过相邻纬带。
  study('zonal', '层流', '生成模型', 2.4, (_, node) => {
    const count = 5,
      r = 10.6;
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
