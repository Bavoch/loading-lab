<h1>
<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="docs/icon-dark-still.svg">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/icon-light-still.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/icon-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/icon-light.svg">
  <img src="docs/icon-light.svg" width="310" height="35" alt="Loading Lab">
</picture>
</h1>

[简体中文](README.md)

> [!NOTE]
> **AI wrote 100% of this project’s code.** Testing hasn’t covered every use case, so you may encounter bugs or compatibility issues.
>
> If something goes wrong, please [open an issue](https://github.com/Bavoch/loading-lab/issues) with your environment and steps to reproduce the problem.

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

## Use with AI

Pick a loader number and hand it to your AI coding assistant—no manual copy-pasting needed:

```text
Port loaders #05 and #91 from https://github.com/Bavoch/loading-lab into this project as inline loading components that inherit text size and color, with reduced-motion support and proper cleanup.
```

- **Direct source lookup**: Every number maps to exact file paths and line numbers in the [source index](docs/loaders.md) (or click any preview group above).
- **Generate matching loaders**: Point your AI to the [design guidelines (Chinese)](docs/design-guidelines.md) before creating new animations in the same aesthetic.

## Run locally

Some README previews adjust timing to loop together. Run the local gallery to see every animation at its original speed (Node.js 22.12+):

```bash
git clone https://github.com/Bavoch/loading-lab.git
cd loading-lab
npm ci
npm run dev
```

Open [localhost:5190](http://localhost:5190) (default).

## Contributing

- Numbers follow [gallery order](src/gallery.js); reference loaders by stable ID (e.g. `kinetic-gather`) in code.
- Read the [design guidelines (Chinese)](docs/design-guidelines.md) before submitting a loader, and include a normal-speed preview next to 12–16px text.
- Run `npm test` to verify loaders and docs, and `node docs/source-index.js` to refresh the index after reordering or moving code.

[MIT](LICENSE) © 2026 Bavoch
