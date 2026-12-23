"""Cinema style for make_reel.py (test, 23 Dec 2026). Selected with "style": "cinema".

Fast cuts: each beat may hold several "shots" that share the beat's narration (a new picture every 2-3 s).
Every shot has a small spaced top label, a big title, one animated prop drawn in code (rolling counter,
3D bars on a glass plate, price tag, phone, glowing number) on a dark studio / grid / photo background,
and a lower third: red bar + small kicker, a big line with one *highlighted* word, and the handle.
All big text is Fira Sans Black, which has the rupee glyph. Spec keys: see README ("Cinema style").
"""
import math, os, random
import cairocffi as cairo
import numpy as np

W, H = 1080, 1920
def C(h, a=1.0): h = h.lstrip("#"); return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)
BLACK = C("#05080F"); NAVY_D = C("#081426"); NAVY = C("#10274A"); GOLD = C("#E9B949"); GOLD_D = C("#8A6420")
GREEN = C("#2BD67B"); YELLOW = C("#FFC94A"); RED = C("#FF4B4B"); WHITE = C("#F5F7FA"); INK = C("#101826")
ORANGE = C("#FF8A3D"); BLUE = C("#3D8BFF")
ACCENT = {"green": GREEN, "yellow": YELLOW, "red": RED, "white": WHITE}
HERE = os.path.dirname(os.path.abspath(__file__)); IMAGES = os.path.join(HERE, "images")
HANDLE = "@filing_desk_india"

def ease(x): x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3
def ease_back(x):
    x = max(0.0, min(1.0, x)); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def surf(w, h): return cairo.ImageSurface(cairo.FORMAT_ARGB32, max(1, int(w)), max(1, int(h)))
def rr(cr, x, y, w, h, r):
    cr.new_sub_path(); cr.arc(x + w - r, y + r, r, -math.pi / 2, 0); cr.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    cr.arc(x + r, y + h - r, r, math.pi / 2, math.pi); cr.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); cr.close_path()
FONTS = {"black": ("Fira Sans Black", cairo.FONT_WEIGHT_NORMAL), "bold": ("Fira Sans", cairo.FONT_WEIGHT_BOLD)}
def font(cr, kind, size):
    f, wt = FONTS[kind]; cr.select_font_face(f, cairo.FONT_SLANT_NORMAL, wt); cr.set_font_size(size)

def to_np(s):
    s.flush(); return np.ndarray((s.get_height(), s.get_width(), 4), np.uint8, s.get_data(), strides=(s.get_stride(), 4, 1)).copy()
def from_np(a):
    h, w = a.shape[:2]; a = np.ascontiguousarray(a)
    return cairo.ImageSurface.create_for_data(bytearray(a.tobytes()), cairo.FORMAT_ARGB32, w, h, w * 4)
def blurred(s, r):
    from PIL import Image, ImageFilter
    a = to_np(s); im = Image.fromarray(a, "RGBA").filter(ImageFilter.GaussianBlur(r)); return from_np(np.array(im))

def spaced(cr, text, x, y, size, color, track=0.18, align="center", kind="bold"):
    """Letter-spaced caps; returns the drawn width."""
    font(cr, kind, size); text = text.upper(); gap = size * track
    ws = [cr.text_extents(ch)[4] for ch in text]; tw = sum(ws) + gap * (len(text) - 1)
    x0 = x - tw / 2 if align == "center" else x
    cr.set_source_rgba(*color)
    for ch, w in zip(text, ws): cr.move_to(x0, y); cr.show_text(ch); x0 += w + gap
    return tw

def parse_marks(text):
    out, acc = [], False
    for part in text.split(" "):
        if not part: continue
        w = part; a0 = acc
        if w.startswith("*"): w = w[1:]; a0 = acc = True
        tail = ""
        while w and w[-1] in ".,!?:;)" and "*" in w: tail = w[-1] + tail; w = w[:-1]
        end = w.endswith("*")
        if end: w = w[:-1]
        out.append((w + tail, a0 or acc)); acc = acc and not end
    return out

def fit_size(cr, kind, text, size, max_w, min_size=30):
    while True:
        font(cr, kind, size)
        if cr.text_extents(text)[4] <= max_w or size <= min_size: return size
        size -= 2

