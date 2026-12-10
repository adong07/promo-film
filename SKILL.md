# 通用宣传片 Skill

给任意主体做一条 30 秒宣传片的完整工作法：产品、品牌、店铺、活动、景区、学校都可以。
你只需要准备主体的资料和图片，剩下的步骤——整理数据、排版式、逐帧渲染、合成编码、质检——都按这套
流程走，最后得到一条规格统一的成片。

## 成片规格（固定不变）

| 项目 | 数值 |
|---|---|
| 分辨率 | 1920 × 1080 |
| 帧率 | 30 fps |
| 时长 | 30.0 秒 |
| 总帧数 | 900 帧 |
| 视频编码 | H.264 High，CRF 16，yuv420p，bt709 |
| 音频 | AAC，44.1 kHz，立体声，256k（无配乐时为静音轨） |
| 场景数 | 10 个场景，每场景 3 秒 |

规格一旦定下来就不要随意改：所有模板、脚本和质检都按这张表写死，换主体只换内容，不换规格。

## 你需要准备什么

做一条片子之前，先拿到这四样东西：

1. **主体基本信息**：名字、标语、所在城市、成立年份、地址或联系方式。
2. **3–6 个亮点**：最值得说的卖点，每个亮点一句话。
3. **3–5 条关键数字**：比如月销量、评分、回头客占比，要有真实出处。
4. **5–9 张图片**：1920×1080，横构图，主体清晰；另外准备一张透明底 Logo（PNG）。

没有现成图片时，可以用 AI 生成，但必须在 `sources.md` 里写清楚图片来源。

## 工作流（五步）

```
立项 → 采编 → 成片设计 → 逐帧渲染 → 编码质检
```

1. **立项**：确认主体、受众、片子要传达的一句话，定下 10 个场景的顺序。
   详见 `references/01-workflow.md`。
2. **采编**：按 `references/02-brief.md` 的清单收资料，核对每条数字的出处，
   写进 `sources.md`。
3. **成片设计**：把资料填进数据模型（`references/03-data.md`），按
   `references/04-design.md` 定品牌色、字体和动效节奏，生成 10 个场景的文案。
4. **逐帧渲染**：模板里的网页动画（GSAP）按时间轴播放，`scripts/capture.mjs`
   逐帧抓出 900 张 PNG。详见 `references/05-render.md`。
5. **编码质检**：`scripts/encode.mjs` 把 900 帧合成 mp4，`scripts/qa.py`
   按 `references/07-qa.md` 验收规格、黑帧和声音。

## 快速上手

```bash
# 1. 新建一个项目（从 template/ 复制脚手架）
node scripts/scaffold.mjs --name 我的品牌 --tagline "一句话标语" --out ./my-brand

# 2. 进项目，填文案和数据，换图片
cd my-brand
# 只改 film/js/content.js（文案和数据）和 film/js/brand.js（品牌色）
# 图片放进 film/assets/img/，Logo 放进 film/assets/img/logo.png

# 3. 装依赖并逐帧渲染（需要本机有 Chrome / Chromium）
npm install
node scripts/capture.mjs --frames film/frames

# 4. 编码成片
node scripts/capture.mjs --frames film/frames   # 已有帧可跳过
node ../scripts/encode.mjs film/frames out/promo.mp4

# 5. 质检
python3 ../scripts/qa.py out/promo.mp4 --sheet qa_sheet.jpg
```

## 换主体怎么做

引擎和数据是分开的。换一个主体，只动三处：

- `film/js/content.js`：主体名字、标语、亮点、数字、时间线、10 个场景的文案。
- `film/js/brand.js`：主色、强调色、背景色、字体。
- `film/assets/img/`：换图片和 Logo。

`film/js/film.js`（播放引擎）和 `film/css/style.css`（版式）不用动。

## 没有 Chrome 怎么办

逐帧渲染需要 headless Chrome。如果本机暂时没有 Chrome，可以先用兜底方案出演示片：

```bash
python3 scripts/build_demo.py --project demo/shanyue-coffee --out demo/shanyue-coffee-promo.mp4
```

兜底方案用 ffmpeg 直接拼图片（慢推 + 淡入淡出 + 文字卡），规格和编码参数与渲染链一致，
但它不是逐帧渲染，动效比较简单。拿到 Chrome 之后务必用渲染链重新出片，并在
`demo/README.md` 里如实注明成片的制作方式。

## 目录结构

```
promo-film-v2/
├── SKILL.md                  本文件
├── README.md                 仓库介绍
├── LICENSE                   MIT 协议
├── references/               分篇说明（工作流、数据、设计、渲染、编码、质检）
├── scripts/
│   ├── scaffold.mjs          新建项目脚手架
│   ├── capture.mjs           逐帧抓取（需 Chrome）
│   ├── encode.mjs            帧序列编码成 mp4
│   ├── qa.py                 质检：规格、黑帧、声音、联系表
│   └── build_demo.py         无 Chrome 时的 ffmpeg 兜底成片
├── template/                 影片模板（HTML + CSS + JS，GSAP 走 CDN）
│   └── film/
│       ├── index.html
│       ├── css/style.css
│       └── js/brand.js、content.js、film.js
└── demo/                     演示：虚构咖啡店「山月咖啡」完整成片与工程
```

## 注意事项

- 所有数字必须有出处，写进 `sources.md`；演示数据除外，演示数据要注明“纯属虚构”。
- 文案不要堆砌：每场景最多两行字，每行不超过 14 个字。
- 图片不要直接拉伸：统一裁成 1920×1080 再进工程。
- 成片里不出现水印、二维码和与主体无关的元素。
