"""Dark "explainer" style for make_reel.py (owner, 18 Dec 2026).

Fast cuts, one short sentence per beat, full-bleed darkened photo backgrounds, a header strip with a
segmented progress bar, huge yellow/green numbers, company pills, stat cards with fill bars, numbered
section markers, caption boxes with *highlighted* words and a disclaimer line on every frame.
Selected with "style": "dark" in the spec. See README ("Dark style").
"""
import math, os, random
import cairocffi as cairo
import numpy as np

W, H = 1080, 1920
def C(h, a=1.0): h = h.lstrip("#"); return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)
NAVY_D = C("#081426"); NAVY = C("#0E2342"); CARD = C("#0B1A31", 0.88)
GREEN = C("#2BD65C"); YELLOW = C("#FFC72C"); RED = C("#FF4B4B"); WHITE = C("#F5F7FA"); INK = C("#0B1220")
ACCENT = {"green": GREEN, "yellow": YELLOW, "red": RED, "white": WHITE}
HERE = os.path.dirname(os.path.abspath(__file__))
IMAGES = os.path.join(HERE, "images")

def ease(x): x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3
def ease_back(x):
    x = max(0.0, min(1.0, x)); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def surf(w, h): return cairo.ImageSurface(cairo.FORMAT_ARGB32, max(1, int(w)), max(1, int(h)))
def rr(cr, x, y, w, h, r):
    cr.new_sub_path(); cr.arc(x + w - r, y + r, r, -math.pi / 2, 0); cr.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    cr.arc(x + r, y + h - r, r, math.pi / 2, math.pi); cr.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); cr.close_path()

FONTS = {"head": ("Archivo Black", cairo.FONT_WEIGHT_NORMAL), "num": ("Fira Sans Black", cairo.FONT_WEIGHT_NORMAL),
         "bold": ("Fira Sans", cairo.FONT_WEIGHT_BOLD), "black": ("Fira Sans Black", cairo.FONT_WEIGHT_NORMAL)}
def font(cr, kind, size):
    f, wt = FONTS[kind]; cr.select_font_face(f, cairo.FONT_SLANT_NORMAL, wt); cr.set_font_size(size)

def parse_marks(text):
    """'Revenue *up 37%*' -> [(word, accent?)...]; *...* spans are drawn in the accent colour."""
    out, acc = [], False
    for part in text.replace("\n", " \n ").split(" "):
        if part == "": continue
        if part == "\n": out.append(("\n", False)); continue
        w = part; a0 = acc
        if w.startswith("*"): w = w[1:]; a0 = True; acc = True
        tail = ""
        while w and w[-1] in ".,!?:;)" and "*" in w: tail = w[-1] + tail; w = w[:-1]
        end = w.endswith("*")
        if end: w = w[:-1]
        w += tail
        out.append((w, a0 or acc)); acc = acc and not end
    return out

def wrap(cr, tokens, max_w):
    lines, cur = [], []
    sp = cr.text_extents(" ")[4]
    def width(ws): return sum(cr.text_extents(w)[4] for w, _ in ws) + sp * max(0, len(ws) - 1)
    for tok in tokens:
        if tok[0] == "\n": lines.append(cur); cur = []; continue
        if cur and width(cur + [tok]) > max_w: lines.append(cur); cur = [tok]
        else: cur.append(tok)
    if cur: lines.append(cur)
    return lines, width

