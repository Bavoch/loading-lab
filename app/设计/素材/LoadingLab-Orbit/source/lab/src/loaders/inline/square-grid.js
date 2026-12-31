// 24 × 24 原生画框。静态 SVG、逐帧 SVG 和居中坐标系共用同一组格位。
const side = 4;
function grid(count, pitch) {
  const start = (24 - (count - 1) * pitch - side) / 2;
  return Array.from({ length: count * count }, (_, i) => ({
    x: start + i % count * pitch,
    y: start + Math.floor(i / count) * pitch,
    width: side, height: side,
  }));
}

export const nine = grid(3, 7);
export const sixteen = grid(4, 6);
export const perimeter = [0, 1, 2, 5, 8, 7, 6, 3];
export const centered = ({ x, y, ...size }) => ({ x: x - 12, y: y - 12, ...size });

export function squareGrid(cells, className, attrs, root = '') {
  const body = cells.map(({ x, y, width, height }, i) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" ${attrs(i)}/>`
  ).join('');
  return `<svg class="ld ${className}" ${root}viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${body}</svg>`;
}
