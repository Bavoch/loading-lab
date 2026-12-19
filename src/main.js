import './styles/base.css';
import './loaders/inline/inline.css';
import './loaders/inline/batch2.css';
import './loaders/inline/batch3.css';
import './loaders/inline/chromatic.css';
import './loaders/inline/typography.css';
import './loaders/scene/scene.css';
import { gallery } from './gallery.js';
import { isAdjustable, mountDiscPanel } from './disc-panel.js';
import { alignPreviewPixels } from './preview-alignment.js';
import { fitGridColumns } from './grid-columns.js';
import { isTextLoader } from './gallery-order.js';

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
  summaryEl.textContent = `${gallery.length} 款动效`;
  gridEl.innerHTML = '';

  gallery.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.loader = item.id;
    card.setAttribute('role', 'img');
    card.setAttribute('aria-label', `${index + 1}，${item.name}`);
    const scene = item.kind === 'scene';
    const previewHtml = item.html.trim() || item.text;
    if (isTextLoader(item)) card.classList.add('is-text');
    card.innerHTML = `<div class="sample"><div class="loader-preview">${previewHtml}</div></div><span class="card-number mono" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>`;
    if (scene && ['terminal', 'braille'].includes(item.id)) {
      card.querySelectorAll('.muted').forEach((el) => el.remove());
    }
    gridEl.appendChild(card);

    if (!isAdjustable(item) && typeof item.init === 'function') {
      const cleanup = item.init(card, { slow });
      if (typeof cleanup === 'function') cleanups.push(cleanup);
    }
  });
  cleanups.push(mountDiscPanel(gridEl, gallery, slow));
}

renderGrid();
const stopFittingColumns = fitGridColumns(gridEl, gallery.length);
const stopAligningPreviews = alignPreviewPixels(gridEl);

if (import.meta.hot) {
  import.meta.hot.dispose(clearTimers);
  import.meta.hot.dispose(stopFittingColumns);
  import.meta.hot.dispose(stopAligningPreviews);
}
