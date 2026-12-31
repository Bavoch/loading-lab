import { discGeometry } from './disc-geometry.js';

// 潮汐：两层受光面沿不同方向弯折，细纹只在折面转向时显现。
export function tideRenderer(ctx, size, cssSize) {
  const { sin, cos, exp, min, max, sqrt } = Math;
  const image = ctx.createImageData(size, size);
  const { data } = image;
  const { coverage, rim, radius } = discGeometry(size, cssSize, { crisp: true });
  const detail = min(1, size/44, cssSize/22);
  const surface = [];
  for (let i = 0; i < coverage.length; i++) {
    if (!coverage[i]) continue;
    const x = ((2*(i % size) + 1)/size - 1)/radius;
    const y = ((2*Math.floor(i/size) + 1)/size - 1)/radius;
    const z = sqrt(max(0, 1-x*x-y*y));
    const edge = rim[i]/coverage[i];
    surface.push({ k: 4*i, x, y, z, edge });
    data[4*i+3] = 255*coverage[i];
  }

  const style = ctx.canvas.ownerDocument.defaultView.getComputedStyle(ctx.canvas);
  let color, ink;
  return time => {
    if (color !== style.color) {
      color = style.color;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      ink = ctx.getImageData(0, 0, 1, 1).data;
    }
    const t = time * Math.PI * 2 / 2.4;
    let luminance = 0;
    const tilt = sin(t);
    const roll = cos(t);
    for (const { k, x, y, z, edge } of surface) {
      const u = x + .23*z*sin(3*y + t);
      const v = y + .26*z*cos(3*x - t);
      const a = 1.6*v + .64*sin(3.3*u + t) + .33*cos(4*v - t) + .24*sin(4*x + 3*y + t);
      const b = 1.5*u + .65*cos(3.6*v + t) - .42*sin(3*u - t) + .28*cos(4*y - 3*x - t);
      const near = exp(-1.1*(a-.18)**2);
      const far = exp(-1.2*(b+.17)**2);
      const silk = .5 + .5*cos((6 + 10*detail)*a + 1.6*sin(3*b + t));
      const grain = .5 + .5*sin((5 + 8*detail)*b - 2*t + 1.6*cos(3*a));
      const front = near*(.48 + detail*.32*(silk-.5));
      const back = far*(.44 + detail*.28*(grain-.5));
      const light = front + back - front*back;
      const rimLight = edge*(.10 + .42*(x*roll + y*tilt)**4);
      const pearl = .24*z**4 + rimLight + .13*near**9 + .11*far**8;
      const shade = .055 + .085*z;
      data[k] = ink[0]*shade + 255*(pearl + .22*light + .39*back);
      data[k+1] = ink[1]*shade + 255*(pearl + .47*light + .23*front);
      data[k+2] = ink[2]*shade + 255*(pearl + .68*light + .09*z + .065);
      luminance += data[k] + 2*data[k+1] + data[k+2];
    }
    // 两层折面重叠时平衡整球亮度，避免行内图标周期性闪白。
    const gain = 4*142*surface.length/luminance;
    for (const { k } of surface) {
      data[k] *= gain;
      data[k+1] *= gain;
      data[k+2] *= gain;
    }
    ctx.putImageData(image, 0, 0);
  };
}
