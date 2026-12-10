/* content.js — 文案与数据
 * 换主体时只改这个文件。引擎（film.js）只读这里，不认识任何具体主体。
 * 场景固定 10 个，每场景 3 秒，改顺序就是改数组顺序。
 * 字段说明见 references/03-data.md。
 */
window.FILM_CONTENT = {
  subject: {
    name: "示例品牌",
    tagline: "一句话标语写在这里",
    city: "",
    founded: 2026,
    address: ""
  },
  highlights: [
    "亮点一句话",
    "亮点一句话",
    "亮点一句话"
  ],
  stats: [
    { value: "100+", label: "关键数字" },
    { value: "4.9", label: "顾客评分" },
    { value: "62%", label: "回头客占比" }
  ],
  timeline: [
    { year: 2023, event: "成立" },
    { year: 2024, event: "关键节点" },
    { year: 2026, event: "关键节点" }
  ],
  scenes: [
    { id: "opening", kind: "brand", image: null, headline: "示例品牌", sub: "" },
    { id: "hero", kind: "photo", image: "hero.jpg", headline: "", sub: "" },
    { id: "tagline", kind: "text", image: null, headline: "一句话标语写在这里", sub: "" },
    { id: "space", kind: "photo", image: "space.jpg", headline: "空间", sub: "一句话介绍" },
    { id: "craft", kind: "photo", image: "craft.jpg", headline: "手艺", sub: "一句话介绍" },
    { id: "detail", kind: "photo", image: "detail.jpg", headline: "细节", sub: "一句话介绍" },
    { id: "numbers", kind: "stats", image: null, headline: "", sub: "" },
    { id: "story", kind: "timeline", image: null, headline: "", sub: "" },
    { id: "proof", kind: "photo", image: "proof.jpg", headline: "客人会再回来", sub: "" },
    { id: "closing", kind: "brand", image: null, headline: "示例品牌", sub: "" }
  ]
};
