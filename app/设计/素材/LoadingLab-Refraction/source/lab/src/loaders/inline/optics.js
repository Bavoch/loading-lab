import { discGeometry } from './disc-geometry.js';

const { abs, cos, exp, max, min, sin, sqrt } = Math;
const tau = 2 * Math.PI;
const bell = (x) => exp(-x * x);

// 非圆形材质在重设尺寸时按像素覆盖率做抗锯齿，运行时只改变内部反射。
function cutGeometry(size, distance) {
  const coverage = new Float32Array(size * size);
  const rim = new Float32Array(size * size);
  const grid = Math.ceil(96 / size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      for (let j = 0; j < grid * grid; j++) {
        const u = (x + ((j % grid) + 0.5) / grid) / size - 0.5;
        const v = (y + (Math.floor(j / grid) + 0.5) / grid) / size - 0.5;
        const d = distance(u * 2.4, v * 2.4);
        if (d < 0) continue;
        coverage[i] += 1 / (grid * grid);
        rim[i] += bell(d / 0.085) / (grid * grid);
      }
    }
  }
  return { coverage, rim };
}

// 缓存表面坐标和法线；只有宿主文字色改变时才重新取色。
function material(period, prepare, illuminate, distance) {
  return (ctx, size, cssSize = size) => {
    const image = ctx.createImageData(size, size);
    const data = image.data;
    const { coverage, rim } = distance
      ? cutGeometry(size, distance)
      : discGeometry(size, cssSize, { crisp: true });
    const surface = [];
    for (let i = 0; i < coverage.length; i++) {
      if (!coverage[i]) continue;
      const x = (((i % size) + 0.5) / size - 0.5) * 2.4;
      const y = ((Math.floor(i / size) + 0.5) / size - 0.5) * 2.4;
      const k = i * 4;
      data[k + 3] = 255 * coverage[i];
      surface.push({ k, edge: rim[i] / coverage[i], ...prepare(x, y) });
    }
    const style = ctx.canvas.ownerDocument.defaultView.getComputedStyle(ctx.canvas);
    let color, ink;
    return (time) => {
      if (color !== style.color) {
        color = style.color;
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        ink = ctx.getImageData(0, 0, 1, 1).data;
      }
      illuminate(surface, data, ink, (tau * (time % period)) / period, cssSize);
      ctx.putImageData(image, 0, 0);
    };
  };
}

// 晶棱：六面共顶，光源偏转时相邻切面接力反射，切面的坐标始终固定。
function hexDepth(x, y) {
  return 0.93 - max(abs(x), 0.5 * abs(x) + 0.5 * sqrt(3) * abs(y));
}

export const quartzRenderer = material(
  2.4,
  (x, y) => {
    const a = (Math.round((Math.atan2(y, x) * 6) / tau) * tau) / 6;
    const u = x * cos(a) + y * sin(a);
    const v = y * cos(a) - x * sin(a);
    const normal = a + 0.65 * v;
    return { nx: cos(normal), ny: sin(normal), u, v };
  },
  (surface, data, ink, t) => {
    const a = t - 0.16 * sin(2 * t);
    const dx = cos(a),
      dy = sin(a);
    for (const { k, nx, ny, u, v, edge } of surface) {
      const facing = nx * dx + ny * dy;
      const tangent = ny * dx - nx * dy;
      const specular = exp(5 * (facing - 1)) * (0.24 + 0.78 * u);
      const bevel = edge * (0.18 + 0.68 * facing * facing);
      const silver = 0.18 + 0.16 * facing + 0.28 * (1 - u) + 0.19 * v;
      const refraction = specular * tangent;
      data[k] = ink[0] * silver + 255 * (bevel * 0.7 + specular * 0.76 + refraction * 0.85);
      data[k + 1] = ink[1] * silver + 255 * (bevel * 0.79 + specular * 0.8);
      data[k + 2] =
        ink[2] * silver + 255 * (bevel * 0.96 + specular * 0.95 - refraction * 0.98 + 0.14 * (1 - u));
    }
  },
  hexDepth,
);

