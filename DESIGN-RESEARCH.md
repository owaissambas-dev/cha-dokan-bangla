# Cha Dokan: design and colour research (run 5)

What good app UI and colour practice says, where it comes from, and what it means for this app. Part 1 is general UI. Part 2 goes deep on colour. Part 3 is the checklist we hold the app to. Part 4 records what was applied in run 5 and how it was verified.

---

## Part 1. App UI fundamentals

### 1.1 Layout and spacing
- **Use one spacing scale.** Refactoring UI recommends a constrained set of values, not ad-hoc pixels. Values grow by about 1.5–2× per step (4, 8, 12, 16, 24, 32, 48). Group related things tightly and separate groups generously, because space shows relationships before any border or colour does.
- **Mobile first, one column.** At 360–420 px the reading order should be the task order: what to do now, then the button, then the detail.
- **Line length.** Keep body text to about 45–75 characters per line (65 is ideal); the web tolerates up to about 85. Line-height should be around 1.5, and small type needs *more* leading, not less. Don't shrink body text to fit a measure on phones. ([Smashing: line length and font size](https://www.smashingmagazine.com/2014/09/29/balancing-line-length-font-size-responsive-web-design/))

### 1.2 Typography and hierarchy
- Hierarchy comes from **size, weight and colour together**, not size alone. Use at most about three text colours: primary ink, secondary or muted, and one accent for labels. Refactoring UI: de-emphasise secondary text with a softer colour instead of making primary text bigger and bigger.
- Headings use Baloo Da 2 and body text uses Hind Siliguri, at 16 px minimum. Inputs are 16 px so iOS doesn't zoom.
- Romanized Bangla is the hero line (big, bold, green ink). English sits under it, muted and italic. The script line is small and optional.

