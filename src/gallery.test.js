import assert from 'node:assert/strict';
import test from 'node:test';
import { gallery } from './gallery.js';
import { sphereLoaders } from './loaders/inline/spheres.js';

test('展廊展示 75 款不同的动效，每款都有名称与可渲染内容', () => {
  assert.equal(gallery.length, 75);
  assert.equal(new Set(gallery.map(item => item.id)).size, gallery.length);
  for (const item of gallery) {
    assert.ok(item.id && item.name.trim());
    assert.ok(item.html.trim() || item.text.trim(), item.id);
  }
  assert.deepEqual(gallery.slice(-3).map(item => item.id), ['pixel-face', 'chroma-film', 'chroma-nacre']);
});

test('排除已移除的作品，保留方阵换轨', () => {
  assert.equal(gallery[69].id, 'kinetic-torsion');
  assert.ok(!gallery.some(item => ['kinetic-selvedge', 'kinetic-vacancy', 'kinetic-elbows', 'kinetic-ruled', 'atelier-compass-field', 'geometric-066', 'kinetic-exchange', 'atelier-page-turn', 'geometric-033', 'sphere-poles', 'atelier-hex-pulse', 'sphere-bands', 'sphere-helix', 'kinetic-quill', 'geometric-123'].includes(item.id)));
});

test('球面系列循环前后点集重合，减少动态时保留静态球面', () => {
  const spheres = sphereLoaders;
  assert.equal(spheres.length, 5);
  const counts = [12, 10, 44, 9, 12];
  for (const [index, item] of spheres.entries()) {
    assert.ok(item.id.startsWith('sphere-'));
    const tracks = [];
    let cancelled = 0;
    const dots = Array.from(item.html.matchAll(/<circle /g), () => ({
      animate(frames) {
        tracks.push(frames);
        return { cancel() { cancelled++; } };
      },
    }));
    assert.equal(dots.length, counts[index]);
    const root = { querySelectorAll: () => dots };
    item.init(root, { slow: 3 })();
    assert.equal(tracks.length, 0);
    const cleanup = item.init(root, { slow: 1 });
    assert.equal(tracks.length, dots.length);
    if (item.id !== 'sphere-pulse') {
      for (const track of tracks) {
        assert.ok(track.every(frame => Object.keys(frame).length === 1 && frame.opacity > 0 && frame.opacity <= 1));
        const values = track.map(frame => frame.opacity);
        assert.ok(Math.max(...values) - Math.min(...values) >= .8, item.id);
      }
    }
    const pose = index => tracks.map(track =>
      Object.values(track.at(index)).map(value => parseFloat(value).toFixed(4)).join(',')
    ).sort();
    assert.deepEqual(pose(0), pose(-1), item.id);
    assert.notDeepEqual(pose(0), pose(5), item.id);
    cleanup();
    assert.equal(cancelled, dots.length);
  }
});

test('固定点阵造型各异，圆点等径、最近邻等距且中心对称', () => {
  const shapes = new Set();
  for (const item of sphereLoaders) {
    if (item.id === 'sphere-pulse') continue;
    const circles = item.html.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g);
    const points = Array.from(circles, match => match.slice(1).map(Number));
    for (const [i, [x, y, r]] of points.entries()) {
      assert.equal(r, 1.6);
      const distances = points.map(([a, b], j) => i === j ? Infinity : Math.hypot(x - a, y - b));
      assert.ok(Math.abs(Math.min(...distances) - 6) < 1e-6, item.id);
      assert.ok(points.some(([a, b]) => Math.hypot(x + a - 24, y + b - 24) < 1e-6), item.id);
    }
    shapes.add(points.map(([x, y]) => Math.hypot(x - 12, y - 12).toFixed(4)).sort().join(','));
  }
  assert.equal(shapes.size, 4);
});

function checkDisc(id, seconds, checkFill, checkFrame) {
  let resize, disconnected = false, frame, tick;
  const win = {
    devicePixelRatio: 1,
    ResizeObserver: class {
      constructor(callback) { resize = callback; }
      observe() {}
      disconnect() { disconnected = true; }
    },
    requestAnimationFrame(callback) { tick = callback; return 1; },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {}, removeEventListener() {}, cancelAnimationFrame() {},
  };
  let width = 24;
  const canvas = {
    ownerDocument: { defaultView: win, addEventListener() {}, removeEventListener() {} },
    style: { setProperty() {} },
    getBoundingClientRect: () => ({ width }),
    getContext: () => ({
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: image => { frame = image.data; },
    }),
  };
  const film = gallery.find(item => item.id === id);
  const cleanup = film.init({ querySelector: () => canvas }, { slow: 1 });
  for (const dpr of [1, 2]) {
    win.devicePixelRatio = dpr;
    for (width of [12, 16, 24]) {
      resize();
      const size = width * dpr;
      assert.equal(canvas.width, size);
      assert.equal(canvas.height, size);
      assert.equal(frame[3], 0);
      checkFill(frame, size);
      for (let step = 0; step < 120; step++) {
        const angle = step * Math.PI / 60;
        const x = Math.floor(size * (.5 + Math.cos(angle) * 5 / 12));
        const y = Math.floor(size * (.5 + Math.sin(angle) * 5 / 12));
        assert.ok(frame[4 * (y * size + x) + 3] >= 64, `${width}px @${dpr}x, ${step * 3}°`);
      }
    }
  }
  tick(0);
  const start = frame.slice();
  for (let i = 1; i <= seconds * 60; i++) {
    tick(i * 1000 / 60);
    if (i === seconds * 30) assert.notDeepEqual(frame, start);
    checkFrame?.(frame, canvas.width);
  }
  if (id === 'chroma-film') assert.notDeepEqual(frame, start);
  else assert.deepEqual(frame, start);
  cleanup();
  assert.ok(disconnected);
}

test('流光薄膜保留彩色填充和连续圆边，4.8 秒后不回到起点', () => {
  checkDisc('chroma-film', 4.8, (frame, size) => {
    let colorful = 0, brightest = 0;
    for (let y = size / 4; y < size * .75; y++) {
      for (let x = size / 4; x < size * .75; x++) {
        const k = 4 * (y * size + x);
        assert.equal(frame[k + 3], 255);
        const rgb = frame.subarray(k, k + 3);
        if (Math.max(...rgb) - Math.min(...rgb) > 20) colorful++;
        brightest = Math.max(brightest, rgb[0] + rgb[1] + rgb[2]);
      }
    }
    // 允许交汇处出现白色高光，同时保留大部分区域的色彩。
    assert.ok(colorful >= size * size / 4 * .8);
    assert.ok(brightest > 640);
  });
});

test('珠光浮动每帧只有一片连续高光，4.4 秒后无缝衔接', () => {
  function checkHighlight(frame, size) {
    const bright = new Set();
    for (let i = 0; i < size * size; i++) {
      if (frame[4*i + 1] * frame[4*i + 3] > 200 * 255) bright.add(i);
    }
    assert.ok(bright.size > 0);
    const stack = [bright.values().next().value];
    while (stack.length) {
      const i = stack.pop();
      if (!bright.delete(i)) continue;
      stack.push(i - size, i + size);
      if (i % size) stack.push(i - 1);
      if (i % size < size - 1) stack.push(i + 1);
    }
    assert.equal(bright.size, 0);
  }
  checkDisc('chroma-nacre', 4.4, checkHighlight, checkHighlight);
});
