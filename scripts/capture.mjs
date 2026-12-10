#!/usr/bin/env node
/**
 * capture.mjs — 用 headless Chrome 逐帧抓取影片模板的画面。
 *
 * 原理：film.js 的 GSAP 时间轴只由“时间点”决定画面。脚本按 1/30 秒的步长，
 * 通过 ?t=秒数 让页面跳到指定时刻并暂停，然后截一张 1920×1080 的图。
 * 900 帧就是 30 秒的成片素材。
 *
 * 用法：
 *   node scripts/capture.mjs --project my-brand --frames my-brand/film/frames
 *   node scripts/capture.mjs --project my-brand --list 0,90,180,450,899   # 只抽查几帧
 *
 * 环境：需要本机有 Chrome / Chromium。用 --chrome 指定路径，或设置 CHROME_PATH。
 * 没有 Chrome 时直接报错退出，不会悄悄出低质量的片子。
 */
import { existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

export const FPS = 30;
export const TOTAL_FRAMES = 900;
export const WIDTH = 1920;
export const HEIGHT = 1080;

function parseArgs(argv) {
  const args = { project: process.cwd(), frames: null, list: null, chrome: process.env.CHROME_PATH || null, width: WIDTH, height: HEIGHT };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const next = argv[i + 1];
    if (flag === "--project") args.project = resolve(next), i++;
    else if (flag === "--frames") args.frames = resolve(next), i++;
    else if (flag === "--list") args.list = next.split(",").map((n) => Number.parseInt(n, 10)), i++;
    else if (flag === "--chrome") args.chrome = next, i++;
    else if (flag === "--width") args.width = Number.parseInt(next, 10), i++;
    else if (flag === "--height") args.height = Number.parseInt(next, 10), i++;
    else if (flag === "--help" || flag === "-h") {
      console.log("用法：node scripts/capture.mjs --project <项目目录> [--frames <帧目录>] [--list 0,90,180] [--chrome <Chrome路径>]");
      process.exit(0);
    }
  }
  if (!args.frames) args.frames = join(args.project, "film", "frames");
  return args;
}

function findChrome(explicit) {
  const candidates = [
    explicit,
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  for (const path of candidates) {
    if (existsSync(path)) return path;
  }
  return null;
}

function checkChromeRuns(chromePath) {
  try {
    execFileSync(chromePath, ["--version"], { stdio: "ignore", timeout: 10000 });
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const indexHtml = join(args.project, "film", "index.html");
  if (!existsSync(indexHtml)) {
    console.error(`[capture] 错误：项目里找不到 film/index.html：${args.project}`);
    process.exit(1);
  }
  const chromePath = findChrome(args.chrome);
  if (!chromePath) {
    console.error("[capture] 错误：本机没有可用的 Chrome / Chromium。");
    console.error("[capture] 请安装 Chrome 后用 --chrome 指定路径，或设置环境变量 CHROME_PATH。");
    console.error("[capture] 没有 Chrome 时可先用 scripts/build_demo.py 出演示片，但那不是逐帧渲染。");
    process.exit(1);
  }
  if (!checkChromeRuns(chromePath)) {
    console.error(`[capture] 错误：Chrome 无法启动：${chromePath}`);
    process.exit(1);
  }

  let puppeteer;
  try {
    puppeteer = await import("puppeteer-core");
  } catch {
    console.error("[capture] 错误：找不到 puppeteer-core，请先在项目里执行 npm install。");
    process.exit(1);
  }

  const frames = args.list ?? Array.from({ length: TOTAL_FRAMES }, (_, i) => i);
  for (const n of frames) {
    if (!Number.isInteger(n) || n < 0 || n >= TOTAL_FRAMES) {
      console.error(`[capture] 错误：帧号超出范围 0–${TOTAL_FRAMES - 1}：${n}`);
      process.exit(1);
    }
  }
  mkdirSync(args.frames, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: "new",
    args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars", `--window-size=${args.width},${args.height}`],
    defaultViewport: { width: args.width, height: args.height },
  });
  const page = await browser.newPage();
  await page.setViewport({ width: args.width, height: args.height });

  const fileUrl = `file://${indexHtml}`;
  let done = 0;
  for (const n of frames) {
    const t = (n / FPS).toFixed(4);
    await page.goto(`${fileUrl}?t=${t}`, { waitUntil: "networkidle0", timeout: 60000 });
    await page.waitForFunction(
      () => window.__FILM_READY__ === true,
      { timeout: 30000 },
    );
    const out = join(args.frames, `frame_${String(n).padStart(4, "0")}.png`);
    await page.screenshot({ path: out });
    done++;
    if (done % 100 === 0 || done === frames.length) {
      console.log(`[capture] 已抓 ${done}/${frames.length} 帧`);
    }
  }
  await browser.close();
  console.log(`[capture] 完成：${frames.length} 帧，保存在 ${args.frames}`);
  console.log("[capture] 下一步：node scripts/encode.mjs <帧目录> out/promo.mp4");
}

main().catch((error) => {
  console.error(`[capture] 失败：${error.message}`);
  process.exit(1);
});
