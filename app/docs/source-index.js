import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gallery } from '../src/gallery.js';

const here = import.meta.url;
const groupSize = 20;
const files = ['inline', 'scene'].flatMap(kind => {
  const dir = new URL(`../src/loaders/${kind}/`, here);
  return readdirSync(dir)
    .filter(file => /\.(js|css)$/.test(file) && !file.endsWith('.test.js'))
    .map(file => ({
      kind, file,
      lines: readFileSync(new URL(file, dir), 'utf8').split('\n'),
    }));
});

function link(item, label, extension, matches, optional = false) {
  const hits = files
    .filter(({ kind, file }) => kind === item.kind && file.endsWith(extension))
    .flatMap(({ file, lines }) => {
      const index = lines.findIndex(matches);
      return index === -1 ? [] : [`../src/loaders/${item.kind}/${file}#L${index + 1}`];
    });
  if (optional && !hits.length) return null;
  if (hits.length !== 1) throw new Error(`${item.id} · ${label} 匹配到 ${hits.length} 个文件`);
  return `[${label}](${hits[0]})`;
}

function sources(item) {
  const { id, name, html, text, init } = item;
  const links = [link(item, id, '.js', line => line.includes(`'${name}'`))];
  // 这些系列的条目只声明参数，逐帧绘制在另一个函数中。
  if (id.startsWith('geometric-')) {
    const number = id.slice('geometric-'.length);
    links.push(link(item, 'SVG', '.js', line => line.includes(`// ${number} ·`)));
  } else if (id.startsWith('chroma-')) {
    const key = id.slice('chroma-'.length).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    const renderer = `${key}Renderer`;
    links.push(link(item, 'Canvas', '.js', line =>
      line.includes(`function ${renderer}(`) || line.includes(`const ${renderer} =`)));
  } else if (html.includes('data-frame')) {
    links.push(link(item, 'JS', '.js', line => line.startsWith('const frameMorph =')));
  }
  // 忽略共用的尺寸和颜色选择器，定位到这一款的样式。
  const classes = [...(html || text).matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/));
  const shared = ['ld', 'pri', 'trk', 'ld-code', 'ld-m3', 'ld-geometric'];
  const selectors = new Set(classes.filter(c => !shared.includes(c)));
  const css = link(item, 'CSS', '.css', line => selectors.has(line.match(/^\.([\w-]+)/)?.[1]), !!init);
  if (css) links.push(css);
  return links.join(' · ');
}

export function sourceIndex() {
  const number = n => String(n).padStart(2, '0');
  const ranges = Array.from({ length: Math.ceil(gallery.length / groupSize) }, (_, i) => {
    const start = i * groupSize + 1;
    const end = Math.min((i + 1) * groupSize, gallery.length);
    return start === end ? number(start) : `${number(start)}-${end}`;
  });
  const lines = [
    '# 动效源码 · Source index', '',
    '[中文展廊](../README.md) · [English gallery](../README.en.md)', '',
    '点击 ID 查看定义。旁边的链接指向配套样式或绘制函数。', '',
    'Select an ID for the definition or an adjacent link for styles or drawing code.', '',
    ranges.map(range => `[${range}](#${range})`).join(' · '), '',
  ];
  ranges.forEach((range, i) => {
    const start = i * groupSize;
    lines.push(`## ${range}`, '', '| # | 名称 | 源码 · Source |', '| --- | --- | --- |');
    gallery.slice(start, start + groupSize).forEach((item, j) => {
      lines.push(`| ${number(start + j + 1)} | ${item.name} | ${sources(item)} |`);
    });
    lines.push('');
  });
  lines.push('[行内动效 · Inline](../src/loaders/inline/registry.js) · [场景动效 · Scenes](../src/loaders/scene/registry.js) · [挂载示例 · Integration](../src/main.js)', '');
  return lines.join('\n');
}

if (process.argv[1] === fileURLToPath(here)) {
  writeFileSync(new URL('loaders.md', here), sourceIndex());
}
