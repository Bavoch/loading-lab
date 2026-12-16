---
schema: pandago-project-v2
status: draft
last_verified: 2026-12-14
verification_scope: local-browser
---

# Loading Lab

## 产品概述

面向 AI 相关工具的 Loading 动效实验场，素材共 356 款：348 款随文字使用，8 款用于独立场景。当前展廊以编号网格展示其中 75 款动效（包含图形与文字型作品），已从展廊移除的款式保留在素材中。

- 类型: Web 应用
- 技术栈: `Vite`, `HTML`, `CSS`, `JavaScript`
- 目标人群: AI 产品设计工程师与独立开发者

## 功能

- 随文字使用的 348 款小尺寸动效（样式按 1em 编写）
- 展示位统一按 24px 绘制，素材按展示尺寸直接绘制
- 面向 AI 工具具体等待场景的 8 款场景化动效
- 深色展廊，顶部展示标题与当前数量，每格左上角显示连续序号
- 动效统一使用灰白主色，保留轨道、拖尾和呼吸效果的透明度层次
- 线性轮廓以 24px 画布上的 2px 为基准，保留实心图形与虚线节奏
- `prefers-reduced-motion` 降级支持
- 按模块拆分的 CSS 与注册表结构，便于新增实验款式或抽离到其他产品

## 卖点

- 零框架依赖，打开 Vite 开发服务即可热更新调参
- 动效与宿主主题解耦，仅依赖语义 CSS 变量，可直接迁移复用

## 当前状态

展廊采用居中的深色正方形网格，最大宽度 1040px；当前保留 75 款动效，按展示顺序连续编号 01–75。已移除的素材保留在注册表中不参与展廊。方框描边的底轨和移动描边共用 4px 圆角，其他动效的小方块保持直角。现存图形直接在展示尺寸绘制，关键坐标优先取整数，轮廓线宽以 2px 为基准；展廊不再对素材进行缩放或线宽补偿。连续旋转、曲线与移动保留插值，视觉效果会随动画阶段变化。

新增的 15 款随文字动效使用 SVG 与共享动画时钟，按形态混排进展廊。已在 1280px 和 320px 宽度下核对数量、连续编号和页面宽度。

## 设计准则

新增或迭代动效前请先阅读 [docs/design-guidelines.md](docs/design-guidelines.md)（包含审美标准、避坑清单、尺寸/配色规范与 AI 创作自检表）。

## 本地运行

使用 Node.js 22.12 或更高版本。

```bash
git clone https://github.com/Bavoch/loading-lab.git
cd loading-lab
npm ci
npm run dev
```

打开终端打印的地址，默认是 http://localhost:5190。运行 `npm test` 检查展廊条目，运行 `npm run build` 生成静态文件到 `dist/`。

## 按编号查找源码

在浏览器开发者工具中选中动效卡片，读取 `data-loader` 属性，在 [src/loaders](src/loaders) 中搜索这个 ID。展示顺序由 [gallery.js](src/gallery.js) 和 [gallery-order.js](src/gallery-order.js) 决定，编号会随选款变化。

复用时一并引入对应样式和 [主题变量](src/styles/base.css)。带有 `init` 的动效需要在挂载后调用 `init(root, { slow })`，卸载时调用它返回的清理函数。可参考 [展廊实现](src/main.js)。

## 许可证

[MIT](LICENSE) © 2026 Bavoch
