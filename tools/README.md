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
- **House style = the first reel (India × USA trade deal, `reels/india-us-trade-deal-reel.mp4`)**, chosen by the owner on 16 Dec 2026: 3–4 content scenes, one short punchy sentence of `say` per scene, total about 30–40 s. Every reel includes one `data` scene with 3–5 figures from the article, and a `photo` scene (usually scene 1) when the image library has a fitting, allowed photo. Scene 1 is a hook that ends with a line like "Here's what it means for you." Captions are one or two short lines.
- A closing call-to-action scene (filingdeskindia.net, link in bio, source, "not investment advice") is added automatically.
- Layouts: `title` (1–2 stickers + label), `grid` (2–6 sticker/label pairs), `stamp` (1–2 stickers + red rubber stamp + label), `photo` (a real photo as a taped print + optional label and credit), `data` (a card of 3–5 label/value rows, for showing more figures than the voice reads), `screen` (a real Filing Desk India screenshot or screen recording in a phone frame).
- `photo` scenes: `"image": "file.jpg"` (looked up in `images/`; see `images/README.md` for which photos are allowed and `images/images.json` for the library), optional `"crop": [x0, y0, x1, y1]` (default: centre crop), `"credit"` (required when the licence needs attribution), `"label"`.
- `data` scenes: `"rows": [["Price band", "₹145–153"], ["Lot size", "90 shares"], ...]` (3–5 rows; label ≤ 18 characters, value ≤ 12). Use it to show more figures on screen while the voice reads only the headline number.
- `screen` scenes: `"media": "path/to/file.png|.mp4"`, `"crop": [x0, y0, x1, y1]` in the media's pixels (crop out the phone status bar, browser controls and notifications), and for video `"start": seconds`. Use only screenshots or recordings the owner supplied. Keep captions to 2 lines on screen scenes.
- **Language (owner, 18 Dec 2026): narration is in Hinglish, not pure Hindi** (replaces the 17 Dec pure-Hindi rule). Write `say` the way Indians talk about money day to day: Hindi sentence structure with everyday English words kept in English, e.g. "Anjali LabTech का IPO अठारह दिसंबर को open हो रहा है, price band पाँच सौ बारह से पाँच सौ उनतालीस रुपये।" Use Devanagari for the Hindi words and Latin script for English words and names (IPO, price band, lot, issue size, listing, fresh issue, offer for sale, RBI, GDP, inflation, investors, market, company names). Avoid heavy/formal Hindi (say "investors", not "निवेशक"; "listing", not "सूचीबद्धता"). Numbers spelled out in Hindi words ("पाँच सौ बारह"), never digits, in `say`. IPO reels end with "यह investment advice नहीं है।" On-screen text (titles, subs, captions, data rows, labels) and the Instagram caption stay in English. Voice: ElevenLabs (see below), fallback `hf_alpha`.
- **Voice engine (owner, 18 Dec 2026): ElevenLabs for every reel.** Set `"voice": "eleven"` (uses `ELEVENLABS_VOICE_ID` from the environment, default `pNInz6obpgDQGcFmaJgB`) or `"voice": "eleven:<voice_id>"`, plus `"fallback_voice"` (a Kokoro voice, e.g. `hf_alpha`). The key is best stored as a cloud-environment **network secret** for host `api.elevenlabs.io` (header `xi-api-key`, no prefix), which the agent proxy attaches to requests so the key never enters the session; an `ELEVENLABS_API_KEY` environment variable also works. Never put the key in the repo, spec or logs; model `eleven_multilingual_v2` (override with `ELEVENLABS_MODEL`). If no key is configured either way, the renderer prints a WARNING and uses the Kokoro fallback voice; an invalid key or API error stops the render.
- Voice (earlier default, English): `af_heart` (American female, the first reel's voice; the owner's choice from 16 Dec 2026, replacing `bm_george`). It is the default; leave `"voice"` out of the spec. Other Kokoro voices include `bm_george`, `am_michael`, `bf_emma`, `hm_omega`, `hf_alpha`.
- Colors: red, mustard, navy, olive, ink, teal. Vary them scene to scene.
- Titles: ≤ 14 characters, uppercase. Subtitles ≤ 40 characters. Labels ≤ 22 characters.
- `say`: one or two short sentences per scene, numbers spelled out for the voice ("one thousand four hundred and ninety four crore rupees"); always give `caption` with digits when `say` spells numbers.
- Avoid the `coins` sticker (it shows a $ sign) and `document` (printed "TRADE AGREEMENT India / United States") unless the story is that trade deal.
- Stickers: flag_india, flag_us, ship, coins, gear, diamond, spool, capsule, toy_block, milk, wheat, corn, document, hourglass, phone, chart_up, chart_down, building, bell, rupee, oil_barrel, bank, factory, ticket.
- Never add photos of real people (only photos the owner supplies with usage rights).

