import test from 'node:test';
import assert from 'node:assert/strict';
import { DISC_RADIUS } from './disc-geometry.js';
import { signalRenderer } from './signal.js';

test('银棱流光在小尺寸保留黑底与亮边色散，局部提亮且循环无缝', () => {
  for (const size of [12, 16, 24, 32, 48]) {
    let pixels;
    const draw = signalRenderer({
      createImageData: () => ({ data: new Uint8ClampedArray(size * size * 4) }),
      putImageData: image => { pixels = image.data; },
    }, size);
    draw(0);
    const first = pixels.slice();
    const highlights = [];
    const edgeRange = Array.from({ length: 120 }, () => [255, 0]);
    for (let frame = 0; frame <= 72; frame++) {
      draw(frame / 30);
      for (let step = 0; step < 120; step++) {
        const angle = step * Math.PI / 60;
        const x = Math.floor(size*(.5 + (DISC_RADIUS / 2)*Math.cos(angle)));
        const y = Math.floor(size*(.5 + (DISC_RADIUS / 2)*Math.sin(angle)));
        const k = 4*(y*size + x);
        const range = edgeRange[step];
        range[0] = Math.min(range[0], pixels[k+1]);
        range[1] = Math.max(range[1], pixels[k+1]);
        assert.ok(pixels[k+3] >= 64 && pixels[k+1] >= 24, `${size}px 圆形轮廓在 ${step*3}° 处断开`);
      }
      let peakX = 0, peakY = 0;
      let visible = 0, bright = 0, warmEdge = 0, coolEdge = 0, dark = 0, lit = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i+3] < 128) continue;
        visible++;
        const r = pixels[i], g = pixels[i+1], b = pixels[i+2];
        if (Math.max(r, g, b) < 65) dark++;
        if (Math.max(r, g, b) > 210) lit++;
        if (r - b > 40) warmEdge++;
        if (b - r > 35) coolEdge++;
        if (Math.min(r, g, b) > 245) {
          bright++;
          peakX += ((i/4) % size + .5)/size - .5;
          peakY += (Math.floor(i/4/size) + .5)/size - .5;
        }
      }
      // 球面反射会在边缘折返，用三个峰值的位置核对推进方向。
      if (frame === 10 || frame === 57) {
        const direction = frame === 10 ? -1 : 1;
        assert.ok(direction*peakX > .2*bright && Math.abs(peakY) < .12*bright, '高光应沿水平中轴从左向右推进');
      }
      if (frame === 35) assert.ok(Math.hypot(peakX, peakY) < .2*bright, '中段高光应经过球腹');
      assert.ok(dark > visible * .45 && lit > visible * .02, '每帧都要有深色表面和明亮反光');
      assert.ok(warmEdge > 0 && coolEdge > 0, '每帧都应保留冷暖色散');
      assert.ok(warmEdge + coolEdge < visible * .4, '色散不应覆盖大面积曲面');
      if (frame > 0) highlights.push(bright / (size * size));
      assert.ok(visible > size * size * .08);
    }
    assert.ok(Math.max(...highlights) < .06, '高光应局限在曲面的一小部分');
    for (const [start, end] of [[0, 24], [24, 48], [48, 72]]) {
      const segment = highlights.slice(start, end);
      assert.ok(Math.max(...segment) > .01 && Math.min(...segment) === 0, '高光应亮起后回落');
    }
    assert.ok(edgeRange.every(([low, high]) => high - low > 10), '整圈边缘都应随光照变化');
    assert.deepEqual(pixels, first);
  }
});