def glow_text(text, size, color, glow=None, max_w=980, shadow=True):
    """Static surface: big text with a soft coloured glow (blurred copy behind)."""
    tmp = cairo.Context(surf(1, 1)); size = fit_size(tmp, "black", text, size, max_w); e = tmp.text_extents(text)
    pad = int(size * 0.45); w, h = int(e[4] + 2 * pad), int(size * 1.25 + 2 * pad)
    base = surf(w, h); cr = cairo.Context(base); font(cr, "black", size)
    x, y = pad - e[0], pad + size * 0.98
    if glow:
        g = surf(w, h); gc = cairo.Context(g); font(gc, "black", size); gc.set_source_rgba(*glow[:3], 0.9); gc.move_to(x, y); gc.show_text(text)
        cr.set_source_surface(blurred(g, size * 0.18), 0, 0); cr.paint()
    if shadow: cr.set_source_rgba(0, 0, 0, 0.6); cr.move_to(x + 4, y + 7); cr.show_text(text)
    cr.set_source_rgba(*color); cr.move_to(x, y); cr.show_text(text)
    return base

def paste(cr, s, cx, cy, scale=1.0, alpha=1.0, rot=0.0):
    w, h = s.get_width(), s.get_height(); cr.save(); cr.translate(cx, cy); cr.rotate(rot); cr.scale(scale, scale)
    cr.set_source_surface(s, -w / 2, -h / 2); cr.paint_with_alpha(alpha); cr.restore()

def pop(p): return 0.7 + 0.3 * ease_back(p), min(1.0, p * 2.5)   # scale, alpha for a shot's entrance

# ---------------- backgrounds ----------------
def img_path(p): return p if os.path.isabs(p) or os.path.exists(p) else os.path.join(IMAGES, p)

