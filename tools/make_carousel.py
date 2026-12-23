#!/usr/bin/env python3
"""Make Instagram carousel slides (1080x1350 JPEG) in the dark style.

    python3 make_carousel.py spec.json out_folder

Slide layouts: cover (title, value, sub), split (name, company %, note), text (title, rows), end (share).
No rupee sign in titles: the title font has no such glyph (values and notes are fine).
"""
import json, os, sys
import cairocffi as cairo
from PIL import Image
import dark_style as D
W, H = 1080, 1350

def slide(sc, i, n, spec):
    s = D.surf(W, H); cr = cairo.Context(s)
    g = cairo.RadialGradient(W / 2, H * .42, 80, W / 2, H * .42, H * .85)
    g.add_color_stop_rgba(0, *D.NAVY[:3], 1); g.add_color_stop_rgba(1, *D.NAVY_D[:3], 1); cr.set_source(g); cr.paint()
    D.font(cr, "bold", 32); cr.set_source_rgba(1, 1, 1, .85); cr.move_to(60, 88); cr.show_text("@filing_desk_india")
    t = f"{i + 1}/{n}"; e = cr.text_extents(t); cr.move_to(W - 60 - e[4], 88); cr.show_text(t)
    L, st = sc["layout"], []
    if L == "cover":
        st = [(D.text_block(sc["title"], "head", 118, D.WHITE, D.YELLOW, 960, 4, upper=True), 34),
              (D.text_block(sc["value"], "num", 210, D.GREEN, D.GREEN, 960, 1), 24),
              (D.text_block(sc["sub"], "bold", 52, D.WHITE, D.GREEN, 900, 2), 0)]
    elif L == "split":
        pct = sc["company"]; col = D.GREEN if pct >= 50 else D.YELLOW
        st = [(D.pill(sc["name"], sc.get("kicker"), size=60), 50),
              (D.stat_card(f"{pct}%", "of the money goes to the company", col, max(pct / 100, .001), w=900), 46),
              (D.text_block(sc["note"], "bold", 50, D.WHITE, D.GREEN, 900, 4), 0)]
    elif L == "text":
        st = [(D.text_block(sc["title"], "head", 96, D.WHITE, D.GREEN, 960, 2, upper=True), 40), (D.list_card(sc["rows"]), 0)]
    elif L == "end":
        st = [(D.text_block("SEND THIS TO", "head", 84, D.WHITE, D.GREEN, 960, 1), 20),
              (D.text_block(sc["share"], "head", 108, D.YELLOW, D.GREEN, 960, 4, upper=True), 60),
              (D.pill("FOLLOW @FILING_DESK_INDIA", size=48), 26), (D.pill("filingdeskindia.net", bg=D.GREEN, size=44), 0)]
    y = 120 + (H - 240 - sum(a.get_height() + b for a, b in st)) / 2
    for a, b in st: cr.set_source_surface(a, (W - a.get_width()) / 2, y); cr.paint(); y += a.get_height() + b
    D.font(cr, "bold", 28); t = "Not investment advice. Source: " + spec["source"]; e = cr.text_extents(t)
    cr.set_source_rgba(1, 1, 1, .7); cr.move_to((W - e[4]) / 2, H - 56); cr.show_text(t)
    return s

def main(spec_path, out):
    spec = json.load(open(spec_path)); os.makedirs(out, exist_ok=True); n = len(spec["slides"])
    assert 2 <= n <= 10
    for i, sc in enumerate(spec["slides"]):
        p = os.path.join(out, f"{i + 1:02d}"); slide(sc, i, n, spec).write_to_png(p + ".png")
        Image.open(p + ".png").convert("RGB").save(p + ".jpg", quality=92); os.remove(p + ".png")
    print(n, "slides in", out)

if __name__ == "__main__": main(sys.argv[1], sys.argv[2])
