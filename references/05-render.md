# 05 · 逐帧渲染

渲染的原理很简单：让网页动画在浏览器里按时间轴播放，每 1/30 秒截一张图，
900 张图就是 30 秒的成片。

## 渲染链

```
template/film/index.html  ── GSAP 时间轴播放 ──► capture.mjs 逐帧截图
                                                        │
                                              film/frames/frame_0000.png
                                              …
                                              film/frames/frame_0899.png
```

## 时间轴怎么工作

- `film/js/film.js` 用 GSAP 建一条总长 30 秒的时间轴，10 个场景各占 3 秒。
- 播放时，时间轴按正常速度走；抓帧时，`capture.mjs` 通过地址参数 `?t=秒数`
  让时间轴跳到指定时刻并暂停，然后截图。
- 每一帧的画面只由“时间点”决定，与播放速度无关，所以逐帧抓出来的画面
  和正常播放看到的完全一致。

## capture.mjs 的用法

```bash
# 先看几个关键帧，确认版式没问题
node scripts/capture.mjs --project my-brand --list 0,90,180,450,899

# 确认没问题再全片抓帧（900 帧）
node scripts/capture.mjs --project my-brand --frames my-brand/film/frames
```

参数说明：

| 参数 | 含义 | 默认值 |
|---|---|---|
| `--project` | 项目目录 | 当前目录 |
| `--frames` | 帧输出目录 | `<项目>/film/frames` |
| `--list` | 只抓指定帧号（逗号分隔），用于抽查 | 全部 900 帧 |
| `--chrome` | Chrome / Chromium 可执行文件路径 | 环境变量 `CHROME_PATH` |
| `--width` / `--height` | 抓帧分辨率 | 1920 / 1080 |

## 环境要求

- Node.js 18 以上。
- 本机有 Chrome 或 Chromium（`capture.mjs` 启动时会自动找，找不到就报错退出）。
- 首次运行先 `npm install`，装好 `puppeteer-core`。
- 渲染机上要装好模板用的字体，否则抓出来的字会回退。

## 抓帧时的检查点

- 第 0 帧：开场黑场 + Logo，元素齐全。
- 每个场景的第一帧和最后一帧：入场和出场动效完整，没有元素被切一半。
- 第 899 帧：收尾画面完整，Logo 和地址都在。
- 抽查时发现版式问题，改 `content.js` 或 `style.css`，改完重抓对应帧确认。

## 没有 Chrome 时的兜底

如果本机没有 Chrome，`capture.mjs` 会直接报错，不会悄悄出低质量的片子。
这时可以用 `scripts/build_demo.py` 先出一条演示片（ffmpeg 拼图片 + 文字卡），
规格和编码参数与渲染链一致，但动效是简化版。拿到 Chrome 之后务必用渲染链重新出片，
并在 `demo/README.md` 里如实注明成片的制作方式。不要把兜底成片当成渲染链的成品交付。
