import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { sourceIndex } from './source-index.js';
import { brandAssets } from './brand.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const index = read('loaders.md');

test('源码索引与展廊顺序和源码行号一致', () => {
  assert.equal(index, sourceIndex(), '请运行 node docs/source-index.js 更新索引');
});

test('字标与原生像素表情同步，页头只显示完整字标，标签页使用静态笑脸', () => {
  for (const [file, body] of Object.entries(brandAssets)) {
    assert.equal(read(file), body, '请运行 node docs/brand.js 更新字标');
  }
  const page = read('../index.html');
  const heading = page.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1].trim();
  assert.match(heading, /prefers-reduced-motion: reduce.*icon-dark-still\.svg/);
  assert.match(heading, /<img src="\/docs\/icon-dark\.svg"[^>]+alt="Loading Lab">/);
  assert.equal(heading.replace(/<[^>]+>/g, '').trim(), '');
  assert.match(page, /rel="icon" href="\/favicon\.svg/);
  assert.match(read('../public/favicon.svg'), /class="ld-pf-m-smile"/);
  assert.doesNotMatch(read('../public/favicon.svg'), /animation|petal/);
  for (const file of ['icon-dark.svg', 'icon-light.svg']) {
    const logo = read(file);
    assert.match(logo, /viewBox="0 0 1116 126"/);
    assert.match(logo, /class="brand-face ld-pixel-face"/);
    assert.match(logo, /prefers-reduced-motion: reduce/);
    const still = read(file.replace('.svg', '-still.svg'));
    assert.doesNotMatch(still, /animation|ld-pf-m-flat/);
    assert.match(still, /class="ld-pf-m-smile"/);
  }
});

test('中英文 README 均使用深浅色适配的完整字标', () => {
  for (const path of ['../README.md', '../README.en.md']) {
    const doc = read(path);
    assert.match(doc, /<h1>\s*<picture>[\s\S]*?alt="Loading Lab">\s*<\/picture>\s*<\/h1>/);
    assert.doesNotMatch(doc, /^# Loading Lab$/m);
    for (const [scheme, file] of [['dark', 'icon-dark.svg'], ['light', 'icon-light.svg']]) {
      assert.ok(doc.includes(`prefers-color-scheme: ${scheme}`), `${path} 缺少 ${scheme} 主题媒体查询`);
      assert.ok(doc.includes(`docs/${file}`), `${path} → ${file}`);
      assert.ok(existsSync(new URL(file, import.meta.url)), file);
    }
  }
});

test('中英文 README 每组动图、静态图和源码链接覆盖相同编号', () => {
  const groups = [...index.matchAll(/^## (\d+(?:-\d+)?)$/gm)].map(match => match[1]);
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