def background(shot, seed):
    """Static backdrop, 10% larger than the frame for a slow push-in. kinds: studio, grid, rays, photo (bg=file)."""
    BW, BH = int(W * 1.1), int(H * 1.1); s = surf(BW, BH); cr = cairo.Context(s); rnd = random.Random(seed)
    kind = "photo" if shot.get("bg") else shot.get("scene", "studio")
    if kind == "photo":
        from PIL import Image
        im = Image.open(img_path(shot["bg"])).convert("RGB")
        if shot.get("bg_crop"): im = im.crop(tuple(shot["bg_crop"]))
        k = max(BW / im.width, BH / im.height); im = im.resize((int(im.width * k) + 1, int(im.height * k) + 1), Image.LANCZOS)
        x0, y0 = (im.width - BW) // 2, (im.height - BH) // 2; im = im.crop((x0, y0, x0 + BW, y0 + BH))
        a = np.array(im.convert("RGBA"))[..., [2, 1, 0, 3]].copy(); cr.set_source_surface(from_np(a), 0, 0); cr.paint()
        cr.set_source_rgba(*NAVY_D[:3], shot.get("dim", 0.45)); cr.paint()
    else:
        top, bot = {"studio": (C("#1B2F57"), C("#04070D")), "grid": (C("#0C1F2E"), C("#03070A")),
                    "rays": (C("#0F4C6B"), C("#041726"))}[kind]
        g = cairo.LinearGradient(0, 0, 0, BH); g.add_color_stop_rgba(0, *top[:3], 1); g.add_color_stop_rgba(1, *bot[:3], 1)
        cr.set_source(g); cr.paint()
        if kind == "grid":  # perspective floor grid, like a trading desk hologram
            hz, cx = BH * 0.30, BW / 2; cr.set_line_width(2)
            for i in range(-14, 15):
                cr.set_source_rgba(0.3, 0.9, 0.8, 0.10); cr.move_to(cx + i * 22, hz); cr.line_to(cx + i * 260, BH); cr.stroke()
            for j in range(1, 26):
                y = hz + (BH - hz) * (j / 25) ** 2.2; cr.set_source_rgba(0.3, 0.9, 0.8, 0.05 + 0.10 * j / 25)
                cr.move_to(0, y); cr.line_to(BW, y); cr.stroke()
        if kind == "rays":  # underwater-style light shafts
            for i in range(7):
                x = rnd.uniform(0, BW); wdt = rnd.uniform(60, 180)
                g2 = cairo.LinearGradient(0, 0, 0, BH * 0.8); g2.add_color_stop_rgba(0, 0.7, 0.95, 1, 0.13); g2.add_color_stop_rgba(1, 0.7, 0.95, 1, 0)
                cr.set_source(g2); cr.move_to(x, 0); cr.line_to(x + wdt, 0); cr.line_to(x + wdt * 2.6 - 200, BH * 0.8); cr.line_to(x - 200, BH * 0.8); cr.close_path(); cr.fill()
        if kind == "studio":  # far city-like lights, out of focus
            for i in range(60):
                x, y, r = rnd.uniform(0, BW), rnd.uniform(0, BH * 0.55), rnd.uniform(6, 26)
                col = rnd.choice([ORANGE, YELLOW, BLUE, WHITE]); g3 = cairo.RadialGradient(x, y, 0, x, y, r)
                g3.add_color_stop_rgba(0, *col[:3], 0.22); g3.add_color_stop_rgba(1, *col[:3], 0); cr.set_source(g3); cr.arc(x, y, r, 0, 6.3); cr.fill()
            cr.set_source_rgba(0.6, 0.45, 0.3, 0.10); cr.rectangle(0, BH * 0.70, BW, 6); cr.fill()  # desk edge
            g4 = cairo.LinearGradient(0, BH * 0.70, 0, BH); g4.add_color_stop_rgba(0, 0.22, 0.14, 0.08, 0.85); g4.add_color_stop_rgba(1, 0.05, 0.03, 0.02, 1)
            cr.set_source(g4); cr.rectangle(0, BH * 0.70 + 6, BW, BH); cr.fill()
    # vignette + top and bottom fades for text
    v = cairo.RadialGradient(BW / 2, BH * 0.45, BH * 0.25, BW / 2, BH * 0.45, BH * 0.85)
    v.add_color_stop_rgba(0, 0, 0, 0, 0); v.add_color_stop_rgba(1, 0, 0, 0, 0.75); cr.set_source(v); cr.paint()
    t = cairo.LinearGradient(0, 0, 0, 500); t.add_color_stop_rgba(0, *BLACK[:3], 0.85); t.add_color_stop_rgba(1, *BLACK[:3], 0)
    cr.set_source(t); cr.rectangle(0, 0, BW, 500); cr.fill()
    b = cairo.LinearGradient(0, BH - 820, 0, BH); b.add_color_stop_rgba(0, *BLACK[:3], 0); b.add_color_stop_rgba(0.45, *BLACK[:3], 0.85); b.add_color_stop_rgba(1, *BLACK[:3], 0.98)
    cr.set_source(b); cr.rectangle(0, BH - 820, BW, 820); cr.fill()
    return s

def bokeh(cr, t, seed, n=9):
    """Few drifting coloured light orbs, drawn live."""
    rnd = random.Random(seed)
    for i in range(n):
        x0, y0, r = rnd.uniform(60, W - 60), rnd.uniform(300, 1300), rnd.uniform(18, 46)
        col = rnd.choice([ORANGE, BLUE, YELLOW]); vx, vy = rnd.uniform(-14, 14), rnd.uniform(-22, -6)
        x, y = x0 + vx * t, y0 + vy * t; a = 0.35 + 0.25 * math.sin(t * 2 + i)
        g = cairo.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, *col[:3], a); g.add_color_stop_rgba(1, *col[:3], 0)
        cr.set_source(g); cr.arc(x, y, r, 0, 6.3); cr.fill()

# ---------------- props (each: prepare(shot) -> draw(cr, p, t)) ----------------
def prop_glow(shot):
    acc = ACCENT.get(shot.get("color", "yellow"), YELLOW)
    big = glow_text(shot["value"], shot.get("size", 250), acc, acc)
    sub = glow_text(shot["sub"], 64, WHITE, None) if shot.get("sub") else None
    def draw(cr, p, t):
        s, a = pop(p); cy = 800
        cr.save(); cr.set_line_width(3)
        for k in range(3):  # pulsing rings
            rad = 330 + k * 70 + 18 * math.sin(t * 2.2 + k); cr.set_source_rgba(*acc[:3], 0.10 * a)
            cr.arc(W / 2, cy, rad * s, 0, 6.3); cr.stroke()
        cr.restore()
        paste(cr, big, W / 2, cy, s * (1 + 0.015 * math.sin(t * 3)), a)
        if sub: paste(cr, sub, W / 2, cy + big.get_height() / 2 + 40, 1, min(1, max(0, (p - 0.3) * 2)))
    return draw

