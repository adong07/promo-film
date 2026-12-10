#!/usr/bin/env node
/**
 * scaffold.mjs — 从 template/ 新建一个宣传片项目。
 *
 * 用法：
 *   node scripts/scaffold.mjs --name "山月咖啡" --tagline "把山月装进一杯咖啡" \
 *       --city 杭州 --founded 2023 --out ./my-brand
 *
 * 做了三件事：
 *   1. 把 template/ 整个复制到 --out 指定的目录；
 *   2. 按命令行参数改写 film/js/content.js 里的主体信息；
 *   3. 校验 content.js 的基本结构（10 个场景、图片文件存在等）。
 *
 * 引擎文件（film.js / style.css）一个字不动。
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = resolve(HERE, "..", "template");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const key = argv[i].slice(2);
      const value = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
      args[key] = value;
    }
  }
  return args;
}

function fail(message) {
  console.error(`[scaffold] 错误：${message}`);
  process.exit(1);
}

function fillContent(contentPath, info) {
  let text = readFileSync(contentPath, "utf8");
  const replace = (pattern, value) => {
    if (!text.match(pattern)) fail(`content.js 里找不到可替换的位置：${pattern}`);
    text = text.replace(pattern, value);
  };
  replace(/name: ".*?",/, `name: ${JSON.stringify(info.name)},`);
  replace(/tagline: ".*?",/, `tagline: ${JSON.stringify(info.tagline)},`);
  replace(/city: ".*?",/, `city: ${JSON.stringify(info.city)},`);
  replace(/founded: \d+,/, `founded: ${info.founded},`);
  if (info.address) {
    replace(/address: ".*?",?/, `address: ${JSON.stringify(info.address)},`);
  }
  writeFileSync(contentPath, text);
  return text;
}

function validateProject(projectDir) {
  const contentPath = join(projectDir, "film", "js", "content.js");
  const content = readFileSync(contentPath, "utf8");
  const sceneIds = [...content.matchAll(/id: "([^"]+)"/g)].map((m) => m[1]);
  if (sceneIds.length !== 10) {
    fail(`场景数应为 10，实际为 ${sceneIds.length}`);
  }
  if (new Set(sceneIds).size !== sceneIds.length) {
    fail("场景 id 有重复");
  }
  const imgDir = join(projectDir, "film", "assets", "img");
  const images = [...content.matchAll(/image: "([^"]+)"/g)].map((m) => m[1]);
  const missing = images.filter((name) => !existsSync(join(imgDir, name)));
  if (missing.length > 0) {
    console.warn(`[scaffold] 提醒：以下图片尚未放入 film/assets/img/：${missing.join("、")}`);
  }
  return { scenes: sceneIds.length, images: images.length, missing };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.name || !args.tagline || !args.out) {
    console.error(
      "用法：node scripts/scaffold.mjs --name \"主体名\" --tagline \"一句话标语\" --out ./my-brand [--city 城市] [--founded 年份] [--address 地址]",
    );
    process.exit(1);
  }
  const info = {
    name: args.name,
    tagline: args.tagline,
    city: args.city || "",
    founded: Number.parseInt(args.founded || "2026", 10),
    address: args.address || "",
  };
  if (Number.isNaN(info.founded)) fail("--founded 必须是年份数字");
  const outDir = resolve(process.cwd(), args.out);
  if (existsSync(outDir) && readdirSync(outDir).length > 0) {
    fail(`输出目录已存在且非空：${outDir}`);
  }
  mkdirSync(outDir, { recursive: true });
  cpSync(TEMPLATE_DIR, outDir, { recursive: true });
  const contentPath = join(outDir, "film", "js", "content.js");
  fillContent(contentPath, info);
  const result = validateProject(outDir);
  console.log(`[scaffold] 项目已创建：${outDir}`);
  console.log(`[scaffold] 主体：${info.name} / ${info.tagline}`);
  console.log(`[scaffold] 场景：${result.scenes} 个，图片引用：${result.images} 张`);
  console.log("[scaffold] 接下来：填 film/js/content.js 的亮点、数字和时间线，把图片放进 film/assets/img/，然后 npm install。");
}

main();
