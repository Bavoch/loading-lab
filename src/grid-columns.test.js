import assert from 'node:assert/strict';
import test from 'node:test';
import { gallery } from './gallery.js';
import { pickColumns } from './grid-columns.js';

test('按可用区域比例选列，格子宽高比接近 1', () => {
  for (let aspect = 0.35; aspect <= 4; aspect += 0.01) {
    const width = 1280;
    const height = width / aspect;
    const cols = pickColumns(width, height, gallery.length);
    const rows = Math.ceil(gallery.length / cols);
    const cellW = (width - (cols - 1)) / cols;
    const cellH = (height - (rows - 1)) / rows;
    const ratio = cellW / cellH;
    const deviation = Math.max(ratio, 1 / ratio);
    assert.ok(deviation <= 1.2, `aspect ${aspect.toFixed(2)} → ${cols}x${rows} 偏差 ${deviation.toFixed(3)}`);
  }
});

test('列数始终能放下展廊全部格子，异常尺寸回退到 15 列', () => {
  for (const [width, height] of [[320, 540], [768, 1024], [1280, 700], [2560, 1080], [3440, 1300]]) {
    const cols = pickColumns(width, height, gallery.length);
    assert.ok(cols >= 1 && cols <= gallery.length);
    assert.ok(cols * Math.ceil(gallery.length / cols) >= gallery.length);
  }
  assert.equal(pickColumns(0, 0, gallery.length), 15);
  assert.equal(pickColumns(1280, -1, gallery.length), 15);
});

test('当前展廊在整数行列限制下选取最接近正方形的布局', () => {
  for (let aspect = .35; aspect <= 4; aspect += .01) {
    const width = 1280, height = width / aspect;
    const deviation = cols => {
      const rows = Math.ceil(gallery.length / cols);
      const ratio = ((width + 1) / cols - 1) / ((height + 1) / rows - 1);
      return Math.max(ratio, 1 / ratio);
    };
    const best = Math.min(...gallery.map((_, i) => deviation(i + 1)));
    assert.ok(deviation(pickColumns(width, height, gallery.length)) <= best + .001);
  }
});
