export function normalizePreviewStrokes(root) {
  const svgs = [...root.querySelectorAll('.loader-preview svg')].map(svg => {
    const { width, height } = svg.viewBox.baseVal;
    const style = getComputedStyle(svg);
    const scale = Math.min(parseFloat(style.width) / width, parseFloat(style.height) / height);
    return { svg, scale };
  });
  const dashed = [...root.querySelectorAll('.loader-preview svg :is(path,rect,circle,ellipse,line,polyline,polygon)')]
    .filter(shape => getComputedStyle(shape).strokeDasharray !== 'none');

  // 先读后写；只在挂载时校准，不增加逐帧测量或监听器。
  for (const { svg, scale } of svgs) {
    if (Number.isFinite(scale) && scale > 0) svg.style.setProperty('--preview-svg-scale', scale);
  }
  for (const shape of dashed) shape.setAttribute('data-preview-dashed', '');
}