def text_block(text, kind="head", size=96, color=WHITE, accent=GREEN, max_w=960, max_lines=3, align="center",
               line_h=1.08, shadow=True, min_size=40, upper=False):
    """Surface with wrapped text; *marked* words in `accent`. Shrinks until it fits max_lines."""
    if upper: text = text.upper()
    tokens = parse_marks(text)
    tmp = cairo.Context(surf(1, 1))
    while True:
        font(tmp, kind, size); lines, width = wrap(tmp, tokens, max_w)
        if (len(lines) <= max_lines and all(width(l) <= max_w for l in lines)) or size <= min_size: break
        size -= 4
    asc = tmp.font_extents()[0]; lh = size * line_h; sp = tmp.text_extents(" ")[4]
    wmax = max(width(l) for l in lines) if lines else 1
    pad = 14; s = surf(wmax + 2 * pad, lh * len(lines) + size * 0.3 + 2 * pad); cr = cairo.Context(s); font(cr, kind, size)
    for i, ln in enumerate(lines):
        lw = width(ln); x = pad + ((wmax - lw) / 2 if align == "center" else 0); y = pad + asc + i * lh
        for w, a in ln:
            if shadow:
                cr.move_to(x + 3, y + 5); cr.set_source_rgba(0, 0, 0, 0.55); cr.show_text(w)
            cr.move_to(x, y); cr.set_source_rgba(*(accent if a else color)); cr.show_text(w)
            x += cr.text_extents(w)[4] + sp
    return s

def pill(text, kicker=None, bg=WHITE, fg=INK, size=62, max_w=900):
    tmp = cairo.Context(surf(1, 1)); text = text.upper()
    while True:
        font(tmp, "head", size); tw = tmp.text_extents(text)[4]
        if tw <= max_w - 70 or size <= 30: break
        size -= 2
    kh = 0
    if kicker:
        font(tmp, "bold", 24); kw = tmp.text_extents(kicker.upper())[4]; kh = 30
    w = max(tw, kw if kicker else 0) + 70; h = size * 1.25 + 34 + kh
    s = surf(w + 16, h + 16); cr = cairo.Context(s)
    cr.set_source_rgba(0, 0, 0, 0.35); rr(cr, 6, 10, w, h, 16); cr.fill()
    cr.set_source_rgba(*bg); rr(cr, 0, 0, w, h, 16); cr.fill()
    cr.set_source_rgba(*GREEN); cr.rectangle(0, h - 8, w, 8); cr.fill()
    if kicker:
        font(cr, "bold", 24); e = cr.text_extents(kicker.upper()); cr.set_source_rgba(*fg[:3], 0.6)
        cr.move_to((w - e[4]) / 2 - e[0], 36); cr.show_text(kicker.upper())
    font(cr, "head", size); e = cr.text_extents(text); cr.set_source_rgba(*fg)
    cr.move_to((w - e[4]) / 2 - e[0], kh + 17 + size * 0.98); cr.show_text(text)
    return s

def stat_card(value, label, color=GREEN, bar=None, w=860):
    h = 330 if bar is not None else 290
    s = surf(w + 20, h + 20); cr = cairo.Context(s)
    cr.set_source_rgba(0, 0, 0, 0.4); rr(cr, 8, 12, w, h, 30); cr.fill()
    cr.set_source_rgba(*CARD); rr(cr, 0, 0, w, h, 30); cr.fill()
    cr.set_source_rgba(*color); cr.set_line_width(6); rr(cr, 3, 3, w - 6, h - 6, 28); cr.stroke()
    size = 170
    while True:
        font(cr, "num", size); e = cr.text_extents(value)
        if e[4] < w - 80 or size < 60: break
        size -= 6
    cr.move_to((w - e[4]) / 2 - e[0], 40 + size * 0.78); cr.set_source_rgba(*color); cr.show_text(value)
    font(cr, "bold", 34); e = cr.text_extents(label.upper()); cr.set_source_rgba(*WHITE)
    cr.move_to((w - e[4]) / 2 - e[0], 80 + size * 0.78 + 34); cr.show_text(label.upper())
    if bar is not None:
        bx, by, bw = 50, h - 56, w - 100
        cr.set_source_rgba(1, 1, 1, 0.15); rr(cr, bx, by, bw, 16, 8); cr.fill()
        cr.set_source_rgba(*color); rr(cr, bx, by, max(16, bw * min(1, bar)), 16, 8); cr.fill()
    return s