function sphere(x, y) {
  return { x, y, z: sqrt(max(0, 1 - x * x - y * y)) };
}

// 极幕：玻璃内部起伏的折痕穿过球心，前后两面有不同的曲率和衰减。
export const borealRenderer = material(
  4.8,
  (x, y) => {
    const { z } = sphere(x, y);
    return { x, y, z, u: 2.85 * x + 0.82 * y + 0.55 * z };
  },
  (surface, data, ink, t, cssSize) => {
    const drift = t + 0.22 * sin(t);
    const tilt = 0.22 * cos(2 * t);
    const width = max(0.13, 2 / cssSize);
    for (const { k, x, y, z, u, edge } of surface) {
      const phase = u + drift;
      const fold = 0.32 * sin(phase) + 0.14 * sin(2 * phase - t) + tilt * x;
      const d = y + 0.26 * x - fold * z;
      const near = bell(d / width);
      const veil = bell((d + 0.26) / 0.48) * (0.5 + 0.5 * cos(phase - 0.85));
      const back = bell((d - 0.18 - 0.21 * z) / 0.36) * (0.52 - 0.46 * cos(phase + 0.85));
      const glass = 0.07 + 0.12 * z + edge * (0.22 + 0.3 * veil + 0.42 * back);
      data[k] = ink[0] * glass + 255 * (near * 0.49 + veil * 0.16 + back * 0.46);
      data[k + 1] = ink[1] * glass + 255 * (near * 0.59 + veil * 0.6 + back * 0.22);
      data[k + 2] = ink[2] * glass + 255 * (near * 0.58 + veil * 0.61 + back * 0.77);
    }
  },
);

// 聚光透镜：两道不同速度的波沿斜向光带推进，焦点随波收束、舒展。
export const causticRenderer = material(
  3.2,
  (x, y) => {
    const bend = 0.52 + 0.48 * sqrt(max(0, 1 - 0.8 * (x * x + y * y)));
    return { x: x * bend, y: y * bend };
  },
  (surface, data, ink, t, cssSize) => {
    const flow = 2 * t + 0.32 * sin(t);
    const width = max(0.084, 1.25 / cssSize);
    for (const { k, x, y, edge } of surface) {
      const u = 0.6 * x + 0.8 * y;
      const v = 0.8 * x - 0.6 * y;
      const wave = 3.8 * v - flow;
      const crest = 0.26 * sin(wave) + 0.12 * sin(2.6 * v - t + 0.8);
      const pulse = 0.5 + 0.5 * cos(wave - 0.7);
      const d = (u - crest) / (width * (1.25 - 0.42 * pulse));
      const focus = bell(v * 1.15) * (0.55 + 0.65 * pulse);
      const white = focus * (bell(d) * 0.76 + 0.44 * bell(d * 0.28));
      const amber = focus * bell((d - 1.2) * 0.69);
      const blue = focus * bell((d + 1.3) * 0.78);
      const glass = 0.085 + 0.19 * focus + edge * (0.22 + 0.63 * bell(d * 0.24));
      data[k] = ink[0] * glass + 255 * (white + 0.81 * amber);
      data[k + 1] = ink[1] * glass + 255 * (white + 0.41 * amber + 0.21 * blue);
      data[k + 2] = ink[2] * glass + 255 * (white + 0.75 * blue);
    }
  },
  (x, y) => 0.89 - (x ** 4 + y ** 4) ** 0.25,
);

// 明暗线：沿球面法线计算入射角，背光时保留对侧反射，避免暗相消失。
export const equinoxRenderer = material(4.8, sphere, (surface, data, ink, t, cssSize) => {
  const azimuth = t + 0.21 * sin(2 * t);
  const dz = 0.56 * sin(t - 0.7);
  const radius = sqrt(1 - dz * dz);
  const dx = radius * cos(azimuth),
    dy = radius * sin(azimuth);
  const width = max(0.095, 1.6 / cssSize);
  for (const { k, x, y, z, edge } of surface) {
    const incidence = dx * x + dy * y + dz * z;
    const lit = sqrt(max(0, incidence)) * (0.86 - 0.39 * dz);
    const horizon = bell(incidence / width);
    const shine = horizon * (0.5 + 0.46 * z);
    const reflected = (1 - z) ** 3 * (0.5 - 0.5 * incidence);
    const base = 0.052 + 0.11 * z + edge * (0.35 + 0.47 * incidence * incidence);
    data[k] = ink[0] * base + 255 * (shine + 0.79 * lit + 0.14 * reflected);
    data[k + 1] = ink[1] * base + 255 * (shine * 0.88 + 0.54 * lit + 0.32 * reflected);
    data[k + 2] = ink[2] * base + 255 * (shine * 0.71 + 0.39 * lit + 0.83 * reflected);
  }
});

