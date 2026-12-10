# 影片模板

这是宣传片的模板工程。`scaffold.mjs` 建项目时就是把这个目录整个复制过去。

## 里面的东西

```
template/
├── package.json          依赖：puppeteer-core（逐帧抓取用）
├── film/
│   ├── index.html        画布：1920×1080，GSAP 走 CDN
│   ├── css/style.css     版式：只引用 CSS 变量，不写死颜色
│   ├── js/brand.js       品牌配置：颜色、字体（换主体改这里）
│   ├── js/content.js     文案与数据：主体、亮点、数字、时间线、10 个场景（换主体改这里）
│   ├── js/film.js        播放引擎：GSAP 时间轴（不要改）
│   └── assets/img/       图片与 Logo（换主体换这里）
│       ├── logo.png
│       ├── hero.jpg
│       ├── space.jpg
│       ├── craft.jpg
│       ├── detail.jpg
│       └── proof.jpg
```

## 换主体三步

1. 改 `film/js/content.js`：名字、标语、亮点、数字、时间线、场景文案。
2. 改 `film/js/brand.js`：主色、强调色、背景色。
3. 换 `film/assets/img/` 里的图片和 Logo（统一裁成 1920×1080）。

`film.js` 和 `style.css` 不用动。

## 本地预览

直接用浏览器打开 `film/index.html` 就能看完整播放（需要联网加载 GSAP CDN 和字体）。
加 `?t=12.5` 可以跳到第 12.5 秒定格查看，`capture.mjs` 抓帧就是用这个办法。
