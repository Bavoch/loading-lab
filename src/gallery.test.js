import assert from 'node:assert/strict';
import test from 'node:test';
import { gallery } from './gallery.js';

test('展廊展示 100 款不同的动效，每款都有名称与可渲染内容', () => {
  assert.equal(gallery.length, 100);
  assert.equal(new Set(gallery.map(item => item.id)).size, gallery.length);
  for (const item of gallery) {
    assert.ok(item.id && item.name.trim());
    assert.ok(item.html.trim() || item.text.trim(), item.id);
  }
});

test('重排展廊时保留 98 方阵换轨和 99 织纹换向', () => {
  assert.deepEqual(gallery.slice(97, 99).map(item => item.id), ['kinetic-torsion', 'kinetic-vacancy']);
});