def prop_counter(shot):
    """Gold-framed panel with rolling digit tiles: value like '₹334 CR' or '+22%'."""
    PW, PH = 900, 560; panel = surf(PW + 40, PH + 50); cr = cairo.Context(panel)
    cr.set_source_rgba(0, 0, 0, 0.55); rr(cr, 22, 36, PW, PH, 34); cr.fill()
    g = cairo.LinearGradient(0, 0, 0, PH); g.add_color_stop_rgba(0, *GOLD[:3], 1); g.add_color_stop_rgba(1, *GOLD_D[:3], 1)
    cr.set_source(g); rr(cr, 10, 10, PW, PH, 34); cr.fill()
    cr.set_source_rgba(*C("#121A2B")[:3], 1); rr(cr, 30, 30, PW - 40, PH - 40, 22); cr.fill()
    for (x, y) in ((44, 44), (PW - 24, 44), (44, PH - 24), (PW - 24, PH - 24)):  # screws
        cr.set_source_rgba(*GOLD[:3], 1); cr.arc(x, y, 9, 0, 6.3); cr.fill()
    if shot.get("head"):
        cr.set_source_rgba(*WHITE); font(cr, "black", 46); hs = fit_size(cr, "black", shot["head"].upper(), 46, PW - 140)
        e = cr.text_extents(shot["head"].upper()); cr.move_to(10 + (PW - e[4]) / 2 - e[0], 112); cr.show_text(shot["head"].upper())
    if shot.get("foot"):
        font(cr, "black", 40); f = shot["foot"].upper(); fit_size(cr, "black", f, 40, PW - 140); e = cr.text_extents(f)
        cr.set_source_rgba(*WHITE); cr.move_to(10 + (PW - e[4]) / 2 - e[0], PH - 56); cr.show_text(f)
    chars = list(shot["value"]); units = [0.4 if ch == " " else 1 for ch in chars]
    tw = min(130, (PW - 120 - 10 * (len(chars) - 1)) / sum(units)); th = tw * 1.45
    xs, xx = [], 0
    for u in units: xs.append(xx); xx += u * tw + 10
    x0 = 10 + (PW - (xx - 10)) / 2; ty = 10 + (PH - th) / 2 + 6
    acc = ACCENT.get(shot.get("color", "red"), RED)
    def draw(cr2, p, t):
        s, a = pop(p); ox, oy = W / 2 - (PW + 40) / 2, 820 - (PH + 50) / 2
        cr2.save(); cr2.translate(W / 2, 820); cr2.scale(s, s); cr2.translate(-W / 2, -820)
        cr2.set_source_surface(panel, ox, oy); cr2.paint_with_alpha(a)
        for k, ch in enumerate(chars):
            x = ox + x0 + xs[k]; y = oy + ty
            special = not ch.isdigit()
            g2 = cairo.LinearGradient(0, y, 0, y + th)
            base = acc if (special and ch == "₹") else WHITE
            g2.add_color_stop_rgba(0, *(C("#D9DEE6")[:3] if base is WHITE else base[:3]), a); g2.add_color_stop_rgba(0.5, *(base[:3]), a); g2.add_color_stop_rgba(1, *(C("#B8BFCB")[:3] if base is WHITE else base[:3]), a)
            if ch == " ": continue
            cr2.set_source(g2); rr(cr2, x, y, tw, th, 12); cr2.fill()
            cr2.save(); rr(cr2, x, y, tw, th, 12); cr2.clip()
            fs = tw * (1.05 if len(ch) == 1 and not special else 0.95); font(cr2, "black", fs)
            col = WHITE if base is not WHITE else INK
            # rolling: digits spin then settle, staggered left to right
            q = ease(max(0, min(1, (p - 0.15 - k * 0.07) / 0.55)))
            if ch.isdigit():
                d = int(ch); spin = d + 10 * 2; pos = spin * q; step = th * 0.95
                for m in range(int(pos) - 1, int(pos) + 2):
                    dy = (m - pos) * step; e = cr2.text_extents(str(m % 10)); e0 = cr2.text_extents("0")
                    cr2.set_source_rgba(*col[:3], a); cr2.move_to(x + (tw - e[4]) / 2 - e[0], y + th / 2 - e0[1] - e0[3] / 2 + dy); cr2.show_text(str(m % 10))
            else:
                e = cr2.text_extents(ch); cr2.set_source_rgba(*col[:3], a * min(1, q * 3))
                cr2.move_to(x + (tw - e[4]) / 2 - e[0], y + th / 2 - e[1] - e[3] / 2); cr2.show_text(ch)
            cr2.set_source_rgba(0, 0, 0, 0.22 * a); cr2.rectangle(x, y + th / 2 - 2, tw, 4); cr2.fill()  # split-flap line
            cr2.restore()
        cr2.restore()
    return draw