def section_mark(num):
    S = 190; s = surf(S + 16, S + 16); cr = cairo.Context(s)
    cr.set_source_rgba(0, 0, 0, 0.4); rr(cr, 6, 10, S, S, 36); cr.fill()
    cr.set_source_rgba(*GREEN); rr(cr, 0, 0, S, S, 36); cr.fill()
    font(cr, "num", 140); t = str(num); e = cr.text_extents(t); cr.set_source_rgba(*WHITE)
    cr.move_to((S - e[4]) / 2 - e[0], (S - e[3]) / 2 - e[1]); cr.show_text(t)
    return s

def rows_card(rows, w=940, accent=YELLOW):
    rh = 128; h = rh * len(rows) + 20
    s = surf(w + 20, h + 20); cr = cairo.Context(s)
    cr.set_source_rgba(0, 0, 0, 0.4); rr(cr, 8, 12, w, h, 28); cr.fill()
    cr.set_source_rgba(*CARD); rr(cr, 0, 0, w, h, 28); cr.fill()
    cr.set_source_rgba(1, 1, 1, 0.14); cr.set_line_width(2); rr(cr, 1, 1, w - 2, h - 2, 27); cr.stroke()
    for k, (lab, val) in enumerate(rows):
        y = 10 + k * rh
        if k: cr.set_source_rgba(1, 1, 1, 0.12); cr.rectangle(40, y, w - 80, 2); cr.fill()
        font(cr, "bold", 38); cr.set_source_rgba(1, 1, 1, 0.75); cr.move_to(44, y + rh / 2 + 13); cr.show_text(lab.upper())
        lw = cr.text_extents(lab.upper())[4]; size = 66
        while True:
            font(cr, "num", size); e = cr.text_extents(val)
            if e[4] < w - 130 - lw or size < 32: break
            size -= 2
        cr.set_source_rgba(*(GREEN if k % 2 else accent)); cr.move_to(w - 44 - e[4] - e[0], y + rh / 2 + size * 0.36); cr.show_text(val)
    return s

def list_card(rows, w=940):
    """Summary list: [[label, text], ...] -> stacked mini cards (label small green caps, text white)."""
    rh = 116; h = (rh + 14) * len(rows)
    s = surf(w + 20, h + 20); cr = cairo.Context(s)
    for k, (lab, txt) in enumerate(rows):
        y = k * (rh + 14)
        cr.set_source_rgba(*CARD); rr(cr, 0, y, w, rh, 18); cr.fill()
        cr.set_source_rgba(*GREEN); rr(cr, 0, y, 12, rh, 6); cr.fill()
        font(cr, "bold", 28); cr.set_source_rgba(*GREEN); cr.move_to(40, y + 42); cr.show_text(lab.upper())
        size = 44
        while True:
            font(cr, "bold", size); e = cr.text_extents(txt)
            if e[4] < w - 80 or size < 26: break
            size -= 2
        cr.set_source_rgba(*WHITE); cr.move_to(40, y + 92); cr.show_text(txt)
    return s

def screen_card(path, crop=None, max_w=960, max_h=860):
    from PIL import Image
    im = Image.open(path).convert("RGB")
    if crop: im = im.crop(tuple(crop))
    k = min(max_w / im.width, max_h / im.height); w, h = int(im.width * k), int(im.height * k)
    im = im.resize((w, h), Image.LANCZOS)
    data = np.array(im.convert("RGBA"))[..., [2, 1, 0, 3]].copy()
    img = cairo.ImageSurface.create_for_data(bytearray(data.tobytes()), cairo.FORMAT_ARGB32, w, h, w * 4)
    b = 10; s = surf(w + 2 * b + 20, h + 2 * b + 20); cr = cairo.Context(s)
    cr.set_source_rgba(0, 0, 0, 0.5); rr(cr, 8, 14, w + 2 * b, h + 2 * b, 26); cr.fill()
    cr.set_source_rgba(*WHITE); rr(cr, 0, 0, w + 2 * b, h + 2 * b, 26); cr.fill()
    cr.save(); rr(cr, b, b, w, h, 18); cr.clip(); cr.set_source_surface(img, b, b); cr.paint(); cr.restore()
    return s