// 光瞳：固定外层玻璃，改变内孔的开度和倾角。前后两面分别折出冷暖两段弧光。
export const focusRenderer = material(3.2, sphere, (surface, data, ink, t, cssSize) => {
  const phase = t - 0.16 * sin(2 * t);
  const sweep = sin(phase), depth = cos(phase);
  const tilt = -0.42 + 0.28 * sweep;
  const dx = cos(tilt), dy = sin(tilt);
  const cx = 0.14 * sweep, cy = -0.10 * depth;
  const lx = cos(phase - 1.18), ly = sin(phase - 1.18);

  // 小字保留瞳孔的负空间，压低次级反光，避免主光弧在相邻像素之间跳动。
  const detail = min(1, max(0, (cssSize - 14) / 22));
  const radius = 0.56 + 0.09 * depth;
  const compression = 1.26 + 0.08 * detail - (0.14 + 0.13 * detail) * depth;
  const width = max(0.04, 1.70 / cssSize);
  for (const { k, x, y, z, edge } of surface) {
    const u = x * dx + y * dy;
    const v = y * dx - x * dy;
    const a = u - cx * z;
    const b = (v - cy * z) * compression;
    const r = sqrt(a * a + b * b);
    const d = r - radius;
    const side = (a * lx + b * ly) / max(r, 0.12);
    const front = (0.5 + 0.5 * side) ** 3;
    const rear = (0.5 - 0.5 * side) ** 5;
    const light = 0.5 + 0.5 * (u * lx + v * ly);
    const rim = edge * (0.18 + 0.52 * (1 - light) ** 3 + 0.59 * light ** 4);
    const glass = 0.032 + 0.12 * (1 - z) ** 2 + rim;
    const line = bell(d / (width * (1 + 0.35 * front)));
    const glint = 0.27 * detail * bell((d - 0.16 + 0.10 * side) / 0.03) * front;
    const shine = (0.055 + 1.04 * front + 0.72 * rear) * line + glint;
    const blue = (0.15 + front) * bell((d - 0.09) / (0.24 + 0.08 * side));
    const gold = rear * bell((d - 0.07) / 0.20);
    const back = bell((a * a + (v + cy) ** 2 - 0.77) / 0.16) * (0.10 + 0.31 * (1 - light) ** 4);
    data[k] = ink[0] * glass + 255 * (shine + 0.20 * blue + 0.85 * gold + 0.53 * back);
    data[k + 1] = ink[1] * glass + 255 * (shine + 0.48 * blue + 0.49 * gold + 0.69 * back);
    data[k + 2] = ink[2] * glass + 255 * (shine + 0.90 * blue + 0.22 * gold + back);
  }
});

// 水镜：中心波源向球缘扩散，波峰前后分别折出冷暖亮边。
export const rippleGlassRenderer = material(
  2.4,
  (x, y) => {
    const { z } = sphere(x, y);
    const radius = Math.hypot(x, y);
    return { radius, z };
  },
  (surface, data, ink, t, cssSize) => {
    const flow = t - 0.18 * sin(t);
    const sharpness = cssSize < 17 ? 1.5 : 2.6;
    for (const { k, radius, z, edge } of surface) {
      const phase = radius * 8 - flow;
      const crest = exp(sharpness * (cos(phase) - 1));
      const split = 0.36 * sin(phase);
      const glass = 0.1 + 0.13 * z + edge * 0.18;
      const light = 255 * crest * (0.78 + 0.2 * z);
      data[k] = ink[0] * glass + light * (1 + split);
      data[k + 1] = ink[1] * glass + light;
      data[k + 2] = ink[2] * glass + light * (1 - split);
    }
  },
);

