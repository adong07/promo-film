#!/usr/bin/env python3
"""build_demo.py — 无 Chrome 时的 ffmpeg 兜底成片。

读取演示工程 film/js/content.js 与 film/js/brand.js，
用 PIL 生成文字卡（透明底 PNG），再用 ffmpeg 把照片（慢推）与文字卡拼成
1920×1080 / 30fps / 30 秒的成片。

这不是逐帧渲染：动效只有慢推、淡入淡出和全局淡入淡出。
拿到 Chrome 之后请用 capture.mjs + encode.mjs 重新出片。

用法：
    python3 scripts/build_demo.py --project demo/shanyue-coffee --out demo/shanyue-coffee-promo.mp4
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont

WIDTH, HEIGHT = 1920, 1080
FPS = 30
SCENE_SECONDS = 3
FONT_SERIF = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"
FONT_SANS = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"


def run(cmd, **kwargs):
    print("[build_demo] $", " ".join(cmd))
    result = subprocess.run(cmd, **kwargs)
    if result.returncode != 0:
        sys.exit(f"[build_demo] 命令失败：{' '.join(cmd)}")


def load_film_data(project_dir):
    """用 node 把 content.js / brand.js 里的 window 对象导成 JSON。"""
    js = (
        "const fs=require('fs');global.window={};"
        "for(const f of process.argv.slice(1)){eval(fs.readFileSync(f,'utf8'))}"
        "console.log(JSON.stringify({content:window.FILM_CONTENT,brand:window.FILM_BRAND}))"
    )
    result = subprocess.run(
        ["node", "-e", js,
         os.path.join(project_dir, "film", "js", "content.js"),
         os.path.join(project_dir, "film", "js", "brand.js")],
        capture_output=True, text=True,
    )
    if result.returncode != 0:
        sys.exit(f"[build_demo] 读取 content.js / brand.js 失败：{result.stderr}")
    return json.loads(result.stdout)


def font(path, size):
    try:
        return ImageFont.truetype(path, size, index=0)
    except OSError:
        return ImageFont.load_default()


def hex_to_rgb(hex_color):
    hex_color = hex_color.lstrip("#")
    return tuple(int(hex_color[i:i + 2], 16) for i in (0, 2, 4))


def draw_centered(draw, y, text, font_obj, fill):
    box = draw.textbbox((0, 0), text, font=font_obj)
    width = box[2] - box[0]
    draw.text(((WIDTH - width) / 2, y), text, font=font_obj, fill=fill,
              stroke_width=2, stroke_fill=(0, 0, 0, 160))


def bottom_shade(canvas):
    """底部加一道由透明到半透明黑的渐变，压字更清楚。"""
    shade = Image.new("RGBA", (WIDTH, 420), (0, 0, 0, 0))
    pixels = shade.load()
    for y in range(420):
        alpha = int(150 * (y / 419) ** 1.5)
        for x in range(WIDTH):
            pixels[x, y] = (0, 0, 0, alpha)
    canvas.alpha_composite(shade, (0, HEIGHT - 420))


def text_card(scene, subject, stats, timeline, brand, img_dir, workdir, index):
    """按场景类型生成一张 1920×1080 透明底文字卡，返回 PNG 路径。"""
    canvas = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    colors = brand["colors"]
    primary = hex_to_rgb(colors["primary"]) + (255,)
    accent = hex_to_rgb(colors["accent"]) + (255,)
    muted = hex_to_rgb(colors["muted"]) + (255,)
    kind = scene["kind"]
    headline = scene.get("headline", "")
    sub = scene.get("sub", "")

    if kind == "brand":
        logo_rel = brand.get("logo", "assets/img/logo.png")
        logo_path = os.path.join(os.path.dirname(os.path.dirname(img_dir)), logo_rel)
        if os.path.exists(logo_path):
            logo = Image.open(logo_path).convert("RGBA")
            scale = 560 / logo.width
            logo = logo.resize((560, int(logo.height * scale)))
            canvas.alpha_composite(logo, ((WIDTH - logo.width) // 2, 300))
        draw_centered(draw, 560, headline, font(FONT_SERIF, 110), primary)
        if sub:
            draw_centered(draw, 700, sub, font(FONT_SANS, 44), muted)
    elif kind == "photo":
        bottom_shade(canvas)
        if headline:
            draw.text((96, 830), headline, font=font(FONT_SERIF, 96), fill=primary,
                      stroke_width=2, stroke_fill=(0, 0, 0, 160))
        if sub:
            draw.text((100, 950), sub, font=font(FONT_SANS, 44), fill=muted,
                      stroke_width=2, stroke_fill=(0, 0, 0, 160))
    elif kind == "text":
        draw_centered(draw, 470, headline, font(FONT_SERIF, 110), primary)
        if sub:
            draw_centered(draw, 620, sub, font(FONT_SANS, 44), muted)
    elif kind == "stats":
        gap = WIDTH // (len(stats) + 1)
        for i, item in enumerate(stats):
            cx = gap * (i + 1)
            value_font = font(FONT_SERIF, 150)
            box = draw.textbbox((0, 0), item["value"], font=value_font)
            draw.text((cx - (box[2] - box[0]) / 2, 400), item["value"],
                      font=value_font, fill=accent)
            label_font = font(FONT_SANS, 40)
            box = draw.textbbox((0, 0), item["label"], font=label_font)
            draw.text((cx - (box[2] - box[0]) / 2, 600), item["label"],
                      font=label_font, fill=primary)
    elif kind == "timeline":
        y_line = 540
        draw.line([(240, y_line), (WIDTH - 240, y_line)], fill=accent, width=4)
        gap = (WIDTH - 480) // (len(timeline) - 1) if len(timeline) > 1 else 0
        for i, node in enumerate(timeline):
            cx = 240 + gap * i
            draw.ellipse([cx - 10, y_line - 10, cx + 10, y_line + 10], fill=accent)
            year_font = font(FONT_SERIF, 64)
            box = draw.textbbox((0, 0), str(node["year"]), font=year_font)
            draw.text((cx - (box[2] - box[0]) / 2, y_line - 150), str(node["year"]),
                      font=year_font, fill=accent)
            event_font = font(FONT_SANS, 40)
            box = draw.textbbox((0, 0), node["event"], font=event_font)
            draw.text((cx - (box[2] - box[0]) / 2, y_line + 60), node["event"],
                      font=event_font, fill=primary)
    else:
        raise ValueError(f"未知场景类型：{kind}")

    out = os.path.join(workdir, f"card_{index:02d}.png")
    canvas.save(out)
    return out


def build_segment(scene, card_png, img_dir, brand, workdir, index):
    """生成一个 3 秒的片段 mp4，返回路径。"""
    out = os.path.join(workdir, f"seg_{index:02d}.mp4")
    bg = hex_to_rgb(brand["colors"]["background"])
    bg_hex = "0x%02x%02x%02x" % bg
    zoom_out = scene["id"] == "proof"  # 口碑场景用拉远，区别于主视觉的慢推
    if scene.get("image"):
        image = os.path.join(img_dir, scene["image"])
        zoom = "1.00+0.08*on/89" if zoom_out else "1.08-0.08*on/89"
        filt = (
            f"[0:v]zoompan=z='{zoom}':d=90:s=1920x1080:fps=30[v];"
            "[1:v]fade=t=in:st=0.3:d=0.5:alpha=1,fade=t=out:st=2.4:d=0.5:alpha=1[txt];"
            "[v][txt]overlay=0:0:shortest=1[out]"
        )
        run(["ffmpeg", "-y", "-loop", "1", "-i", image, "-loop", "1", "-i", card_png,
             "-filter_complex", filt, "-map", "[out]",
             "-t", str(SCENE_SECONDS), "-c:v", "libx264", "-pix_fmt", "yuv420p",
             "-r", str(FPS), out])
    else:
        filt = (
            "[1:v]fade=t=in:st=0.3:d=0.5:alpha=1,fade=t=out:st=2.4:d=0.5:alpha=1[txt];"
            "[0:v][txt]overlay=0:0:shortest=1[out]"
        )
        run(["ffmpeg", "-y", "-f", "lavfi",
             "-i", f"color=c={bg_hex}:s=1920x1080:r={FPS}:d={SCENE_SECONDS}",
             "-loop", "1", "-i", card_png, "-filter_complex", filt, "-map", "[out]",
             "-t", str(SCENE_SECONDS), "-c:v", "libx264", "-pix_fmt", "yuv420p",
             "-r", str(FPS), out])
    return out


def main():
    parser = argparse.ArgumentParser(description="ffmpeg 兜底成片（无 Chrome 时用）")
    parser.add_argument("--project", required=True, help="演示工程目录")
    parser.add_argument("--out", required=True, help="输出 mp4 路径")
    args = parser.parse_args()

    data = load_film_data(args.project)
    content, brand = data["content"], data["brand"]
    scenes = content["scenes"]
    if len(scenes) != 10:
        sys.exit(f"[build_demo] 场景数应为 10，实际为 {len(scenes)}")
    img_dir = os.path.join(args.project, "film", "assets", "img")

    workdir = tempfile.mkdtemp(prefix="promo-film-demo-")
    try:
        segments = []
        for i, scene in enumerate(scenes):
            card = text_card(scene, content["subject"], content["stats"],
                             content["timeline"], brand, img_dir, workdir, i)
            segments.append(build_segment(scene, card, img_dir, brand, workdir, i))

        concat_list = os.path.join(workdir, "concat.txt")
        with open(concat_list, "w", encoding="utf-8") as f:
            for seg in segments:
                f.write(f"file '{seg}'\n")
        os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_list,
             "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
             "-map", "0:v", "-map", "1:a",
             "-c:v", "libx264", "-preset", "slow", "-crf", "16",
             "-pix_fmt", "yuv420p",
             "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
             "-r", str(FPS),
             "-c:a", "aac", "-b:a", "256k", "-ar", "44100",
             "-t", "30", "-movflags", "+faststart", args.out])
        print(f"[build_demo] 完成：{args.out}")
    finally:
        shutil.rmtree(workdir, ignore_errors=True)


if __name__ == "__main__":
    main()