def img_path(p):
    return p if os.path.isabs(p) or os.path.exists(p) else os.path.join(IMAGES, p)

def background(sc, seed):
    """Full-bleed darkened photo (or navy gradient) a little larger than the frame, for a slow push-in."""
    from PIL import Image, ImageFilter
    BW, BH = int(W * 1.08), int(H * 1.08)
    s = surf(BW, BH); cr = cairo.Context(s)
    if sc.get("bg"):
        im = Image.open(img_path(sc["bg"])).convert("RGB")
        if sc.get("bg_crop"): im = im.crop(tuple(sc["bg_crop"]))
        k = max(BW / im.width, BH / im.height); im = im.resize((int(im.width * k) + 1, int(im.height * k) + 1), Image.LANCZOS)
        x0, y0 = (im.width - BW) // 2, (im.height - BH) // 2; im = im.crop((x0, y0, x0 + BW, y0 + BH))
        if sc.get("bg_blur"): im = im.filter(ImageFilter.GaussianBlur(sc["bg_blur"]))
        data = np.array(im.convert("RGBA"))[..., [2, 1, 0, 3]].copy()
        cr.set_source_surface(cairo.ImageSurface.create_for_data(bytearray(data.tobytes()), cairo.FORMAT_ARGB32, BW, BH, BW * 4), 0, 0); cr.paint()
        cr.set_source_rgba(*NAVY_D[:3], sc.get("dim", 0.5)); cr.paint()
    else:
        g = cairo.RadialGradient(BW / 2, BH * 0.42, 100, BW / 2, BH * 0.42, BH * 0.8)
        g.add_color_stop_rgba(0, *NAVY[:3], 1); g.add_color_stop_rgba(1, *NAVY_D[:3], 1); cr.set_source(g); cr.paint()
        rnd = random.Random(seed); cr.set_line_width(2)
        for i in range(14):  # faint chart lines
            cr.set_source_rgba(1, 1, 1, 0.035); y = rnd.uniform(200, BH - 200); cr.move_to(0, y)
            for x in range(0, BW + 120, 120): y += rnd.uniform(-60, 50); cr.line_to(x, y)
            cr.stroke()
    top = cairo.LinearGradient(0, 0, 0, 520); top.add_color_stop_rgba(0, *NAVY_D[:3], 0.92); top.add_color_stop_rgba(1, *NAVY_D[:3], 0)
    cr.set_source(top); cr.rectangle(0, 0, BW, 520); cr.fill()
    bot = cairo.LinearGradient(0, BH - 900, 0, BH); bot.add_color_stop_rgba(0, *NAVY_D[:3], 0); bot.add_color_stop_rgba(1, *NAVY_D[:3], 0.97)
    cr.set_source(bot); cr.rectangle(0, BH - 900, BW, 900); cr.fill()
    return s

