#!/usr/bin/env python3
"""qa.py — 宣传片成片质检。

检查成片的固定规格（1920×1080 / 30fps / 30 秒 / 900 帧 / H.264 + AAC），
统计全黑帧，并生成 5 列 × 2 行的联系表（每 3 秒抽一帧）。

用法：
    python3 scripts/qa.py out/promo.mp4 [--sheet qa_sheet.jpg] [--spec spec.json]

任意一项不通过即退出码非零，并打印原因。
"""
import argparse
import json
import subprocess
import sys


EXPECTED = {
    "width": 1920,
    "height": 1080,
    "fps": 30,
    "duration": 30.0,
    "frames": 900,
}


def run(cmd):
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"[qa] 命令失败：{' '.join(cmd)}\n{result.stderr.strip()}")
        sys.exit(2)
    return result.stdout


def probe_streams(path):
    out = run([
        "ffprobe", "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=width,height,r_frame_rate,nb_frames,codec_name",
        "-show_entries", "format=duration",
        "-of", "json", path,
    ])
    data = json.loads(out)
    stream = data["streams"][0]
    num, den = (int(x) for x in stream["r_frame_rate"].split("/"))
    return {
        "width": stream["width"],
        "height": stream["height"],
        "fps": num / den if den else 0,
        "frames": int(stream.get("nb_frames") or 0),
        "codec": stream["codec_name"],
        "duration": float(data["format"]["duration"]),
        "has_audio": has_audio(path),
    }


def has_audio(path):
    out = run([
        "ffprobe", "-v", "error",
        "-select_streams", "a",
        "-show_entries", "stream=codec_name,sample_rate",
        "-of", "json", path,
    ])
    streams = json.loads(out)["streams"]
    if not streams:
        return False
    audio = streams[0]
    return audio["codec_name"] == "aac" and int(audio["sample_rate"]) == 44100


def count_black_frames(path):
    """用 blackdetect 统计全黑帧（阈值 0.02，至少持续 2 帧）。"""
    result = subprocess.run(
        ["ffmpeg", "-i", path, "-vf", "blackdetect=d=0.066:pix_th=0.02",
         "-an", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    total = 0
    for line in result.stderr.splitlines():
        if "black_start" in line and "black_duration" in line:
            duration = float(line.split("black_duration:")[1].split()[0])
            total += round(duration * EXPECTED["fps"])
    return total


def make_sheet(path, sheet_path):
    """每 3 秒抽一帧，拼成 5 列 × 2 行的联系表。"""
    run([
        "ffmpeg", "-y", "-i", path,
        "-vf", "fps=1/3,scale=384:216,tile=5x2",
        "-frames:v", "1", sheet_path,
    ])


def main():
    parser = argparse.ArgumentParser(description="宣传片成片质检")
    parser.add_argument("video", help="成片 mp4 路径")
    parser.add_argument("--sheet", default="qa_sheet.jpg", help="联系表输出路径")
    parser.add_argument("--spec", default=None, help="可选：验收规格 spec.json")
    args = parser.parse_args()

    if args.spec:
        with open(args.spec, encoding="utf-8") as f:
            spec = json.load(f)
        for key in ("duration", "fps", "frames"):
            if key in spec:
                EXPECTED[key] = spec[key]

    info = probe_streams(args.video)
    failures = []

    def check(name, actual, expected, tolerance=0):
        ok = abs(actual - expected) <= tolerance if tolerance else actual == expected
        mark = "通过" if ok else "不通过"
        print(f"[qa] {name}：{actual}（期望 {expected}）{mark}")
        if not ok:
            failures.append(name)

    check("分辨率", (info["width"], info["height"]), (EXPECTED["width"], EXPECTED["height"]))
    check("帧率", info["fps"], EXPECTED["fps"])
    check("时长（秒）", info["duration"], EXPECTED["duration"], tolerance=0.2)
    check("总帧数", info["frames"], EXPECTED["frames"])
    check("视频编码", info["codec"], "h264")
    check("音频轨道（AAC 44.1kHz）", info["has_audio"], True)

    black = count_black_frames(args.video)
    black_ok = black <= 5
    print(f"[qa] 全黑帧：{black} 帧（上限 5 帧）{'通过' if black_ok else '不通过'}")
    if not black_ok:
        failures.append("全黑帧过多")

    make_sheet(args.video, args.sheet)
    print(f"[qa] 联系表已生成：{args.sheet}")

    if failures:
        print(f"[qa] 质检不通过：{', '.join(failures)}")
        sys.exit(1)
    print("[qa] 全部通过")


if __name__ == "__main__":
    main()