## Dark style (owner, 18 Dec 2026)
`"style": "dark"` in the spec switches to a fast, data-heavy explainer look (dark navy, photo backgrounds, header with progress bar and chapter tabs, huge yellow/green numbers, stat cards, captions with *green* key words, disclaimer on every frame). 4–24 beats, one short sentence each, up to 90 s (`max_seconds` in the spec lowers the cap). Spec keys: `header` (top-right strip), `disclaimer` (default "Not investment advice. Do your own research. Source: <source>"), `cta_say`. Beat layouts: `hook` (title, optional pill/value/sub), `section` (num, title), `big` (pill?, kicker, value, sub), `stat` (pill, value, label, bar 0–1), `data` (title, rows), `list` (title, rows of [label, text]), `screen` (title, media, crop). Per beat: `chapter` (starts a chapter tab), `color` (yellow/green/red), `bg` (library image), `bg_crop`, `bg_blur`, `dim`, `credit`. Wrap words in `*...*` in captions/titles to highlight them. Example: `tools/specs/2026-12-18-anjali-labtech-dark.json`.

## Short format (owner, 23 Dec 2026) — use this for every new reel
- **Style (owner, 23 Dec 2026, evening): every reel uses the cinema style** (`"style": "cinema"`, see "Cinema style" below): 5 beats, each split into 2 `shots` (the last content beat may be 1), so the picture changes every 2–3 s. Queued specs written in the dark style are converted before rendering: same `say`, facts, `share` and `cta_say`; each beat becomes shots with `label`, `title`, `prop`, `kicker` and `line`. Where the rules below mention `dark`, `hook`, `value` or `layout`, apply them to the cinema shots.
Why: 70 reels at ~60 s got an 82% skip rate and ~3.4 s average watch, so reels are now shorter, fewer and question-led.
- Dark style, **25–35 s**: 6 beats (5 + the automatic closing scene), one or two short sentences each. `"max_seconds": 38`.
- **Beat 1 (`hook`) asks a question or shows a tension** in plain words, with one big `value`. Never open with only a company name, price band or "IPO opens on". The hook title may be Hinglish in Latin script ("Aapki EMI kitni badhegi?"); all other on-screen text stays English.
- Beat 1 is drawn complete from frame 0 (no fade-in). Use a fitting library photo as `bg` whenever there is one.
- Answer the question by beat 3 or 4. One idea per reel. No `chapter` keys (that hides the tabs), no `section` beats, no website screenshot beat. Dates, lot size and price band go in the post caption unless they are the point.
- `"share"`: who to send it to ("Someone with a *home loan*"). The closing scene becomes "Send this to … / Follow". `"cta_say"` says the same in Hinglish.
- The title and pill font (Archivo Black) has **no ₹ glyph**: never put ₹ in `title`, `pill`, `kicker`, `sub` or a `data` title. It works in `value`, `rows`, `caption` and `label`.
- `queue/queue.json` lists ready-made reels (spec file, Instagram caption, `not_after` date). Post queued reels first, in order. Examples to copy: `queue/*.json`.

## Cinema style (owner, 23 Dec 2026): the style for every reel
`"style": "cinema"` (module `cinema_style.py`). Fast cuts: a beat may hold `"shots"` (2 is typical) that split its narration, so the picture changes every 2–3 s. Each shot: `label` (small spaced top line), `title` (big, any text incl. ₹ since it is Fira Sans Black), `prop` and a lower third: `kicker` (red bar + small caps) and `line` (big, one `*highlighted*` word in yellow), plus the handle and disclaimer. Shots inherit beat fields they don't set.
- `prop`: `glow` (`value`, `sub`, `size`), `counter` (rolling digit tiles: `value`, `head`, `foot`), `bars` (3D bars on a glass plate: `bars: [[label, number, text, colour], ...]`), `tag` (price-tag card: `head`, `tag_label`, `value`, `foot`), `phone` (`screen_label`, `value`, `sub`), `none`.
- `scene`: `studio` (default), `grid`, `rays`, or a library photo via `bg` (+ `credit`). `color`: green, yellow, red, white.
- `--stills` writes one still per shot: `still{i}.png`, `still{i}b.png`, ... Example: `specs/test-cinema-carlsberg.json`.

## Carousels
`python3 make_carousel.py <spec.json> <out folder>` writes 1080×1350 JPEG slides. Example: `carousels/2026-12-24-who-gets-the-money.json`.

## Covers / thumbnails (owner, 18 Dec 2026)
Every reel gets a cover. After rendering, run `python3 tools/make_cover.py <spec-name>_work/still0.png <reel-file-name-without-.mp4>` (or pass the finished .mp4 with `--at 3`, a moment when the hook scene is fully on screen). It writes `covers/<name>.jpg` (1080×1920, Instagram cover) and `covers/<name>-yt.jpg` (1280×720, under 2 MB, YouTube thumbnail). Commit both with the reel, then pass `https://raw.githubusercontent.com/tasmay1/filing-desk-india/media-reels/covers/<name>.jpg` as `cover_url` in `instagram_create_video_post` (Instagram only takes a cover when the reel is created). Open the cover with the Read tool first: if the hook frame shows a recognisable person, pick a later frame with `--at`.

## Content rules
- Only facts from the published article (status = 'published') — no outside numbers, no predictions, no buy/sell/subscribe/avoid views, no GMP, no "should you apply".
- Name the source in `source` (e.g. PIB, RBI, The IPO List, BSE filing).
- Neutral, factual tone. Hook in scene 1, the key number in scene 2, the "why it matters" or "catch" before the CTA.
