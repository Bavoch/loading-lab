// 网格可分出非整数列宽；只移动展示位的布局位置，不缩放或改写动效。
export function alignPreviewPixels(grid) {
  const win = grid.ownerDocument.defaultView;
  let frame = 0;
  const align = () => {
    frame = 0;
    const dpr = win.devicePixelRatio || 1;
    const positions = [...grid.querySelectorAll('.sample')].map(sample => {
      const rect = sample.getBoundingClientRect();
      const x = rect.left - (Number(sample.dataset.alignX) || 0);
      const y = rect.top - (Number(sample.dataset.alignY) || 0);
      return { sample, x: Math.round(x * dpr) / dpr - x, y: Math.round(y * dpr) / dpr - y };
    });
    for (const { sample, x, y } of positions) {
      sample.style.left = `${x}px`;
      sample.style.top = `${y}px`;
      sample.dataset.alignX = x;
      sample.dataset.alignY = y;
    }
  };
  const schedule = () => { if (!frame) frame = win.requestAnimationFrame(align); };
  const observer = new win.ResizeObserver(schedule);
  observer.observe(grid);
  win.addEventListener('resize', schedule);
  win.addEventListener('scroll', schedule, { passive: true });
  schedule();
  return () => {
    observer.disconnect();
    win.removeEventListener('resize', schedule);
    win.removeEventListener('scroll', schedule);
    win.cancelAnimationFrame(frame);
  };
}
