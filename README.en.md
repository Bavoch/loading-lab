# Loading Lab

[简体中文](README.md) · [Static overview](docs/gallery.png) · [Design guidelines (Chinese)](docs/design-guidelines.md)

Small loading animations for AI chat, code editors, and terminals. Pair a mark with “Thinking”, “Searching files”, or “Generating a reply” to show that work is in progress without drawing attention away from the text.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/01-20.png">
  <img src="docs/gallery/01-20.webp" width="100%" alt="Loaders 01–20">
</picture>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/21-40.png">
  <img src="docs/gallery/21-40.webp" width="100%" alt="Loaders 21–40">
</picture>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/41-60.png">
  <img src="docs/gallery/41-60.webp" width="100%" alt="Loaders 41–60">
</picture>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/61-80.png">
  <img src="docs/gallery/61-80.webp" width="100%" alt="Loaders 61–80">
</picture>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/81-100.png">
  <img src="docs/gallery/81-100.webp" width="100%" alt="Loaders 81–100">
</picture>

The gallery shows **100 selected animations**. The source collection contains **402** entries in total, with [394 inline effects](src/loaders/inline/registry.js) and [8 scene effects](src/loaders/scene/registry.js) for tasks such as streaming a response or waiting for a command. The project uses plain HTML, CSS, and JavaScript, with graphics drawn in CSS, SVG, or Canvas.

## Run the gallery

We recommend Node.js 22.12 or later.

```bash
git clone https://github.com/Bavoch/loading-lab.git
cd loading-lab
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5190](http://localhost:5190). Compare all 100 animations side by side. The gallery gives each graphic a 24px slot. Try your favorites next to real text at 12–16px before picking one.

## Copy a loader

Paste this standalone version of **05 · Spark** into an HTML page. It inherits the surrounding font size and color, needs no JavaScript, and stays still when the user prefers reduced motion.

```html
<style>
  .ll-status { display: inline-flex; align-items: center; gap: .45em; }
  .ll-spark { width: 1em; height: 1em; flex: none; }
  @media (prefers-reduced-motion: no-preference) {
    .ll-spark { animation: ll-spark 2s cubic-bezier(.65, 0, .35, 1) infinite; }
  }
  @keyframes ll-spark {
    0%   { transform: rotate(0deg) scale(.55); }
    50%  { transform: rotate(90deg) scale(1); }
    100% { transform: rotate(180deg) scale(.55); }
  }
</style>

<span class="ll-status" role="status">
  <svg class="ll-spark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 1C13 8 16 11 23 12C16 13 13 16 12 23C11 16 8 13 1 12C8 11 11 8 12 1Z"/>
  </svg>
  Thinking
</span>
```

Use visible text to describe the task. On completion or failure, remove the animation and update the status.

## Find the source by number

Inspect a cell in the gallery and read its `data-loader` attribute. You can also look up a number in the browser console on the gallery page. For example, to find item 91, run the following.

```js
document.querySelectorAll('#grid [data-loader]')[91 - 1].dataset.loader
// 'kinetic-gather'
```

The number reflects the current [gallery order](src/gallery.js). Use the ID in your own code so a change in display order won't change the animation you get.

| No. | Effect | ID | Implementation |
| --- | --- | --- | --- |
| 05 | Spark | `spark` | [SVG markup](src/loaders/inline/registry.js) · [CSS animation](src/loaders/inline/inline.css) |
| 56 | Streaming text | `stream` | [Text updates](src/loaders/scene/registry.js) · [Caret](src/loaders/scene/scene.css) |
| 76 | Pinwheel | `kinetic-pinion` | [Folding and rotating SVG petals](src/loaders/inline/sequences.js) |
| 85 | Slanted strokes | `kinetic-slant` | [Lines collapsing into dots](src/loaders/inline/traces.js) |
| 91 | Folding grid | `kinetic-gather` | [Merging and splitting cells](src/loaders/inline/folds.js) |
| 99 | Glass | `chroma-lozenge` | [Light refraction on Canvas](src/loaders/inline/optics.js) |

<details>
<summary>Mount 91 · Folding grid with JavaScript</summary>

Save this example as an HTML file at the repository root and open its path on the Vite dev server. It keeps the status text accessible and releases the animation when the page closes. In a component, call `dispose()` when the task ends or the component unmounts.

```html
<span role="status" style="display:inline-flex;align-items:center;gap:.45em">
  <span id="motion" aria-hidden="true" style="display:flex"></span>
  Gathering context
</span>
<script type="module">
  import { kineticLoaders } from './src/loaders/inline/kinetic.js'

  const root = document.querySelector('#motion')
  const item = kineticLoaders.find(loader => loader.id === 'kinetic-gather')
  root.innerHTML = item.html
  const svg = root.querySelector('svg')
  svg.setAttribute('width', '1em')
  svg.setAttribute('height', '1em')
  const dispose = item.init(root, { slow: 1 })
  window.addEventListener('pagehide', dispose, { once: true })
</script>
```

The example assigns a trusted template from this repository to `innerHTML`. Use `textContent` for text from users or models. See [src/main.js](src/main.js) for the gallery's mounting logic and [clockFor](src/loaders/inline/geometric.js) for the shared animation clock.

</details>

## Development and contributions

- `npm test` checks gallery order, layout, animation loops, and cleanup.
- `npm run build` creates a static site in `dist/`.
- Before contributing, read the [design guidelines (Chinese)](docs/design-guidelines.md). Include a preview at normal speed next to text at its intended size. Check the loop boundary and reduced motion behavior.

## License

[MIT](LICENSE) © 2026 Bavoch
