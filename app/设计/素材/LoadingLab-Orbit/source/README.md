# Loading Lab · Orbit

40 秒横版宣传片，1920 × 1080，60 fps，48 kHz 立体声。正片使用项目真实组件和字标。Sound 为本片生成 120 BPM 的原创器乐配乐。

## 镜头

| 时间 | 调度 |
| --- | --- |
| 00–04 秒 | 从像素笑脸拉到环形展台，锁定六点换阵 |
| 04–12 秒 | 穿过弧形轨道，经线、层流与流隙按轮廓接镜 |
| 12–16 秒 | 拉回文字行，转换任务状态，再推近光瞳 |
| 16–24 秒 | 跟焦光瞳和琥珀珠，水镜波纹展开光学动效环 |
| 24–32 秒 | 旋阵转成立方体，穿过色块进入环形动效阵列 |
| 32–40 秒 | 星核拉远至 101 款全景，像素笑脸回到字标 |

## 编辑与导出

- `orbit.js` 和 `orbit.css` 管理机位、转场和配色。最后一个镜头仅用于封面。
- `lab/` 保存本片用到的 Loading Lab 动效与字标快照。替换素材时需要同步检查展廊排序。
- `stage.js` 将组件时钟、定时器和 CSS 动画对齐到帧时间。`render.mjs` 使用项目既有的离屏渲染方式，把光学动效按成片尺寸重新采样。
- `audio/orbit.wav` 是原始配乐。`audio/orbit.json` 是低频与高频瞬态。`mix.json` 配置响度与尾音。更换音轨后运行 `python3 beats.py`，重新安排镜头。

在本目录执行。使用 Node.js 22、Playwright 1.64.1 及其 Chromium、FFmpeg 和 FFprobe。可通过 `PLAYWRIGHT` 指定已安装的 Playwright 包目录。声轨分析和检查使用 Python、NumPy 与 SciPy。无须启动开发服务。

```sh
node render.mjs stills 1.3 9.8 17.7 22.5 33.7 38
node render.mjs film
python3 verify.py
```

成片写入上一级的 `Loading-Lab-Orbit.mp4`。重新导出会覆盖同名文件。渲染封面用 `node render.mjs stills 40.32`，在命令显示的临时目录内取 `still-40320.png`。

局部重渲时设置 `REEL_WORK` 为固定工作目录，先完整渲染一次。之后可按每段起始秒数重算，例如 `node render.mjs film 16 18`，再用 `node render.mjs finish` 合并。并发数量可通过 `REEL_JOBS` 调整，默认 3 路。

