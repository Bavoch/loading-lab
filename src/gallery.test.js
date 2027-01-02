import assert from 'node:assert/strict';
import test from 'node:test';
import { DISC_RADIUS } from './loaders/inline/disc-geometry.js';
import { gallery } from './gallery.js';
import { inlineLoaders } from './loaders/inline/registry.js';
import { sphereLoaders } from './loaders/inline/spheres.js';

test('展廊展示 100 款不同的动效，每款都有名称与可渲染内容', () => {
  assert.equal(gallery.length, 100);
  assert.equal(new Set(gallery.map(item => item.id)).size, gallery.length);
  assert.equal(new Set(inlineLoaders.map(item => item.id)).size, inlineLoaders.length);
  for (const item of gallery) {
    assert.ok(item.id && item.name.trim());
    assert.ok(item.html.trim() || item.text.trim(), item.id);
  }
  assert.deepEqual(gallery.slice(68, 80).map(item => item.id), [
    'pixel-face', 'chroma-film', 'block-scan', 'chroma-glint', 'chroma-signal',
    'scan-diamond', 'scan-rain',
    'kinetic-pinion', 'kinetic-lattice', 'kinetic-confluence', 'kinetic-ligature', 'kinetic-whorl',
  ]);
  assert.deepEqual(gallery.slice(80, 100).map(item => item.id), [
    'kinetic-weft', 'chroma-quartz', 'kinetic-folio', 'kinetic-systole', 'kinetic-trine',
    'kinetic-mosaic', 'chroma-focus', 'kinetic-slide', 'chroma-boreal', 'kinetic-stagger',
    'kinetic-seam', 'kinetic-zonal', 'chroma-caustic', 'kinetic-monotype', 'chroma-ripple-glass',
    'kinetic-meridians', 'kinetic-ranks', 'chroma-equinox', 'chroma-lozenge', 'kinetic-stellar',
  ]);
  for (const item of gallery.slice(75)) {
    assert.equal(item.kind, 'inline');
    assert.match(item.text, /^(?:\p{Script=Han}{2,6}|[A-Za-z]+(?: [A-Za-z]+)*)$/u, item.id);
    assert.match(item.html, /^<(svg|canvas) class="ld\b/, item.id);
    assert.equal(item.nativeGeometry, true);
  }
});

test('扫描系列共用完整的 4×4 正方形网格', () => {
  const scans = gallery.filter(item => item.html.includes('ld-pixel-scan'));
  assert.equal(scans.length, 3);
  const axis = [1, 7, 13, 19];
  for (const { id, html } of scans) {
    const cells = [...html.matchAll(/<rect x="(\d+)" y="(\d+)" width="4" height="4"/g)];
    assert.deepEqual(cells.map(([, x, y]) => [+x, +y]), axis.flatMap(y => axis.map(x => [x, y])), id);
  }
});

test('排除已移除的作品，保留方阵换轨', () => {
  assert.equal(gallery[66].id, 'kinetic-torsion');
  assert.ok(!gallery.some(item => ['geometric-130', 'kinetic-selvedge', 'kinetic-vacancy', 'kinetic-elbows', 'kinetic-ruled', 'atelier-compass-field', 'geometric-066', 'kinetic-exchange', 'atelier-page-turn', 'geometric-033', 'sphere-poles', 'atelier-hex-pulse', 'sphere-bands', 'sphere-helix', 'kinetic-quill', 'geometric-123', 'sphere-pulse', 'opal', 'scan-weave', 'scan-hourglass', 'chroma-ember', 'glyph-cloud', 'chroma-tide', 'geometric-034', 'geometric-073', 'chroma-capsule'].includes(item.id)));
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
    for (const track of tracks) {
      assert.ok(track.every(frame => Object.keys(frame).length === 1 && frame.opacity > 0 && frame.opacity <= 1));
      if (!['sphere-pulse', 'sphere-atlas'].includes(item.id)) {
        const values = track.map(frame => frame.opacity);
        assert.ok(Math.max(...values) - Math.min(...values) >= .8, item.id);
      }
      if (item.id === 'sphere-atlas') {
        const values = track.map(frame => frame.opacity);
        assert.ok(Math.max(...values) - Math.min(...values) >= .6, item.id);
      }
    }
    if (item.id === 'sphere-pulse') {
      const values = tracks.flatMap(track => track.map(frame => frame.opacity));
      assert.ok(Math.max(...values) - Math.min(...values) >= .8, item.id);
    }
    if (item.id === 'sphere-atlas') {
      const bright = Array.from({ length: 49 }, (_, frame) =>
        tracks.filter(track => track[frame].opacity > .5).length);
      assert.ok(Math.min(...bright) >= 5, item.id);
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
      assert.equal(r, 1.75);
      const distances = points.map(([a, b], j) => i === j ? Infinity : Math.hypot(x - a, y - b));
      assert.ok(Math.abs(Math.min(...distances) - 5.2) < 1e-6, item.id);
      assert.ok(points.some(([a, b]) => Math.hypot(x + a - 24, y + b - 24) < 1e-6), item.id);
    }
    shapes.add(points.map(([x, y]) => Math.hypot(x - 12, y - 12).toFixed(4)).sort().join(','));
  }
  assert.equal(shapes.size, 4);
});

