import './styles/base.css';
import './loaders/inline/inline.css';
import './loaders/inline/batch2.css';
import './loaders/inline/batch3.css';
import './loaders/inline/chromatic.css';
import './loaders/inline/typography.css';
import './loaders/scene/scene.css';
import { inlineLoaders } from './loaders/inline/registry.js';
import { sceneLoaders } from './loaders/scene/registry.js';
import { alignPreviewPixels } from './preview-alignment.js';
import { isTextLoader, spreadGalleryOrder } from './gallery-order.js';

// 固定款式而不是序号，避免重新编号后误删其他作品。
const removedLoaders = new Set([
  'pie', 'triangle', 'split-square', 'hex-rotate', 'prism', 'twin-bar',
  'corner-lock', 'compass', 'zigzag', 'matrix-cross', 'two-by-three', 'quote-morph',
  'braille-fine',
  'soft-square', 'axial-star', 'wandering-counter', 'half-beat', 'facet-pleat', 'edge-flip',
  'corner-roll', 'three-in-line', 'cardinal-dots', 'checker-ink', 'morse-space',
  'offset-rows', 'pixel-type', 'core-weight', 'binary-carry', 'long-point', 'yielding-corner',
  'arch-bead', 'inward-line', 'string-joint', 'walking-gap', 'marching-fold', 'broken-unison',
  'overprint', 'round-window', 'isometric-lines', 'sliced-lozenge', 'confocal', 'shear-cut',
  'inside-corner', 'changing-bevel', 'two-beat', 'binary-nib', 'threshold', 'paren-space',
  'colon-tail', 'not-equal', 'slash-pair', 'question-dot', 'hash-weave', 'root-sign',
  'geometric-091', 'geometric-092', 'geometric-093', 'geometric-094', 'geometric-095',
  'geometric-096', 'geometric-097', 'geometric-098', 'geometric-099', 'geometric-100',
  'geometric-101', 'geometric-102', 'geometric-103', 'geometric-104', 'geometric-105',
  'geometric-106', 'geometric-108', 'geometric-109', 'geometric-111', 'geometric-113',
  'geometric-114', 'geometric-115', 'geometric-116', 'geometric-118', 'geometric-119',
  'geometric-120', 'geometric-121', 'geometric-122', 'geometric-124', 'geometric-125',
  'geometric-127', 'geometric-128', 'geometric-131', 'geometric-132', 'geometric-133',
  'geometric-134', 'geometric-136', 'geometric-138', 'geometric-139', 'geometric-140',
  'grid-shuffle', 'cross-knot', 'percent-ink', 'prompt-mark',
  'coding-ast-branch', 'coding-diff-merge', 'coding-refactor-swap', 'coding-compile-lock',
  'coding-caret-echo', 'coding-code-fold', 'coding-fork-rejoin', 'coding-focus-crosshair',
  'coding-autocomplete', 'coding-sandbox-align', 'coding-lint-align', 'coding-latent-morph',
  'coding-async-queue', 'coding-retrieval-pulse', 'coding-bit-shift', 'coding-dependency-trace',
  'coding-token-compress', 'coding-stepper-dial', 'coding-attention-heads', 'coding-call-stack',
  'coding-shard-unify', 'coding-plane-glide', 'coding-bezier', 'coding-aperture',
  'geometric-002', 'geometric-005', 'geometric-007', 'geometric-009', 'geometric-010',
  'geometric-012', 'geometric-014', 'geometric-018', 'geometric-019', 'geometric-020',
  'geometric-021', 'geometric-023', 'geometric-024', 'geometric-025', 'geometric-027',
  'geometric-028', 'geometric-030', 'geometric-031', 'geometric-032', 'geometric-035',
  'geometric-036', 'geometric-042', 'geometric-043', 'geometric-044', 'geometric-045',
  'geometric-046', 'geometric-047', 'geometric-048', 'geometric-049', 'geometric-050',
  'geometric-051', 'geometric-052', 'geometric-053', 'geometric-054', 'geometric-056',
  'geometric-057', 'geometric-058', 'geometric-060', 'geometric-061', 'geometric-062',
  'geometric-064', 'geometric-070', 'geometric-071', 'geometric-075', 'geometric-077',
  'geometric-078', 'geometric-080', 'geometric-081', 'geometric-082', 'geometric-083',
  'geometric-084', 'geometric-085', 'geometric-087', 'geometric-088', 'geometric-089',
  'braille',
  'geometric-001', 'dial-tick', 'coding-iterative-loop', 'spark-twin', 'arc',
  'geometric-068', 'geometric-006', 'geometric-037', 'geometric-063', 'geometric-041',
  'atelier-shutter-breathe', 'atelier-nested-squares', 'atelier-capsule-swap', 'atelier-arc-bridge',
  'atelier-diamond-iris', 'atelier-tri-fold', 'atelier-venn-breathe', 'atelier-sine-ribbon',
  'atelier-layer-lift', 'atelier-corner-orbit', 'atelier-horizon-rise',
  'atelier-orbit-chase',
  'atelier-pinball-drop',
  'atelier-step-roll', 'atelier-slider-wave', 'atelier-organic-cells',
  'chroma-aurora-ribbon', 'chroma-prism-weave',
  'pair', 'triangle-dash', 'coding-context-window', 'geometric-038',
  'text-breathe', 'text-reveal', 'letter-drop', 'digit-reel', 'kern-pair',
  'last-cell', 'word-stress', 'word-space', 'word-rule', 'tracking-type',
  'casefold-type',
  'typo-split-horizon', 'typo-aperture-wipe', 'typo-bracket-hug', 'typo-caret-walk',
  'typo-margin-crop', 'typo-quote-frame', 'typo-overline-chase', 'typo-strike-revise',
  'typo-ellipsis-rule', 'typo-slash-divider', 'swim-fish',
  'scramble', 'coding-scope-brackets', 'geometric-117', 'geometric-135',
  'coding-reasoning-orbit', 'coding-checksum', 'coding-syntax-scan', 'geometric-029',
  'eclipse', 'firecracker', 'coding-parallel-tracks', 'geometric-137',
  'atelier-zipper-weave', 'geometric-039', 'geometric-040', 'atelier-elevator-shaft',
]);
const ALL = spreadGalleryOrder(
  [
    ...inlineLoaders.map((item) => ({ ...item, kind: 'inline' })),
    ...sceneLoaders.map((item) => ({ ...item, kind: 'scene' })),
  ].filter((item) => !removedLoaders.has(item.id)),
);

