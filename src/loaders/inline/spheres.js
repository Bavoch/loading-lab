const { sin, cos, PI } = Math;
const tau = 2 * PI;

// 纬度、经度以弧度计。先倾斜球轴再正投影，背面的点随深度退隐。
function project(latitude, longitude, tilt, radius = 9.8) {
  const y = sin(latitude);
  const x = cos(latitude) * sin(longitude);
  const z = cos(latitude) * cos(longitude);
  const depth = y * sin(tilt) + z * cos(tilt);
  const front = Math.max(0, depth);
  return {
    x: 12 + radius * x,
    y: 12 + radius * (y * cos(tilt) - z * sin(tilt)),
    r: .78 + .74 * front,
    opacity: Math.min(1, Math.max(.09, .57 + depth * 1.28)),
  };
}

function latitudes(counts, motion) {
  return counts.flatMap((count, row) => {
    const lat = PI * ((row + .5) / counts.length - .5);
    return Array.from({ length: count }, (_, i) => {
      const lon = tau * (i + .25 * (row % 2)) / count;
      return motion(lat, lon, row);
    });
  });
}

function sphere(id, name, text, angle, duration, paths) {
  const dots = paths.map(path => {
    const { x, y, r, opacity } = path.base ?? path(.25);
    return `<circle cx="${x}" cy="${y}" r="${r}" opacity="${opacity}"/>`;
  });
  return {
    id: `sphere-${id}`, name, text, nativeGeometry: true,
    html: `<svg class="ld ld-sphere" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g transform="rotate(${angle} 12 12)">${dots.join('')}</g></svg>`,
    init(root, { slow }) {
      if (slow > 1) return () => {};
      const animations = Array.from(root.querySelectorAll('.ld-sphere circle'), (dot, i) => {
        // 等距采样三维轨迹，帧间插值交给浏览器。整圈或对称换位后点集重合。
        const frames = Array.from({ length: 49 }, (_, step) => {
          const path = paths[i];
          if (path.base) return { opacity: path.opacity(step / 48) };
          const { x, y, r, opacity } = path(step / 48);
          return { cx: `${x}px`, cy: `${y}px`, r: `${r}px`, opacity };
        });
        return dot.animate(frames, { duration: duration * slow, iterations: Infinity });
      });
      return () => animations.forEach(animation => animation.cancel());
    },
  };
}

function wave(phase) {
  // 缩短中间灰度的过渡，给亮部和暗部留出稳定的停留时间。
  const u = Math.min(1, Math.max(0, (cos(phase) + .55) / 1.3));
  return u * u * (3 - 2 * u);
}

function comet(progress, peak, lead, trail) {
  let dt = progress - peak;
  dt -= Math.round(dt);
  const d = dt < 0 ? -dt / lead : dt / trail;
  if (d >= 1) return 0;
  const u = 1 - d;
  return u * u * (3 - 2 * u);
}

// 坐标以最近邻点距为单位。错列时按等边三角形的高计算行距。
function rows(counts, pitch = 1) {
  return counts.flatMap((count, row) =>
    Array.from({ length: count }, (_, column) => [
      column - (count - 1) / 2,
      (row - (counts.length - 1) / 2) * pitch,
    ]));
}

const diamond = rows([3, 3, 3]).map(([x, y]) =>
  [(x - y) * Math.SQRT1_2, (x + y) * Math.SQRT1_2]);

// 两层六边形错开半格，让每个花尖与相邻的两个内点组成等边三角形。
const petals = Array.from({ length: 12 }, (_, i) => {
  const angle = i * PI / 6;
  const radius = i % 2 ? Math.sqrt(3) : 1;
  return [radius * cos(angle), radius * sin(angle)];
});

function dotField(points, intensity) {
  return points.map(([x, y]) => {
    const opacity = t => .18 + .82 * intensity(x, y, tau * t);
    return {
      base: { x: 12 + 5.2 * x, y: 12 + 5.2 * y, r: 1.75, opacity: .48 + .52 * intensity(x, y, PI / 2) },
      opacity,
    };
  });
}

export const sphereLoaders = [
  sphere('atlas', '经纬穿梭', '检索资料', 0, 1800,
    dotField(rows([2, 4, 4, 2]), (x, y, phase) => {
      // 横纵两条双车道交替错向穿过，在中心 2×2 交汇。
      const t = phase / tau;
      const h = Math.abs(y) === .5 ? comet(t, .25 + (y < 0 ? x : -x) * .06, .34, .44) : 0;
      const v = Math.abs(x) === .5 ? comet(t, .75 + (x > 0 ? y : -y) * .06, .34, .44) : 0;
      return Math.max(h, v);
    })),

  sphere('bands', '浮游水母', '并行推理', 0, 1500,
    dotField(rows([3, 4, 3], Math.sqrt(3) / 2), (x, y, phase) => wave(phase - 2.4 * y - .32 * x * x))),

  sphere('pulse', '球面涟漪', '提取特征', -32, 1500,
    latitudes([4, 8, 10, 10, 8, 4], (lat, lon, row) => {
      const dot = project(lat, lon, -.42);
      // 相邻两行同步，并把三组相位差压到很小，让圆点近乎同时亮起。
      const band = Math.floor(row / 2);
      const crest = t => .5 + .5 * cos(tau * (t - band / 12));
      const light = t => Math.min(1, dot.opacity * (.28 + 1.45 * crest(t)));
      return { base: { x: dot.x, y: dot.y, r: dot.r, opacity: light(0) }, opacity: light };
    })),

  sphere('helix', '细胞共鸣', '串联线索', 0, 2000,
    dotField(diamond, (x, y, phase) => {
      // 两端向中心汇聚，随后沿另一条轴释放。
      if (x === 0 && y === 0) return wave(2 * phase);
      if (x === 0) return wave(phase + PI / 2);
      if (y === 0) return wave(phase - PI / 2);
      return wave(2 * phase + PI);
    })),

  sphere('poles', '旋芽微光', '聚合结果', 0, 1500,
    dotField(petals, (x, y, phase) =>
      wave(phase - 2 * Math.atan2(y, x) - .4 * Math.hypot(x, y)))),
];
