import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { sourceIndex } from './source-index.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const index = read('loaders.md');

test('源码索引与展廊顺序和源码行号一致', () => {
  assert.equal(index, sourceIndex(), '请运行 node docs/source-index.js 更新索引');
});

test('中英文 README 均包含深浅色主题适配的项目图标', () => {
  for (const path of ['../README.md', '../README.en.md']) {
    const doc = read(path);
    for (const [scheme, file] of [['dark', 'icon-dark.svg'], ['light', 'icon-light.svg']]) {
      assert.ok(doc.includes(`prefers-color-scheme: ${scheme}`), `${path} 缺少 ${scheme} 主题媒体查询`);
      assert.ok(doc.includes(`docs/${file}`), `${path} → ${file}`);
      assert.ok(existsSync(new URL(file, import.meta.url)), file);
    }
  }
});

test('中英文 README 每组动图、静态图和源码链接覆盖相同编号', () => {
  const groups = [...index.matchAll(/^## (\d+-\d+)$/gm)].map(match => match[1]);
  for (const path of ['../README.md', '../README.en.md']) {
    const doc = read(path);
    const panels = [...doc.matchAll(/<a href="docs\/loaders\.md#([\d-]+)">([\s\S]*?)<\/a>/g)];
    assert.deepEqual(panels.map(panel => panel[1]), groups, path);
    for (const [, range, html] of panels) {
      assert.match(html, /prefers-reduced-motion: reduce/);
      for (const [attr, ext] of [['src', 'webp'], ['srcset', 'png']]) {
        const file = `gallery/${range}.${ext}`;
        assert.ok(html.includes(`${attr}="docs/${file}"`), `${path} → ${file}`);
        assert.ok(existsSync(new URL(file, import.meta.url)), file);
      }
    }
  }
});
