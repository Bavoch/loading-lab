import { discDefaults } from './loaders/inline/chromatic.js';
import './styles/disc-panel.css';

const fields = [
  ['speed', '播放速度', '播放速度', .1, 3],
  ['travel', '光带位移', '浮动幅度', 0, 1.4],
  ['bend', '光带弯曲', '亮面倾斜', 0, 2],
  ['spread', '光带宽度', '亮面大小', .5, 1.6],
  ['light', '交叠高光', '珠光强度', 0, 2],
  ['edgeStrength', '边缘亮度', '边缘亮度', 0, 2],
];

function loadSettings(key) {
  const settings = { ...discDefaults };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const [name, , , min, max] of fields) {
      const value = saved?.[name];
      if (Number.isFinite(value) && value >= min && value <= max) settings[name] = value;
    }
  } catch { /* 禁用存储时仍可在本页调节。 */ }
  return settings;
}

export const isAdjustable = item => ['chroma-film', 'chroma-nacre'].includes(item.id);

export function mountDiscPanel(grid, gallery, slow) {
  const entries = [];
  const openSettings = document.getElementById('open-settings');
  const panel = document.createElement('section');
  panel.id = panel.className = 'disc-panel';
  panel.hidden = true;
  panel.tabIndex = -1;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-labelledby', 'disc-panel-title');
  panel.innerHTML = `
    <header class="disc-window-head" title="按住拖动浮窗">
      <div class="disc-drag">
        <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="1.2"/><circle cx="9" cy="3" r="1.2"/><circle cx="3" cy="7" r="1.2"/><circle cx="9" cy="7" r="1.2"/><circle cx="3" cy="11" r="1.2"/><circle cx="9" cy="11" r="1.2"/></svg>
        <h2 id="disc-panel-title">动效参数</h2>
      </div>
      <button type="button" class="disc-reset">恢复默认</button>
      <button type="button" class="disc-close" aria-label="关闭动效参数">×</button>
    </header>
    <div class="disc-options" role="group" aria-label="动效款式"></div>
    <div class="disc-body">
      <div class="disc-preview"><div></div><span class="mono">3×</span></div>
      <div class="disc-fields"></div>
    </div>`;
  const head = panel.querySelector('.disc-window-head');
  const preview = panel.querySelector('.disc-preview div');
  const controls = panel.querySelector('.disc-fields');
  let active, stopPreview, repaintPreview;
  let position = { x: 8, y: 8 };
  let positioned = false;
  let lastOpener = openSettings;
  let drag = null;

  function apply() {
    active.repaint();
    repaintPreview?.();
    try { localStorage.setItem(active.key, JSON.stringify(active.settings)); } catch { /* 仅本页生效 */ }
  }

  function renderFields() {
    controls.replaceChildren();
    for (const [name, film, nacre, min, max] of fields) {
      const label = active.item.id === 'chroma-film' ? film : nacre;
      const row = document.createElement('div');
      row.innerHTML = `<span>${label}</span>
        <input type="range" aria-label="${label}">
        <input type="number" class="mono" aria-label="${label}倍数" inputmode="decimal"><span>×</span>`;
      const [range, number] = row.querySelectorAll('input');
      for (const input of [range, number]) {
        Object.assign(input, { min, max, step: .01, value: active.settings[name].toFixed(2) });
        input.oninput = () => {
          if (!input.validity.valid || !Number.isFinite(input.valueAsNumber)) return;
          active.settings[name] = input.valueAsNumber;
          if (input === range) number.value = range.valueAsNumber.toFixed(2);
          else range.value = number.value;
          apply();
        };
      }
      number.onchange = () => {
        if (Number.isFinite(number.valueAsNumber)) {
          range.value = number.value;
          range.oninput();
        }
      };
      number.onblur = () => { number.value = active.settings[name].toFixed(2); };
      controls.append(row);
    }
  }

  function startPreview() {
    stopPreview?.();
    preview.replaceChildren();
    preview.innerHTML = active.item.html;
    stopPreview = active.item.init(preview, { ...active.options, onReady: fn => { repaintPreview = fn; } });
    repaintPreview?.();
  }

  function stopActivePreview() {
    stopPreview?.();
    stopPreview = null;
    repaintPreview = null;
    preview.replaceChildren();
  }

  function syncExpanded() {
    const expanded = String(!panel.hidden);
    openSettings.setAttribute('aria-expanded', expanded);
    for (const entry of entries) entry.trigger.setAttribute('aria-expanded', expanded);
  }

  function place(x, y) {
    const rect = panel.getBoundingClientRect();
    const margin = 8;
    const maxX = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxY = Math.max(margin, window.innerHeight - rect.height - margin);
    const left = Math.min(Math.max(margin, x), maxX);
    const top = Math.min(Math.max(margin, y), maxY);
    position = { x: left, y: top };
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  }

  function select(entry) {
    if (active === entry) return;
    stopActivePreview();
    active = entry;
    for (const other of entries) other.tab.setAttribute('aria-pressed', String(other === entry));
    renderFields();
    if (!panel.hidden) startPreview();
  }

  function openPanel(entry, opener) {
    lastOpener = opener;
    select(entry);
    if (!panel.hidden) return;
    panel.hidden = false;
    startPreview();
    if (!positioned) {
      positioned = true;
      const rect = panel.getBoundingClientRect();
      place((window.innerWidth - rect.width) / 2, (window.innerHeight - rect.height) / 2);
    } else {
      place(position.x, position.y);
    }
    syncExpanded();
    panel.focus({ preventScroll: true });
  }

  function closePanel() {
    if (panel.hidden) return;
    panel.hidden = true;
    stopActivePreview();
    syncExpanded();
    lastOpener?.focus({ preventScroll: true });
  }

  head.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button')) return;
    const rect = panel.getBoundingClientRect();
    drag = { id: event.pointerId, dx: event.clientX - rect.left, dy: event.clientY - rect.top };
    panel.classList.add('is-dragging');
    try { head.setPointerCapture?.(event.pointerId); } catch { /* 无需捕获时仍跟随指针 */ }
    event.preventDefault();
  });
  head.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    place(event.clientX - drag.dx, event.clientY - drag.dy);
  });
  const endDrag = event => {
    if (!drag || drag.id !== event.pointerId) return;
    drag = null;
    panel.classList.remove('is-dragging');
    try { head.releasePointerCapture?.(event.pointerId); } catch { /* 已释放 */ }
  };
  head.addEventListener('pointerup', endDrag);
  head.addEventListener('pointercancel', endDrag);
  const keepInView = () => {
    if (!panel.hidden) place(position.x, position.y);
  };
  window.addEventListener('resize', keepInView);
  const onKeydown = event => {
    if (event.key === 'Escape' && !panel.hidden) closePanel();
  };
  document.addEventListener('keydown', onKeydown);

  gallery.forEach((item, index) => {
    if (!isAdjustable(item)) return;
    const card = grid.children[index];
    const key = `loading-lab:${item.id}:v1`;
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = `${index + 1}  ${item.name}`;
    panel.querySelector('.disc-options').append(tab);
    const entry = { tab, item, key, settings: loadSettings(key) };
    entries.push(entry);
    entry.options = { slow, settings: entry.settings, timeline: { time: .6 } };
    entry.stop = item.init(card, { ...entry.options, onReady: fn => { entry.repaint = fn; } });
    tab.onclick = () => openPanel(entry, lastOpener);
    card.removeAttribute('role');
    card.removeAttribute('aria-label');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'disc-trigger';
    trigger.setAttribute('aria-label', `调节 ${tab.textContent}`);
    trigger.setAttribute('aria-controls', panel.id);
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = '<span>调节</span>';
    trigger.onclick = () => openPanel(entry, trigger);
    card.append(trigger);
    entry.trigger = trigger;
  });
  if (!entries.length) return () => {};
  document.body.append(panel);
  select(entries[0]);
  openSettings.setAttribute('aria-haspopup', 'dialog');
  openSettings.setAttribute('aria-expanded', 'false');
  openSettings.onclick = () => openPanel(active, openSettings);
  panel.querySelector('.disc-reset').onclick = () => {
    Object.assign(active.settings, discDefaults);
    renderFields();
    apply();
  };
  panel.querySelector('.disc-close').onclick = closePanel;
  return () => {
    openSettings.onclick = null;
    openSettings.removeAttribute('aria-expanded');
    window.removeEventListener('resize', keepInView);
    document.removeEventListener('keydown', onKeydown);
    stopActivePreview();
    entries.forEach(entry => { entry.stop(); entry.trigger.remove(); });
    panel.remove();
  };
}
