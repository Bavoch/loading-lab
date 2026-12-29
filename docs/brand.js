import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { inlineLoaders } from '../src/loaders/inline/registry.js';

const glyphs = {
  L: ['10000','10000','10000','10000','10000','10000','11111'],
  A: ['01110','10001','10001','11111','10001','10001','10001'],
  D: ['11110','10001','10001','10001','10001','10001','11110'],
  I: ['111','010','010','010','010','010','111'],
  N: ['10001','10001','11001','10101','10011','10001','10001'],
  G: ['01111','10000','10000','10111','10001','10001','01110'],
  B: ['11110','10001','10001','11110','10001','10001','11110'],
};

const face = inlineLoaders.find(item => item.id === 'pixel-face').html;
const features = face.slice(face.indexOf('>') + 1, face.indexOf('</svg>'));
const smile = features.slice(0, features.indexOf('<rect class="ld-pf-m-flat"'));
const css = readFileSync(new URL('../src/loaders/inline/inline.css', import.meta.url), 'utf8');
const motion = css.match(/^\.ld-pixel-face :is[\s\S]+?(?=\n\n)/m)?.[0];
if (!motion?.includes('@keyframes ld-pf-m-o')) throw Error('请核对像素表情动画的样式入口');

const lime = '#bbff2b';
const note = '<!-- 由 node docs/brand.js 生成 -->';
const attrs = 'xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Loading Lab" shape-rendering="crispEdges"';

function wordmark(ink, accent, animated) {
  let cursor = 0;
  const letters = Array.from('LOADING LAB', letter => {
    const x = cursor;
    if (letter === ' ') {
      cursor += 3;
      return '';
    }
    if (letter === 'O') {
      cursor += 8;
      // 原表情在 24 格画布中占 18 格，去掉四周留白后恰好与七行字模等高。
      return `  <svg class="brand-face ld-pixel-face" x="${x * 18 - 21}" y="-21" width="168" height="168" viewBox="0 0 24 24" fill="${accent}">${animated ? features : smile}</svg>`;
    }
    const rows = glyphs[letter];
    cursor += rows[0].length + 1;
    const d = rows.flatMap((row, y) => Array.from(row.matchAll(/1+/g), run =>
      `M${x + run.index} ${y}h${run[0].length}v1H${x + run.index}Z`)).join('');
    return `  <path transform="scale(18)" d="${d}"/>`;
  });
  return `<svg ${attrs} viewBox="0 0 ${(cursor - 1) * 18} 126" fill="${ink}">
  ${note}
${animated ? `  <style>
${motion}
@media (prefers-reduced-motion: reduce) {
  .brand-face :is(rect,path){animation:none}
}
  </style>` : ''}
${letters.filter(Boolean).join('\n')}
</svg>
`;
}

export const brandAssets = {
  ...Object.fromEntries([['dark', '#f2f6e9', lime], ['light', '#0c100e', '#527c00']].flatMap(
    ([scheme, ink, accent]) => [
      [`icon-${scheme}.svg`, wordmark(ink, accent, true)],
      [`icon-${scheme}-still.svg`, wordmark(ink, accent, false)],
    ],
  )),
  '../public/favicon.svg': `<svg ${attrs} viewBox="1 1 22 22" fill="${lime}">
  ${note}
  <rect x="1" y="1" width="22" height="22" rx="4" fill="#0c100e"/>
  ${smile}
</svg>
`,
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [file, body] of Object.entries(brandAssets)) {
    writeFileSync(new URL(file, import.meta.url), body);
  }
}