### 1.3 Touch targets and interaction
- **WCAG 2.2 SC 2.5.8 Target Size (Minimum), AA:** targets must be at least 24×24 CSS px, or spaced so 24 px circles don't overlap. Inline links in sentences are exempt. ([W3C: What's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/))
- **Apple HIG / platform practice:** 44×44 pt is the comfortable minimum for touch. This app's brief requires **44 px for every control**, which is stricter than AA.
- **Focus.** SC 2.4.11 (AA): a focused element must never be fully hidden by sticky bars. SC 2.4.13 (AAA): the focus indicator should be at least a 2 px perimeter with ≥3:1 change. SC 1.4.11 (AA): the indicator needs ≥3:1 against adjacent colours. ([W3C Understanding 1.4.11](https://w3.org/WAI/WCAG22/Understanding/non-text-contrast), [Understanding 2.4.13](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance))

### 1.4 Motion
- UI feedback animations are short, roughly 100–500 ms. Small state changes (press, toggle) sit near 100–200 ms and larger panel moves near 300–400 ms. Long or looping motion is for meaning (a customer walking in), not decoration. ([NN/g: animation duration](https://nngroup.com/articles/animation-duration))
- Honour `prefers-reduced-motion`: turn every loop off and collapse transitions. styles.css already does this globally.

### 1.5 Onboarding and learning-app patterns
- NN/g: most apps don't need a deck of onboarding cards. Teach **in context** at the moment a feature becomes useful. If cards are used, keep them few, give each one idea, and make Skip obvious. ([NN/g: mobile app onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/))
- For Cha Dokan, the Today card is the onboarding: one obvious next step ("Step k of 4"), one big button, and later steps visible but locked. Locked steps must still be **readable**, because seeing what is coming motivates the learner. Greyed out should not mean illegible.
- Specific feedback beats points: "You heard it at full speed" rather than "+10 XP". This is already a contract rule.

---

## Part 2. Colour theory for web and app UI

### 2.1 Palette roles, not hues
- **60-30-10.** About 60% dominant (neutral surfaces), 30% secondary (brand colour), and 10% accent saved for the most important element, such as the primary call to action. NN/g also advises limiting the palette to about three colours and **using each colour for one meaning everywhere**. ([NN/g: using colour to enhance design](https://www.nngroup.com/articles/color-enhance-design/); [UX Planet: 60-30-10](https://uxplanet.org/the-60-30-10-rule-a-simple-way-to-creating-catchy-user-interfaces-e9e2cf957213))
- **Material Design 3** names colours by *role* (primary, on-primary, primary-container, on-primary-container, surface, surface-container levels, outline), never by hue. Every fill has a paired "on" colour with guaranteed contrast. Light and dark schemes pick different **tones** (lightness 0–100) of the same hue. ([Android: Material 3 colour](https://developer.android.com/design/ui/mobile/guides/styles/color))
- **Refactoring UI:** build 8–10 greys plus 5–10 shades for each primary and accent. Pick the darkest shade for text and the lightest for tinted backgrounds. Tune saturation by eye, because `lighten()` and `darken()` produce dull shades. ([Refactoring UI: building your colour palette](https://www.refactoringui.com/previews/building-your-color-palette))

### 2.2 Tonal scales and why one value can't do two jobs
A colour used as a **button fill with white text** must be dark enough for white to reach 4.5:1 (relative luminance ≤ 0.18). The same hue used as **text on a dark page** must be light enough to reach 4.5:1 (luminance ≥ 0.23). No single value satisfies both, so each accent needs at least two tones:
- a **fill** tone, which pairs with an `--on-*` colour
- an **ink** tone for coloured text and icons on surfaces, which switches between light and dark mode

This was the root cause of most of the app's colour bugs. Pink, green and ok-green were used as both fill and text.

### 2.3 Contrast requirements
| What | Minimum | Source |
|---|---|---|
| Body text (< 24 px, or < 18.66 px bold) | 4.5:1 | WCAG 2.2 SC 1.4.3 (AA) |
| Large text (≥ 24 px, or ≥ 18.66 px bold) | 3:1 | SC 1.4.3 |
| UI component boundaries, icons that carry meaning, focus rings | 3:1 against adjacent colour | SC 1.4.11 (AA) |
| Apple HIG custom colours | aim for 7:1 for small text | [Apple HIG: Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode.md) |

- WCAG thresholds are not rounded, so 4.49 fails. Disabled controls, decorative graphics, logos and text inside pictures are exempt. ([W3C Understanding 1.4.11](https://w3.org/WAI/WCAG22/Understanding/non-text-contrast))
- **APCA (candidate for WCAG 3).** APCA is perceptual and polarity-aware: light-on-dark and dark-on-light are scored differently. It gives Lc 90 as preferred for body text, Lc 75 as the minimum for body text, Lc 60 for other readable content, Lc 45 for large headlines and Lc 30 for placeholder or disabled text. WCAG 2's formula overstates contrast for dark colours, so in dark mode a pair that "passes" 4.5:1 can still look weak. We still target WCAG 2.2 AA as the legal bar, and we use APCA as a reason to pick *lighter* ink tones in dark mode than the bare 4.5:1 minimum. ([APCA: Why APCA](https://www.github.com/Myndex/SAPC-APCA/blob/master/documentation/WhyAPCA.md))

### 2.4 Light and dark are a pair, not an inversion
- **Apple HIG:** dark colours "aren't necessarily inversions of their light counterparts". Use dimmer backgrounds and brighter foregrounds. iOS uses **base** (dimmer) and **elevated** (brighter) backgrounds, so layers in front are *lighter*. Test both modes and avoid hard-coded colours that don't adapt. ([Apple HIG: Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode.md))
- **Material:** avoid pure black. Show elevation by lightness (Material 3 uses tone-based surface-container roles from lowest to highest). Use desaturated, lighter accent tones on dark surfaces, because saturated colours vibrate against dark grey. ([Material 2: Dark theme](https://m2.material.io/design/color/dark-theme); [Material 3: tone-based surfaces](https://m3.material.io/blog/tone-based-surface-color-m3))
- **CSS:** `light-dark(a, b)` picks a value by the used `color-scheme`, which must be declared (`color-scheme: light dark` on `:root`). It is Baseline since May 2024 (Chrome 123, Firefox 120, Safari 17.5). ([web.dev: light-dark()](https://web.dev/articles/light-dark); [MDN](https://developer.mozilla.org/docs/Web/CSS/color_value/light-dark))

### 2.5 Clashes, vibration and semantic colour
- Saturated complementary or near-complementary hues at similar lightness "vibrate" at their edges. Examples are red/green, blue/orange, yellow/cyan, and red text on blue (chromostereopsis). Fix this by putting a neutral between them, or by making one colour a pastel or a dark shade. Some vibrating pairs pass WCAG yet are still uncomfortable to read. ([Penn State accessibility: bright colours](https://accessibility.psu.edu/color/brightcolors/); [LogRocket: clashing colours](https://blog.logrocket.com/ux-design/clashing-colors-ux-design/))
- In this palette, the risky pairs are **pink on gold, pink on green, and teal next to pink at full chroma**. Never set text in one of these on the other. Let a cream or ink line separate them, which rickshaw art itself does with its dark outlines.
- **Semantic colours** must be consistent: green = correct or done, red = wrong, marigold = in progress or partly. Colour is never the only signal (WCAG 1.4.1), so each state also gets an icon or word ("Done", "Locked", a check or cross).

### 2.6 A culturally rooted palette that doesn't turn garish
- Dhaka rickshaw painting was inscribed by UNESCO in 2023 as intangible cultural heritage. It is colourful, with flowers, birds, peacocks, film stars and lettering, and works as a "roving exhibition" of the city. ([UNESCO ICH: Rickshaws and rickshaw painting in Dhaka](https://ich.unesco.org/en/RL/rickshaws-and-rickshaw-painting-in-dhaka-01589); [Wikipedia: Rickshaw painting of Bangladesh](https://en.wikipedia.org/wiki/Rickshaw_painting_of_Bangladesh); [The Daily Star](https://www.thedailystar.net/life-living/news/the-story-rickshaw-art-bangladesh-3488756))
- Rickshaw panels are busy at the edges and calm in the middle, held together by dark outlines. For the UI that means:
  - Full-chroma pattern goes in **illustrations and thin borders**: the stall, rosettes, the progress bar, a tab underline.
  - **Text and controls** sit on calm cream or deep green-black surfaces, using a few strong roles.
  - Bottle green is the structural colour (30%), and cream and white are the surfaces (60%).
  - Pink means "now / attention" and marigold means "lamp / progress / focus". Together they make up about 10%.
  - Teal and vermilion appear only in the art and small accents.

---

## Part 3. Checklist for Cha Dokan (apply every run)

**Tokens** (styles.css `:root`, light and dark through `light-dark()`)
- [x] Surfaces: `--bg` (surface 0), `--card` (surface 1), `--tea` (surface 2, tinted panel). In dark mode each step is **lighter**: #13201c → #1c2a26 → #352d24.
- [x] Text: `--ink` (primary) and `--muted` (secondary) are both ≥ 4.5:1 on all three surfaces in both modes (`--muted` on tea: 5.2 light / 6.4 dark).
- [x] Fills: `--green`, `--green2`, `--pink`, `--ok` and `--bad` all carry white text at ≥ 4.6:1 in both modes. `--gold` carries ink at 9.4:1. Each fill has an `--on-*` token.
- [x] Coloured text uses only **ink tokens**: `--green-ink`, `--pink-ink`, `--gold-ink`, `--teal-ink`, `--ok-ink`, `--bad-ink`, `--warn-ink`. They are ≥ 4.5:1 on bg, card and tea in both modes, lighter and desaturated in dark.
- [x] `--line` is for decoration only. `--field-line` (≥ 3:1) is for input and select boundaries.
- [x] `--focus` is marigold-brown #8a5a00 in light and marigold #f6bd3a in dark, ≥ 4.8:1 against every surface. On the green header the ring is marigold.

**Rules**
- [ ] Never use a fill token (`--pink`, `--green`, `--green2`, `--ok`, `--bad`, `--gold`) as a text colour. Use the matching `--*-ink`.
- [ ] Never put white text on `--gold` or `--teal`, and never put ink text on `--green` or `--pink`.
- [ ] No pink-on-gold, pink-on-green or gold-on-pink text (vibration). Separate saturated hues with cream or ink.
- [ ] Disabled and locked controls stay readable. Use muted text on a neutral fill with a dashed edge or lock icon, not opacity below 0.8.
- [ ] Semantic states always pair colour with an icon or word.
- [ ] Every control is ≥ 44×44 px, inputs are 16 px, and focus is always visible (`:focus-visible`, 3 px).
- [ ] Every loop is off under `prefers-reduced-motion`.
- [ ] Text inside illustrations, such as signboards or numbers on props, should still aim for ≥ 4.5:1. Dark ink on a light fill is the rickshaw-sign look anyway.
- [ ] Before shipping, run `/tmp/design/audit.js` (pixel-sampled contrast of every visible text run, both modes, all main screens). It must report 0 non-decorative failures, 0 small targets and 0 missing focus rings.

---

## Part 4. Applied in run 5

- Rebuilt the `:root` token system as described in Part 3, keeping the contract's variable names.
- Values that changed:
  - `--pink` #e8417a → #d63370, so white on pink buttons and the mic went from 3.84 to 4.60.
  - `--ok` #1f9d55 → #17804a, so the white "Done for today" chip went from 3.49 to 4.97.
  - `--bad` #d64545 → #c8323c.
  - `--gold` #f5b82e → #f6bd3a, so gold on green went from 4.43 to 4.61.
  - `--green2` is now light-dark(#136b59, #1b7f69).
  - `--muted` (light) #6f6157 → #6b5d52.
  - The dark surfaces were retuned.
- Art keeps the original rickshaw hexes. The UI uses the AA-safe tones.
- **Audit result.** Before the pass: 291 contrast failures across both modes, of which 202 were real (not disabled, not inside a picture), plus 13 kinds of under-44 px targets. After the pass: no real text failures, no small targets, and a visible focus ring on every element tabbed to. The remaining items are text inside illustrations (signboards, numbered props) and two inactive controls, all of which WCAG exempts. They are listed for the art owner in the report.
