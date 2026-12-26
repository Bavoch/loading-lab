# Loading Lab

[简体中文](README.md) · [Examples](#examples) · [Run locally](#run-locally) · [Static overview](docs/gallery.png)

100 minimal loading animations for AI tools. Click a group to look up a loader’s source code by number.

<a href="docs/loaders.md#01-20">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/01-20.png">
    <img src="docs/gallery/01-20.webp" width="100%" alt="Loaders 01–20. View source code for this group.">
  </picture>
</a>

<a href="docs/loaders.md#21-40">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/21-40.png">
    <img src="docs/gallery/21-40.webp" width="100%" alt="Loaders 21–40. View source code for this group.">
  </picture>
</a>

<a href="docs/loaders.md#41-60">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/41-60.png">
    <img src="docs/gallery/41-60.webp" width="100%" alt="Loaders 41–60. View source code for this group.">
  </picture>
</a>

<a href="docs/loaders.md#61-80">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/61-80.png">
    <img src="docs/gallery/61-80.webp" width="100%" alt="Loaders 61–80. View source code for this group.">
  </picture>
</a>

<a href="docs/loaders.md#81-100">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/81-100.png">
    <img src="docs/gallery/81-100.webp" width="100%" alt="Loaders 81–100. View source code for this group.">
  </picture>
</a>

## Examples

**05 · Spark** uses only SVG and CSS. Paste the snippet into an HTML page. The icon inherits the surrounding text size and color and stays still when reduced motion is enabled.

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

When the task finishes or fails, remove the icon and update the status text. Find any other loader by number in the [source index](docs/loaders.md).

<details>
<summary>91 · Folding grid (JavaScript)</summary>

Save this snippet as `demo.html` in the repository root. [Start the dev server](#run-locally) and open `/demo.html` on that server.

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
  window.addEventListener('pagehide', event => {
    if (!event.persisted) dispose()
  })
</script>
```

In a component, call `dispose()` when the task ends or the component unmounts. Only pass trusted templates to `innerHTML`. Use `textContent` for text from users or models.

</details>

## Run locally

We recommend Node.js 22.12 or later.

```bash
git clone https://github.com/Bavoch/loading-lab.git
cd loading-lab
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5190](http://localhost:5190). Some previews use slightly different timing to loop together. The local gallery plays each animation at its original speed.

## Contributing

- Numbers follow the [gallery order](src/gallery.js). Use stable IDs like `kinetic-gather` in your code.
- Read the [design guidelines (Chinese)](docs/design-guidelines.md) before adding a loader. Include a preview at normal speed alongside 12–16px text.
- Run `npm test` to check animations, layout, and documentation. Run `node docs/source-index.js` to refresh the index after reordering loaders or moving code.
- Run `npm run build` to generate a static site in `dist/`.

[MIT](LICENSE) © 2026 Bavoch
