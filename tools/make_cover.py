#!/usr/bin/env python3
"""Make thumbnails for a reel.

    python3 make_cover.py <reel.mp4 | hook-still.png> <out-name> [--at SECONDS]

Writes, next to the repo's covers/ folder:
  covers/<out-name>.jpg      1080x1920 JPEG, the Instagram reel cover (pass its raw URL as cover_url)
  covers/<out-name>-yt.jpg   1280x720 JPEG under 2 MB, the YouTube thumbnail

The cover is the hook scene (scene 1) once its title and artwork are fully on screen:
a still from --stills (out_work/still0.png) or, for a finished video, the frame at --at
seconds (default 3.0).
"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageFilter, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COVERS = os.path.join(ROOT, "covers")


def load(src, at):
    if src.lower().endswith((".mp4", ".mov", ".webm")):
        with tempfile.TemporaryDirectory() as d:
            png = os.path.join(d, "f.png")
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(at), "-i", src, "-frames:v", "1", png], check=True)
            return Image.open(png).convert("RGB")
    return Image.open(src).convert("RGB")


def main():
    args = sys.argv[1:]
    at = 3.0
    if "--at" in args:
        i = args.index("--at"); at = float(args[i + 1]); del args[i:i + 2]
    if len(args) != 2:
        sys.exit(__doc__)
    src, name = args
    os.makedirs(COVERS, exist_ok=True)
    im = load(src, at)
    if im.size != (1080, 1920):
        im = im.resize((1080, 1920), Image.LANCZOS)
    ig = os.path.join(COVERS, name + ".jpg")
    im.save(ig, "JPEG", quality=88, optimize=True)

    # YouTube 16:9: the vertical cover centred on a blurred, darkened copy of itself.
    bg = im.resize((1280, int(1920 * 1280 / 1080)), Image.LANCZOS)
    top = (bg.height - 720) // 2
    bg = bg.crop((0, top, 1280, top + 720)).filter(ImageFilter.GaussianBlur(28))
    bg = ImageEnhance.Brightness(bg).enhance(0.55)
    fg = im.resize((405, 720), Image.LANCZOS)
    bg.paste(fg, ((1280 - 405) // 2, 0))
    yt = os.path.join(COVERS, name + "-yt.jpg")
    q = 90
    while True:
        bg.save(yt, "JPEG", quality=q, optimize=True)
        if os.path.getsize(yt) < 2_000_000 or q <= 50:
            break
        q -= 10
    print("cover:", os.path.relpath(ig, ROOT), "|", os.path.relpath(yt, ROOT))


if __name__ == "__main__":
    main()
