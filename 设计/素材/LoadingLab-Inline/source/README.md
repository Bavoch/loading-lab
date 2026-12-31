# Loading Lab · Inline

横版 40 秒，1920 × 1080，60 fps，48 kHz 双声道。配乐沿用 Sound 为 Orbit 制作的 120 BPM 原创音轨。此目录只生成 Inline 版本。

## 画面

| 时间 | 内容 |
| --- | --- |
| 00–06 秒 | 从旋瓣拉回「正在思考」，沿读取和分析代码的状态行下移，追入六点换阵 |
| 06–12 秒 | 由六点换行接入方阵换轨、移格、折纸翻面和方格重排，放大左下角的方块 |
| 12–16 秒 | 贴着 Tokenize 的滚动字槽移向 Encoding 的二进制字符，再拉开到多行文字 |
| 16–24 秒 | 从经线退到对话示例，搜索网页、提取关键词、生成回复在同一位置接替 |
| 24–29 秒 | 点列在鼓点上对齐反色，横移到行间留白与双线穿引，拉回「合并分支」 |
| 29–36 秒 | 沿圆周经过三隅流转、三向换轴和四边接笔，五圈动效重新排列为原字标 |
| 36–40 秒 | 保留品牌像素表情，显示项目介绍和仓库地址 |

动效取自 lab/src/gallery.js。镜头用项目自带的示例文案匹配行内图形，图标与文字字号相同，间距半个字。对话中的问题是为演示排版编写的示例。片尾的 101 款指整个项目的收录总数。正片和封面均排除 chroma 系列、文字流光和窄缝聚光。

## 复渲

在本目录运行。需 Node.js 22、Playwright 1.64.1 与 Chromium、FFmpeg 及 FFprobe。检查脚本需 Python 3、NumPy、SciPy。使用 macOS 上的苹方和 Menlo。可以通过 PLAYWRIGHT 指向已有的 Playwright 包目录。

```sh
export REEL_WORK="$(mktemp -d)"
node render.mjs film
python3 verify.py
node render.mjs stills 40.39
cp "$REEL_WORK/still-40390.png" ../Cover.png
```

完整渲染更新上一级 Loading-Lab-Inline.mp4。沿用同一 REEL_WORK 时可按两秒片段的起始秒数局部重渲，再合并。

```sh
node render.mjs film 16 18 20 22
node render.mjs finish
```

- lab 目录保留项目的完整动效源码、授权和原始字标。stage.js 同步每帧 CSS、计时器和 JS 绘制时钟，并在创建图形前检查选片范围。
- inline.js 定义镜头轨迹和字标采样。render.mjs 在快速镜头内执行帧内五次采样，直接渲染停留段。每一帧以最终的 60 fps 时间线定位。
- audio/inline.wav 是本片配乐母带。beats.py 提取鼓点与起音，mix.json 指定混音处理。换曲后重新运行 python3 beats.py 并重新核对剪辑节奏。
- verify.py 检查帧时间和连续性、画面变化、十个区间内相对母带的音频偏移，并列出部分关键节拍附近的实际起音。

