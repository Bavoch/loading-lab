import assert from 'node:assert/strict';
import test from 'node:test';
import { geometricShapes } from './loaders/inline/geometric-shapes.js';

test('声纹丝带在整个周期内保持平滑，两端圆头贴合圆环', () => {
  const updates = [];
  const nodes = {};
  geometricShapes[66]({ appendChild() {} }, updates, (name, attrs) => {
    nodes[name] = attrs;
    return { setAttribute(key, value) { attrs[key] = value; } };
  });
  const { circle, path } = nodes;
  assert.equal(path['stroke-linecap'], 'round');
  assert.equal(path['stroke-width'], circle['stroke-width']);
  assert.ok(!path['clip-path']);
  for (let i = 0; i <= 360; i++) {
    updates[0](i * Math.PI / 36);
    assert.match(path.d, /^M 1\.5 12 C [\d.]+ 12 [\d. ]+ S [\d. S]+ 12(?:\.0+)? 22\.5 12(?:\.0+)?$/);
    const points = path.d.match(/[\d.]+/g).map(Number);
    for (let j = 0; j < points.length; j += 2) {
      assert.ok(Math.hypot(points[j] - circle.cx, points[j + 1] - circle.cy) <= circle.r);
    }
  }
});