function checkDisc(id, seconds, checkFill, checkFrame, cycleWidth) {
  let resize, disconnected = false, frame, tick;
  const win = {
    devicePixelRatio: 1,
    getComputedStyle: () => ({ color: 'rgb(174, 179, 184)' }),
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
      canvas,
      fillRect() {},
      getImageData: () => ({ data: [174, 179, 184, 255] }),
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: image => { frame = image.data; },
    }),
  };
  const film = gallery.find(item => item.id === id) ?? inlineLoaders.find(item => item.id === id);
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
        const x = Math.floor(size * (.5 + Math.cos(angle) * DISC_RADIUS / 2));
        const y = Math.floor(size * (.5 + Math.sin(angle) * DISC_RADIUS / 2));
        assert.ok(frame[4 * (y * size + x) + 3] >= 64, `${width}px @${dpr}x, ${step * 3}°`);
      }
    }
  }
  if (cycleWidth) {
    win.devicePixelRatio = 1;
    width = cycleWidth;
    resize();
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

test('流光薄膜保持圆形玻璃轮廓、窄彩光和沿边移动的反射', () => {
  const top = [], bottom = [];
  checkDisc('chroma-film', 4.8, (frame, size) => {
    const alpha = (x, y) => frame[4 * (y * size + x) + 3];
    const mid = size / 2;
    let width = 0, height = 0;
    for (let i = 0; i < size; i++) {
      width += alpha(i, mid) / 255;
      height += alpha(mid, i) / 255;
    }
    assert.equal(width, height);
    assert.ok(width >= (DISC_RADIUS - .02)*size && width <= (DISC_RADIUS + .12)*size);
    let cool = false, warm = false, mint = false, violet = false;
    for (let y = Math.ceil(.38*size); y < .62*size; y++) {
      for (let x = size / 4; x < size * .75; x++) {
        const k = 4 * (y * size + x);
        assert.equal(frame[k + 3], 255);
        if (frame[k+2] - frame[k] > 50) cool = true;
        if (frame[k] - frame[k+2] > 20) warm = true;
        if (frame[k+1] > Math.max(frame[k], frame[k+2]) + 12) mint = true;
        if (Math.min(frame[k], frame[k+2]) > frame[k+1] + 20) violet = true;
      }
    }
    assert.ok(cool && warm, size + 'px 中央应保留蓝色和暖色折射');
    if (size >= 24) assert.ok(mint && violet, size + 'px 应能分辨青绿和粉紫折射');
  }, (frame, size) => {
    const green = y => frame[4 * (y * size + size / 2) + 1];
    top.push(green(size / 12));
    bottom.push(green(size - size / 12 - 1));
    let brightRows = 0;
    for (let y = size / 4 + 1; y < size * .75 - 1; y++) {
      if (green(y) > 128) brightRows++;
    }
    assert.ok(brightRows > 0 && brightRows <= 2);
    // 24px 下，圆边之间每一列都应在中线附近接到光带。
    for (let x = 2; x < size - 2; x++) {
      let peak = 0;
      for (let y = size / 2 - 1; y <= size / 2 + 1; y++) {
        peak = Math.max(peak, frame[4 * (y * size + x) + 2]);
      }
      assert.ok(peak >= 80, `第 ${x} 列光带中断，蓝通道峰值 ${peak}`);
    }
  }, 24);
  // 下缘常驻银色反射，分别比较两侧高光的动态范围与峰值时刻。
  for (const samples of [top, bottom]) {
    assert.ok(Math.max(...samples) - Math.min(...samples) > 80);
  }
  assert.ok(bottom[top.indexOf(Math.max(...top))] < Math.max(...bottom) - 40);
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

test('浮光在小尺寸保留反射，冷暖交替后无缝回到初始帧', () => {
  let cold = false, warm = false;
  checkDisc('chroma-glint', 4.8, frame => {
    assert.ok(frame.some((value, i) => i % 4 === 0 && value > 200));
  }, frame => {
    let peak = 0;
    for (let i = 0; i < frame.length; i += 4) {
      if (frame[i+3] < 128) continue;
      const contrast = frame[i] - frame[i+2];
      cold ||= contrast < -80;
      warm ||= contrast > 60;
      peak = Math.max(peak, frame[i], frame[i+2]);
    }
    assert.ok(peak > 100);
  });
  assert.ok(cold && warm);
});

test('欧泊流光在小尺寸保留冷暖色散与白色反光，2.4 秒后无缝衔接', () => {
  function checkOpal(frame, size) {
    let cool = 0, warm = 0, pearl = 0, shadow = 0;
    for (let k = 0; k < frame.length; k += 4) {
      if (frame[k + 3] < 240) continue;
      const r = frame[k], g = frame[k + 1], b = frame[k + 2];
      if (b - r > 35) cool++;
      if (r - b > 25) warm++;
      if (Math.min(r, g, b) > 225) pearl++;
      if ((r + 2*g + b) / 4 < 115) shadow++;
    }
    assert.ok(shadow >= size * size * .03, `${size}px 晶体缺少暗面：${shadow}`);
    assert.ok(Math.min(cool, warm, pearl) >= size * size * .01, `${size}px 冷色 ${cool} 暖色 ${warm} 高光 ${pearl}`);
  }
  for (const width of [12, 16, 24]) checkDisc('opal', 2.4, checkOpal, checkOpal, width);
});

test('流光透镜保留蓝金色散，亮面从右往左穿过球心并无缝循环', () => {
  for (const width of [12, 14, 16, 24]) {
    const positions = [];
    function checkLens(frame, size) {
      let cool = 0, warm = 0, dark = 0;
      let peak = 0, position = 0;
      for (let k = 0; k < frame.length; k += 4) {
        if (frame[k+3] < 100) continue;
        const r = frame[k], g = frame[k+1], b = frame[k+2];
        if (b - r > 70) cool++;
        if (r - b > 45) warm++;
        if (g < 45) dark++;
        const y = Math.floor(k/4 / size);
        const x = ((k/4) % size + .5)/size;
        if (y === Math.floor(size/2) && x > .2 && x < .8 && g > peak) {
          peak = g;
          position = x;
        }
      }
      assert.ok(cool > 0 && warm > 0 && dark > size*size*.05, `${size}px 镜面层次不足`);
      return position;
    }
    checkDisc('chroma-ember', 2.4, checkLens, (frame, size) => {
      positions.push(checkLens(frame, size));
    }, width);
    assert.ok(positions[84] > .5 && positions[120] < .5);
  }
});

test('潮汐中心连续透亮，局部折光变化时整体亮度稳定', () => {
  for (const width of [12, 16, 24]) {
    const regions = [[], [], [], []];
    const centers = [], averages = [];
    function measure(frame, size) {
      let total = 0, center = 0, count = 0;
      for (let i = 0; i < size*size; i++) {
        const x = (i % size + .5)/size - .5;
        const y = (Math.floor(i/size) + .5)/size - .5;
        const green = frame[4*i+1];
        total += green;
        if (Math.hypot(x, y) >= .08) continue;
        assert.equal(frame[4*i+3], 255);
        assert.ok(green > 75);
        center += green;
        count++;
      }
      return [center/count, total/(size*size)];
    }
    checkDisc('chroma-tide', 2.4, measure, (frame, size) => {
      const [center, average] = measure(frame, size);
      // 折面穿过球体各处，避免纹理只在中心横带变化。
      for (const [i, region] of regions.entries()) {
        const x = Math.floor(size*(i%2 ? .7 : .3));
        const y = Math.floor(size*(i<2 ? .7 : .3));
        region.push(frame[4*(y*size+x)+1]);
      }
      centers.push(center);
      averages.push(average);
    }, width);
    for (const region of regions) {
      assert.ok(Math.max(...region) - Math.min(...region) > 55);
    }
    assert.ok(Math.max(...centers) - Math.min(...centers) > 60);
    assert.ok(Math.max(...averages) - Math.min(...averages) < 10);
  }
});
