"""Filing Desk India reel maker: Vox-style paper-collage reel from a JSON spec.

Usage:  python3 make_reel.py spec.json out.mp4
Needs:  pip install cairocffi numpy scipy pillow kokoro-onnx soundfile ; ffmpeg ; fonts Archivo Black, Bitter, Fira Sans
        Kokoro model files are downloaded automatically into ./models on first run.
See README.md for the spec format.
"""
import math, random, json, os, sys, subprocess, re, wave, urllib.request
import numpy as np
import cairocffi as cairo
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

W, H, FPS = 1080, 1920, 30
def C(h, a=1.0): h = h.lstrip("#"); return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)
PAPER, PAPER2, INK, RED, MUSTARD, NAVY, TEAL, OLIVE = (C(x) for x in
    ("#EDE0C8", "#E4D3B4", "#2B2621", "#C8352E", "#E2A93B", "#23366B", "#2E7D74", "#6E7B3A"))
SAFFRON, GREEN, CREAM, BLUE = C("#E08A2E"), C("#2F7A45"), C("#F6EEDC"), C("#4A78B8")

def surf(w, h): return cairo.ImageSurface(cairo.FORMAT_ARGB32, int(w), int(h))
def ease_back(x):
    x = max(0.0, min(1.0, x)); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def ease(x): x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3

# ---------- texture & paper primitives ----------
def noise_surface(w, h, seed, strength=22):
    rng = np.random.default_rng(int(seed))
    a = (rng.random((h, w)) * strength).astype(np.uint8)
    arr = np.zeros((h, w, 4), np.uint8); arr[..., 3] = a  # premultiplied black with alpha
    s = cairo.ImageSurface.create_for_data(bytearray(arr.tobytes()), cairo.FORMAT_ARGB32, w, h, w * 4)
    out = surf(w, h); cr = cairo.Context(out); cr.set_source_surface(s); cr.paint(); return out

def torn_path(cr, x, y, w, h, rnd, jag=7, step=14):
    pts = []
    for i in range(int(w / step) + 1): pts.append((x + min(w, i * step), y + rnd.uniform(0, jag)))
    for i in range(int(h / step) + 1): pts.append((x + w - rnd.uniform(0, jag), y + min(h, i * step)))
    for i in range(int(w / step) + 1): pts.append((x + w - min(w, i * step), y + h - rnd.uniform(0, jag)))
    for i in range(int(h / step) + 1): pts.append((x + rnd.uniform(0, jag), y + h - min(h, i * step)))
    cr.move_to(*pts[0]); [cr.line_to(*p) for p in pts[1:]]; cr.close_path()

def paper_rect(cr, x, y, w, h, rnd, color=PAPER, shadow=True, jag=7):
    if shadow:
        cr.save(); cr.translate(6, 10); torn_path(cr, x, y, w, h, random.Random(rnd.random()), jag)
        cr.set_source_rgba(0, 0, 0, 0.28); cr.fill(); cr.restore()
    torn_path(cr, x, y, w, h, rnd, jag); cr.set_source_rgba(*color); cr.fill()

