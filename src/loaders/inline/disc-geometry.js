// 实心光学球体统一按 18px 光学外径（9 / 12）绘制，与同画布线框圆取得视觉平衡。
export const DISC_RADIUS = 9 / 12;
export const DISC_SCALE = 2 / DISC_RADIUS;

export function discGeometry(size, cssSize, { crisp = false } = {}) {
  const radius = DISC_RADIUS;
  const grid = Math.max(1, Math.ceil(96 / Math.max(size, 12)));
  const count = grid ** 2;
  const coverage = new Float32Array(size * size);
  const rim = new Float32Array(size * size);
  const thickness = Math.max(.028, 1.22 / Math.max(14, cssSize));
  // 圆形不变，预先积分每个像素的覆盖率和亮边权重，避免缩小时出现断边。
  for (let i = 0; i < coverage.length * count; i++) {
    const pixel = Math.floor(i / count);
    const x = pixel % size + (i % grid + .5) / grid - size / 2;
    const y = Math.floor(pixel / size) + (Math.floor(i % count / grid) + .5) / grid - size / 2;
    const d = radius - Math.hypot(x, y) * 2 / size;
    const edge = Math.exp(-((d / thickness) ** 2));
    // 玻璃薄膜在亮边外半个 CSS 像素处截断，保留抗锯齿而不向外晕染。
    if (crisp && d < -1 / cssSize) continue;
    coverage[pixel] += (crisp || d > 0 ? 1 : edge) / count;
    rim[pixel] += edge / count;
  }
  return { coverage, rim, radius: radius + (crisp ? 1 / cssSize : 0) };
}
