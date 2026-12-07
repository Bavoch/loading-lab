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

const specs = [
  ['aurora-ribbon', '极光丝环', '正在思考', buildAuroraRibbon],
  ['prism-weave', '棱镜涡带', '深度推理', buildPrismWeave],
];

export const chromaticLoaders = specs.map(([id, name, text, build]) => ({
  id: `chroma-${id}`,
  name,
  text,
  nativeGeometry: true,
  html: `<span class="ld ld-chroma-hero" aria-hidden="true"><canvas data-chroma="${id}" width="${RES}" height="${RES}" style="width:${CSS_SIZE}px;height:${CSS_SIZE}px"></canvas></span>`,
  init(root, { slow }) {
    const canvas = root.querySelector('[data-chroma]');
    const update = build(canvas);
    update(0.6);
    return clockFor(canvas.ownerDocument).add(canvas, update, slow);
  },
}));
