import { DISC_RADIUS, DISC_SCALE, discGeometry } from './disc-geometry.js';
import { tideRenderer } from './tide.js';
import { emberRenderer } from './ember.js';
import { signalRenderer } from './signal.js';
import {
  quartzRenderer, borealRenderer, causticRenderer,
  equinoxRenderer, focusRenderer, rippleGlassRenderer, lozengeRenderer,
  capsuleRenderer,
} from './optics.js';
import { clockFor } from './geometric.js';

// 光学丝带光环标杆（2 款，56×56 展示位，224×224 4× 超采样渲染）
const CSS_SIZE = 56;
const RES = 224;
const HALF = RES / 2;
const TAU = Math.PI * 2;

// 沿闭合点列绘制平滑变宽的 3D 光学丝带（通过法向偏移构建封闭多边形，消除折角锯齿）
function drawRibbonBand(ctx, pts, halfWidthFn, fillStyle, alpha = 1) {
  const n = pts.length;
  const leftX = new Float32Array(n);
  const leftY = new Float32Array(n);
  const rightX = new Float32Array(n);
  const rightY = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const next = pts[(i + 1) % n];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;
    const hw = halfWidthFn(pts[i], i, n);
    leftX[i] = pts[i].x + nx * hw;
    leftY[i] = pts[i].y + ny * hw;
    rightX[i] = pts[i].x - nx * hw;
    rightY[i] = pts[i].y - ny * hw;
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.moveTo(leftX[0], leftY[0]);
  for (let i = 1; i < n; i++) ctx.lineTo(leftX[i], leftY[i]);
  ctx.closePath();
  ctx.moveTo(rightX[n - 1], rightY[n - 1]);
  for (let i = n - 2; i >= 0; i--) ctx.lineTo(rightX[i], rightY[i]);
  ctx.closePath();
  ctx.fill('evenodd');
  ctx.restore();
}

