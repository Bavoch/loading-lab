import assert from 'node:assert/strict';
import test from 'node:test';
import {
  quartzRenderer,
  borealRenderer,
  causticRenderer,
  equinoxRenderer,
  focusRenderer,
  rippleGlassRenderer,
  lozengeRenderer,
  capsuleRenderer,
} from './optics.js';

function checkIris(pixels, size) {
  let warm = 0, cool = 0;
  for (let k = 0; k < pixels.length; k += 4) {
    if (pixels[k + 3] < 180) continue;
    const bias = pixels[k] - pixels[k + 2];
    warm = Math.max(warm, bias);
    cool = Math.max(cool, -bias);
  }
  assert.ok(warm > 35 && cool > 35, `${size}px 的两段弧光需要保留冷暖差异`);

  const mid = size / 2;
  for (const y of [mid - 1, mid]) {
    for (const x of [mid - 1, mid]) {
      const k = 4 * (y * size + x);
      const light = (pixels[k] + 2 * pixels[k + 1] + pixels[k + 2]) / 4;
      assert.ok(light < 115, `${size}px 收拢时弧光不应盖住瞳孔`);
    }
  }
}

for (const [name, renderer, period] of [
  ['晶棱', quartzRenderer, 2.4],
  ['极幕', borealRenderer, 4.8],
  ['聚光透镜', causticRenderer, 3.2],
  ['明暗线', equinoxRenderer, 4.8],
  ['光瞳', focusRenderer, 3.2],
  ['水镜', rippleGlassRenderer, 2.4],
  ['琉璃', lozengeRenderer, 4.8],
  ['琥珀珠', capsuleRenderer, 2.4],
]) {
  test(`${name}在行内尺寸保留明暗分区和固定轮廓，完整周期无缝衔接`, () => {
    for (const size of [12, 14, 16, 24, 48]) {
      let pixels,
        samples = 0;
      const style = { color: 'rgb(174, 179, 184)' };
      const draw = renderer(
        {
          canvas: { ownerDocument: { defaultView: { getComputedStyle: () => style } } },
          createImageData: () => ({ data: new Uint8ClampedArray(size * size * 4) }),
          putImageData: (image) => {
            pixels = image.data;
          },
          fillRect() {},
          getImageData() {
            samples++;
            return { data: samples === 1 ? [174, 179, 184] : [55, 60, 64] };
          },
        },
        size,
        Math.min(size, 24),
      );

      draw(0);
      const first = pixels.slice();
      assert.equal(first[3], 0);
      assert.equal(first[((size * size) / 2 + size / 2) * 4 + 3], 255);
      for (let step = 1; step <= 60; step++) {
        draw((period * step) / 60);
        if (renderer === focusRenderer) checkIris(pixels, size);
        let low = 255,
          high = 0;
        for (let k = 0; k < pixels.length; k += 4) {
          assert.equal(pixels[k + 3], first[k + 3]);
          if (pixels[k + 3] < 180) continue;
          const light = (pixels[k] + 2 * pixels[k + 1] + pixels[k + 2]) / 4;
          low = Math.min(low, light);
          high = Math.max(high, light);
        }
        assert.ok(high > 180 && low < 65, `${size}px 第 ${step} 帧缺少暗面或亮面`);
        if (step === 30) assert.notDeepEqual(pixels, first);
      }
      assert.deepEqual(pixels, first);
      assert.equal(samples, 1);
      style.color = 'rgb(55, 60, 64)';
      draw(0);
      assert.notDeepEqual(pixels, first);
      assert.equal(samples, 2);
    }
  });
}