def prop_bars(shot):
    """3D bars on a glass plate. bars: [[label, number, display text, colour?], ...]; negatives hang below."""
    bars = shot["bars"]; n = len(bars); vals = [b[1] for b in bars]; vmax = max(abs(v) for v in vals) or 1
    base_y, depth, plate_w = 1080, 60, 900; bw = min(190, (plate_w - 120) / n - 60)
    zero = shot.get("from_zero", True); vmin_shown = 0 if zero else min(vals) * 0.85
    span = 520
    def hgt(v): return span * (abs(v) - (0 if zero else vmin_shown)) / ((vmax - (0 if zero else vmin_shown)) or 1)
    labels = [glow_text(b[2], 70, ACCENT.get(b[3] if len(b) > 3 else ("red" if b[1] < 0 else "green")), None, 360) for b in bars]
    names = [glow_text(b[0], 44, WHITE, None, 300, shadow=False) for b in bars]
    def draw(cr, p, t):
        s, a = pop(p); dx, dy = depth * 0.9, -depth * 0.55
        cr.save(); cr.translate(W / 2, base_y); cr.scale(s, s); cr.translate(-W / 2, -base_y)
        # glass plate
        x0 = (W - plate_w) / 2 - 20
        cr.move_to(x0, base_y); cr.line_to(x0 + plate_w, base_y); cr.line_to(x0 + plate_w + dx, base_y + dy); cr.line_to(x0 + dx, base_y + dy); cr.close_path()
        cr.set_source_rgba(0.75, 0.9, 1, 0.16 * a); cr.fill_preserve(); cr.set_source_rgba(0.85, 0.95, 1, 0.5 * a); cr.set_line_width(2); cr.stroke()
        cr.set_source_rgba(0.85, 0.95, 1, 0.25 * a); cr.rectangle(x0, base_y, plate_w, 10); cr.fill()
        gap = (plate_w - n * bw) / (n + 1)
        for k, (b, lab, nm) in enumerate(zip(bars, labels, names)):
            q = ease(max(0, min(1, (p - 0.2 - k * 0.18) / 0.6))); v = b[1]
            col = ACCENT.get(b[3] if len(b) > 3 else ("red" if v < 0 else "green")); hh = max(14, hgt(v) * q)
            x = x0 + gap + k * (bw + gap); up = v >= 0
            ytop = base_y - hh if up else base_y + 10; ybot = base_y if up else base_y + 10 + hh
            # front, side, top faces
            cr.set_source_rgba(*col[:3], 0.95 * a); cr.rectangle(x, ytop, bw, ybot - ytop); cr.fill()
            cr.set_source_rgba(col[0] * 0.6, col[1] * 0.6, col[2] * 0.6, 0.95 * a)
            cr.move_to(x + bw, ytop); cr.line_to(x + bw + dx * 0.6, ytop + dy * 0.6); cr.line_to(x + bw + dx * 0.6, ybot + dy * 0.6); cr.line_to(x + bw, ybot); cr.close_path(); cr.fill()
            cr.set_source_rgba(min(1, col[0] * 1.25 + 0.15), min(1, col[1] * 1.25 + 0.15), min(1, col[2] * 1.25 + 0.15), a)
            cr.move_to(x, ytop); cr.line_to(x + bw, ytop); cr.line_to(x + bw + dx * 0.6, ytop + dy * 0.6); cr.line_to(x + dx * 0.6, ytop + dy * 0.6); cr.close_path(); cr.fill()
            for j in range(1, int((ybot - ytop) / 46)):  # segment lines
                cr.set_source_rgba(0, 0, 0, 0.18 * a); cr.rectangle(x, ytop + j * 46, bw, 2); cr.fill()
            g = cairo.RadialGradient(x + bw / 2, ytop, 0, x + bw / 2, ytop, 90)  # glow on top
            g.add_color_stop_rgba(0, *col[:3], 0.45 * a * q); g.add_color_stop_rgba(1, *col[:3], 0); cr.set_source(g); cr.arc(x + bw / 2, ytop, 90, 0, 6.3); cr.fill()
            la = min(1, max(0, (q - 0.6) * 2.5)) * a
            ly = ytop - lab.get_height() / 2 - 6 if up else ybot + lab.get_height() / 2 + 6
            paste(cr, lab, x + bw / 2 + 10, ly, 1, la)
            paste(cr, nm, x + bw / 2 + 10, (base_y + 75) if up else (base_y - 55), 1, a)
        cr.restore()
    return draw

