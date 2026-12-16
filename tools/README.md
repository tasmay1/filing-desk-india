# Filing Desk India — reel kit

Makes a Vox-style paper-collage reel (1080×1920, ≤59 s, AI narration, original music, captions) from a JSON spec, and records what has been posted.

## Files
- `make_reel.py` — renderer. `python3 make_reel.py spec.json out.mp4` (add `--stills` to render one PNG per scene into `out_work/` for checking).
- `posted.json` — log of every posted reel (slug, date, YouTube id, Instagram media id). Never post a slug that is already here.
- `../reels/` — the posted MP4 files (platforms download them from the raw GitHub link).

## Setup (fresh machine)
```
pip install --break-system-packages cairocffi numpy scipy pillow kokoro-onnx soundfile
```
ffmpeg and the fonts Archivo Black, Bitter, Fira Sans must be installed (`fc-list | grep -i archivo`). Voice model files download automatically into `models/` (from GitHub) on first run.

## Spec format
```json
{
  "slug": "article-slug-from-supabase",
  "source": "PIB",
  "scenes": [
    {"layout": "title", "color": "red", "title": "INDIA × USA", "sub": "TRADE DEAL · ALMOST DONE",
     "stickers": ["flag_india", "flag_us"], "label": "15 DEC 2026",
     "say": "Spoken line, numbers written as words.", "caption": "Optional on-screen text with ₹1,494 crore digits."},
    {"layout": "grid", "color": "navy", "title": "WHO GAINS", "sub": "…",
     "items": [["spool", "TEXTILES"], ["gear", "AUTO PARTS"]], "say": "…"},
    {"layout": "stamp", "color": "ink", "title": "THE CATCH", "sub": "…", "stickers": ["document"],
     "stamp": "PENDING", "label": "NO DATE YET", "say": "…"}
  ]
}
```
- 3–6 content scenes; a closing call-to-action scene (filingdeskindia.net, link in bio, source, "not investment advice") is added automatically.
- Layouts: `title` (1–2 stickers + label), `grid` (2–6 sticker/label pairs), `stamp` (1–2 stickers + red rubber stamp + label), `screen` (a real Filing Desk India screenshot or screen recording in a phone frame).
- `screen` scenes: `"media": "path/to/file.png|.mp4"`, `"crop": [x0, y0, x1, y1]` in the media's pixels (crop out the phone status bar, browser controls and notifications), and for video `"start": seconds`. Use only screenshots or recordings the owner supplied. Keep captions to 2 lines on screen scenes.
- Voice: optional top-level `"voice"` (default `bm_george`, British male, chosen by the owner). Other Kokoro voices include `af_heart`, `am_michael`, `bf_emma`, `hm_omega`, `hf_alpha`.
- Colors: red, mustard, navy, olive, ink, teal. Vary them scene to scene.
- Titles: ≤ 14 characters, uppercase. Subtitles ≤ 40 characters. Labels ≤ 22 characters.
- `say`: one or two short sentences per scene, numbers spelled out for the voice ("one thousand four hundred and ninety four crore rupees"); always give `caption` with digits when `say` spells numbers.
- Avoid the `coins` sticker (it shows a $ sign) and `document` (printed "TRADE AGREEMENT India / United States") unless the story is that trade deal.
- Stickers: flag_india, flag_us, ship, coins, gear, diamond, spool, capsule, toy_block, milk, wheat, corn, document, hourglass, phone, chart_up, chart_down, building, bell, rupee, oil_barrel, bank, factory, ticket.
- Never add photos of real people (only photos the owner supplies with usage rights).

## Content rules
- Only facts from the published article (status = 'published') — no outside numbers, no predictions, no buy/sell/subscribe/avoid views, no GMP, no "should you apply".
- Name the source in `source` (e.g. PIB, RBI, The IPO List, BSE filing).
- Neutral, factual tone. Hook in scene 1, the key number in scene 2, the "why it matters" or "catch" before the CTA.
