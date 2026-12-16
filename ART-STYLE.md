# Cha Dokan art style: "rickshaw-panel folk"

The look of a hand-painted Dhaka rickshaw panel, simplified into clean flat vector shapes. It should be warm and busy at the edges, calm in the middle, and every picture should feel like it happens in the same lane by the same tea stall.

## 1. Shape language
- **People:** egg-shaped heads, wider at the brow and narrowing to the chin (not circles). They have ears, a small curved nose, almond eye-whites with dark pupils, and brows that carry the mood.
- **Bodies:** tapered trapezoids. A kameez or panjabi flares to the knee, and a lungi or sari is a slightly widening tube.
- **Limbs:** two segments with a real elbow and mitten hands with a thumb. The elbow always bends outward or down, never above or behind the head (enforced in `arm()`).
- **Feet:** chappal sandals (brown sole, red strap), never black blobs.
- **Silhouettes:** every regular character can be recognised from the outline alone:
  - Didi: bun with a marigold, and the sari's diagonal drape.
  - Rahim: head band, gamchha over the shoulder, and a checked lungi.
  - Rina: ponytail, backpack and glasses.
  - Khala: grey bun, wide frame and glasses.
  - Shafiq: long panjabi and a full beard.
  - Tuhin: small, in a school shirt and tie.
  - Nusrat: hijab and handbag.
  - Babul: basket of vegetables on his head.
  - The tourist: sun hat, camera and map.
  - Dadu: tupi, white beard and walking stick.

## 2. Line
- **Outer contour:** 2.5 px, ink `#2a1f1a`, round joins. Never pure black.
- **Inner detail:** 1–1.6 px, used for folds, pleats, stitching, buttons and wood grain.
- **Linework:** one ink colour throughout, with no outline on shadow shapes.

## 3. Colour
- **Base palette** (the app's CSS variables):
  - bottle green `#0f5c4d`
  - rickshaw pink `#e8417a`
  - marigold `#f5b82e`
  - teal `#2bb3b1`
  - milky-tea cream `#f6e7cf`
  - vermilion `#d8343f` for small accents
- **Skin:** a range of warm browns (`#7d4a2c` … `#b8784c`). Never grey or orange.
- **Shadow:** one flat shadow tone, ink at 16% opacity, laid on the right-hand side of the face, neck, torso and lower clothing. No gradients on people.
- **Light:** gradients are only for sky and lamp glow.
- **Fabric folds:** use `dk(colour)`, the same hue about 18–35% darker.
- **Night and evening:** the same scene with a violet-ink overlay. Windows are lit marigold.

## 4. Pattern and texture
These patterns come from rickshaw art and kantha cloth:
- **Rosettes:** 8 petals in alternating pink and teal around a marigold heart.
- **Peacock-feather eyes:** shown on the stall panel.
- **Scalloped borders:** used on the awning and the panel.
- **Kantha stitching:** dashed cream lines on dupattas and panjabis.
- **Sari borders:** cream dots.
- **Lungi and gamchha checks:** drawn in two weights.

Scene cards get a faint paper-dot texture and a painted dotted inner frame.

## 5. Setting
The stall is in a real Dhaka lane:
- old buildings with balcony railings, rooftop water tanks and washing lines
- street-level shutters, and a "hotel" signboard
- a utility pole with tangled wires
- brick paving, and a parked rickshaw behind the bench

The stall itself has:
- a corrugated tin roof with rust patches
- a painted "cha dokan" signboard
- a string of chips packets and a hanging banana bunch
- biscuit tins and jars
- a clay chula with the kettle on top
- a rickshaw-art front panel

All text in pictures is romanized (`salam`, `abar`, `dokan`, `eTa`). Never use Bangla script in a picture, except in the `learn` scene that is about the alphabet.

## 6. Motion
- **Loops:** gentle loops of 0.4–3 s with ease-in-out:
  - talking mouth
  - blink
  - breathing
  - steam
  - lamp glow
  - swaying banana bunch
- **Gestures:** rotate the whole arm from the shoulder (`org(shoulder)`). Keep the rotation within ±40° of the drawn pose, and check that the hand never passes behind the head. The salam pose is the hand at the forehead, animated from a lowered hand (+38°) up to it (0°).
- **Props:** stay physically attached to a hand or the ground. For example, the walking stick moves to the hand that is down, or leans beside the figure.
- **Parked things don't move:** for example, `.ar-parked` stops the rickshaw's wheel spin.
- **Reduced motion:** `prefers-reduced-motion` turns every loop off.

## 7. Review checklist (every run)
- [ ] Look at every character in all four moods. Elbows bend naturally, mouths are visible (beards included), and props are attached.
- [ ] Look at every scene at 3 moments of its animation. No limb passes through or behind the head, and nothing floats.
- [ ] Pictures contain no Bangla script.
- [ ] The scene still reads in dark mode, with lit windows and enough contrast.