const slow = matchMedia('(prefers-reduced-motion: reduce)').matches ? 3 : 1;

const gridEl = document.getElementById('grid');
const summaryEl = document.getElementById('summary');

let cleanups = [];

function clearTimers() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
}

function renderGrid() {
  clearTimers();
  summaryEl.textContent = `${ALL.length} 款动效`;
  gridEl.innerHTML = '';

  ALL.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.loader = item.id;
    card.setAttribute('role', 'img');
    card.setAttribute('aria-label', `${index + 1}，${item.name}`);
    const scene = item.kind === 'scene';
    const previewHtml = item.html.trim() || item.text;
    if (isTextLoader(item)) card.classList.add('is-text');
    card.innerHTML = `<div class="sample"><div class="loader-preview">${previewHtml}</div></div><span class="card-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>`;
    if (scene && ['terminal', 'braille'].includes(item.id)) {
      card.querySelectorAll('.muted').forEach((el) => el.remove());
    }
    gridEl.appendChild(card);

    if (typeof item.init === 'function') {
      const cleanup = item.init(card, { slow });
      if (typeof cleanup === 'function') cleanups.push(cleanup);
    }
  });
}

renderGrid();
const stopAligningPreviews = alignPreviewPixels(gridEl);

if (import.meta.hot) {
  import.meta.hot.dispose(clearTimers);
  import.meta.hot.dispose(stopAligningPreviews);
}