def build(sc, idx):
    """-> list of (surface, x, y, t_in) for this beat, stacked and centred in the content area."""
    L = sc["layout"]; acc = ACCENT.get(sc.get("color", "yellow"), YELLOW); stack = []  # (surface, t_in, gap_after)
    if L in ("hook", "title"):
        if sc.get("pill"): stack.append((pill(sc["pill"], sc.get("pill_kicker")), 0.1, 30))
        stack.append((text_block(sc.get("title", ""), "head", 118, WHITE, acc, 960, 3, upper=True), 0.2, 16))
        if sc.get("value"): stack.append((text_block(sc["value"], "num", 200, acc, acc, 940, 1), 0.45, 10))
        if sc.get("sub"): stack.append((text_block(sc["sub"], "head", 64, WHITE, GREEN, 940, 2, upper=True), 0.7, 0))
    elif L == "big":
        if sc.get("pill"): stack.append((pill(sc["pill"], sc.get("pill_kicker"), size=50), 0.05, 34))
        if sc.get("kicker"): stack.append((text_block(sc["kicker"], "head", 64, WHITE, GREEN, 940, 2, upper=True), 0.15, 0))
        stack.append((text_block(sc["value"], "num", 300, acc, acc, 940, 1, min_size=90), 0.3, 6))
        if sc.get("sub"): stack.append((text_block(sc["sub"], "head", 66, WHITE, GREEN, 940, 2, upper=True), 0.55, 0))
    elif L == "stat":
        if sc.get("pill"): stack.append((pill(sc["pill"], sc.get("pill_kicker")), 0.05, 60))
        stack.append((stat_card(sc["value"], sc.get("label", ""), acc if sc.get("color") else GREEN, sc.get("bar")), 0.35, 0))
    elif L == "section":
        stack.append((section_mark(sc.get("num", idx)), 0.05, 34))
        stack.append((text_block(sc.get("title", ""), "head", 120, WHITE, GREEN, 980, 2, upper=True), 0.25, 0))
    elif L == "data":
        if sc.get("title"): stack.append((pill(sc["title"], sc.get("pill_kicker"), size=52), 0.05, 40))
        stack.append((rows_card(sc["rows"][:5]), 0.25, 0))
    elif L == "list":
        if sc.get("title"): stack.append((text_block(sc["title"], "head", 92, WHITE, GREEN, 960, 2, upper=True), 0.05, 26))
        stack.append((list_card(sc["rows"][:6]), 0.25, 0))
    elif L == "screen":
        if sc.get("title"): stack.append((pill(sc["title"], sc.get("pill_kicker"), size=50), 0.05, 34))
        stack.append((screen_card(img_path(sc["media"]), sc.get("crop")), 0.2, 0))
    elif L == "cta" and sc.get("share"):  # short reels: ask for a send first, then the follow
        stack.append((text_block("SEND THIS TO", "head", 84, WHITE, GREEN, 960, 1), 0.05, 20))
        stack.append((text_block(sc["share"], "head", 112, YELLOW, GREEN, 960, 4, upper=True), 0.15, 50))
        stack.append((pill("FOLLOW @FILING_DESK_INDIA", bg=WHITE, fg=INK, size=48), 0.4, 26))
        stack.append((pill("filingdeskindia.net", bg=GREEN, fg=INK, size=44), 0.55, 0))
    elif L == "cta":
        stack.append((text_block("FULL DETAILS", "head", 120, WHITE, GREEN, 960, 1), 0.05, 24))
        stack.append((pill("filingdeskindia.net", bg=GREEN, fg=INK, size=70), 0.25, 30))
        stack.append((text_block("LINK IN BIO", "head", 84, WHITE, GREEN, 960, 1), 0.45, 40))
        stack.append((pill("FOLLOW @filing_desk_india".upper(), bg=WHITE, fg=INK, size=48), 0.65, 0))
    else:
        raise ValueError(f"dark style has no layout {L!r}")
    top_area, bot_area = 300, 1390
    total = sum(s.get_height() + g for s, _, g in stack)
    y = max(top_area, top_area + (bot_area - top_area - total) / 2 - 20)
    items = []
    for s, tin, g in stack:
        items.append((s, (W - s.get_width()) / 2, y, tin)); y += s.get_height() + g
    return items

def draw_item(cr, item, t):
    s, x, y, tin = item; p = (t - tin) / 0.32
    if p <= 0: return
    sc = 0.82 + 0.18 * ease_back(p); a = min(1.0, p * 2.2); w, h = s.get_width(), s.get_height()
    cr.save(); cr.translate(x + w / 2, y + h / 2 + 30 * (1 - ease(p))); cr.scale(sc, sc)
    cr.set_source_surface(s, -w / 2, -h / 2); cr.paint_with_alpha(a); cr.restore()

