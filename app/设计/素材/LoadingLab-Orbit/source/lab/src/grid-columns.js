// 依据可用区域比例选择列数，让每个格子尽量接近正方形。
export function pickColumns(width, height, count, gap = 1) {
  if (!(width > 0) || !(height > 0) || count < 1) return 15;
  let best = { cols: 1, rows: count, score: Infinity };
  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const cellW = (width - gap * (cols - 1)) / cols;
    const cellH = (height - gap * (rows - 1)) / rows;
    if (cellW <= 0 || cellH <= 0) continue;
    const ratio = cellW / cellH;
    const score = Math.max(ratio, 1 / ratio);
    // 偏差相近时优先格子更大的方案，保持展示尺寸。
    if (score < best.score - 1e-3) best = { cols, rows, score };
  }
  return best.cols;
}

// 随容器尺寸更新列数，并补齐末行空位，避免露出网格底色。
export function fitGridColumns(grid, count) {
  const win = grid.ownerDocument.defaultView;
  let frame = 0;
  const apply = () => {
    frame = 0;
    const { width, height } = grid.getBoundingClientRect();
    const cols = pickColumns(width, height, count);
    grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    const rows = Math.ceil(count / cols);
    const blankCount = cols * rows - count;
    const blanks = [...grid.querySelectorAll(':scope > .card-blank')];
    while (blanks.length > blankCount) blanks.pop().remove();
    while (blanks.length < blankCount) {
      const blank = grid.ownerDocument.createElement('div');
      blank.className = 'card card-blank';
      blank.setAttribute('aria-hidden', 'true');
      grid.appendChild(blank);
      blanks.push(blank);
    }
  };
  const schedule = () => { if (!frame) frame = win.requestAnimationFrame(apply); };
  const observer = new win.ResizeObserver(schedule);
  observer.observe(grid);
  win.addEventListener('resize', schedule);
  schedule();
  return () => {
    observer.disconnect();
    win.removeEventListener('resize', schedule);
    win.cancelAnimationFrame(frame);
  };
}
