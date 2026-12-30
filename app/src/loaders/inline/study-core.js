// 以画布中心为原点。每个构造只创建一次节点，之后只更新随相位改变的几何量。
export const tau = Math.PI * 2;
export const { sin, cos } = Math;
export const wave = (t) => 0.5 - 0.5 * cos(tau * t);
export const ease = (t) => t - sin(tau * t) / tau;
export const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export const polar = (r, a) => [r * cos(a), r * sin(a)];

export function study(id, name, text, period, build) {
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
      const path = (attrs) =>
        node('path', {
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 2,
          'stroke-linejoin': 'round',
          'stroke-linecap': 'round',
          ...attrs,
        });
      const draw = build(path, node);
      updates.push((seconds) => draw((seconds / period) % 1));
    },
  ];
}

export const mix = (a, b, u) => a + (b - a) * u;
export const phase = (t) => t - Math.floor(t);
export const sweep = (t) => ease(Math.min(1, Math.max(0, t)));

// 圆头笔画用中心和半长定位，缩到零时自然过渡为同直径的点。
export function dash(mark, x, y, half, angle = 0) {
  const [dx, dy] = polar(half, angle);
  mark.setAttribute('d', `M${x - dx} ${y - dy}L${x + dx} ${y + dy}`);
}
