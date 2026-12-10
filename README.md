# 通用宣传片 Skill

给任意主体做 30 秒宣传片的 Skill：产品、品牌、店铺、活动、景区、学校都行。

作者：**adong07**

## 它是做什么的

你给它一个主体——一家店、一个品牌、一场活动、一个景区、一所学校——它按固定流程帮你做出一条
30 秒的宣传片：收集资料、整理成结构化数据、用网页动画逐帧渲染、再合成编码、最后质检。
换主体不用重做模板，只改文案、数据和图片。

成片规格固定：**1920×1080 / 30fps / 30 秒 / 900 帧，H.264 + AAC**。

## 快速上手

```bash
# 新建项目
node scripts/scaffold.mjs --name 山月咖啡 --tagline "把山月装进一杯咖啡" --out ./my-brand

# 填文案、换图片（只改 film/js/content.js、film/js/brand.js 和 film/assets/img/）
cd my-brand
npm install

# 逐帧渲染（需要本机 Chrome / Chromium）
node ../scripts/capture.mjs --frames film/frames

# 编码
node ../scripts/encode.mjs film/frames out/promo.mp4

# 质检
python3 ../scripts/qa.py out/promo.mp4 --sheet qa_sheet.jpg
```

没有 Chrome 时，可以先用 ffmpeg 兜底方案出片（见 `SKILL.md`），拿到 Chrome 后再用渲染链重出。

## 演示

`demo/` 里有一条完整演示片：虚构独立咖啡店「山月咖啡」的 30 秒宣传片。

- 成片：`demo/shanyue-coffee-promo.mp4`
- 联系表：`demo/qa_sheet.jpg`
- 演示工程：`demo/shanyue-coffee/`（照着它改，就能给自己的主体出片）
- 数据说明：`demo/sources.md`（演示数据纯属虚构）

## 目录

```
├── SKILL.md          Skill 说明
├── references/       分篇文档：工作流、采编、数据、设计、渲染、编码、质检
├── scripts/          脚手架、逐帧抓取、编码、质检、兜底成片
├── template/         影片模板（HTML + CSS + JS，GSAP 走 CDN）
└── demo/             山月咖啡演示成片与工程
```

## 许可证

MIT，见 `LICENSE`。
