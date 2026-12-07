# Loading Lab 开发与创作约定

- 始终使用中文沟通。
- 新增或调整任何 loading 动效前，**必须先阅读 [docs/design-guidelines.md](docs/design-guidelines.md)**，严格遵守其中的审美标准、尺寸/配色约束与避坑清单（禁止常规圆环、三点跳动、常规波形、发光/阴影/渐变装饰）。
- 默认主力方向是「随文字使用的 1em 精致小动效」：样式写入 `src/loaders/inline/inline.css`，条目注册到 `src/loaders/inline/registry.js`。
- 所有 JS 驱动动效必须通过 `init(root, { slow })` 作用域化实现并返回清理函数，避免全局选择器与定时器泄漏。
- 动效仅引用 `src/styles/base.css` 中的语义主题变量，确保浅色/深色主题与 `prefers-reduced-motion` 均正常表现。