def tape(cr, cx, cy, w, h, ang, rnd, kind="plain"):
    cr.save(); cr.translate(cx, cy); cr.rotate(ang)
    torn_path(cr, -w / 2, -h / 2, w, h, rnd, 4, 8)
    if kind == "plain": cr.set_source_rgba(0.95, 0.92, 0.82, 0.78); cr.fill()
    else:
        cr.save(); cr.clip_preserve(); cr.set_source_rgba(0.97, 0.95, 0.9, 0.95); cr.fill()
        cr.set_source_rgba(*INK)
        if kind == "dots":
            for i in range(int(-w / 2), int(w / 2), 16):
                for j in range(int(-h / 2), int(h / 2), 16): cr.arc(i + 8, j + 8, 4.5, 0, 6.3); cr.fill()
        else:  # check
            for i in range(int(-w / 2), int(w / 2), 18):
                for j in range(int(-h / 2), int(h / 2), 18):
                    if ((i + j) // 18) % 2 == 0: cr.rectangle(i, j, 9, 9); cr.fill()
        cr.restore(); cr.new_path()
    cr.restore()

def newspaper(cr, x, y, w, h, ang, rnd):
    cr.save(); cr.translate(x + w / 2, y + h / 2); cr.rotate(ang); cr.translate(-w / 2, -h / 2)
    paper_rect(cr, 0, 0, w, h, rnd, C("#F1EDE4"), jag=5)
    cr.set_source_rgba(0.15, 0.13, 0.12, 0.85); cr.rectangle(18, 22, w - 36, 16); cr.fill()
    cols = max(1, int((w - 30) // 150)); cw = (w - 30) / cols
    for c in range(cols):
        yy = 56
        while yy < h - 20:
            lw = cw - 20 - (rnd.uniform(0, 60) if rnd.random() < 0.15 else 0)
            cr.set_source_rgba(0.2, 0.18, 0.16, 0.55); cr.rectangle(15 + c * cw, yy, lw, 4); cr.fill(); yy += 11
    cr.restore()

def halftone(cr, cx, cy, r, color, step=18):
    for i in range(int(cx - r), int(cx + r), step):
        for j in range(int(cy - r), int(cy + r), step):
            d = math.hypot(i - cx, j - cy)
            if d < r: cr.set_source_rgba(*color[:3], 0.55); cr.arc(i, j, step * 0.42 * (1 - d / r), 0, 6.3); cr.fill()

def zigzag(cr, x, y, n, size, color, ang=0, thick=22):
    cr.save(); cr.translate(x, y); cr.rotate(ang); cr.move_to(0, 0)
    for i in range(n): cr.line_to(size * (i + 0.5), -size * 0.6 if i % 2 == 0 else 0)
    cr.set_line_width(thick); cr.set_line_join(cairo.LINE_JOIN_MITER); cr.set_source_rgba(*color); cr.stroke(); cr.restore()

def tri(cr, x, y, s, ang, color):
    cr.save(); cr.translate(x, y); cr.rotate(ang); cr.move_to(0, -s); cr.line_to(s * 0.95, s * 0.6); cr.line_to(-s * 0.95, s * 0.6)
    cr.close_path(); cr.set_source_rgba(*color); cr.fill(); cr.restore()

def dot(cr, x, y, r, color): cr.set_source_rgba(*color); cr.arc(x, y, r, 0, 6.3); cr.fill()

def stamp(cr, x, y, text, ang, color=RED, size=64, alpha=0.85):
    cr.save(); cr.translate(x, y); cr.rotate(ang)
    cr.select_font_face("Archivo Black"); cr.set_font_size(size); e = cr.text_extents(text)
    pw, ph = e[4] + 60, size + 50
    cr.set_line_width(7); cr.set_source_rgba(*color[:3], alpha)
    cr.rectangle(-pw / 2, -ph / 2, pw, ph); cr.stroke(); cr.rectangle(-pw / 2 + 12, -ph / 2 + 12, pw - 24, ph - 24)
    cr.set_line_width(3); cr.stroke()
    cr.move_to(-e[4] / 2 - e[0], size * 0.36); cr.show_text(text); cr.restore()

# ---------- stickers (vintage cut-outs with white outline + shadow) ----------
def sticker(w, h, draw, outline=13, pad=36):
    base = surf(w + 2 * pad, h + 2 * pad); b = cairo.Context(base); b.translate(pad, pad); draw(b)
    sil = surf(w + 2 * pad, h + 2 * pad); s = cairo.Context(sil); s.set_source_rgba(*CREAM)
    for r in (outline * 0.5, outline):
        for k in range(20):
            a = k / 20 * 2 * math.pi; s.mask_surface(base, r * math.cos(a), r * math.sin(a))
    s.mask_surface(base, 0, 0)
    out = surf(w + 2 * pad + 20, h + 2 * pad + 20); o = cairo.Context(out)
    o.set_source_rgba(0, 0, 0, 0.32); o.mask_surface(sil, 7, 12)
    o.set_source_surface(sil, 0, 0); o.paint(); o.set_source_surface(base, 0, 0); o.paint()
    # aged grain on top, clipped to silhouette
    g = noise_surface(out.get_width(), out.get_height(), w * 7 + h, 30)
    o.save(); o.set_operator(cairo.OPERATOR_ATOP); o.set_source_surface(g); o.paint(); o.restore()
    return out

def flag_india(cr):
    w, h = 420, 280
    for i, c in enumerate((SAFFRON, C("#F4EEE0"), GREEN)): cr.set_source_rgba(*c); cr.rectangle(0, i * h / 3, w, h / 3); cr.fill()
    cr.set_source_rgba(*NAVY); cr.set_line_width(5); cr.arc(w / 2, h / 2, 40, 0, 6.3); cr.stroke()
    for k in range(24):
        a = k / 24 * 6.283; cr.move_to(w / 2, h / 2); cr.line_to(w / 2 + 38 * math.cos(a), h / 2 + 38 * math.sin(a))
    cr.set_line_width(2); cr.stroke()

def flag_us(cr):
    w, h = 420, 280
    for i in range(13): cr.set_source_rgba(*(RED if i % 2 == 0 else C("#F4EEE0"))); cr.rectangle(0, i * h / 13, w, h / 13 + 0.5); cr.fill()
    cr.set_source_rgba(*NAVY); cr.rectangle(0, 0, w * 0.42, h * 7 / 13); cr.fill()
    cr.set_source_rgba(*C("#F4EEE0"))
    for r in range(5):
        for c in range(6): cr.arc(16 + c * 28 + (r % 2) * 14, 16 + r * 28, 4.5, 0, 6.3); cr.fill()

def ship(cr):
    cr.set_source_rgba(*INK); cr.move_to(0, 170); cr.line_to(560, 170); cr.line_to(510, 260); cr.line_to(40, 260); cr.close_path(); cr.fill()
    cr.set_source_rgba(*RED); cr.rectangle(30, 230, 500, 12); cr.fill()
    cols = (RED, TEAL, MUSTARD, BLUE, C("#8A5A3B"))
    for r in range(3):
        for c in range(7):
            if r == 2 and c > 4: continue
            cr.set_source_rgba(*cols[(r * 3 + c) % 5]); cr.rectangle(70 + c * 58, 116 - r * 52, 54, 50); cr.fill()
            cr.set_source_rgba(0, 0, 0, 0.25)
            for k in range(4): cr.rectangle(78 + c * 58 + k * 12, 122 - r * 52, 3, 38); cr.fill()
    cr.set_source_rgba(*CREAM); cr.rectangle(470, 40, 60, 130); cr.fill()
    cr.set_source_rgba(*INK); [cr.rectangle(478 + k * 17, 56, 10, 12) for k in range(3)]; cr.fill()

def coins(cr):
    for i in range(7):
        y = 230 - i * 26
        cr.set_source_rgba(*C("#9C7420")); cr.save(); cr.translate(110, y + 8); cr.scale(1, 0.35); cr.arc(0, 0, 100, 0, 6.3); cr.restore(); cr.fill()
        cr.set_source_rgba(*C("#D9A93C")); cr.save(); cr.translate(110, y); cr.scale(1, 0.35); cr.arc(0, 0, 100, 0, 6.3); cr.restore(); cr.fill()
    cr.select_font_face("Archivo Black"); cr.set_font_size(48); cr.set_source_rgba(*C("#9C7420")); cr.move_to(92, 90); cr.show_text("$")

def gear(cr):
    cx = cy = 110; cr.set_source_rgba(*C("#7C858C"))
    for k in range(10):
        a = k / 10 * 6.283; cr.save(); cr.translate(cx, cy); cr.rotate(a); cr.rectangle(-16, -108, 32, 30); cr.restore(); cr.fill()
    cr.arc(cx, cy, 84, 0, 6.3); cr.fill(); cr.set_source_rgba(*C("#4C555C")); cr.arc(cx, cy, 30, 0, 6.3); cr.fill()

def diamond(cr):
    cr.set_source_rgba(*C("#6FB7C9")); cr.move_to(40, 70); cr.line_to(180, 70); cr.line_to(220, 110); cr.line_to(110, 240); cr.line_to(0, 110); cr.close_path(); cr.fill()
    cr.set_source_rgba(1, 1, 1, 0.45); cr.move_to(40, 70); cr.line_to(80, 110); cr.line_to(110, 240); cr.line_to(0, 110); cr.close_path(); cr.fill()
    cr.set_source_rgba(*C("#3E7F92")); cr.set_line_width(3); cr.move_to(0, 110); cr.line_to(220, 110); cr.stroke()

def spool(cr):
    cr.set_source_rgba(*C("#B88A55")); cr.rectangle(20, 0, 180, 26); cr.fill(); cr.rectangle(20, 214, 180, 26); cr.fill()
    cr.set_source_rgba(*RED); cr.rectangle(42, 26, 136, 188); cr.fill()
    cr.set_source_rgba(0, 0, 0, 0.18)
    for k in range(14): cr.rectangle(42, 32 + k * 13, 136, 3); cr.fill()
    cr.set_source_rgba(*RED); cr.set_line_width(6); cr.move_to(178, 150); cr.curve_to(240, 170, 230, 250, 280, 240); cr.stroke()

def capsule(cr):
    cr.save(); cr.translate(130, 110); cr.rotate(-0.6)
    cr.set_source_rgba(*RED); cr.arc(-50, 0, 50, math.pi / 2, 3 * math.pi / 2); cr.line_to(0, -50); cr.line_to(0, 50); cr.close_path(); cr.fill()
    cr.set_source_rgba(*C("#F4EEE0")); cr.arc(50, 0, 50, -math.pi / 2, math.pi / 2); cr.line_to(0, 50); cr.line_to(0, -50); cr.close_path(); cr.fill()
    cr.restore()

def toy_block(cr):
    cr.set_source_rgba(*MUSTARD); cr.rectangle(0, 50, 170, 170); cr.fill()
    cr.set_source_rgba(*C("#B8862A")); cr.move_to(170, 50); cr.line_to(220, 0); cr.line_to(220, 170); cr.line_to(170, 220); cr.close_path(); cr.fill()
    cr.set_source_rgba(*C("#F0C565")); cr.move_to(0, 50); cr.line_to(50, 0); cr.line_to(220, 0); cr.line_to(170, 50); cr.close_path(); cr.fill()
    cr.select_font_face("Archivo Black"); cr.set_font_size(110); cr.set_source_rgba(*NAVY); cr.move_to(40, 185); cr.show_text("A")

def milk(cr):
    cr.set_source_rgba(*C("#F4EEE0")); cr.move_to(40, 0); cr.line_to(110, 0); cr.line_to(110, 50); cr.line_to(150, 100)
    cr.line_to(150, 300); cr.line_to(0, 300); cr.line_to(0, 100); cr.line_to(40, 50); cr.close_path(); cr.fill()
    cr.set_source_rgba(*BLUE); cr.rectangle(0, 150, 150, 80); cr.fill()
    cr.select_font_face("Archivo Black"); cr.set_font_size(34); cr.set_source_rgba(*CREAM); cr.move_to(14, 204); cr.show_text("MILK")
    cr.set_source_rgba(*RED); cr.rectangle(36, 0, 78, 22); cr.fill()

def wheat(cr):
    cr.set_source_rgba(*C("#B88A2E")); cr.set_line_width(7); cr.move_to(70, 330); cr.curve_to(70, 200, 80, 120, 90, 40); cr.stroke()
    for k in range(7):
        y = 60 + k * 32; t = 1 - k / 9
        for sgn in (-1, 1):
            cr.save(); cr.translate(86 - k * 1.5 + sgn * 4, y); cr.rotate(sgn * 0.6); cr.scale(1, 2.2)
            cr.set_source_rgba(*C("#D8A946")); cr.arc(sgn * 14, 0, 12 * t + 4, 0, 6.3); cr.fill(); cr.restore()

def corn(cr):
    cr.set_source_rgba(*C("#E9B83A")); cr.save(); cr.translate(90, 150); cr.scale(0.55, 1); cr.arc(0, 0, 120, 0, 6.3); cr.restore(); cr.fill()
    cr.set_source_rgba(*C("#C3901F"))
    for i in range(-3, 4):
        for j in range(-8, 9):
            if (i * 30) ** 2 / 0.3 + (j * 14) ** 2 < 110 ** 2: cr.arc(90 + i * 18, 150 + j * 13, 3.2, 0, 6.3); cr.fill()
    cr.set_source_rgba(*OLIVE); cr.move_to(90, 300); cr.curve_to(-10, 220, 0, 90, 30, 40); cr.curve_to(40, 150, 70, 240, 90, 300); cr.fill()
    cr.move_to(90, 300); cr.curve_to(190, 220, 180, 90, 150, 40); cr.curve_to(140, 150, 110, 240, 90, 300); cr.fill()

def document(cr):
    cr.set_source_rgba(*C("#F4EEE0")); cr.rectangle(0, 0, 380, 480); cr.fill()
    cr.select_font_face("Bitter", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); cr.set_font_size(30)
    cr.set_source_rgba(*INK); cr.move_to(36, 62); cr.show_text("TRADE AGREEMENT")
    cr.set_source_rgba(0.3, 0.27, 0.24, 0.6)
    for k in range(10): cr.rectangle(36, 100 + k * 26, 308 - (60 if k % 4 == 3 else 0), 6); cr.fill()
    cr.set_source_rgba(*INK); cr.set_line_width(2)
    for x0 in (36, 206):
        cr.move_to(x0, 430); cr.line_to(x0 + 138, 430); cr.stroke()
    cr.select_font_face("Fira Sans"); cr.set_font_size(18)
    cr.move_to(36, 456); cr.show_text("India"); cr.move_to(206, 456); cr.show_text("United States")

def hourglass(cr):
    cr.set_source_rgba(*C("#8A5A3B")); cr.rectangle(0, 0, 200, 26); cr.fill(); cr.rectangle(0, 294, 200, 26); cr.fill()
    cr.set_source_rgba(*C("#CFE3E8")); cr.move_to(24, 26); cr.line_to(176, 26); cr.line_to(108, 160); cr.line_to(176, 294); cr.line_to(24, 294); cr.line_to(92, 160); cr.close_path(); cr.fill()
    cr.set_source_rgba(*C("#D9A946")); cr.move_to(60, 70); cr.line_to(140, 70); cr.line_to(104, 150); cr.line_to(96, 150); cr.close_path(); cr.fill()
    cr.move_to(100, 160); cr.line_to(100, 250); cr.set_line_width(4); cr.stroke(); cr.move_to(44, 294); cr.line_to(156, 294); cr.line_to(100, 240); cr.close_path(); cr.fill()

def phone(cr):
    cr.set_source_rgba(*INK); rr(cr, 0, 0, 300, 560, 40); cr.fill()
    cr.set_source_rgba(*C("#080D12")); rr(cr, 14, 14, 272, 532, 30); cr.fill()
    for i, hh in enumerate((16, 26, 36)): cr.set_source_rgba(*(C("#00E676") if i == 2 else C("#F5F7FA"))); cr.rectangle(36 + i * 13, 78 - hh, 9, hh); cr.fill()
    cr.select_font_face("Fira Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); cr.set_font_size(19)
    cr.set_source_rgba(*C("#F5F7FA")); cr.move_to(82, 72); cr.show_text("FILING DESK INDIA")
    for k, (wid, col) in enumerate(((228, "#141E27"), (228, "#141E27"), (228, "#141E27"), (228, "#141E27"))):
        cr.set_source_rgba(*C(col)); rr(cr, 36, 110 + k * 104, wid, 88, 12); cr.fill()
        cr.set_source_rgba(*C("#00E676")); cr.rectangle(52, 128 + k * 104, 60, 8); cr.fill()
        cr.set_source_rgba(*C("#9AA8B4")); cr.rectangle(52, 148 + k * 104, 190, 7); cr.fill(); cr.rectangle(52, 164 + k * 104, 150, 7); cr.fill()

def rr(cr, x, y, w, h, r):
    cr.new_sub_path(); cr.arc(x + w - r, y + r, r, -1.571, 0); cr.arc(x + w - r, y + h - r, r, 0, 1.571)
    cr.arc(x + r, y + h - r, r, 1.571, 3.142); cr.arc(x + r, y + r, r, 3.142, 4.712); cr.close_path()

def label(text, color=INK, bg=CREAM, size=46, font="Archivo Black"):
    if "₹" in text and font == "Archivo Black": font = "Fira Sans Black"
    tmp = cairo.Context(surf(1, 1)); tmp.select_font_face(font); tmp.set_font_size(size); e = tmp.text_extents(text)
    w, h = e[4] + 50, size + 40
    def d(cr):
        paper_rect(cr, 0, 0, w, h, random.Random(len(text)), bg, shadow=False, jag=5)
        cr.select_font_face(font); cr.set_font_size(size); cr.set_source_rgba(*color); cr.move_to(25 - e[0], h / 2 + size * 0.36); cr.show_text(text)
    return sticker(w, h, d, outline=8, pad=24)

def headline_card(title, sub, tcol=RED, w=860):
    HF = "Fira Sans Black" if "₹" in title else "Archivo Black"
    tmp = cairo.Context(surf(1, 1)); tmp.select_font_face(HF)
    size = 150
    while True:
        tmp.set_font_size(size)
        if tmp.text_extents(title)[4] < w - 90 or size < 60: break
        size -= 4
    e = tmp.text_extents(title); h = size + 150
    def d(cr):
        paper_rect(cr, 0, 0, w, h, random.Random(hash(title) % 999), C("#F6F0E2"), shadow=False, jag=6)
        cr.set_source_rgba(*tcol); cr.set_line_width(4); cr.rectangle(22, 22, w - 44, h - 44); cr.stroke()
        cr.select_font_face(HF); cr.set_font_size(size); cr.set_source_rgba(*tcol)
        cr.move_to((w - e[4]) / 2 - e[0], 40 + size * 0.95); cr.show_text(title)
        cr.select_font_face("Bitter", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); cr.set_font_size(40)
        e2 = cr.text_extents(sub); cr.set_source_rgba(*INK); cr.move_to((w - e2[4]) / 2 - e2[0], h - 42); cr.show_text(sub)
    return sticker(w, h, d, outline=10, pad=30)

def photo_print(path, w, h, crop):
    from PIL import Image, ImageEnhance
    im = Image.open(path).convert("RGB").crop(crop).resize((w, h), Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(0.85)                     # slightly aged print
    warm = Image.new("RGB", im.size, (235, 205, 160)); im = Image.blend(im, warm, 0.10)
    arr = np.array(im.convert("RGBA"))[..., [2, 1, 0, 3]].copy()  # to BGRA for cairo
    ph = cairo.ImageSurface.create_for_data(bytearray(arr.tobytes()), cairo.FORMAT_ARGB32, w, h, w * 4)
    b = 22
    def d(cr):
        cr.set_source_rgba(*C("#F7F3EA")); cr.rectangle(0, 0, w + 2 * b, h + 2 * b + 30); cr.fill()
        cr.set_source_surface(ph, b, b); cr.paint()
    out = sticker(w + 2 * b, h + 2 * b + 30, d, outline=4, pad=24)
    cr = cairo.Context(out); rnd = random.Random(7)
    tape(cr, 70, 46, 190, 50, -0.5, rnd); tape(cr, out.get_width() - 90, 46, 190, 50, 0.45, rnd)
    return out


# ---------- extra stickers for markets / IPO stories ----------
def chart_up(cr):
    cr.set_source_rgba(*C("#F4EEE0")); cr.rectangle(0, 0, 360, 260); cr.fill()
    cr.set_source_rgba(0.3, 0.27, 0.24, 0.35)
    for k in range(5): cr.rectangle(20, 40 + k * 45, 320, 2); cr.fill()
    for i, h in enumerate((60, 95, 80, 140, 120, 190)):
        cr.set_source_rgba(*(GREEN if i % 2 else TEAL)); cr.rectangle(30 + i * 52, 230 - h, 34, h); cr.fill()
    cr.set_source_rgba(*RED); cr.set_line_width(8); cr.move_to(30, 200); cr.line_to(130, 150); cr.line_to(200, 170); cr.line_to(330, 50); cr.stroke()
    cr.move_to(330, 50); cr.line_to(300, 52); cr.line_to(326, 78); cr.close_path(); cr.fill()

def chart_down(cr):
    cr.set_source_rgba(*C("#F4EEE0")); cr.rectangle(0, 0, 360, 260); cr.fill()
    cr.set_source_rgba(*RED); cr.set_line_width(8); cr.move_to(30, 60); cr.line_to(120, 110); cr.line_to(200, 90); cr.line_to(330, 210); cr.stroke()
    cr.move_to(330, 210); cr.line_to(300, 210); cr.line_to(328, 182); cr.close_path(); cr.fill()

def building(cr):
    cr.set_source_rgba(*C("#8C8577")); cr.rectangle(30, 60, 260, 280); cr.fill()
    cr.set_source_rgba(*INK); cr.move_to(0, 70); cr.line_to(160, 0); cr.line_to(320, 70); cr.close_path(); cr.fill()
    cr.set_source_rgba(*C("#F4EEE0"))
    for i in range(5): cr.rectangle(48 + i * 50, 100, 24, 200); cr.fill()
    cr.set_source_rgba(*INK); cr.rectangle(10, 330, 300, 20); cr.fill()

def bell(cr):
    cr.set_source_rgba(*C("#D9A93C")); cr.move_to(40, 220); cr.curve_to(40, 60, 90, 20, 130, 20); cr.curve_to(170, 20, 220, 60, 220, 220)
    cr.line_to(240, 245); cr.line_to(20, 245); cr.close_path(); cr.fill()
    cr.set_source_rgba(*C("#9C7420")); cr.arc(130, 262, 22, 0, 6.3); cr.fill(); cr.rectangle(118, 0, 24, 24); cr.fill()

def rupee(cr):
    cr.set_source_rgba(*C("#9C7420")); cr.arc(130, 136, 128, 0, 6.3); cr.fill()
    cr.set_source_rgba(*C("#D9A93C")); cr.arc(130, 130, 128, 0, 6.3); cr.fill()
    cr.select_font_face("DejaVu Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); cr.set_font_size(150)
    cr.set_source_rgba(*C("#9C7420")); e = cr.text_extents("₹"); cr.move_to(130 - e[4] / 2 - e[0], 130 + e[3] / 2); cr.show_text("₹")

def oil_barrel(cr):
    cr.set_source_rgba(*C("#2F4F6B")); cr.rectangle(0, 20, 200, 280); cr.fill()
    cr.set_source_rgba(*C("#1E3448"))
    for y in (20, 110, 200, 290): cr.rectangle(0, y - 6, 200, 14); cr.fill()
    cr.select_font_face("Archivo Black"); cr.set_font_size(40); cr.set_source_rgba(*CREAM); cr.move_to(46, 178); cr.show_text("OIL")

def bank(cr):
    cr.set_source_rgba(*C("#E9E1CF")); cr.move_to(0, 90); cr.line_to(170, 0); cr.line_to(340, 90); cr.close_path(); cr.fill()
    cr.rectangle(10, 90, 320, 24); cr.fill(); cr.rectangle(10, 290, 320, 30); cr.fill()
    for i in range(5): cr.rectangle(30 + i * 62, 120, 32, 165); cr.fill()
    cr.select_font_face("DejaVu Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); cr.set_font_size(50)
    cr.set_source_rgba(*C("#9C7420")); cr.move_to(150, 75); cr.show_text("₹")

def factory(cr):
    cr.set_source_rgba(*C("#8A5A3B")); cr.rectangle(0, 140, 360, 160); cr.fill()
    cr.move_to(0, 140); [cr.line_to(x, y) for x, y in ((60, 90), (60, 140), (120, 90), (120, 140), (180, 90), (180, 140))]; cr.fill()
    cr.set_source_rgba(*C("#5E3B26")); cr.rectangle(250, 20, 50, 130); cr.fill()
    cr.set_source_rgba(0.6, 0.6, 0.6, 0.6); cr.arc(280, 10, 24, 0, 6.3); cr.fill(); cr.arc(310, -10, 18, 0, 6.3); cr.fill()
    cr.set_source_rgba(*MUSTARD)
    for i in range(5): cr.rectangle(20 + i * 66, 200, 40, 40); cr.fill()

def ticket(cr):
    cr.set_source_rgba(*MUSTARD); cr.rectangle(0, 0, 360, 170); cr.fill()
    cr.set_source_rgba(*C("#B8862A")); cr.set_dash([10, 8]); cr.set_line_width(4); cr.move_to(270, 10); cr.line_to(270, 160); cr.stroke(); cr.set_dash([])
    cr.select_font_face("Archivo Black"); cr.set_font_size(54); cr.set_source_rgba(*INK); cr.move_to(30, 105); cr.show_text("IPO")
    cr.set_font_size(22); cr.move_to(30, 145); cr.show_text("ADMIT ONE")

STICKERS = {  # name: (draw fn, native width, native height)
    "flag_india": (flag_india, 420, 280), "flag_us": (flag_us, 420, 280), "ship": (ship, 560, 260),
    "coins": (coins, 220, 260), "gear": (gear, 220, 220), "diamond": (diamond, 220, 240), "spool": (spool, 280, 250),
    "capsule": (capsule, 260, 220), "toy_block": (toy_block, 220, 220), "milk": (milk, 150, 300),
    "wheat": (wheat, 180, 330), "corn": (corn, 180, 300), "document": (document, 380, 480),
    "hourglass": (hourglass, 200, 320), "phone": (phone, 300, 560), "chart_up": (chart_up, 360, 260),
    "chart_down": (chart_down, 360, 260), "building": (building, 320, 350), "bell": (bell, 260, 290),
    "rupee": (rupee, 260, 270), "oil_barrel": (oil_barrel, 200, 310), "bank": (bank, 340, 320),
    "factory": (factory, 360, 300), "ticket": (ticket, 360, 170),
}
COLORS = {"red": RED, "mustard": MUSTARD, "navy": NAVY, "olive": OLIVE, "ink": INK, "teal": TEAL}
LABEL_COLORS = [RED, NAVY, INK, TEAL, MUSTARD, OLIVE]

def make_sticker(name, box_w, box_h):
    fn, nw, nh = STICKERS[name]
    s = min(box_w / nw, box_h / nh, 1.2); w, h = nw * s, nh * s
    return sticker(w, h, lambda cr: (cr.scale(s, s), fn(cr)))

def centered(surface, cx, cy): return cx - surface.get_width() / 2, cy - surface.get_height() / 2

# ---------- real site screens (screenshots / screen recordings supplied by the owner) ----------
class ScreenMedia:
    """A framed phone screen: a still image, or a video clip read frame by frame in render order."""
    MAX_W, MAX_H, CY = 860, 820, 1012
    def __init__(self, sc):
        from PIL import Image
        self.path = sc["media"]; self.video = os.path.splitext(self.path)[1].lower() in (".mp4", ".mov", ".webm")
        self.start = float(sc.get("start", 0))
        if self.video:
            out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:stream_side_data=rotation",
                                  "-of", "json", self.path], capture_output=True, text=True).stdout
            st = json.loads(out)["streams"][0]; sw, sh = st["width"], st["height"]
            rot = next((abs(int(d.get("rotation", 0))) for d in st.get("side_data_list", []) if "rotation" in d), 0)
            if rot in (90, 270): sw, sh = sh, sw
        else:
            self.img = Image.open(self.path).convert("RGB"); sw, sh = self.img.size
        x0, y0, x1, y1 = sc.get("crop", [0, 0, sw, sh]); self.crop = (x0, y0, x1, y1)
        cw, ch = x1 - x0, y1 - y0; k = min(self.MAX_W / cw, self.MAX_H / ch)
        self.w, self.h = int(cw * k) // 2 * 2, int(ch * k) // 2 * 2
        self.proc = None; self.idx = -1; self.cur = None
        if not self.video:
            im = self.img.crop(self.crop).resize((self.w, self.h), Image.LANCZOS)
            self.cur = self._surface(np.array(im.convert("RGBA"))[..., [2, 1, 0, 3]].tobytes())
        self.frame = self._frame_surface()
    def _surface(self, data):
        return cairo.ImageSurface.create_for_data(bytearray(data), cairo.FORMAT_ARGB32, self.w, self.h, self.w * 4)
    def _frame_surface(self):
        b = 16; out = surf(self.w + 2 * b + 40, self.h + 2 * b + 40); cr = cairo.Context(out)
        cr.set_source_rgba(0, 0, 0, 0.35); rr(cr, 26, 30, self.w + 2 * b, self.h + 2 * b, 34); cr.fill()
        cr.set_source_rgba(*C("#0B0F14")); rr(cr, 20, 20, self.w + 2 * b, self.h + 2 * b, 34); cr.fill()
        self.inner = (20 + b, 20 + b); return out
    def get(self, t):
        if not self.video: return self.cur
        want = int(t * FPS)
        if self.proc is None:
            x0, y0, x1, y1 = self.crop
            self.proc = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-ss", str(self.start), "-i", self.path, "-vf",
                f"crop={x1-x0}:{y1-y0}:{x0}:{y0},scale={self.w}:{self.h}:flags=lanczos,fps={FPS}", "-f", "rawvideo", "-pix_fmt", "bgra", "-"],
                stdout=subprocess.PIPE)
        n = self.w * self.h * 4
        while self.idx < want:
            buf = self.proc.stdout.read(n)
            if len(buf) < n: break
            self.cur = self._surface(buf); self.idx += 1
        return self.cur
    def draw(self, cr, t):
        p = (t - 0.3) / 0.55
        if p <= 0 or self.cur is None and not self.video: return
        img = self.get(t)
        if img is None: return
        fw, fh = self.frame.get_width(), self.frame.get_height()
        x, y = (W - fw) / 2, self.CY - fh / 2 + 80 * (1 - ease(min(1, p)))
        cr.save(); cr.translate(x + fw / 2, y + fh / 2); cr.rotate(-0.012); cr.translate(-fw / 2, -fh / 2)
        a = min(1.0, p * 2)
        cr.set_source_surface(self.frame, 0, 0); cr.paint_with_alpha(a)
        ix, iy = self.inner; cr.save(); rr(cr, ix, iy, self.w, self.h, 20); cr.clip()
        cr.set_source_surface(img, ix, iy); cr.paint_with_alpha(a); cr.restore()
        rnd = random.Random(3); tape(cr, 60, 10, 170, 46, -0.45, rnd); tape(cr, fw - 80, 10, 170, 46, 0.4, rnd)
        cr.restore()

# ---------- layouts: turn a scene spec into animated items ----------
def layout(sc, idx):
    items = []; t = 0.1
    title_col = COLORS.get(sc.get("title_color", "red"), RED)
    if sc["layout"] == "cta":
        sc.setdefault("color", "red")
        hc = headline_card("FULL STORY", "MARKET NEWS · IPOs · FILINGS", RED)
        items += [(hc, 110, 255, 0.015, 0.1), (make_sticker("phone", 300, 560), 140, 640, -0.06, 0.5),
                  (label("filingdeskindia.net", CREAM, RED, 50), 420, 860, 0.03, 1.0),
                  (label("LINK IN BIO", CREAM, INK, 44), 520, 1030, -0.04, 1.5),
                  (label("Not investment advice · Source: " + sc.get("source", "official filings"), INK, CREAM, 26, "Fira Sans"), 300, 1250, 0.02, 2.0)]
        return items
    hc = headline_card(sc["title"], sc.get("sub", ""), title_col)
    items.append((hc, (W - hc.get_width()) / 2, 250, random.Random(idx).uniform(-0.02, 0.02), t))
    rnd = random.Random(idx * 31)
    if sc["layout"] in ("title", "stamp"):
        names = sc.get("stickers", [])[:2]
        if len(names) == 1:
            s = make_sticker(names[0], 620, 520); x, y = centered(s, W / 2, 860); items.append((s, x, y, rnd.uniform(-0.06, 0.06), 0.5))
        elif len(names) == 2:
            for k, nm in enumerate(names):
                s = make_sticker(nm, 400, 400); x, y = centered(s, 300 + k * 480, 820 + k * 60)
                items.append((s, x, y, (-0.1, 0.09)[k], 0.55 + 0.3 * k))
        if sc["layout"] == "stamp" and sc.get("stamp"):
            items.append((("STAMP", sc["stamp"].upper()), 360, 950, -0.2, 1.8))
        if sc.get("label"):
            lb = label(sc["label"].upper(), CREAM, INK, 40); x, _ = centered(lb, W / 2, 0)
            items.append((lb, x, 1230, rnd.uniform(-0.04, 0.04), 2.4 if sc["layout"] == "stamp" else 1.4))
    elif sc["layout"] == "screen":
        pass
    elif sc["layout"] == "grid":
        cells = sc["items"][:6]; n = len(cells); rows = math.ceil(n / 2)
        top, bottom = 530, 1460; rh = (bottom - top) / rows; box = min(300, rh - 110)
        step = min(0.8, (sc.get("_dur", 6) - 1.5) / max(1, n))
        for k, (nm, txt) in enumerate(cells):
            r, c = divmod(k, 2)
            cx = W / 2 if (n % 2 == 1 and k == n - 1) else (300 if c == 0 else 780)
            cy = top + r * rh + box / 2 + 10
            s = make_sticker(nm, box, box); x, y = centered(s, cx, cy)
            items.append((s, x, y, rnd.uniform(-0.08, 0.08), 0.6 + k * step))
            lb = label(txt.upper(), CREAM, LABEL_COLORS[k % len(LABEL_COLORS)], 36 if len(txt) < 14 else 30)
            lx, _ = centered(lb, cx, 0); items.append((lb, lx, cy + box / 2 + 4, rnd.uniform(-0.05, 0.05), 0.8 + k * step))
    elif sc["layout"] == "photo":
        from PIL import Image
        path = sc["image"]
        if not os.path.isabs(path) and not os.path.exists(path):
            path = os.path.join(IMAGES, path)
        iw, ih = Image.open(path).size; pw, ph = 820, 560
        crop = sc.get("crop")
        if not crop:  # centre-crop to the print's shape
            k = min(iw / pw, ih / ph); cw, ch = pw * k, ph * k
            crop = [int((iw - cw) / 2), int((ih - ch) / 2), int((iw + cw) / 2), int((ih + ch) / 2)]
        pr = photo_print(path, pw, ph, tuple(crop)); x, y = centered(pr, W / 2, 915)
        items.append((pr, x, y, rnd.uniform(-0.035, 0.035), 0.4))
        if sc.get("credit"):
            cl = label(sc["credit"], INK, CREAM, 22, "Fira Sans"); cx, _ = centered(cl, W / 2, 0)
            items.append((cl, cx, y + pr.get_height() - 18, 0.0, 0.9))
        if sc.get("label"):
            lb = label(sc["label"].upper(), CREAM, INK, 40); lx, _ = centered(lb, W / 2, 0)
            items.append((lb, lx, 1300, rnd.uniform(-0.04, 0.04), 1.4))
    elif sc["layout"] == "data":
        rows = sc["rows"][:5]; n = len(rows); top = 560; rh = min(165, 860 / n)
        step = min(0.7, (sc.get("_dur", 6) - 1.5) / max(1, n))
        for k, (name, value) in enumerate(rows):
            items.append((data_row(name, value, (RED, NAVY, INK, TEAL, OLIVE)[k % 5], rh - 22, k),
                          100, top + k * rh, rnd.uniform(-0.015, 0.015), 0.5 + k * step))
    return items

def data_row(name, value, col, h, k):
    w = 820
    def d(cr):
        paper_rect(cr, 0, 0, w, h, random.Random(k * 7 + len(name)), C("#F6F0E2"), shadow=False, jag=5)
        cr.set_source_rgba(*col); cr.rectangle(0, 0, 16, h); cr.fill()
        cr.select_font_face("Bitter", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); cr.set_font_size(34)
        e = cr.text_extents(name.upper()); cr.set_source_rgba(*INK); cr.move_to(44, h / 2 + 12); cr.show_text(name.upper())
        size = 58; cr.select_font_face("Fira Sans Black")
        while True:
            cr.set_font_size(size); ev = cr.text_extents(value)
            if ev[4] < w - 90 - e[4] or size < 30: break
            size -= 2
        cr.set_source_rgba(*col); cr.move_to(w - 34 - ev[4] - ev[0], h / 2 + size * 0.36); cr.show_text(value)
    return sticker(w, h, d, outline=8, pad=22)

def scene_decor(idx):
    def d(cr, r):
        a1, a2 = [(MUSTARD, BLUE), (RED, TEAL), (MUSTARD, RED), (RED, MUSTARD), (MUSTARD, RED), (MUSTARD, BLUE)][idx % 6]
        deco_common(cr, r, a1, a2)
        if idx % 2 == 0: newspaper(cr, 120 + (idx % 3) * 200, 1180, 360, 280, r.uniform(-0.06, 0.06), r)
    return d

def base_layer(border, seed, decor):
    rnd = random.Random(seed); s = surf(W, H); cr = cairo.Context(s)
    cr.set_source_rgba(*border); cr.paint()
    newspaper(cr, -40, 300 + rnd.uniform(0, 200), 220, 520, 0.04, rnd)
    newspaper(cr, W - 170, 900 + rnd.uniform(0, 200), 240, 560, -0.05, rnd)
    panel = (60, 120, W - 120, 1520)
    paper_rect(cr, *panel, rnd, PAPER, jag=9)
    cr.save(); torn_path(cr, *panel, random.Random(seed), 9); cr.clip()
    g = cairo.RadialGradient(W / 2, 800, 200, W / 2, 800, 1100)
    g.add_color_stop_rgba(0, 1, 1, 1, 0.12); g.add_color_stop_rgba(1, 0.35, 0.22, 0.08, 0.25); cr.set_source(g); cr.paint()
    decor(cr, rnd); cr.restore()
    cr.set_source_surface(noise_surface(W, H, seed, 26)); cr.paint()
    return s

def deco_common(cr, rnd, accent1, accent2):
    halftone(cr, 880, 330, 200, accent1)
    zigzag(cr, 640, 230, 6, 52, INK, 0.1, 24)
    tri(cr, 150, 1200, 70, 0.4, accent2); dot(cr, 930, 1180, 52, RED)
    tape(cr, 820, 1610, 320, 56, 0.05, rnd, "check")

def draw_item(cr, item, t):
    s, x, y, rot, tin = item
    p = (t - tin) / 0.45
    if p <= 0: return
    if isinstance(s, tuple):
        sc = 1 + 0.9 * (1 - ease(p)); a = min(1, p * 2) * 0.88
        cr.save(); cr.translate(x + 180, y + 60); cr.scale(sc, sc); stamp(cr, 0, 0, s[1], rot, RED, 78, a); cr.restore(); return
    sc = 0.55 + 0.45 * ease_back(p); a = min(1.0, p * 2.5)
    w, h = s.get_width(), s.get_height(); wob = 0.015 * math.sin(t * 1.3 + x)
    cr.save(); cr.translate(x + w / 2, y + h / 2); cr.rotate(rot + wob + (1 - ease(p)) * 0.2); cr.scale(sc, sc)
    cr.set_source_surface(s, -w / 2, -h / 2); cr.paint_with_alpha(a); cr.restore()

def caption(cr, text):
    cr.select_font_face("Fira Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); cr.set_font_size(50)
    lines, cur = [], ""
    for wd in text.split():
        tr = (cur + " " + wd).strip()
        if cr.text_extents(tr)[4] > W - 140 and cur: lines.append(cur); cur = wd
        else: cur = tr
    lines.append(cur)
    y0 = 1690 - (len(lines) - 1) * 62
    for i, ln in enumerate(lines):
        e = cr.text_extents(ln); cr.move_to((W - e[4]) / 2 - e[0], y0 + i * 62); cr.text_path(ln)
        cr.set_source_rgba(0, 0, 0, 0.85); cr.set_line_width(9); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke_preserve()
        cr.set_source_rgba(1, 1, 1, 1); cr.fill()

# ---------- brand badge (on every frame) ----------
def brand_badge():
    h = 76; tmp = cairo.Context(surf(1, 1)); tmp.select_font_face("Fira Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); tmp.set_font_size(38)
    tw = tmp.text_extents("filingdeskindia.net")[4]; w = 96 + tw + 34
    out = surf(w + 20, h + 20); cr = cairo.Context(out)
    cr.set_source_rgba(0, 0, 0, 0.3); rr(cr, 6, 10, w, h, h / 2); cr.fill()
    cr.set_source_rgba(*C("#080D12")); rr(cr, 0, 0, w, h, h / 2); cr.fill()
    for i, bh in enumerate((20, 31, 42)):
        cr.set_source_rgba(*(C("#00E676") if i == 2 else C("#F5F7FA"))); rr(cr, 30 + i * 15, 59 - bh, 10, bh, 2); cr.fill()
    cr.select_font_face("Fira Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); cr.set_font_size(38)
    cr.set_source_rgba(*C("#F5F7FA")); cr.move_to(96, 52); cr.show_text("filingdeskindia.net")
    return out
BADGE = None

# ---------- narration ----------
IMAGES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "images")
MODELS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")
def ensure_models():
    os.makedirs(MODELS, exist_ok=True)
    base = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
    for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
        p = os.path.join(MODELS, f)
        if not os.path.exists(p) or os.path.getsize(p) < 1_000_000:
            subprocess.run(["curl", "-sSL", "-o", p, base + f], check=True)

ELEVEN_DEFAULT_VOICE = "pNInz6obpgDQGcFmaJgB"  # ElevenLabs premade male voice; override with ELEVENLABS_VOICE_ID or "eleven:<voice_id>"

class ElevenNoKey(Exception):
    pass

def eleven_tts(text, voice_id, key, model):
    """ElevenLabs text-to-speech -> (float32 mono samples, 44100).
    The key comes from ELEVENLABS_API_KEY, or (preferred) from a cloud-environment network secret that the
    agent proxy attaches as the xi-api-key header for api.elevenlabs.io; in that case `key` is empty."""
    import requests
    headers = {"Content-Type": "application/json"}
    if key: headers["xi-api-key"] = key
    r = requests.post(f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}", params={"output_format": "pcm_44100"},
                      headers=headers, timeout=120,
                      json={"text": text, "model_id": model,
                            "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True}})
    if r.status_code == 401 and not key:
        raise ElevenNoKey(r.text[:200])
    if r.status_code != 200:
        raise RuntimeError(f"ElevenLabs TTS failed: HTTP {r.status_code} {r.text[:200]}")
    return np.frombuffer(r.content, dtype="<i2").astype(np.float32) / 32768.0, 44100

def narrate(lines, work, voice="af_heart", fallback_voice="hf_alpha", min_dur=3.0):
    """voice "eleven" or "eleven:<voice_id>" uses ElevenLabs (key from a network secret for api.elevenlabs.io, or
    ELEVENLABS_API_KEY); if no key is configured at all, falls back to the Kokoro voice `fallback_voice` and says so.
    Any other value is a Kokoro voice."""
    import soundfile as sf
    durs = []; tts = None; pre = {}
    if voice.startswith("eleven"):
        key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
        vid = voice.split(":", 1)[1] if ":" in voice else os.environ.get("ELEVENLABS_VOICE_ID", ELEVEN_DEFAULT_VOICE)
        model = os.environ.get("ELEVENLABS_MODEL", "eleven_multilingual_v2")
        try:
            pre[0] = eleven_tts(lines[0], vid, key, model)  # first line doubles as the key check
            tts = lambda line: eleven_tts(line, vid, key, model)
            print(f"narration: ElevenLabs voice {vid} ({model}; key from {'env var' if key else 'network secret'})")
        except ElevenNoKey:
            print(f"WARNING: ELEVENLABS_API_KEY not set and no network secret for api.elevenlabs.io; "
                  f"narration falls back to Kokoro voice {fallback_voice}")
            voice = fallback_voice
    if tts is None:
        from kokoro_onnx import Kokoro
        ensure_models(); k = Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))
        tts = lambda line: k.create(line, voice=voice, speed=1.15, lang={"b": "en-gb", "h": "hi"}.get(voice[:1], "en-us"))
        print(f"narration: Kokoro voice {voice}")
    for i, line in enumerate(lines):
        a, sr = pre.pop(i) if i in pre else tts(line)
        sf.write(f"{work}/vo_{i}.wav", a, sr)
        durs.append(round(max(min_dur, 0.25 + len(a) / sr + (0.3 if min_dur < 3 else 0.45)) * FPS) / FPS)
    return durs

# ---------- music ----------
def music(durs, path):
    from scipy.signal import butter, sosfilt
    SR = 48000; DUR = sum(durs); N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
    cuts = list(np.cumsum(durs)[:-1]); beat_len = 60 / 112
    def add(sig, at, g=1.0, pan=0.0):
        i = int(at * SR); sig = sig[:max(0, N - i)]
        L[i:i + len(sig)] += sig * g * (1 - max(0, pan)); R[i:i + len(sig)] += sig * g * (1 + min(0, pan))
    def env(n, a=0.005, d=0.3): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
    lp = lambda x, f: sosfilt(butter(2, f, "low", fs=SR, output="sos"), x)
    hp = lambda x, f: sosfilt(butter(2, f, "high", fs=SR, output="sos"), x)
    note = lambda m: 440 * 2 ** ((m - 69) / 12)
    def kick():
        n = int(0.35 * SR); t = np.arange(n) / SR; f = 45 + 90 * np.exp(-t / 0.04)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)
    hat = lambda: hp(np.random.randn(int(0.12 * SR)), 7000) * env(int(0.12 * SR), 0.001, 0.04)
    clap = lambda: lp(hp(np.random.randn(int(0.25 * SR)), 900), 5000) * env(int(0.25 * SR), 0.002, 0.07)
    def pluck(m, d):
        n = int(d * SR); t = np.arange(n) / SR; return lp(2 * ((t * note(m)) % 1) - 1, 900) * env(n, 0.004, 0.18)
    def pad(ms, d):
        n = int(d * SR); t = np.arange(n) / SR
        s = sum(np.sin(2 * np.pi * note(m) * t) for m in ms); return lp(s, 2500) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4) / len(ms)
    def whoosh(length=0.7):
        n = int(length * SR); x = np.random.randn(n); out = np.zeros(n)
        for i in range(0, n, 1024):
            fc = 400 + 5000 * (i / n) ** 2; out[i:i + 1024] = sosfilt(butter(2, [fc * 0.6, fc * 1.4], "band", fs=SR, output="sos"), x[i:i + 1024])
        return out * (np.arange(n) / n) ** 2 * 1.6
    def impact():
        n = int(1.4 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * (38 + 40 * np.exp(-t / 0.08)) * t) * np.exp(-t / 0.45) + sum(np.sin(2 * np.pi * note(m) * t) for m in (81, 88, 93)) * np.exp(-t / 0.5) * 0.12
    prog = [(57, [69, 72, 76]), (53, [65, 69, 72]), (48, [64, 67, 72]), (55, [67, 71, 74])]
    bar = 4 * beat_len; b = 0
    while b * bar < DUR:
        root, ch = prog[b % 4]; add(pad(ch, bar), b * bar, 0.10)
        for k in range(8): add(pluck(root - 12 + (12 if k in (3, 7) else 0), beat_len / 2), b * bar + k * beat_len / 2, 0.28)
        b += 1
    k = 0
    while k * beat_len < DUR:
        t = k * beat_len
        if t > 0.9: add(kick(), t, 0.85); add(hat(), t + beat_len / 2, 0.18, 0.3); (k % 2 == 1) and add(clap(), t, 0.35)
        k += 1
    for c in cuts: add(whoosh(), c - 0.7, 0.20)
    if cuts: add(impact(), cuts[0] + 0.05, 0.5); add(impact(), cuts[-1] + 0.05, 0.35)
    tt = np.arange(N) / SR; mix = np.stack([L, R], 1) * (np.minimum(1, (DUR - tt) / 1.2) * np.minimum(1, tt / 0.05))[:, None]
    mix = np.tanh(mix * 1.2) / np.tanh(1.2); mix /= np.max(np.abs(mix)) * 1.12
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())

# ---------- build ----------
def main(spec_path, out_path, stills_only=False):
    global BADGE; BADGE = brand_badge()
    spec = json.load(open(spec_path)); scenes = spec["scenes"]
    dark = spec.get("style") in ("dark", "cinema"); cinema = spec.get("style") == "cinema"
    if scenes[-1]["layout"] != "cta": scenes.append({"layout": "cta"})
    hindi = spec.get("voice", "").startswith(("h", "eleven"))
    scenes[-1].setdefault("say", spec.get("cta_say") or ("पूरी डिटेल्स फाइलिंग डेस्क इंडिया डॉट नेट पर। लिंक बायो में है।" if hindi
                          else "Get the full breakdown on filing desk india dot net. Link in bio."))
    if spec.get("share"): scenes[-1].setdefault("share", spec["share"])
    scenes[-1].setdefault("caption", "Full details on *filingdeskindia.net* · link in bio" if dark else None)
    scenes[-1]["source"] = spec.get("source", "official filings")
    if dark: assert 4 <= len(scenes) <= 24, "dark style: use 4 to 24 beats"
    else: assert 3 <= len(scenes) <= 7, "use 3 to 7 scenes"
    work = os.path.splitext(out_path)[0] + "_work"; os.makedirs(work, exist_ok=True)
    says = [s["say"] for s in scenes]
    caps = [s.get("caption") or s["say"].replace("filing desk india dot net", "filingdeskindia.net") for s in scenes]
    durs = narrate(says, work, spec.get("voice", "af_heart"), spec.get("fallback_voice", "hf_alpha"), min_dur=2.0 if dark else 3.0)
    total = sum(durs); limit = spec.get("max_seconds", 90 if dark else 59)
    assert total <= limit, f"reel is {total:.1f}s; shorten the narration (max {limit}s)"
    for i, s in enumerate(scenes): s["_dur"] = durs[i]
    if dark:
        import dark_style as D
        if cinema: import cinema_style as D
        chapters = [s.get("chapter") for s in scenes]
        disclaimer = spec.get("disclaimer", "Not investment advice. Do your own research. Source: " + spec.get("source", "official filings"))
        last = None
        for i, s in enumerate(scenes):  # chapters carry forward
            last = s.get("chapter") or last; chapters[i] = last
    for i, sc in enumerate(scenes):
        if dark:
            bg = None if cinema else D.background(sc, 100 + i); items = D.build(sc, i); dur = durs[i]
            frame = surf(W, H); cr = cairo.Context(frame)
            chap = [c for c in dict.fromkeys(c for c in chapters if c)] if any(chapters) else None
            def draw(t, sc=sc, bg=bg, items=items, dur=dur, i=i):
                D.render_frame(cr, sc, bg, items, t, dur, i, len(scenes), BADGE, spec.get("header", ""), caps[i], disclaimer,
                               sc.get("credit"), chap, chapters[i])
            media = None
        else:
            media = None
        if not dark:
          border = COLORS.get(sc.get("color", "red"), RED); items = layout(sc, i)
          media = ScreenMedia(sc) if sc["layout"] == "screen" else None
          base = base_layer(border, 100 + i, scene_decor(i)); dur = durs[i]
          frame = surf(W, H); cr = cairo.Context(frame)
          def draw(t):
              z = 1.0 + 0.045 * (t / dur)
              cr.save(); cr.set_source_rgba(0, 0, 0, 1); cr.paint(); cr.translate(W / 2, H / 2); cr.scale(z, z); cr.translate(-W / 2, -H / 2)
              cr.set_source_surface(base, 0, 0); cr.paint()
              for it in items: draw_item(cr, it, t)
              if media: media.draw(cr, t)
              cr.restore()
              if t > 0.15: caption(cr, caps[i])
              cr.set_source_surface(BADGE, (W - BADGE.get_width()) / 2, 140); cr.paint()
              if t < 0.12 and i > 0: cr.set_source_rgba(*PAPER[:3], 1 - t / 0.12); cr.paint()
        if stills_only:
            if cinema and len(items) > 1:  # one still per shot: still{i}.png, still{i}b.png, ...
                for k in range(len(items)):
                    draw((k + 1) * dur / len(items) - 0.05); frame.write_to_png(f"{work}/still{i}{'' if k == 0 else chr(97 + k)}.png")
            else: draw(dur - 0.05); frame.write_to_png(f"{work}/still{i}.png")
            if media and media.proc: media.proc.kill()
            continue
        tmp = f"{work}/scene{i}.tmp.mp4"
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                               "-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
        for f in range(round(dur * FPS)):
            draw(f / FPS); frame.flush(); ff.stdin.write(bytes(frame.get_data()))
        ff.stdin.close(); assert ff.wait() == 0; os.replace(tmp, f"{work}/scene{i}.mp4")
        if media and media.proc: media.proc.kill()
    if stills_only: print("stills in", work); return
    with open(f"{work}/list.txt", "w") as fh: fh.writelines(f"file 'scene{i}.mp4'\n" for i in range(len(scenes)))
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{work}/list.txt", "-c", "copy", f"{work}/video.mp4"], check=True)
    music(durs, f"{work}/music.wav")
    starts = np.concatenate([[0], np.cumsum(durs)[:-1]]); inputs = ["-i", f"{work}/video.mp4", "-i", f"{work}/music.wav"]; fc, labs = [], []
    for i, s in enumerate(starts):
        inputs += ["-i", f"{work}/vo_{i}.wav"]; ms = int((s + 0.25) * 1000)
        fc.append(f"[{i+2}:a]aresample=48000,pan=stereo|c0=c0|c1=c0,adelay={ms}|{ms}[v{i}]"); labs.append(f"[v{i}]")
    fc += ["".join(labs) + f"amix=inputs={len(labs)}:normalize=0[vo]", "[vo]asplit[vo1][vo2]", "[1:a]volume=0.32[mus]",
           "[mus][vo2]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=300[duck]",
           "[duck][vo1]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]"]
    tmp = out_path + ".tmp.mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *inputs, "-filter_complex", ";".join(fc), "-map", "0:v", "-map", "[a]",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, out_path); print(f"wrote {out_path} ({total:.1f}s)")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], stills_only="--stills" in sys.argv)