def prop_tag(shot):
    """Price-tag / ticket card: head band, small label, big value, barcode foot."""
    TW, TH = 820, 520; s = surf(TW + 60, TH + 70); cr = cairo.Context(s)
    for k in range(3, 0, -1):  # stacked cards behind
        cr.set_source_rgba(0.9, 0.88, 0.82, 1); rr(cr, 20 + k * 4, 20 + k * 9, TW, TH, 10); cr.fill()
        cr.set_source_rgba(0, 0, 0, 0.12); rr(cr, 20 + k * 4, 20 + k * 9, TW, TH, 10); cr.fill()
    cr.set_source_rgba(0.98, 0.97, 0.94, 1); rr(cr, 20, 20, TW, TH, 10); cr.fill()
    cr.set_source_rgba(*INK); cr.set_line_width(3); rr(cr, 40, 40, TW - 40, TH - 40, 6); cr.stroke()
    cr.set_source_rgba(*INK); cr.rectangle(70, 70, TW - 100, 90); cr.fill()
    font(cr, "black", 54); h = shot.get("head", "").upper(); fit_size(cr, "black", h, 54, TW - 160); e = cr.text_extents(h)
    cr.set_source_rgba(*WHITE); cr.move_to(20 + (TW - e[4]) / 2 - e[0], 135); cr.show_text(h)
    font(cr, "black", 36); l = shot.get("tag_label", "").upper(); e = cr.text_extents(l)
    cr.set_source_rgba(*INK[:3], 0.8); cr.move_to(20 + (TW - e[4]) / 2 - e[0], 215); cr.show_text(l)
    vs = fit_size(cr, "black", shot["value"], 150, TW - 160); e = cr.text_extents(shot["value"])
    col = ACCENT.get(shot.get("color", "red"), RED)
    cr.set_source_rgba(*col[:3], 0.35); cr.set_line_width(3)
    cr.move_to(80, 300 + vs * 0.25); cr.line_to(20 + (TW - e[4]) / 2 - 20, 300 + vs * 0.25); cr.stroke()
    cr.move_to(20 + (TW + e[4]) / 2 + 20, 300 + vs * 0.25); cr.line_to(TW - 40, 300 + vs * 0.25); cr.stroke()
    cr.set_source_rgba(*col); cr.move_to(20 + (TW - e[4]) / 2 - e[0], 300 + vs * 0.55); cr.show_text(shot["value"])
    font(cr, "black", 30); f = shot.get("foot", "").upper(); cr.set_source_rgba(*INK); cr.move_to(80, TH - 30); cr.show_text(f)
    rnd = random.Random(7); bx = TW - 330
    for i in range(70):
        w = rnd.choice([2, 3, 5]); cr.rectangle(bx, TH - 80, w, 56); cr.fill(); bx += w + rnd.choice([2, 3, 4])
        if bx > TW - 60: break
    def draw(cr2, p, t):
        q = ease(p / 0.8); a = min(1, p * 3)
        rot = -0.06 + 0.05 * (1 - q); y = 820 + 260 * (1 - q)
        cr2.save(); cr2.translate(W / 2 + 10, y + 40); cr2.rotate(rot); cr2.set_source_rgba(0, 0, 0, 0.45 * a); rr(cr2, -TW / 2, -TH / 2, TW, TH, 16); cr2.fill(); cr2.restore()
        paste(cr2, s, W / 2, y, 1.0 + 0.02 * math.sin(t * 1.5), a, rot)
    return draw