// 绘制单条闭合细高光脊线（赋予丝绸/玻璃边缘般的锐利光学质感）
function drawSpine(ctx, pts, width, strokeStyle, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

// 标杆 1：极光丝环（类似 Siri / Apple Intelligence，4 条 3D 变宽光学丝带交织呼吸）
function buildAuroraRibbon(canvas) {
  const ctx = canvas.getContext('2d');
  const SEGMENTS = 128;

  const ribbons = [
    {
      colors: ['#24f0e0', '#3876ff', '#8b5cff', '#24f0e0'],
      freqA: 2, freqB: 3, ampA: 9.5, ampB: 5.2,
      speedA: 1.35, speedB: -1.05, phase: 0.0,
      baseW: 12.0, rotSpeed: 0.42, alpha: 0.42, spineAlpha: 0.56,
    },
    {
      colors: ['#5476ff', '#c45aff', '#ff5ea8', '#5476ff'],
      freqA: 3, freqB: 2, ampA: 8.5, ampB: 6.2,
      speedA: -1.2, speedB: 1.45, phase: 2.1,
      baseW: 11.0, rotSpeed: -0.34, alpha: 0.38, spineAlpha: 0.48,
    },
    {
      colors: ['#ff6498', '#ffaa5e', '#4cf0dc', '#ff6498'],
      freqA: 2, freqB: 4, ampA: 7.5, ampB: 3.8,
      speedA: 1.55, speedB: 0.9, phase: 4.2,
      baseW: 9.6, rotSpeed: 0.28, alpha: 0.36, spineAlpha: 0.44,
    },
    {
      colors: ['#dffaff', '#74f4ff', '#b294ff', '#dffaff'],
      freqA: 3, freqB: 2, ampA: 6.0, ampB: 4.8,
      speedA: 1.8, speedB: -1.35, phase: 1.15,
      baseW: 4.8, rotSpeed: 0.55, alpha: 0.32, spineAlpha: 0.68,
    },
  ];

  return (t) => {
    ctx.clearRect(0, 0, RES, RES);
    ctx.globalCompositeOperation = 'lighter';

    const baseR = 72;
    for (const rb of ribbons) {
      const pts = new Array(SEGMENTS);
      const rot = t * rb.rotSpeed + rb.phase;
      for (let i = 0; i < SEGMENTS; i++) {
        const th = (i / SEGMENTS) * TAU;
        const w1 = Math.sin(th * rb.freqA + t * rb.speedA + rb.phase);
        const w2 = Math.cos(th * rb.freqB + t * rb.speedB - rb.phase * 0.7);
        const r = baseR + w1 * rb.ampA + w2 * rb.ampB;
        const a = th + rot;
        // 丝带扭转角：用于模拟 3D 丝带翻面时宽窄变化
        const twist = 0.34 + 0.66 * (0.5 + 0.5 * Math.sin(th * 2 + t * 1.4 + rb.phase));
        pts[i] = {
          x: HALF + Math.cos(a) * r,
          y: HALF + Math.sin(a) * r,
          twist,
        };
      }

      // 沿丝带旋转方向构造线性光学渐变
      const ga = t * rb.rotSpeed * 1.6 + rb.phase;
      const gx = Math.cos(ga) * 86;
      const gy = Math.sin(ga) * 86;
      const grad = ctx.createLinearGradient(HALF - gx, HALF - gy, HALF + gx, HALF + gy);
      grad.addColorStop(0, rb.colors[0]);
      grad.addColorStop(0.36, rb.colors[1]);
      grad.addColorStop(0.72, rb.colors[2]);
      grad.addColorStop(1, rb.colors[3]);

      // 外层柔宽丝带（丝绸体积感）
      drawRibbonBand(ctx, pts, (p) => rb.baseW * p.twist, grad, rb.alpha * 0.52);
      // 内层紧致核心丝带（高对比光学折射）
      drawRibbonBand(ctx, pts, (p) => rb.baseW * 0.48 * (0.45 + p.twist * 0.55), grad, rb.alpha);
      // 锐利光学脊线
      drawSpine(ctx, pts, 2.2, grad, rb.spineAlpha);
    }

    ctx.globalCompositeOperation = 'source-over';
  };
}

// 标杆 2：棱镜涡带（3 条 3D 倾角交错的立体莫比乌斯丝带，带真实前后景深与光学交融）
function buildPrismWeave(canvas) {
  const ctx = canvas.getContext('2d');
  const SEGMENTS = 140;

  const loops = [
    {
      tiltX: 0.58, tiltZ: 0.0, spin: 0.58, wave: 1.4, phase: 0,
      colors: ['#38f5e0', '#4478ff', '#b45cff'],
      width: 11.5,
    },
    {
      tiltX: 0.58, tiltZ: TAU / 3, spin: -0.48, wave: -1.25, phase: 2.1,
      colors: ['#ffd068', '#ff6e54', '#ff549e'],
      width: 10.5,
    },
    {
      tiltX: 0.58, tiltZ: (TAU * 2) / 3, spin: 0.42, wave: 1.6, phase: 4.2,
      colors: ['#defaff', '#6cf0ff', '#9c78ff'],
      width: 7.6,
    },
  ];

  // 3D 点绕 X、Y、Z 轴变换并透视投影到 224×224
  function project(x, y, z, rx, ry, rz) {
    // 绕 X
    const cx = Math.cos(rx), sx = Math.sin(rx);
    let y1 = y * cx - z * sx;
    let z1 = y * sx + z * cx;
    // 绕 Y
    const cy = Math.cos(ry), sy = Math.sin(ry);
    let x2 = x * cy + z1 * sy;
    let z2 = -x * sy + z1 * cy;
    // 绕 Z
    const cz = Math.cos(rz), sz = Math.sin(rz);
    const x3 = x2 * cz - y1 * sz;
    const y3 = x2 * sz + y1 * cz;

    const persp = 320 / (320 - z2);
    return { x: HALF + x3 * persp, y: HALF + y3 * persp, z: z2, persp };
  }

  return (t) => {
    ctx.clearRect(0, 0, RES, RES);
    ctx.globalCompositeOperation = 'lighter';

    const R = 76;
    const globalSpin = t * 0.36;

    for (const lp of loops) {
      const pts = new Array(SEGMENTS);
      const rx = lp.tiltX + Math.sin(t * 0.85 + lp.phase) * 0.14;
      const ry = t * lp.spin + lp.phase;
      const rz = lp.tiltZ + globalSpin;

      for (let i = 0; i < SEGMENTS; i++) {
        const th = (i / SEGMENTS) * TAU;
        const ripple = Math.sin(th * 2 + t * lp.wave + lp.phase) * 6.5;
        const x0 = Math.cos(th) * (R + ripple);
        const y0 = Math.sin(th) * (R + ripple);
        const z0 = Math.sin(th * 2 - t * lp.wave) * 5.0;
        const p = project(x0, y0, z0, rx, ry, rz);
        const depth = (p.z + 95) / 190;
        pts[i] = { ...p, depth: Math.max(0.18, Math.min(1, depth)) };
      }

      const ga = t * 0.7 + lp.phase;
      const gx = Math.cos(ga) * 90;
      const gy = Math.sin(ga) * 90;
      const grad = ctx.createLinearGradient(HALF - gx, HALF - gy, HALF + gx, HALF + gy);
      grad.addColorStop(0, lp.colors[0]);
      grad.addColorStop(0.5, lp.colors[1]);
      grad.addColorStop(1, lp.colors[2]);

      drawRibbonBand(ctx, pts, (p) => lp.width * (0.35 + p.depth * 0.72), grad, 0.28);
      drawRibbonBand(ctx, pts, (p) => lp.width * 0.44 * (0.3 + p.depth * 0.7), grad, 0.46);
      drawSpine(ctx, pts, 2.1, grad, 0.62);
    }

    ctx.globalCompositeOperation = 'source-over';
  };
}

// 材质随字号与像素密度重新取样，保持原有播放相位。
function buildDisc(canvas, renderer) {
  const win = canvas.ownerDocument.defaultView;
  let draw;
  let time = .6;
  const repaint = () => draw?.(time);
  const resize = () => {
    const cssSize = canvas.getBoundingClientRect().width;
    if (!cssSize) return;
    const size = Math.min(144, Math.max(1, Math.round(cssSize * win.devicePixelRatio)));
    canvas.width = canvas.height = size;
    draw = renderer(canvas.getContext('2d'), size, cssSize);
    repaint();
  };
  const observer = new win.ResizeObserver(resize);
  observer.observe(canvas);
  win.addEventListener('resize', resize);
  const update = next => {
    time = next;
    repaint();
  };
  update.dispose = () => {
    observer.disconnect();
    win.removeEventListener('resize', resize);
  };
  return update;
}

// 平滑插值相邻时间点，让波形连续变化。
function filmDrift(t, seed) {
  const sample = i => {
    const n = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return 2 * (n - Math.floor(n)) - 1;
  };
  const i = Math.floor(t);
  const f = t - i;
  const mix = f*f*f * (10 + f * (6*f - 15));
  return (1 - mix) * sample(i) + mix * sample(i + 1);
}

function filmRenderer(ctx, size, cssSize) {
  const image = ctx.createImageData(size, size);
  const pixels = image.data;
  const { sin, cos, exp } = Math;
  const { coverage, rim } = discGeometry(size, cssSize, { crisp: true });
  const radius = size * DISC_RADIUS / 2;
  const columns = [];
  for (let col = 0; col < size; col++) {
    const x = (col + .5 - size / 2) / radius;
    const rows = [];
    for (let row = 0; row < size; row++) {
      const i = row * size + col;
      if (!coverage[i]) continue;
      const y = (row + .5 - size / 2) / radius;
      pixels[4*i+3] = 255 * coverage[i];
      rows.push({ k: 4*i, y, edge: rim[i] / coverage[i], angle: Math.atan2(y, x) });
    }
    if (rows.length) columns.push({ x, rows });
  }

  return elapsed => {
    const time = .6 + (elapsed - .6) * .91;
    const phase = 2.5*time + .91*filmDrift(.49*time, 1);
    const reflection = 2.5*time + .22*sin(phase);
    const focus = .32*sin(phase - 1.7);
    for (const { x, rows } of columns) {
      // 两层折射在端点汇合，亮部随波峰偏移，暗面留出玻璃的厚度。
      const span = Math.max(0, 1 - x*x);
      const ridge = .05 + span * (.035 - .078*sin(2.85*x - phase + 1.6));
      const width = Math.max((.61 + .09*span) / radius, .047 + .039*span);
      const intensity = exp(-3.4*(x - focus)**2);
      // 靠近圆边时让彩光收成一条银线，接入边缘反射，避免端点变暗或叠白。
      const join = (1 - span)**2;
      for (const { k, y, edge, angle } of rows) {
        const t = (y - ridge) / width;
        // 折射色沿波面斜向分开，小尺寸下也能从左到右辨认青、金、粉、紫。
        const beam = exp(-t*t);
        const spectrum = x - .52*focus + .23*t;
        const red = exp(-8*(spectrum - .14)**2);
        const green = exp(-10*(spectrum + .15)**2);
        const blue = 1 - .91*exp(-13*spectrum*spectrum);
        const line = beam * span;
        const glint = .38 * intensity * exp(-2*(t - .32)**2);
        const thread = .55 * join * beam * (1 - edge);
        const silver = Math.max(0, y)**2 * (.12 + .29*intensity) * (1 - edge);
        const facing = cos(angle - reflection);
        const white = (.5 + .5*facing)**6;
        const ice = (.5 - .5*facing)**10;
        const rim = thread + edge * (.32 + .88*white + .25*ice);
        const base = silver + glint + rim;
        pixels[k]   = 7 + 255*(base + line*(.19 + .94*red));
        pixels[k+1] = 9 + 255*(base + line*(.34 + .86*green) + .14*edge*ice);
        pixels[k+2] = 17 + 255*(base + line*(.43 + .78*blue) + .75*edge*ice);
      }
    }
    ctx.putImageData(image, 0, 0);
  };
}

// 珠光共用一个连续亮面，冷暖色只改变局部反射。
function nacreRenderer(ctx, size, cssSize) {
  const image = ctx.createImageData(size, size);
  const pixels = image.data;
  const { coverage, rim } = discGeometry(size, cssSize);
  const { exp, cos, sin } = Math;
  const bell = x => exp(-x*x);
  return time => {
    const t = TAU * (time % 4.4) / 4.4;
    const phase = t - .19*sin(2*t);
    const cx = .56*cos(phase) + .09*sin(2*phase);
    const cy = -.37*sin(2*phase + .4) + .15*cos(phase);
    const swell = .5 - .5*cos(phase - .65);
    const bend = .34*sin(phase - .48);
    const width = .61 + .38*swell;
    const height = .55 + .23*swell;
    for (let i = 0; i < coverage.length; i++) {
      if (!coverage[i]) continue;
      const x = ((i % size + .5) / size - .5) * DISC_SCALE;
      const y = ((Math.floor(i / size) + .5) / size - .5) * DISC_SCALE;
      const depth = 1 - Math.hypot(x, y);
      const u = (x - cx) / width;
      const v = (y - cy + bend*u + .19*u*u) / height;
      const distance = u*u + v*v;
      const body = exp(-distance * (.92 + .45*v*v));
      const sheen = exp(-3.4*distance);
      const warmth = .5 + .5*sin(2*u - v + phase);
      const edge = rim[i] / coverage[i] * (.24 * (1 - body));
      const halo = bell(depth/.21) * (.13 * (1 - body));
      const k = i * 4;
      pixels[k] = 255 * (.035 + body*(.66 + .46*warmth) + .34*sheen + .58*edge);
      pixels[k+1] = 255 * (.042 + body*(.83 + .14*warmth) + .29*sheen + .78*edge + .28*halo);
      pixels[k+2] = 255 * (.09 + body*(1.19 - .56*warmth) + .32*sheen + edge + halo);
      pixels[k+3] = 255 * coverage[i];
    }
    ctx.putImageData(image, 0, 0);
  };
}

// 浮光：用弯曲的反射坐标采样一条周期光带。掠射角的折返让边缘提前接到下一束光。
function glintRenderer(ctx, size, cssSize) {
  const image = ctx.createImageData(size, size);
  const { data } = image;
  const { coverage, rim } = discGeometry(size, cssSize);
  const { sin, cos, exp, sqrt } = Math;
  const surface = [];
  for (let i = 0; i < coverage.length; i++) {
    let x = ((i % size + .5) / size - .5) * DISC_SCALE;
    let y = ((Math.floor(i / size) + .5) / size - .5) * DISC_SCALE;
    const r = x*x + y*y;
    const margin = DISC_SCALE / 2 - Math.max(Math.abs(x), Math.abs(y));
    if (r > 1) {
      x /= sqrt(r);
      y /= sqrt(r);
    }
    const z = sqrt(Math.max(0, 1 - r));
    const bevel = exp(-Math.abs(1 - r) * 12);
    const halo = exp(-Math.max(0, r - 1) * 7) * Math.min(1, margin*10);
    surface.push({ i, x, y, z, bevel, halo, phase: 1.96*y + .67*x - .62*x*x + .85*(1-z) });
  }
  return time => {
    const t = TAU * (time / 4.8 - .125);
    const tilt = .94*sin(t + .3);
    const roll = .78*cos(t - .6);
    // 主光退到背面时，右上方仍能看见一片逐渐收窄的暖色反射。
    const fade = exp(2.7*(cos(t - 2.34)-1));
    const sweep = .78 + .41*sin(t - 2.36);
    for (const { i, x, y, z, bevel, halo, phase } of surface) {
      const reflection = fade * exp(-7*(y + sweep - .36*x + .32*z)**2 - 1.8*(x-.67)**2);
      const u = phase + t + tilt*x + roll*x*y + .46*sin(t + 2*x)*z;
      const wave = cos(u);
      const heat = .5 - .5*sin(t + x + .16);
      const focus = .65 + .35*cos(2*x - t + .8);
      const core = exp(10*(wave-1)) * (.36 + focus);
      const haze = exp(2.5*(wave - 1)) * focus;
      const echo = exp(4*(cos(u + 2.3 - 1.8*z) - 1)) * (1-.8*z);
      const blue = (1-heat) * (haze + echo + bevel * (.5 + .5*cos(t - 3*y)));
      const gold = heat * (haze + echo*.55);
      const edge = rim[i] * (.13 + .56*haze + .27*echo + .13*cos(t + 3*x - y));
      const white = core * 203 + edge * 204 + reflection * 187;
      const k = i*4;
      data[k] = 8 + white + 71*haze + 170*gold + 19*blue + 88*reflection;
      data[k+1] = 7 + white + 69*haze + 80*gold + 46*blue + 29*reflection;
      data[k+2] = 17 + white + 104*haze + 12*gold + 137*blue + 24*reflection;
      data[k+3] = 255 * Math.max(coverage[i], halo * (.27*core + .2*haze + .14*echo + .36*reflection));
    }
    ctx.putImageData(image, 0, 0);
  };
}

// 欧泊流光：先积分固定晶面的反射和色散，再按入射角调整各面的光强。
function opalRenderer(ctx, size, cssSize) {
  const image = ctx.createImageData(size, size);
  const { data } = image;
  const { coverage, rim } = discGeometry(size, cssSize);
  const { sin, cos, sqrt, exp } = Math;
  const grid = Math.ceil(48 / size);
  const detail = Math.min(1, Math.max(0, (cssSize - 16) / 56));
  const base = new Float32Array(data.length);
  // 每片晶体的中心、倾角、长短轴和朝向互相独立，避免高光沿圆周追逐。
  const facets = [
    [-.38, -.42, -.35, .62, .32, -.9, .42],
    [.41, .26, -1.12, .67, .36, .84, -.55],
    [.39, -.42, .98, .54, .26, .36, .92],
    [-.31, .38, -.21, .58, .32, -.41, -.91],
  ].map(([cx, cy, angle, width, height, nx, ny]) => {
    const layer = new Float32Array(data.length);
    const dx = cos(angle), dy = sin(angle);
    function sample(k, x, y) {
      const u = ((x-cx)*dx + (y-cy)*dy) / width;
      const v = ((y-cy)*dx - (x-cx)*dy) / height + .43*u*u
        + detail*(.19*sin(6*u + 2*y) + .07*sin(15*u - 4*x));
      const spot = exp(-1.6*u*u - 1.3*v*v);
      const fold = (v - .45 + .28*u*u) * (1.8 + 1.5*detail);
      const fire = exp(-1.25*u*u);
      const white = .72*spot + .48*fire*exp(-6*fold*fold)
        + detail*.68*fire*exp(-19*(v + .6 - .23*sin(5*u))**2);
      const split = .93 + .35*sin(3*u + angle);
      layer[k] += white + fire*exp(-((fold - split)**2));
      layer[k+1] += white + fire*exp(-((fold - .28*sin(4*u))**2));
      layer[k+2] += white + fire*exp(-((fold + split)**2));
    }
    return { layer, nx, ny, sample };
  });

  for (let i = 0; i < coverage.length; i++) {
    if (!coverage[i]) continue;
    const k = 4*i;
    for (let j = 0; j < grid*grid; j++) {
      const x = (i % size + (j % grid + .5) / grid - size / 2) * DISC_SCALE / size;
      const y = (Math.floor(i / size) + (Math.floor(j / grid) + .5) / grid - size / 2) * DISC_SCALE / size;
      const z = sqrt(Math.max(0, 1 - x*x - y*y));
      const pearl = .22 + .24*z - .1*y + .15*sin(4*x - 3*y + 1.4*z)
        + detail*.11*cos(9*y + 4*sin(5*x + y) + 2*z);
      const warmth = sin(3*x + 3*y);
      base[k] += pearl + .11*warmth;
      base[k+1] += pearl + .035;
      base[k+2] += pearl + .1 - .14*warmth;
      for (const facet of facets) facet.sample(k, x, y);
    }
    data[k+3] = 255*coverage[i];
  }

  const gain = 255 / (grid*grid);
  return time => {
    const t = TAU * (time % 2.4) / 2.4;
    const tilt = .83*sin(t) + .17*sin(3*t + .6);
    const roll = .8*cos(2*t - .65) + .2*cos(t);
    const incidence = facets.map(({ nx, ny }) => nx*tilt + ny*roll);
    const strongest = Math.max(...incidence);
    const lights = facets.map(({ nx, ny }, index) => {
      const focus = exp(-3.2*(strongest - incidence[index])**2);
      const glint = .085 + focus*(.39 + .31*exp(-5*(incidence[index] - .85)**2));
      const tint = .28*(ny*tilt - nx*roll);
      return [glint*(1 + tint), glint, glint*(1 - tint)];
    });
    for (let i = 0; i < coverage.length; i++) {
      if (!coverage[i]) continue;
      const edge = rim[i] / coverage[i];
      for (let c = 0; c < 3; c++) {
        const k = 4*i + c;
        let value = base[k];
        for (let f = 0; f < facets.length; f++) value += facets[f].layer[k]*lights[f][c];
        data[k] = gain*value*(1 - .42*edge) + (45 + 14*c)*edge;
      }
    }
    ctx.putImageData(image, 0, 0);
  };
}

const specs = [
  ['quartz', '晶棱', '分析结构', quartzRenderer, 24],
  ['boreal', '极幕', '正在思考', borealRenderer, 24],
  ['caustic', '聚光透镜', '检索上下文', causticRenderer, 24],
  ['equinox', '明暗线', '生成图像', equinoxRenderer, 24],
  ['focus', '光瞳', '查找引用', focusRenderer, 24],
  ['ripple-glass', '水镜', '扩展搜索', rippleGlassRenderer, 24],
  ['lozenge', '琉璃', '拆分任务', lozengeRenderer, 24],
  ['tide', '潮汐', '正在思考', tideRenderer, 24],
  ['ember', '流光透镜', '正在分析代码', emberRenderer, 24],
  ['opal', '欧泊流光', '渲染画面', opalRenderer, 24, 'opal'],
  ['signal', '银棱流光', '渲染画面', signalRenderer, 24],
  ['glint', '浮光', '构思画面', glintRenderer, 24],
  ['film', '流光薄膜', '构思画面', filmRenderer, 24],
  ['nacre', '珠光浮动', '生成画面', nacreRenderer, 24],
  ['aurora-ribbon', '极光丝环', '正在思考', buildAuroraRibbon],
  ['prism-weave', '棱镜涡带', '深度推理', buildPrismWeave],
  ['capsule', '琥珀珠', '封装应用', capsuleRenderer, 24],
];

export const chromaticLoaders = specs.map(([id, name, text, build, inlineSize, loaderId = `chroma-${id}`]) => ({
  id: loaderId,
  name,
  text,
  nativeGeometry: true,
  html: inlineSize
    ? `<canvas class="ld" data-chroma="${id}" aria-hidden="true" width="${inlineSize}" height="${inlineSize}"></canvas>`
    : `<span class="ld ld-chroma-hero" aria-hidden="true"><canvas data-chroma="${id}" width="${RES}" height="${RES}" style="width:${CSS_SIZE}px;height:${CSS_SIZE}px"></canvas></span>`,
  init(root, { slow }) {
    const canvas = root.querySelector('[data-chroma]');
    const update = inlineSize ? buildDisc(canvas, build) : build(canvas);
    if (!inlineSize) update(0.6);
    const stop = clockFor(canvas.ownerDocument).add(canvas, update, slow);
    return () => {
      stop();
      update.dispose?.();
    };
  },
}));
