# 演示成片：山月咖啡

虚构独立咖啡店「山月咖啡」的 30 秒宣传片（1920×1080 / 30fps / 900 帧），
以及做出它的完整演示工程。

## 成片

- `shanyue-coffee-promo.mp4` —— 演示成片
- `qa_sheet.jpg` —— 成片联系表（`qa.py` 生成）
- `spec.json` —— 验收规格（900 帧 / 30.0 秒）
- `sources.md` —— 数据来源说明（全部为演示虚构数据）

## 演示工程

`shanyue-coffee/` 是用本 Skill 的 `scaffold.mjs` 思路建出的完整工程，
只改了 `film/js/content.js`（文案和数据）和 `film/js/brand.js`（品牌色），
引擎一行没改。照着它改，就能给自己的主体出片：

```bash
cd shanyue-coffee
npm install
node ../../scripts/capture.mjs --project . --list 0,150,300,450,600,750,899  # 抽帧目检
node ../../scripts/capture.mjs --project . --frames film/frames             # 全片渲染
node ../../scripts/encode.mjs film/frames out/promo.mp4                     # 编码
python3 ../../scripts/qa.py out/promo.mp4 --sheet qa_sheet.jpg              # 质检
```

## 制作方式（实话实说）

- **这条演示片不是渲染链产出的**：本机没有可用的 headless Chrome，
  因此演示片改用后备方案制作——同一套文案结构 + 同一时间码（10 场景 / 30 秒），
  用 PIL 生成文字卡、ffmpeg 组装（照片慢推 + 硬切），编码参数与渲染链一致
  （CRF 16 / bt709 / yuv420p / AAC 静音轨）。它证明的是文案结构、版式与规格，
  不是渲染链本身。
- **渲染链本身已实现但尚未在本机端到端跑通**：`template/` 的 GSAP 引擎、
  `scripts/capture.mjs`、`scripts/encode.mjs`、`scripts/qa.py` 均已写好并通过
  语法检查，演示工程的文案与数据也已按同一结构填好。只差一步——有可用 Chrome
  后跑 `node scripts/capture.mjs` 即可验证；届时用渲染链重出演示片替换本文件。
- 画面素材：复用我们自己的 10 张演示图片（4 张不重复的照片 + 字标），
  见 `shanyue-coffee/film/assets/img/`。
- 文案与数据：全部为演示虚构数据（见 `sources.md`）。
- 配乐：无配乐，静音 AAC 轨。

## 渲染环境

- Node v24.22.1、ffmpeg 8.1.2
- Chrome：本机暂无可用 headless Chrome（见上）