def prop_phone(shot):
    """Phone held at a slight angle; screen shows label, big value, sub."""
    PW, PH = 560, 1040; s = surf(PW + 40, PH + 40); cr = cairo.Context(s)
    cr.set_source_rgba(*C("#1C2230")[:3], 1); rr(cr, 20, 20, PW, PH, 84); cr.fill()
    cr.set_source_rgba(*C("#5A6478")[:3], 1); cr.set_line_width(4); rr(cr, 22, 22, PW - 4, PH - 4, 82); cr.stroke()
    g = cairo.LinearGradient(0, 40, 0, PH); g.add_color_stop_rgba(0, *C("#1E3354")[:3], 1); g.add_color_stop_rgba(1, *C("#0A1222")[:3], 1)
    cr.set_source(g); rr(cr, 40, 40, PW - 40, PH - 40, 66); cr.fill()
    cr.set_source_rgba(0, 0, 0, 1); rr(cr, 20 + PW / 2 - 70, 58, 140, 38, 19); cr.fill()
    font(cr, "bold", 30); cr.set_source_rgba(*WHITE); cr.move_to(90, 90); cr.show_text("9:41")
    acc = ACCENT.get(shot.get("color", "green"), GREEN)
    y = 330
    if shot.get("screen_label"):
        font(cr, "black", 40); l = shot["screen_label"].upper(); fit_size(cr, "black", l, 40, PW - 120); e = cr.text_extents(l)
        cr.set_source_rgba(1, 1, 1, 0.75); cr.move_to(20 + (PW - e[4]) / 2 - e[0], y); cr.show_text(l)
    v = glow_text(shot["value"], 150, acc, acc, PW - 100); cr.set_source_surface(v, 20 + (PW - v.get_width()) / 2, y + 40); cr.paint()
    if shot.get("sub"):
        sub = glow_text(shot["sub"], 44, WHITE, None, PW - 120, shadow=False)
        cr.set_source_surface(sub, 20 + (PW - sub.get_width()) / 2, y + 60 + v.get_height()); cr.paint()
    cr.set_source_rgba(1, 1, 1, 0.12); cr.set_line_width(3)  # radar-ish rings at the bottom of the screen
    for r in (70, 130, 190): cr.new_sub_path(); cr.arc(20 + PW / 2, PH - 190, r, 0, 6.3); cr.stroke()
    def draw(cr2, p, t):
        q = ease(p / 0.7); a = min(1, p * 3); rot = 0.12 - 0.04 * q
        cx, cy = W / 2 + 40, 860 + 400 * (1 - q); paste(cr2, s, cx, cy, 0.92, a, rot)
        sw = (t * 1.6) % (2 * math.pi); cr2.save(); cr2.translate(cx, cy); cr2.rotate(rot); cr2.scale(0.92, 0.92)
        rx, ry = 20 + PW / 2 - (PW + 40) / 2, PH - 190 - (PH + 40) / 2
        cr2.set_source_rgba(*acc[:3], 0.6 * a); cr2.set_line_width(5); cr2.move_to(rx, ry); cr2.line_to(rx + 185 * math.cos(sw), ry + 185 * math.sin(sw)); cr2.stroke()
        cr2.restore()
    return draw

PROPS = {"glow": prop_glow, "counter": prop_counter, "bars": prop_bars, "tag": prop_tag, "phone": prop_phone, "none": lambda s: (lambda cr, p, t: None)}

# ---------------- beat assembly ----------------
def shots_of(sc):
    """A beat's shots inherit beat-level fields they don't set (caption, kicker, bg...)."""
    base = {k: v for k, v in sc.items() if k not in ("shots", "say", "_dur")}
    return [dict(base, **s) for s in sc.get("shots", [base])]

def build(sc, idx):
    out = []
    for k, sh in enumerate(shots_of(sc)):
        if sc["layout"] == "cta":
            sh = dict(sh, prop="none", scene=sh.get("scene", "studio"))
        sh["_bg"] = background(sh, 100 + idx * 10 + k)
        sh["_title"] = glow_text(sh["title"].upper(), sh.get("title_size", 104), WHITE, None, 980) if sh.get("title") else None
        sh["_prop"] = PROPS[sh.get("prop", "glow" if sh.get("value") else "none")](sh)
        out.append(sh)
    return out

