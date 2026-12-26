# Loading Lab

[English](README.en.md) · [使用示例](#使用示例) · [本地预览](#本地预览) · [静态全图](docs/gallery.png)

为 AI 工具设计的 100 款极简加载动效。点击任意一组，按编号查看源码。

<a href="docs/loaders.md#01-20">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/01-20.png">
    <img src="docs/gallery/01-20.webp" width="100%" alt="加载动效 01–20，查看本组源码">
  </picture>
</a>

<a href="docs/loaders.md#21-40">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/21-40.png">
    <img src="docs/gallery/21-40.webp" width="100%" alt="加载动效 21–40，查看本组源码">
  </picture>
</a>

<a href="docs/loaders.md#41-60">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/41-60.png">
    <img src="docs/gallery/41-60.webp" width="100%" alt="加载动效 41–60，查看本组源码">
  </picture>
</a>

<a href="docs/loaders.md#61-80">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/61-80.png">
    <img src="docs/gallery/61-80.webp" width="100%" alt="加载动效 61–80，查看本组源码">
  </picture>
</a>

<a href="docs/loaders.md#81-100">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/81-100.png">
    <img src="docs/gallery/81-100.webp" width="100%" alt="加载动效 81–100，查看本组源码">
  </picture>
</a>

## 使用示例

**05 · 四角星** 只用 SVG 和 CSS。将下面的代码复制到 HTML 页面，图标会随文字的字号和颜色变化。开启「减少动态效果」时，图标保持静止。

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
  正在思考
</span>
```

任务完成或失败时，移除图标并更新状态文字。其他动效可在[源码索引](docs/loaders.md)中按编号查找。

<details>
<summary>91 · 归格（JavaScript）</summary>

将下面的代码保存为仓库根目录下的 `demo.html`。启动[本地预览](#本地预览)，在预览地址后加上 `/demo.html` 即可查看。

```html
<span role="status" style="display:inline-flex;align-items:center;gap:.45em">
  <span id="motion" aria-hidden="true" style="display:flex"></span>
  汇总线索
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

任务结束或组件卸载时，调用 `dispose()` 停止动画。`innerHTML` 只用于可信模板，用户或模型生成的文本请用 `textContent`。

</details>

## 本地预览

推荐使用 Node.js 22.12 或更高版本。

```bash
git clone https://github.com/Bavoch/loading-lab.git
cd loading-lab
npm ci
npm run dev
```

打开终端显示的地址，默认是 [localhost:5190](http://localhost:5190)。为让同组动效一起循环，部分预览调整了节奏。本地展廊保留原速。

## 开发与贡献

- [展廊顺序](src/gallery.js)决定编号。代码中请使用稳定的 ID，例如 `kinetic-gather`。
- 新增动效前请阅读[设计准则](docs/design-guidelines.md)。提交时附上动效在 12–16px 文字旁的原速预览。
- `npm test` 检查动效、布局和文档。修改展廊或源码位置后，用 `node docs/source-index.js` 更新索引。
- `npm run build` 将静态站点输出到 `dist/`。

[MIT](LICENSE) © 2026 Bavoch
