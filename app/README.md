<h1>
<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="docs/icon-dark-still.svg">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/icon-light-still.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/icon-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/icon-light.svg">
  <img src="docs/icon-light.svg" width="310" height="35" alt="Loading Lab">
</picture>
</h1>

[English](README.en.md)

为 AI 工具设计的 101 款极简加载动效。点击任意一组，按编号查看源码。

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

<a href="docs/loaders.md#101">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/gallery/121.png">
    <img src="docs/gallery/121.webp" width="10%" alt="101 琥珀珠，查看源码">
  </picture>
</a>

## 使用方式

选好编号，直接交给你的 AI 编码助手即可——无需手动拆分样式或脚本：

```text
把 https://github.com/Bavoch/loading-lab 里的 05 和 91 号动效移植到当前项目，封装为行内加载组件，跟随文字字号与颜色，并保留减少动态效果与清理逻辑。
```

- **精准定位源码**：所有编号对应的源码行号与样式入口都在[源码索引](docs/loaders.md)中，点击上方任意一组也可直达。
- **扩展同风格动效**：如需让 AI 创作新款式，让它先阅读[设计准则](docs/design-guidelines.md)。

## 本地预览

README 动图为对齐循环调整了部分节奏，本地展廊以原速运行（需 Node.js 22.12+）：

```bash
git clone https://github.com/Bavoch/loading-lab.git
cd loading-lab
npm ci
npm run dev
```

默认访问 [localhost:5190](http://localhost:5190)。

## 开发与贡献

- [展廊顺序](src/gallery.js)决定编号，代码中请使用稳定 ID（如 `kinetic-gather`）。
- 提交新动效前请先阅读[设计准则](docs/design-guidelines.md)，并附 12–16px 文字旁的原速预览。
- 运行 `npm test` 校验动效与文档，改动顺序或源码位置后运行 `node docs/source-index.js` 更新索引。

[MIT](LICENSE) © 2026 Bavoch
