#!/usr/bin/env node
/**
 * encode.mjs — 把 900 张 PNG 帧合成为一条 mp4 成片。
 *
 * 固定规格：1920×1080 / 30fps / H.264 High / CRF 16 / yuv420p / bt709 /
 * AAC 44.1kHz 立体声 256k，faststart。
 *
 * 用法：
 *   node scripts/encode.mjs <帧目录> <输出mp4> [--music 配乐.mp3] [--crf 16]
 *
 * 帧文件命名：frame_0000.png … frame_0899.png。
 * 不给 --music 时自动加一条 30 秒静音 AAC 轨。
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

export const FPS = 30;
export const EXPECTED_FRAMES = 900;
export const DURATION = 30;

function parseArgs(argv) {
  const positional = [];
  const args = { music: null, crf: 16 };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--music") args.music = argv[++i];
    else if (argv[i] === "--crf") args.crf = Number.parseInt(argv[++i], 10);
    else if (argv[i] === "--help" || argv[i] === "-h") {
      console.log("用法：node scripts/encode.mjs <帧目录> <输出mp4> [--music 配乐.mp3] [--crf 16]");
      process.exit(0);
    } else if (argv[i].startsWith("--")) {
      console.error(`[encode] 未知参数：${argv[i]}`);
      process.exit(1);
    } else positional.push(argv[i]);
  }
  if (positional.length !== 2) {
    console.error("用法：node scripts/encode.mjs <帧目录> <输出mp4> [--music 配乐.mp3] [--crf 16]");
    process.exit(1);
  }
  return { framesDir: resolve(positional[0]), outFile: resolve(positional[1]), ...args };
}

function checkFrames(framesDir) {
  if (!existsSync(framesDir)) {
    console.error(`[encode] 错误：帧目录不存在：${framesDir}`);
    process.exit(1);
  }
  const files = readdirSync(framesDir).filter((f) => /^frame_\d{4}\.png$/.test(f)).sort();
  const missing = [];
  for (let n = 0; n < EXPECTED_FRAMES; n++) {
    const name = `frame_${String(n).padStart(4, "0")}.png`;
    if (!files.includes(name)) missing.push(n);
  }
  if (missing.length > 5) {
    console.error(`[encode] 错误：缺失 ${missing.length} 帧（${missing.slice(0, 10).join("、")}…），请先补抓帧。`);
    process.exit(1);
  }
  if (missing.length > 0) {
    console.warn(`[encode] 提醒：缺失 ${missing.length} 帧（${missing.join("、")}），编码时会用上一帧补齐。`);
  }
  return { count: files.length, missing };
}

function runFfmpeg(argv) {
  const result = spawnSync("ffmpeg", argv, { stdio: "inherit" });
  if (result.error) {
    console.error(`[encode] 错误：无法启动 ffmpeg：${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`[encode] 错误：ffmpeg 退出码 ${result.status}`);
    process.exit(1);
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const { count } = checkFrames(args.framesDir);
  mkdirSync(dirname(args.outFile), { recursive: true });
  const pattern = `${args.framesDir}/frame_%04d.png`;
  // 注意：输出选项必须放在所有输入之后，否则 ffmpeg 会把它们当成下一个
  // 输入的解码选项（比如把 -c:v libx264 当成解码器名而报错）。
  const inputs = ["-y", "-framerate", String(FPS), "-i", pattern];
  const outputs = [
    "-c:v", "libx264",
    "-preset", "slow",
    "-crf", String(args.crf),
    "-pix_fmt", "yuv420p",
    "-color_primaries", "bt709",
    "-color_trc", "bt709",
    "-colorspace", "bt709",
    "-r", String(FPS),
    "-c:a", "aac",
    "-b:a", "256k",
    "-ar", "44100",
    "-t", String(DURATION),
    "-movflags", "+faststart",
    args.outFile,
  ];
  if (args.music) {
    if (!existsSync(args.music)) {
      console.error(`[encode] 错误：配乐文件不存在：${args.music}`);
      process.exit(1);
    }
    runFfmpeg([
      ...inputs,
      "-i", resolve(args.music),
      "-filter_complex", `[1:a]atrim=0:${DURATION},afade=t=out:st=${DURATION - 1}:d=1[aout]`,
      "-map", "0:v",
      "-map", "[aout]",
      ...outputs,
    ]);
  } else {
    runFfmpeg([
      ...inputs,
      "-f", "lavfi",
      "-i", `anullsrc=channel_layout=stereo:sample_rate=44100`,
      "-map", "0:v",
      "-map", "1:a",
      ...outputs,
    ]);
  }
  const probe = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", args.outFile],
    { encoding: "utf8" },
  ).trim();
  console.log(`[encode] 完成：${args.outFile}（${count} 帧输入，成片时长 ${probe} 秒）`);
  console.log("[encode] 下一步：python3 scripts/qa.py <输出mp4> --sheet qa_sheet.jpg");
}

main();
