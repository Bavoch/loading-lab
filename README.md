# Loading Lab

[English](README.en.md) · [静态全图](docs/gallery.png) · [动效设计准则](docs/design-guidelines.md)

为 AI 对话、代码编辑器和命令行工具设计的小型加载动效。把图标放在「正在思考」「检索文件」或「生成回复」旁边，让人看得出任务还在继续，也能专心读文字。

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/01-20.png">
  <img src="docs/gallery/01-20.webp" width="100%" alt="加载动效 01–20">
</picture>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/21-40.png">
  <img src="docs/gallery/21-40.webp" width="100%" alt="加载动效 21–40">
</picture>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/41-60.png">
  <img src="docs/gallery/41-60.webp" width="100%" alt="加载动效 41–60">
</picture>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/61-80.png">
  <img src="docs/gallery/61-80.webp" width="100%" alt="加载动效 61–80">
</picture>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/81-100.png">
  <img src="docs/gallery/81-100.webp" width="100%" alt="加载动效 81–100">
</picture>

展廊精选 **100 款**，每格左上角是编号。源码中共有 **402 款**，其中 [394 款行内动效](src/loaders/inline/registry.js) 随文字使用，另有 [8 款场景动效](src/loaders/scene/registry.js) 用于流式输出、终端等待等场景。项目用原生 HTML、CSS 和 JavaScript 编写，图形由 CSS、SVG 或 Canvas 绘制。

## 在本地预览展廊

推荐使用 Node.js 22.12 或更高版本。克隆项目后启动 Vite，即可同时比较展廊里的 100 款动效。

```bash
git clone https://github.com/Bavoch/loading-lab.git
cd loading-lab
npm ci
npm run dev
```

打开终端显示的地址，默认是 [localhost:5190](http://localhost:5190)。展廊为图形提供 24px 的展示位。选好后，建议再放到实际界面的 12–16px 文字旁看看。

## 直接用一款

下面是 **05 · 四角星** 的独立版本。复制到 HTML 即可运行，无需 JavaScript。图形跟随文字的字号和颜色，开启「减少动态效果」时保持静止。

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

用可读的文字说明当前任务。任务结束或失败时，移除动效并更新状态文字。

## 按编号找源码

在展廊中用浏览器开发者工具选中格子，读取 `data-loader`。也可以在展廊页面的控制台中按编号查询，例如第 91 款。

```js
document.querySelectorAll('#grid [data-loader]')[91 - 1].dataset.loader
// 'kinetic-gather'
```

编号由[展廊顺序](src/gallery.js)决定。复用时用 ID 查找，调整展廊顺序后仍能选中同一款。

| 编号 | 动效 | ID | 实现 |
| --- | --- | --- | --- |
| 05 | 四角星 | `spark` | [SVG 结构](src/loaders/inline/registry.js) · [CSS 动画](src/loaders/inline/inline.css) |
| 56 | 流式输出 | `stream` | [文字更新](src/loaders/scene/registry.js) · [光标](src/loaders/scene/scene.css) |
| 76 | 旋瓣 | `kinetic-pinion` | [SVG 花瓣的展开与转动](src/loaders/inline/sequences.js) |
| 85 | 斜笔接力 | `kinetic-slant` | [线段与圆点的交替](src/loaders/inline/traces.js) |
| 91 | 归格 | `kinetic-gather` | [方格的合并与拆分](src/loaders/inline/folds.js) |
| 99 | 琉璃 | `chroma-lozenge` | [Canvas 曲面折光](src/loaders/inline/optics.js) |

<details>
<summary>在项目中挂载带有 JavaScript 动画的 91「归格」</summary>

在仓库根目录创建一个临时 HTML 文件，运行开发服务后打开对应路径。这个例子保留了状态文字，并在页面离开时释放动画。集成到组件时，在组件卸载或任务结束时调用 `dispose()`。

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
  window.addEventListener('pagehide', dispose, { once: true })
</script>
```

这里只向 `innerHTML` 写入仓库自带的模板。来自用户或模型的文字请用 `textContent` 设置。更多挂载方式见 [src/main.js](src/main.js)，共享动画时钟见 [clockFor](src/loaders/inline/geometric.js)。

</details>

## 开发与贡献

- `npm test` 检查展廊编号、布局、动画循环和资源清理。
- `npm run build` 生成可静态托管的 `dist/` 目录。
- 新增动效前请阅读[设计准则](docs/design-guidelines.md)。提交时附一段原速预览，展示动效在文字旁的实际大小，并检查循环接缝和减少动态效果设置。

## 许可证

[MIT](LICENSE) © 2026 Bavoch