def background_dummy(sc, seed): return None

def lower_third(cr, kicker, line, a=1.0, t=0.0):
    y = 1450
    if kicker:
        cr.set_source_rgba(*RED[:3], a); cr.rectangle(48, y - 30, 7, 36); cr.fill()
        spaced(cr, kicker, 72, y, 28, (1, 1, 1, 0.92 * a), 0.06, "left")
    if line:
        toks = parse_marks(line); size = 82
        while True:
            font(cr, "black", size); sp = cr.text_extents(" ")[4]
            tw = sum(cr.text_extents(w)[4] for w, _ in toks) + sp * (len(toks) - 1)
            if tw <= W - 110 or size <= 48: break
            size -= 2
        x = 50; yy = y + 30 + size * 0.85
        for w, acc in toks:
            cr.set_source_rgba(0, 0, 0, 0.55 * a); cr.move_to(x + 3, yy + 5); cr.show_text(w)
            cr.set_source_rgba(*(YELLOW if acc else WHITE)[:3], a); cr.move_to(x, yy); cr.show_text(w); x += cr.text_extents(w)[4] + sp
    font(cr, "bold", 26); cr.set_source_rgba(1, 1, 1, 0.75 * a); cr.move_to(50, 1652); cr.show_text(HANDLE)

def cta_layer(cr, sc, p):
    s, a = pop(p)
    t1 = glow_text("SEND THIS TO", 80, WHITE, None); paste(cr, t1, W / 2, 560, s, a)
    import dark_style as Dk
    who = Dk.text_block(sc.get("share", "a friend"), "black", 118, YELLOW, GREEN, 960, 3, upper=True)
    paste(cr, who, W / 2, 560 + 80 + who.get_height() / 2, s, a)
    f = glow_text("FOLLOW " + HANDLE.upper(), 54, GREEN, GREEN); paste(cr, f, W / 2, 1120, 1, min(1, max(0, (p - 0.3) * 3)))

def render_frame(cr, sc, bg, shots, t, dur, idx, n, badge, header, caption, disclaimer, credit, chapters=None, chapter=None):
    m = len(shots); k = min(m - 1, int(t / (dur / m))); sh = shots[k]; t0 = k * dur / m; ts = t - t0; sd = dur / m
    z = 1.0 + 0.07 * (ts / sd) + (0.03 * (1 - ease(ts / 0.25)) if (k or idx) else 0)  # push-in + punch on each cut
    b = sh["_bg"]; cr.save(); cr.translate(W / 2, H / 2); cr.scale(z, z); cr.set_source_surface(b, -b.get_width() / 2, -b.get_height() / 2); cr.paint(); cr.restore()
    if sh.get("scene", "studio") != "photo" and not sh.get("bg"): bokeh(cr, t, 50 + idx * 10 + k)
    # the reel's very first shot is complete from frame 0 (a blank opening frame loses the viewer)
    p = (ts + 3 if (idx == 0 and k == 0) else ts) / 0.9
    if sc["layout"] == "cta": cta_layer(cr, sh, min(1, p))
    else: sh["_prop"](cr, min(1.0, p), t)
    if sh.get("label"): spaced(cr, sh["label"], W / 2, 152, 28, (1, 1, 1, 0.9), 0.2)
    if sh.get("_title"): paste(cr, sh["_title"], W / 2, 162 + sh["_title"].get_height() / 2, 1, 1)
    if sh.get("credit") or credit:
        font(cr, "bold", 20); c = sh.get("credit") or credit; e = cr.text_extents(c); cr.set_source_rgba(1, 1, 1, 0.6); cr.move_to(W - 30 - e[4], 1290); cr.show_text(c)
    line = sh.get("line") or (caption if k == 0 else None) or caption
    lower_third(cr, sh.get("kicker"), line)
    if disclaimer:
        font(cr, "bold", 22); cr.set_source_rgba(1, 1, 1, 0.55); cr.move_to(50, 1694); cr.show_text(disclaimer)
    if ts < 0.07 and (k or idx): cr.set_source_rgba(1, 1, 1, 0.35 * (1 - ts / 0.07)); cr.paint()
