import assert from 'node:assert/strict';
import test from 'node:test';
import { inlineLoaders } from './registry.js';
import { geometricShapes } from './geometric-shapes.js';
import { mechanisms } from './mechanisms.js';
import { sequences } from './sequences.js';

const expected = axis => axis.flatMap(y => axis.map(x => [x,y,4,4]));
const small = expected([3,10,17]);
const large = expected([1,7,13,19]);

test('静态 SVG 以同一套格位绘制九宫格和十六宫格', () => {
  const matrices = inlineLoaders.filter(({html}) => /ld-(?:m3|rip\b|pixel-glyph|pixel-scan)/.test(html));
  assert.equal(matrices.length, 11);
  for (const {id,html} of matrices) {
    assert.match(html, /viewBox="0 0 24 24"/);
    assert.doesNotMatch(html, /\b(?:rx|ry|transform)=/);
    const cells = [...html.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g)];
    assert.deepEqual(cells.map(m => m.slice(1).map(Number)), html.includes('ld-pixel-scan') ? large : small, id);
  }
});

test('逐帧方阵保持方块尺寸，移格只允许整块平移', () => {
  const specs = [...mechanisms, ...sequences];
  for (const id of [1,4,69,74,'slide','inset-grid']) {
    const kinetic = typeof id === 'string';
    const build = kinetic ? specs.find(([key]) => key === id)[3] : geometricShapes[id-1];
    const cells = [], updates = [];
    const append = () => {};
    build({append,appendChild:append}, updates, (tag, attrs) => {
      if (tag === 'rect') cells.push(attrs);
      return {append, setAttribute(k,v) { attrs[k] = v; }};
    });
    for (let frame = 0; frame <= 48; frame++) {
      updates.forEach(draw => draw(frame/20));
      const coords = cells.map(({x,y,width,height,rx,ry,transform}) => {
        assert.equal(rx ?? ry, undefined);
        if (id === 'slide') assert.match(transform ?? 'translate(0 0)', /^translate\([\d.e+ -]+\)$/);
        else assert.equal(transform, undefined);
        return [x + (kinetic ? 12 : 0),y + (kinetic ? 12 : 0),width,height];
      });
      if (id === 'slide') {
        assert.equal(coords.length,7);
        coords.forEach(cell => assert.deepEqual(cell,[10,10,4,4]));
      } else {
        assert.deepEqual(coords, id === 74 || id === 'inset-grid' ? large : small, String(id));
      }
    }
  }
});
