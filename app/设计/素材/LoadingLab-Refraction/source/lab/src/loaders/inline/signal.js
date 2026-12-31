import { discGeometry } from './disc-geometry.js';

// 高光沿起伏的表面移动，峰值前快速增亮，经过后缓慢消退。
export function signalRenderer(ctx, size, cssSize = size) {
  const image = ctx.createImageData(size, size);
  const { data } = image;
  const { sin, cos, exp, min, max } = Math;
  const pulse = phase => {
    const d = Math.atan2(sin(phase), cos(phase));
    return exp(-d*d / (d < 0 ? .024 : .29));
  };

  // 在小画布内对细亮边取样，避免流光经过像素间隙时断续。
  const grid = Math.ceil(60 / size);
  const samples = grid*grid;
  const surface = [];
  const { coverage, rim, radius } = discGeometry(size, cssSize, { crisp: true });
  const spread = .032 + .42/size;
  const sharpness = min(26, 1.55*size);
  for (let i = 0; i < size*size; i++) {
    if (!coverage[i]) continue;
    const x = (2*(i % size) + 1) / size - 1;
    const y = (2*Math.floor(i / size) + 1) / size - 1;
    data[4*i+3] = 255 * coverage[i];
    const edge = rim[i] / coverage[i];
    for (let j = 0; j < samples; j++) {
      const sx = x + ((2*(j % grid) + 1)/grid - 1)/size;
      const sy = y + ((2*Math.floor(j/grid) + 1)/grid - 1)/size;
      // 以水平中轴对齐两侧高光。反射方向跨过球腹后折回，同一束光形成内外两段弧。
      const a = sx/radius;
      const b = sy/radius;
      const z = Math.sqrt(max(0, 1 - a*a - b*b));
      surface.push({
        k: 4*i, last: j === samples - 1, edge, z,
        reflected: (2*(b + .11) + .14*cos(2*a))*z,
        phase: 3.07 + 3.1*a,
        left: exp(-24*(a + .72)**2),
        center: exp(-20*a*a),
        right: exp(-24*(a - .72)**2),
      });
    }
  }
  return time => {
    const t = (time % 2.4) / 2.4 * Math.PI * 2;
    const left = pulse(t - .85);
    const center = pulse(t - 3.07);
    const right = pulse(t - 4.94);
    const rgb = [0, 0, 0];
    for (const point of surface) {
      const { k, phase, reflected, z, edge, last } = point;
      const travel = t - phase;
      const light = exp(2.2*(cos(travel) - 1));
      const after = exp(2*(cos(travel - .32) - 1));
      const flash = left*point.left + center*point.center + right*point.right;
      const front = reflected - .4 + .26*light;
      const grazing = (1 - z)**2;
      const base = .012 + (.13 + .29*after)*grazing + (.14 + .22*light)*edge + .12*light*exp(-5*front*front);
      const white = 1.46*flash*exp(-18*front*front);
      for (let channel = 0; channel < 3; channel++) {
        const offset = (channel - 1)*spread;
        const line = exp(-sharpness*(front - offset)**2);
        const spine = exp(-250*(front - .21 - 1.4*offset)**2);
        const value = base + (.31 + 1.28*light)*line + (.12 + .4*after)*spine;
        rgb[channel] += white + min(.94, value);
        if (last) {
          data[k+channel] = 255*rgb[channel]/samples;
          rgb[channel] = 0;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  };
}
