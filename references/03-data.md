# 03 · 数据模型与文案规范

所有文案和数据都写在 `film/js/content.js` 一个文件里。引擎只读这个文件，
不认识任何具体的主体——这就是“换主体只改一个文件”的底气。

## content.js 的结构

```js
window.FILM_CONTENT = {
  subject: {
    name: "山月咖啡",              // 主体名
    tagline: "把山月装进一杯咖啡", // 一句话标语
    city: "杭州",
    founded: 2023,
    address: "杭州西湖区留下街道 88 号"
  },
  highlights: [
    "现磨现冲的手冲咖啡",
    "自家烘焙的单品豆",
    "40 个座位的安静空间"
  ],
  stats: [
    { value: "4800+", label: "月售杯数" },
    { value: "4.9",   label: "顾客评分" },
    { value: "62%",   label: "回头客占比" }
  ],
  timeline: [
    { year: 2023, event: "山月咖啡开业" },
    { year: 2024, event: "自家烘焙工作室启用" },
    { year: 2026, event: "月售突破 4800 杯" }
  ],
  scenes: [
    { id: "opening",  kind: "brand",  image: null,       headline: "山月咖啡", sub: "" },
    { id: "hero",     kind: "photo",  image: "hero.jpg", headline: "",         sub: "" },
    { id: "tagline",  kind: "text",   image: null,       headline: "把山月装进一杯咖啡", sub: "" },
    { id: "space",    kind: "photo",  image: "space.jpg",headline: "40 个座位", sub: "安静的角落，留给一杯咖啡" },
    { id: "craft",    kind: "photo",  image: "craft.jpg",headline: "手冲",     sub: "现磨现冲，92°C 的水温" },
    { id: "detail",   kind: "photo",  image: "detail.jpg",headline: "拉花",    sub: "每一杯都不一样" },
    { id: "numbers",  kind: "stats",  image: null,       headline: "",         sub: "" },
    { id: "story",    kind: "timeline", image: null,     headline: "",         sub: "" },
    { id: "proof",    kind: "photo",  image: "proof.jpg",headline: "62% 的客人会再回来", sub: "" },
    { id: "closing",  kind: "brand",  image: null,       headline: "山月咖啡", sub: "杭州西湖区留下街道 88 号" }
  ]
};
```

## 场景类型（kind）

| kind | 用途 | 画面 |
|---|---|---|
| `brand` | 开场、收尾 | 纯色背景 + Logo + 主体名 |
| `photo` | 主视觉、空间、手艺、细节、口碑 | 全屏照片 + 底部标题 |
| `text` | 标语 | 纯色背景 + 居中大字 |
| `stats` | 关键数字 | 纯色背景 + 数字横排 |
| `timeline` | 时间线 | 纯色背景 + 年份横轴 |

场景的顺序和时长由 `film.js` 按数组顺序排，每场景固定 3 秒，改顺序就是改数组顺序。

## 文案规范

- **每场景最多两行字**：一行标题（headline），一行副标题（sub）。
- 标题不超过 14 个字，副标题不超过 20 个字。
- 数字场景里，数字（value）不超过 6 个字符，标签（label）不超过 6 个字。
- 不要用感叹号堆砌，一条片子最多出现一次。
- 标语只出现两次：场景 3 和场景 10，前后呼应。
- 时间线事件一句话说完，不要出现“致力于”“旨在”等空话。

## 字段校验

`scaffold.mjs` 建项目时会做基础校验：

- `scenes` 必须是 10 个，`id` 不能重复。
- `photo` 类场景必须有 `image`，且文件要在 `film/assets/img/` 里。
- `stats` 至少 2 条，最多 4 条；`timeline` 至少 3 个节点。
- `subject.name` 和 `subject.tagline` 不能为空。

校验不过就报错退出，别带着错数据往下走。

## 图片命名

图片文件按场景命名，见名知意：

```
film/assets/img/
├── logo.png        Logo（透明底）
├── hero.jpg        主视觉
├── space.jpg       空间
├── craft.jpg       手艺
├── detail.jpg      细节
└── proof.jpg       口碑
```

图片统一裁成 1920×1080 再放进来，不要在模板里靠 CSS 拉伸。
