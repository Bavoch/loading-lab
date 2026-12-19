import assert from 'node:assert/strict';
import test from 'node:test';
import { pickColumns } from './grid-columns.js';

test('按可用区域比例选列，格子宽高比接近 1', () => {
  for (let aspect = 0.35; aspect <= 4; aspect += 0.01) {
    const width = 1280;
    const height = width / aspect;
    const cols = pickColumns(width, height, 75);
    const rows = Math.ceil(75 / cols);
    const cellW = (width - (cols - 1)) / cols;
    const cellH = (height - (rows - 1)) / rows;
    const ratio = cellW / cellH;
    const deviation = Math.max(ratio, 1 / ratio);
    assert.ok(deviation <= 1.2, `aspect ${aspect.toFixed(2)} → ${cols}x${rows} 偏差 ${deviation.toFixed(3)}`);
  }
});

test('列数始终能放下全部 75 个格子，异常尺寸回退到 15 列', () => {
  for (const [width, height] of [[320, 540], [768, 1024], [1280, 700], [2560, 1080], [3440, 1300]]) {
    const cols = pickColumns(width, height, 75);
    assert.ok(cols >= 1 && cols <= 75);
    assert.ok(cols * Math.ceil(75 / cols) >= 75);
  }
  assert.equal(pickColumns(0, 0, 75), 15);
  assert.equal(pickColumns(1280, -1, 75), 15);
});
