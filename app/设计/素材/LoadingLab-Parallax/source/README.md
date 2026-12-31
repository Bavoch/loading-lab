# Loading Lab · Parallax

横版 40 秒，1920 × 1080，60 fps，48 kHz 双声道。配乐沿用 Sound 为 Orbit 制作的 120 BPM 原创音轨。此目录只生成 Parallax 版本。

## 镜头安排

| 时间 | 画面 |
| --- | --- |
| 0–4 秒 | 跟焦六点换阵，侧移看点阵纵深，再回到「分析代码」一行 |
| 4–8.5 秒 | 六点换行接错列寻迹，沿弧线扫过方阵换轨、移格、折纸翻面和方格重排 |
| 8.5–12 秒 | 等轴微方在鼓点上切入晶棱，10 秒等形切回原方块，穿入叠页之间 |
| 12–16 秒 | 沿滚筒追拍 Indexing、Tokenize 和 Encoding 本身的字形变化 |
| 16–17 秒 | 贴着光瞳内沿拉远，对齐经线的圆周 |
| 17–22.37 秒 | 经线落回「搜索网页」，翻过「提取关键词」，靠近「生成回复」的中心点 |
| 22.37–24 秒 | 水镜沿对角线错身，最后收回一枚与墨点等大的圆 |
| 24–28 秒 | 融墨合拢并换轴，反转黑白，穿过两股线条的交点，横摇展示双线穿引 |
| 28–36 秒 | 声纹丝带、旋瓣、星簇和三向换轴依次进入焦点，镜头拉远，五圈小动效拼出品牌字形 |
| 36–40 秒 | 项目原始动态字标、简介与 GitHub 地址 |

画面复用 lab/src/gallery.js 和 lab/docs/icon-dark.svg 的实际组件。行内状态文字直接取自项目示例，图形为 1em，间隔半个字。101 款指项目收录总量。光学镜头限于晶棱、光瞳和水镜，分别为 90、60、98 帧，合计 248 帧。封面独立取景。

## 复渲

在本目录运行。需 Node.js 22、Playwright 1.64.1 与 Chromium、FFmpeg 及 FFprobe。检查脚本需 Python 3、NumPy、SciPy。使用 macOS 上的苹方和 Menlo。可以通过 PLAYWRIGHT 指向已有的 Playwright 包目录。

```sh
export REEL_WORK="$(mktemp -d)"
node render.mjs film
python3 verify.py
node render.mjs stills 40.38
cp "$REEL_WORK/still-40380.png" ../Cover.png
```

完整渲染更新上一级 Loading-Lab-Parallax.mp4。沿用同一 REEL_WORK 时可按两秒片段的起始秒数局部重渲，再合并。

```sh
node render.mjs film 16 18 20 22
node render.mjs finish
```

- lab 目录保留项目的完整动效源码、授权和原始字标。离屏渲染会提高光学画布分辨率。stage.js 同步每帧 CSS、计时器和 JS 绘制时钟，并限制入镜的光学组件。
- parallax.js 定义镜头轨迹和字标采样。render.mjs 在快速镜头内执行帧内五次采样，直接渲染停留段。每一帧以最终的 60 fps 时间线定位。
- audio/parallax.wav 是本片配乐母带。beats.py 提取鼓点与起音，mix.json 指定混音处理。换曲后重新运行 python3 beats.py 并重新核对剪辑节奏。
- verify.py 检查帧时间和连续性、画面变化、十个区间内相对母带的音频偏移，并列出部分关键节拍附近的实际起音。