// 琉璃：两道斜切的弧面向外折光，在两端交接亮度，中间始终留出一道暗面。
export const lozengeRenderer = material(
  4.8,
  (x, y) => {
    const u = (x - y) * Math.SQRT1_2;
    const v = (x + y) * Math.SQRT1_2;
    return {
      u,
      v,
      front: -v - 0.29 + u * (0.26 - 0.24 * u),
      back: v - 0.28 + u * (0.21 - 0.32 * u),
    };
  },
  (surface, data, ink, t, cssSize) => {
    const phase = t + 0.12 * sin(2 * t);
    const dx = sin(phase),
      dy = -cos(phase);
    const a = 0.18 + 0.88 * sqrt(0.5 - 0.5 * dy);
    const b = 0.18 + 0.88 * sqrt(0.5 + 0.5 * dy);
    const width = max(0.086, 1.68 / cssSize);
    for (const { k, u, v, front, back, edge } of surface) {
      const f = a * bell(1.8 * (u - 0.53 * dx));
      const g = b * bell(1.9 * (u - 0.53 * dx + 0.14 * dy));
      const d = front / width,
        e = back / width;
      const crest = f * bell(d) + g * bell(e);
      const ice = f * bell(0.51 * (d - 1.24));
      const lilac = g * bell(0.56 * (e - 1.08));
      const light = u * dx + v * dy;
      const rim = edge * (0.18 + 0.72 * bell(2.6 * (light - 0.92)) + 0.36 * bell(3 * (light + 0.85)));
      const glass = 0.11 + 0.13 * (light + 0.65) ** 2 + 0.18 * abs(v) + rim;
      const white = 0.8 * crest;
      data[k] = ink[0] * glass + 255 * (white + 0.06 * ice + 0.32 * lilac);
      data[k + 1] = ink[1] * glass + 255 * (white + 0.37 * ice + 0.26 * lilac);
      data[k + 2] = ink[2] * glass + 255 * (white + 0.48 * ice + 0.49 * lilac);
    }
  },
  (x, y) => 0.865 - ((x + y) ** 6 + (x - y) ** 6) ** (1 / 6) * Math.SQRT1_2,
);

// 琥珀珠：沿原来的斜轴移动焦斑，圆形轮廓由共享球面提供。
const amberAxis = (x, y) => (x - y) * Math.SQRT1_2;
export const capsuleRenderer = material(
  2.4,
  (x, y) => {
    const u = amberAxis(x, y), v = amberAxis(x, -y);
    const z = 0.54 * sqrt(max(0, 1 - x * x - y * y));
    return { u, v, z };
  },
  (surface, data, ink, t, cssSize) => {
    // 焦斑沿扁椭圆绕回，暖光稍晚跟上，避免在两端原路折返。
    const phase = t + 0.88;
    const center = 0.64 * sin(phase);
    const lift = 0.23 * cos(phase);
    const trail = 0.61 * sin(phase - 0.23);
    const width = max(0.2, 2.6 / cssSize) + 0.09 * center * center;
    for (const { k, u, v, z, edge } of surface) {
      const arc = u + center * v * v * 0.48;
      const focus = 0.76 * bell((arc - center) / width) * bell((v - lift) * 2.25);
      const amber = bell((arc - trail) * 1.95) * (0.48 + 0.75 * z);
      const line = 0.52 * bell((v + 0.36 - 0.28 * u * u) / width) * bell((u - trail) * 1.55);
      const glass = 0.075 + 0.14 * z + edge * (0.32 + 0.36 * amber);
      data[k] = ink[0] * glass + 255 * (0.92 * amber + focus + 0.69 * line);
      data[k + 1] = ink[1] * glass + 255 * (0.32 * amber + focus + 0.62 * line);
      data[k + 2] = ink[2] * glass + 255 * (0.16 * amber + 0.73 * focus + 0.76 * line);
    }
  },
);