def caption_box(cr, text, y_center=1505):
    if not text: return
    tokens = parse_marks(text); font(cr, "bold", 46); lines, width = wrap(cr, tokens, 860)
    lh = 58; sp = cr.text_extents(" ")[4]; bw = max(width(l) for l in lines) + 56; bh = lh * len(lines) + 30
    x0 = (W - bw) / 2; y0 = y_center - bh / 2
    cr.set_source_rgba(*NAVY_D[:3], 0.78); rr(cr, x0, y0, bw, bh, 18); cr.fill()
    asc = cr.font_extents()[0]
    for i, ln in enumerate(lines):
        x = (W - width(ln)) / 2; y = y0 + 15 + asc + i * lh - 4
        for w, a in ln:
            cr.move_to(x, y); cr.set_source_rgba(*(GREEN if a else WHITE)); cr.show_text(w); x += cr.text_extents(w)[4] + sp

def small_line(cr, text, y, alpha=0.7, size=26, align="center", x=None):
    font(cr, "bold", size); e = cr.text_extents(text)
    cr.set_source_rgba(1, 1, 1, alpha)
    cr.move_to(((W - e[4]) / 2 - e[0]) if align == "center" else (x - e[4] if align == "right" else x), y); cr.show_text(text)

def top_bar(cr, badge, header, idx, n, p):
    bw = badge.get_width() * 0.62
    cr.save(); cr.translate(36, 52); cr.scale(0.62, 0.62); cr.set_source_surface(badge, 0, 0); cr.paint(); cr.restore()
    if header:
        font(cr, "head", 28); txt = header.upper()
        while cr.text_extents(txt)[4] > W - 100 - bw and len(txt) > 4: txt = txt[:-2]
        e = cr.text_extents(txt); cr.set_source_rgba(1, 1, 1, 0.85); cr.move_to(W - 40 - e[4] - e[0], 92); cr.show_text(txt)
    x0, x1, y, gap = 40, W - 40, 142, 8; sw = (x1 - x0 - gap * (n - 1)) / n
    for k in range(n):
        x = x0 + k * (sw + gap)
        cr.set_source_rgba(1, 1, 1, 0.22); rr(cr, x, y, sw, 8, 4); cr.fill()
        f = 1 if k < idx else (min(1, p) if k == idx else 0)
        if f > 0: cr.set_source_rgba(*GREEN); rr(cr, x, y, max(8, sw * f), 8, 4); cr.fill()

def chapter_tabs(cr, chapters, current, y=196):
    font(cr, "bold", 30); sp = 36
    ws = [cr.text_extents(c.upper())[4] for c in chapters]; total = sum(ws) + sp * (len(chapters) - 1)
    size = 30
    while total > W - 80 and size > 18:
        size -= 2; font(cr, "bold", size); ws = [cr.text_extents(c.upper())[4] for c in chapters]; total = sum(ws) + sp * (len(chapters) - 1)
    x = (W - total) / 2
    for c, w in zip(chapters, ws):
        on = c == current
        cr.set_source_rgba(*(GREEN if on else (1, 1, 1, 0.5))); cr.move_to(x, y); cr.show_text(c.upper())
        if on: rr(cr, x, y + 10, w, 5, 2); cr.fill()
        x += w + sp

def render_frame(cr, sc, bg, items, t, dur, idx, n, badge, header, caption, disclaimer, credit, chapters=None, chapter=None):
    z = 1.0 + 0.06 * (t / dur); bw, bh = bg.get_width(), bg.get_height()
    cr.save(); cr.translate(W / 2, H / 2); cr.scale(z, z); cr.set_source_surface(bg, -bw / 2, -bh / 2); cr.paint(); cr.restore()
    # The first beat is complete from frame 0 (no fade-in, no flash): a blank opening frame loses the viewer.
    for it in items: draw_item(cr, it, t + 2 if idx == 0 else t)
    top_bar(cr, badge, header, idx, n, t / dur)
    if chapters: chapter_tabs(cr, chapters, chapter)
    if credit: small_line(cr, credit, 238 if chapters else 188, 0.6, 22, "right", W - 40)
    if t > 0.1 or idx == 0: caption_box(cr, caption)
    if disclaimer: small_line(cr, disclaimer, 1640, 0.7, 26)
    if t < 0.06 and idx > 0: cr.set_source_rgba(1, 1, 1, 0.5 * (1 - t / 0.06)); cr.paint()  # tiny flash on each cut
