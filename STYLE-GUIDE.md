# Cha Dokan style guide v2: "Dhaka golden hour"

This guide replaces ART-STYLE.md (the "rickshaw-panel folk" look was rejected by momo). It is the ONE shared source for art, animation and UI colour. If something here conflicts with older docs, this wins.

## References (momo, Dec 16) and what we take from each
- Real Dhaka photos: Shahbag flower market at dusk (marigold garlands, red/pink flowers, string lights, plastic stools, tarp roof), TSC Chattar (huge rain tree, green rickshaw with red seat, man in checked lungi), an old Dhaka lane at golden hour (brick, tangled wires, signboards, people in lungi and t-shirts). Take: the SETTING and the PALETTE: warm golden light, brick, dusty greens, marigold, flower red, soft sky.
- Flat character sheets (a big language app's cast): take only the general approach: chunky simple shapes, big heads, flat clean fills, one shadow tone, friendly faces, ground shadow under each character. Do NOT copy any of those characters, their proportions exactly, their mascot, or their look. Our cast stays our own (Didi, Rahim, Rina, Khala, Shafiq, Tuhin, Nusrat, Babul, the tourist, Dadu).
- Indie illustration sheets (clean uniform ink lines, muted earthy colours with a few bright accents, small clothing details such as pockets, buttons, patches, little tick-mark texture): take the LINE and DETAIL approach.

Summary of the look: uniform clean outlines, clean flat colouring, muted warm palette with a few saturated accents, subtle clothing details, characters that read clearly, a real Dhaka setting. Everything (art, animation, UI) uses the same palette below so it all matches.

## 1. Palette (single source of truth)
Every colour in art.js, art-*.js and all CSS must come from this list (tints/shades via the listed partners only). In art code use `PAL` (exported as `Art.kit.PAL`). Each fill colour has a `deep` partner used for its shadow side; never add grey/black alpha overlays on characters.

| Role | base | deep (shadow) | light (tint) |
|---|---|---|---|
| ink (all outlines, text in art) | `#2B2421` | | |
| ink soft (inner detail lines) | `#5E524A` | | |
| paper (warm off-white) | `#F6EFE3` | `#E3D6C1` | `#FFFBF5` |
| rickshaw green (primary) | `#2F6F5E` | `#22564A` | `#CFE3DA` |
| marigold | `#E8A33D` | `#C17F1F` | `#F8E2B6` |
| flower rose | `#C9506A` | `#A23A52` | `#F3D3DA` |
| brick | `#B5603F` | `#8E4630` | `#EBC9B8` |
| leaf | `#6F8F4E` | `#50703A` | `#D9E3C6` |
| dusty sky | `#A9C9CC` | `#6E9EA3` | `#E1EEEE` |
| denim | `#4E6A86` | `#3A5068` | `#D3DCE6` |
| cloth cream | `#EFE4CF` | `#D6C6A8` | |
| cloth white | `#F8F4EC` | `#DCD3C4` | |
| steel (kettle, wheels) | `#9AA3A3` | `#737C7D` | |
| wood | `#8A5A3A` | `#6B432A` | |

Skin tones (base / shadow): S1 `#D9A47C`/`#BE8660`, S2 `#C08559`/`#A06A43`, S3 `#9C6440`/`#7E4D30`, S4 `#75472D`/`#5C3621`. Hair `#2B2421`, grey hair `#9A938C` / `#7C756E`, white beard `#EDE7DD`.
Sky by time: dawn `#F2C3A0`→`#F8E2C8`; morning `#BFD8D6`→`#EEF0E4`; noon `#A9C9CC`→`#E1EEEE`; afternoon `#E9C58F`→`#F5E3C2`; evening `#C9826A`→`#E8A33D` (golden hour); night `#2E3247`→`#4A4660` with marigold window lights.
Accent budget: in any picture, saturated accents (marigold, rose) cover at most ~15% of the area; greens, brick, cream and sky do the rest. Backgrounds are lighter and lower-contrast than characters so people read first.

## 2. Line
- One uniform outline weight: **2 px at the 200×140 scene scale** (2.8 px at 400×250 stall scale, 1.6 px on 96×96 thumbs). When a figure is drawn with `scale(s)`, divide stroke widths by `s` so the visible line stays uniform. Round joins and caps. Colour: ink `#2B2421` only.
- Inner details: 1.2 px, ink soft `#5E524A` (or the fill's deep colour), sparse: a collar line, a placket, 2–3 buttons, a pocket, a seam, a sari border band, a few lungi check lines. Subtle, never busy.
- Background objects (far buildings, trees, wires): 1.5 px and lower contrast; no heavy outlines on the far distance.
- Optional texture: a few tiny tick marks or dots (2–4 per figure/object) in ink soft, like hand-drawn indie illustration. No noise patterns, no paper dots over whole scenes, no gradients on people or objects.

## 3. Characters
- Proportions: chunky and friendly. Head about 1/3 of total height for adults (bigger for Tuhin), rounded-square or soft egg heads, simple torso block, short limbs with soft mitten hands, simple shoes/chappals. Every character stands on a soft ground shadow (ink at 12% ellipse).
- Faces: small solid ink oval eyes (a tiny white catch-light allowed), simple brows that carry mood, small nose line, simple mouth (line, smile, open "o" when talking). No eye whites with big pupils, no blush circles.
- Clothing: clean flat fills with one shadow shape in the deep partner, plus subtle details (see Line). Bangladeshi clothes drawn correctly: lungi (checked tube to the ankle, knot at waist), panjabi (long kurta, placket), shari with a border band and drape over one shoulder, salwar kameez with orna, hijab, tupi, gamchha (checked red/green cloth).
- Silhouettes (keep recognisable): Didi: bun with a marigold, shari drape. Rahim: head band, gamchha on shoulder, checked lungi. Rina: ponytail, backpack, glasses. Khala: grey bun, round frame, glasses. Shafiq: long panjabi, full beard. Tuhin: small, school shirt and shorts. Nusrat: hijab, handbag. Babul: vegetable basket. Tourist: sun hat, camera, map. Dadu: tupi, white beard, walking stick.
- Poses: joints bend the way bodies bend (elbows down/outward, never behind the head). Holding objects: hand overlaps the object.

## 4. Setting
- The tea stall (cha dokan / tong) sits in a Dhaka lane at golden hour: brick and plaster buildings with balconies, tangled overhead wires, a hand-painted signboard, a rain tree canopy edge, a parked green rickshaw with red seat, plastic stools (red, teal), marigold garlands and a string of small bulbs, kettle on a clay chula, glass jars, a wooden bench.
- Depth: 3 layers (far: pale buildings/trees, mid: lane props, near: stall and people). Far layer desaturated toward the sky colour.

## 5. Animation
- Calm and alive, never busy: idle breathing (1–2% scale), blink every 3–5 s, steam rising, bulbs twinkling slowly, a leaf or bird now and then. Ease-in-out, 2–5 s loops, small amplitudes. Customer arrive/leave as a walk (slight bob), not a slide.
- No spinning wheels on parked rickshaws, no constant bouncing, no flashing.
- Everything loops off under `prefers-reduced-motion: reduce`.

## 6. UI colour (CSS tokens)
UI uses the same palette. Contract variable names stay; values change. Light / dark:
- `--bg` paper `#F6EFE3` / `#1B1816`; `--card` `#FFFBF5` / `#25211E`; `--card2` (raised/tinted) `#EDE3D2` / `#2F2A26`; `--line` `#DDD0BC` / `#3E3732`
- `--ink` `#2B2421` / `#F2EADF`; `--muted` `#6B5E54` / `#BDB0A1`
- `--green` (primary actions, header) `#2F6F5E` / `#6FB19C` (dark mode: dark text on it); `--green2` deep `#22564A` / `#8CC3B1`
- `--gold` marigold `#E8A33D` (ink text on it, never white) / `#F0B65A`
- `--pink` rose `#B8455F` for filled accents with white text / `#E58A9E` (dark text on it); keep rose sparing
- `--teal` → dusty sky/teal `#3F8389` / `#86BEC2`
- `--tea` `#F8E2B6` / `#3A3026`, `--tea2` `#EBC9B8`-ish brick tint / `#45362C`
- `--ok` `#2E7D4F` / `#7CC596`; `--bad` `#B3413A` / `#EE8A80`; focus ring marigold deep `#C17F1F` / `#F0B65A`
Rules: body text ≥ 4.5:1, large text and UI parts ≥ 3:1 (check every pair); dark mode is its own palette, not an inversion (raised surfaces lighter, accents lighter and less saturated, dark text on light accent fills); green is ~60% of colour use, marigold and rose are accents for one thing per screen (the main action, a highlight). No pure black, no pure white surfaces.

## 7. Per-run checklist
1. Every colour comes from §1. 2. Uniform outline weight at the drawn size. 3. People read before backgrounds. 4. No impossible pose. 5. Light and dark UI both pass contrast. 6. Animations calm, off under reduced motion. 7. Nothing copied from reference characters.
