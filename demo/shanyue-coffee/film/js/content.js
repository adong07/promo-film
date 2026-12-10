/* content.js — 演示主体「山月咖啡」的文案与数据
 * 数据全部为演示虚构（见 demo/sources.md），仅用于展示版式与节奏。
 */
window.FILM_CONTENT = {
  subject: {
    name: "山月咖啡",
    tagline: "把山月装进一杯咖啡",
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
    { value: "4.9", label: "顾客评分" },
    { value: "62%", label: "回头客占比" }
  ],
  timeline: [
    { year: 2023, event: "山月咖啡开业" },
    { year: 2024, event: "自家烘焙工作室启用" },
    { year: 2026, event: "月售突破 4800 杯" }
  ],
  scenes: [
    { id: "opening", kind: "brand", image: null, headline: "山月咖啡", sub: "杭州 · 2023" },
    { id: "hero", kind: "photo", image: "st_hero.jpg", headline: "", sub: "" },
    { id: "tagline", kind: "text", image: null, headline: "把山月装进一杯咖啡", sub: "" },
    { id: "space", kind: "photo", image: "st_interior.jpg", headline: "40 个座位", sub: "安静的角落，留给一杯咖啡" },
    { id: "craft", kind: "photo", image: "st_pour.jpg", headline: "手冲", sub: "现磨现冲，92°C 的水温" },
    { id: "detail", kind: "photo", image: "st_latte.jpg", headline: "拉花", sub: "每一杯都不一样" },
    { id: "numbers", kind: "stats", image: null, headline: "", sub: "" },
    { id: "story", kind: "timeline", image: null, headline: "", sub: "" },
    { id: "proof", kind: "photo", image: "st_shop.jpg", headline: "62% 的客人会再回来", sub: "" },
    { id: "closing", kind: "brand", image: null, headline: "山月咖啡", sub: "杭州西湖区留下街道 88 号" }
  ]
};
