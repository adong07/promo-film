/* film.js — 播放引擎
 * 只读 window.FILM_BRAND 和 window.FILM_CONTENT，不认识任何具体主体。
 * 建一条总长 30 秒的 GSAP 时间轴：10 个场景，每场景 3 秒，
 * 入场 0.6 秒 → 停留 1.8 秒 → 出场 0.6 秒，场景之间淡入淡出 0.5 秒。
 *
 * 逐帧抓取：capture.mjs 用 ?t=秒数 打开页面，时间轴会跳到该时刻并暂停，
 * 所以每一帧的画面只由时间点决定。
 */
(function () {
  var BRAND = window.FILM_BRAND;
  var CONTENT = window.FILM_CONTENT;
  var SCENE_SECONDS = 3;
  var FPS = 30;

  var root = document.getElementById("scene-root");
  var stage = document.getElementById("stage");

  // 把品牌色写成 CSS 变量，样式表只引用变量。
  var style = stage.style;
  style.setProperty("--bg", BRAND.colors.background);
  style.setProperty("--surface", BRAND.colors.surface);
  style.setProperty("--primary", BRAND.colors.primary);
  style.setProperty("--accent", BRAND.colors.accent);
  style.setProperty("--muted", BRAND.colors.muted);
  style.setProperty("--font-display", BRAND.fonts.display);
  style.setProperty("--font-body", BRAND.fonts.body);

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function buildScene(scene) {
    var section = el("section", "scene scene-" + scene.kind);
    if (scene.kind === "photo") {
      var img = el("img", "photo");
      img.src = "assets/img/" + scene.image;
      img.alt = scene.headline || scene.id;
      section.appendChild(img);
      section.appendChild(el("div", "shade"));
      var caption = el("div", "caption");
      if (scene.headline) caption.appendChild(el("h1", "headline", scene.headline));
      if (scene.sub) caption.appendChild(el("p", "sub", scene.sub));
      section.appendChild(caption);
    } else if (scene.kind === "brand") {
      var logo = el("img", "logo");
      logo.src = BRAND.logo || "assets/img/logo.png";
      logo.alt = CONTENT.subject.name;
      section.appendChild(logo);
      if (scene.headline) section.appendChild(el("h1", "headline", scene.headline));
      if (scene.sub) section.appendChild(el("p", "sub", scene.sub));
    } else if (scene.kind === "text") {
      if (scene.headline) section.appendChild(el("h1", "headline", scene.headline));
      if (scene.sub) section.appendChild(el("p", "sub", scene.sub));
    } else if (scene.kind === "stats") {
      var row = el("div", "stats-row");
      CONTENT.stats.forEach(function (item) {
        var stat = el("div", "stat");
        stat.appendChild(el("div", "value", item.value));
        stat.appendChild(el("div", "label", item.label));
        row.appendChild(stat);
      });
      section.appendChild(row);
    } else if (scene.kind === "timeline") {
      var track = el("div", "timeline-track");
      var nodes = el("div", "timeline-nodes");
      CONTENT.timeline.forEach(function () {
        nodes.appendChild(el("div", "dot"));
      });
      track.appendChild(nodes);
      section.appendChild(track);
      var labels = el("div", "timeline-labels");
      CONTENT.timeline.forEach(function (node) {
        var item = el("div", "timeline-item");
        item.appendChild(el("div", "year", String(node.year)));
        item.appendChild(el("div", "event", node.event));
        labels.appendChild(item);
      });
      section.appendChild(labels);
    }
    return section;
  }

  var sections = CONTENT.scenes.map(function (scene) {
    var section = buildScene(scene);
    root.appendChild(section);
    return section;
  });

  // 总时间轴：每场景 3 秒，淡入淡出衔接。
  var tl = gsap.timeline({ defaults: { ease: "power2.out" } });
  sections.forEach(function (section, i) {
    var start = i * SCENE_SECONDS;
    var photo = section.querySelector(".photo");
    tl.set(section, { visibility: "visible" }, start);
    tl.fromTo(section, { opacity: 0 }, { opacity: 1, duration: 0.5 }, start);
    if (photo) {
      tl.fromTo(photo, { scale: 1.08 }, { scale: 1.0, duration: SCENE_SECONDS, ease: "none" }, start);
    }
    var headline = section.querySelector(".headline");
    var sub = section.querySelector(".sub");
    if (headline) {
      tl.fromTo(headline, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, start + 0.2);
    }
    if (sub) {
      tl.fromTo(sub, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, start + 0.4);
    }
    tl.to(section, { opacity: 0, duration: 0.5 }, start + SCENE_SECONDS - 0.5);
    tl.set(section, { visibility: "hidden" }, start + SCENE_SECONDS);
  });
  tl.set({}, {}, SCENE_SECONDS * sections.length);

  // 抓帧模式：?t=秒数，跳到指定时刻并暂停。
  var params = new URLSearchParams(window.location.search);
  var t = params.get("t");
  if (t !== null) {
    tl.pause(Number(t));
  } else {
    tl.play(0);
  }

  window.__FILM_READY__ = true;
})();
