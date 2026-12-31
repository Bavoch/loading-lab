import { discGeometry } from './disc-geometry.js';

export function emberRenderer(ctx, size, cssSize = size) {
  const { abs, sin, cos, sqrt, min, max, exp } = Math;
  const image = ctx.createImageData(size, size);
  const { data } = image;
  const { coverage, radius } = discGeometry(size, cssSize, { crisp: true });
  const surface = [];
  const spacing = 1.42;
  const fringe = max(.04, .88 / cssSize);
  const blur = .95 / size;
  for (let i = 0; i < coverage.length; i++) {
    if (!coverage[i]) continue;
    const x = ((2*(i % size) + 1)/size - 1)/radius;
    const y = ((2*Math.floor(i/size) + 1)/size - 1)/radius;
    const r = Math.hypot(x, y);
    const depth = sqrt(max(0, 1-r*r));
    // 越接近镜面边缘，亮面沿径向拉长，逐渐并入同一圈折射面。
    const lens = .68 + .32*depth;
    surface.push({ k: 4*i, x: x*lens, y: y*lens, r, pole: y*y, tilt: x*y });
    data[4*i+3] = 255*coverage[i];
  }

  return time => {
    const phase = (time / 2.4) % 1;
    const beat = cos(Math.PI*phase)**4;
    const travel = phase + .22*sin(2*Math.PI*phase)/(2*Math.PI);
    const shift = spacing*travel;
    for (const { k, x, y, r, pole, tilt } of surface) {
      // 周期相邻的两个折射面共用一条曲线，在球心收窄、靠近两极时铺开。
      const u = x + shift + y*(.32 - .62*pole) + .085*cos(2*Math.PI*phase + 3*y);
      const sheet = abs(u - spacing*Math.round(u/spacing)) - .075 - .14*pole;
      const rim = abs(r - .91 + .037*beat*pole) - .012 - .105*beat*pole;
      const d = min(sheet, rim) - .065*max(0, 1-abs(sheet-rim)/.34)**2;
      const spread = fringe*(1 + 1.7*beat*pole);
      const white = min(1, max(0, .5 - d/(2*blur)));
      const glass = min(1, max(0, (.965-r)/fringe));
      const blue = exp(-(((d - spread*.86)/(spread + blur))**2));
      const gold = exp(-(((r - .966 + .064*tilt)/(fringe*.65 + blur))**2));
      const cyan = blue*glass;
      data[k] = 255*(.028 + .70*white + .82*gold);
      data[k+1] = 255*(.033 + .70*white + .49*cyan + .32*gold);
      data[k+2] = 255*(.067 + (.68*white + .96*cyan)*glass);
    }
    ctx.putImageData(image, 0, 0);
  };
}
