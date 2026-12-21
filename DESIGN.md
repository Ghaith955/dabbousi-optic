---
version: 1.0
name: Dabbousi Optic
description: >
  "Clarity, crafted." A premium optical boutique in Tunis presented like a gallery: frames photographed close and
  large, floating on soft shadows over a soft-white ground, framed by a fine serif and almost invisible UI.
  Structure and restraint come from the Apple reference style (awesome-design-md/apple): photography first,
  one interactive colour, pill actions, one shadow reserved for the product, generous air. The voice, palette
  and type come from founder/brand.md. Ink blue carries every action; gold is only a glint.
reference_style: apple
languages: [fr, ar, en]   # ar is right-to-left

colors:
  paper: "#F7F6F3"          # page ground
  white: "#FFFFFF"          # product stage, cards on Paper
  mist: "#E9E7E1"           # surfaces: fields, panels, footer
  hairline: "#DCD9D1"       # 1px borders on cards and chips
  ink: "#14213D"            # text, headings, every action, the dark tile
  ink-2: "#1B2A4A"          # dark tile directly after another dark tile
  slate: "#5B6478"          # secondary text on Paper/Mist (5.5 / 4.8)
  gold: "#C9A227"           # decoration on Paper; accent text on Ink (6.6)
  gold-text: "#7A5C08"      # gold for text and small icons on Paper (5.8)
  on-ink: "#F7F6F3"         # text on Ink (14.8)
  on-ink-muted: "#B9C0CF"   # secondary text on Ink (8.8)
  success: "#2F6B4F"        # confirmation text and icons on Paper (5.8)
  danger: "#A1301F"         # field errors on Paper (6.6)
  whatsapp: "#1F7A4D"       # WhatsApp button fill, white text (5.3)

typography:
  # Latin = Instrument Serif / Instrument Sans. Arabic = Amiri / IBM Plex Sans Arabic (see rtl overrides).
  hero-display: { font: display, size: "clamp(44px, 7vw, 88px)", weight: 400, line: 1.02, tracking: "-0.02em" }
  display-lg:   { font: display, size: "clamp(34px, 4.5vw, 56px)", weight: 400, line: 1.05, tracking: "-0.015em" }
  display-md:   { font: display, size: "clamp(28px, 3vw, 40px)", weight: 400, line: 1.1, tracking: "-0.01em" }
  lead:         { font: text, size: "clamp(19px, 1.6vw, 22px)", weight: 400, line: 1.45 }
  title:        { font: text, size: 19px, weight: 600, line: 1.3 }        # card titles, frame names
  body:         { font: text, size: 17px, weight: 400, line: 1.55 }
  body-strong:  { font: text, size: 17px, weight: 600, line: 1.55 }
  caption:      { font: text, size: 14px, weight: 400, line: 1.45 }
  label:        { font: text, size: 14px, weight: 600, line: 1.3 }        # field labels, chip labels
  price:        { font: text, size: 17px, weight: 600, line: 1.3, numeric: tabular }
  measure:      { font: text, size: 14px, weight: 400, line: 1.3, numeric: tabular }  # 52 □ 18 – 145
  fine-print:   { font: text, size: 13px, weight: 400, line: 1.45 }      # nothing smaller than 13px
  fonts:
    display: "'Instrument Serif', 'Amiri', Georgia, serif"
    text: "'Instrument Sans', 'IBM Plex Sans Arabic', system-ui, sans-serif"
  rtl:   # html[dir=rtl]
    display: "'Amiri', 'Instrument Serif', serif"
    text: "'IBM Plex Sans Arabic', 'Instrument Sans', system-ui, sans-serif"
    body-size: 18px
    body-line: 1.75
    display-tracking: 0          # never letter-space Arabic

spacing:   # 8px base
  2xs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  section: "clamp(72px, 10vw, 128px)"   # vertical padding of a full section

layout:
  max: 1280px         # grids and product pages
  text: 720px         # reading columns (About, FAQ)
  gutter: "clamp(20px, 4vw, 48px)"
  grid: 12 columns, 24px gap
  breakpoints: { phone: 640px, tablet: 834px, desktop: 1068px, wide: 1440px }

rounded:
  none: 0px      # full-bleed tiles and hero photography
  sm: 8px        # small utility buttons, thumbnails
  md: 12px       # fields, upload zone
  lg: 20px       # frame cards, panels, dialogs
  pill: 9999px   # every action: buttons, chips, slot buttons, search

elevation:
  flat: none
  hairline: "inset 0 0 0 1px {colors.hairline}"
  frame-float: "0 30px 40px -28px rgba(20, 33, 61, 0.38)"   # THE shadow: only under a frame photo
  sticky-blur: "background: rgb(247 246 243 / 0.82); backdrop-filter: saturate(160%) blur(18px)"

motion:
  ease-out: "cubic-bezier(0.22, 0.8, 0.24, 1)"   # default for entrances
  ease-in-out: "cubic-bezier(0.65, 0, 0.35, 1)"  # shared-element and drawer moves
  duration: { instant: 120ms, quick: 200ms, base: 320ms, slow: 600ms, focus: 1100ms }
  press-scale: 0.97
  photo-zoom: 1.03
  through-the-lens: { headline-from: "blur(14px)", lens-copy: sharp, frame-settle: "translateY(-12px) → 0, ease-out, 700ms", all-sharp-at: 1100ms, total: 1600ms, once: true }
  light-sweep: { duration: 700ms, band: "linear-gradient(115deg, transparent 40%, rgb(255 255 255 / 0.55) 50%, rgb(201 162 39 / 0.18) 54%, transparent 62%)", trigger: "hover or focus, once" }
  measure-draw: { lines: "stroke-dashoffset 100% → 0", duration: slow, trigger: "product photo enters view, once" }
  smooth-scroll: { library: lenis, lerp: 0.1, disabled-when: "prefers-reduced-motion or pointer: coarse" }

components:
  nav:                { bg: sticky-blur, height: 64px, text: ink, typography: caption, actions: [lang-switch, cart, button-primary] }
  button-primary:     { bg: ink, text: on-ink, rounded: pill, padding: "14px 26px", typography: body-strong, min-height: 48px }
  button-secondary:   { bg: transparent, text: ink, border: "1px solid ink", rounded: pill, padding: "13px 25px" }
  button-gold:        { bg: gold, text: ink, rounded: pill, use: "on the Ink tile only, once per tile" }
  button-icon:        { bg: "rgb(255 255 255 / 0.72)", size: 44px, rounded: pill, icon: ink }
  button-whatsapp:    { bg: whatsapp, text: white, rounded: pill, icon: whatsapp }
  text-link:          { text: ink, underline: "1px, offset 4px, draws on hover" }
  text-link-on-ink:   { text: gold }
  frame-card:         { tile: "white, rounded none, flush in a display-case grid with 1px Paper gaps", image: "4:3, frame-float shadow under the frame", text: "on Paper under the tile: brand, name, colour-dots, price, measure line", hover: [photo-zoom, light-sweep], no-box: true, no-lift: true }
  option-chip:        { bg: white, border: hairline, rounded: pill, padding: "12px 18px", content: [label, price-delta] }
  option-chip-selected: { border: "2px solid ink", marker: "gold check dot" }
  colour-swatch:      { size: 28px, rounded: pill, ring: "2px paper + 2px ink when selected", label: "visible name under the row" }
  slot-button:        { use: option-chip, size: "min 48px tall", states: [free, selected], taken: "not shown" }
  date-strip:         { next 14 open days, horizontal scroll-snap, day name + number, full days marked « Complet » }
  field:              { bg: white, border: hairline, rounded: md, height: 52px, label: "above, label style", error: "danger text under field, 2px danger border" }
  upload-zone:        { bg: white, border: "1.5px dashed slate", rounded: md, padding: 32px, states: [idle, dragging: "ink border, mist bg", uploaded: "file name + remove"] }
  sticky-price-bar:   { bg: sticky-blur, height: 72px, left: "running total (price)", right: button-primary }
  filter-chip:        { use: option-chip, count-badge: "ink circle, on-ink number" }
  filter-drawer:      { phone: "bottom sheet, 88vh, overscroll contain", desktop: "left column 280px" }
  quick-view:         { dialog, rounded: lg, max-width: 960px, two columns: [gallery, summary] }
  review-card:        { bg: white, rounded: lg, padding: 32px, quote: "display-md", name: caption }
  ink-tile:           { bg: ink, text: on-ink, accent: gold, padding: section, rounded: none }
  footer:             { bg: mist, text: slate, headings: label, links: "body, line 2.2" }
---

# Dabbousi Optic: design system

This file is the single source for how the site looks and moves. Tokens above are binding; prose below explains them.
Brand reasons (voice, promise, why these colours) live in `founder/brand.md`.

## 1. Principles

1. **The frame is the hero.** Each screen shows one frame large and sharp, on white or Paper, floating on its soft
   shadow. UI chrome recedes: hairlines, no boxes around headlines, no decorative gradients.
2. **One action colour.** Ink carries every button, link and selected state. Gold never marks something clickable on
   a light ground (2.2:1). It is the glint: a focus halo on Ink, a check dot, a light sweep, a thin rule.
3. **Air is the luxury.** A section gets at least 72px above and below. A frame photo has 40px of space before any text.
   One idea per screen.
4. **Focus is the motif.** Motion borrows from an optician's lens: things arrive blurred and settle sharp, and light
   passes over glass on hover. Nothing bounces, spins or loops.
5. **Three languages, one layout.** Built with logical CSS properties (`margin-inline-start`, `inset-inline-end`), so
   Arabic mirrors without a second stylesheet.

## 2. Colour in use

| Surface | Text | Secondary | Action | Accent |
|---|---|---|---|---|
| Paper `#F7F6F3` | Ink | Slate | Ink pill / Ink underline | gold-text `#7A5C08` for prices and small marks |
| White `#FFFFFF` (product stage, cards) | Ink | Slate | Ink | gold dot |
| Mist `#E9E7E1` (fields, footer) | Ink | Slate | Ink | none |
| Ink `#14213D` (one dark tile per page, max two) | on-ink | on-ink-muted | Gold pill with Ink text, or Paper pill | Gold text |

Section rhythm (from the reference style): light tiles stacked, broken by **one Ink tile** (the eye-exam call to
action), colour change as the divider, no borders between sections. Proportion stays about 80 / 15 / 5
(light / Ink / Gold).

Status colours appear only as text and icons, never as filled banners: `success` for a confirmed booking,
`danger` for a field error, each with an icon and words, never colour alone.

## 3. Type

- Headlines: Instrument Serif 400 (Amiri in Arabic), tight tracking at display sizes, `text-wrap: balance`.
  No accent word: no single word in italic, bold or another colour (docs/ART-DIRECTION.md). Emphasis comes from
  size and from the hero focus effect. Left-aligned, sentence case, never italic.
- Text: Instrument Sans (IBM Plex Sans Arabic in Arabic), 17px body, 18px in Arabic with a 1.75 line.
- Prices and measurements are tabular: `font-variant-numeric: tabular-nums`. Format with `Intl.NumberFormat`
  (`fr-TN`, `ar-TN`, `en`) in TND with 3 decimals hidden when they are zero (`390 DT`, `89,500 DT`).
- Frame measurements read as the industry line: **52 □ 18 – 145** (lens width, bridge, temple, in mm) with a labelled
  diagram on the product page.
- Never under 13px; never letter-space Arabic; never bold the serif.

## 4. Layout

- Max width 1280px, reading columns 720px, 12-column grid with a 24px gap.
- Full-bleed only for the hero photograph and the Ink tile; everything else sits on the container lines.
- Product grids: 4 columns at ≥1068px, 3 at ≥834px, 2 from 420px, 1 below.
- Mobile first: every flow works with one thumb at 390px; the main action sits in reach (sticky bar at the bottom).

## 5. Elevation

There is **one shadow**: `frame-float`, a soft ellipse under a frame photograph, so frames look like they hover
a few centimetres above the surface. Cards, buttons, text and dialogs get no shadow; they separate by a hairline or a
surface change. Sticky bars use the blurred Paper (`sticky-blur`). Dialogs sit on a 40% Ink scrim.

## 6. Components (behaviour notes)

- **Buttons.** Ink pill for the main action, outlined pill for the second, never more than two in a row. Press scales
  to 0.97; hover deepens to a 4% lighter Ink. Labels are plain words, no arrow. Minimum 48px tall, 44px for icon buttons.
- **Frame card.** A white photo tile in a display-case grid (no box, no radius, 1px Paper gaps), the frame on its
  `frame-float` shadow. Text sits on Paper below: brand (caption, slate), name (title), colour dots, price
  (price, gold-text), measure line (measure, slate). The name is the link, stretched over the tile; quick view and
  try-on are their own buttons. Hover or focus: photo zooms 1.03 and the light sweep crosses the lenses once (700ms).
  The card never lifts.
- **Configurator.** Steps stacked down the page: lens type → thickness → treatments → prescription. Each step is a row
  of option chips with the price delta ("+ 60 DT"). The running total updates in the sticky price bar; the number
  rolls (200ms) rather than jumping. Selected chip: 2px Ink border + gold check dot.
- **Appointment.** Service chips → date strip (next 14 open days; closed days disabled with a reason on focus) →
  slot buttons (taken slots are not shown) → name and phone → confirmation screen with the summary and
  "add to calendar". Goal: under a minute, three taps after the service.
- **Prescription upload.** Dashed zone with a « Choisir un fichier » button, accepts JPG, PNG, HEIC and PDF up to 10 MB, shows the file name and a remove button,
  and offers "Je l'apporterai en boutique" as an equal choice. A single line says who can see the file.
- **Fields.** Label above, 52px tall, white on the page. An error shows under the field in `danger` with an icon; on
  submit, the focus moves to the first one. The phone field accepts Tunisian formats with an inputmode of `tel`.
- **Filters.** A desktop left column of 280px, a bottom sheet on phones with "Voir 24 montures" as its button. Active
  filters show as removable chips above the grid, and the URL keeps them (`?shape=round&material=acetate`).
- **Navigation.** A 64px blurred bar: logo, Lunettes de vue, Solaires, Lentilles, Examen de vue, then the language
  switch, the cart and « Réserver ». At ≤834px: logo, cart and menu. The menu opens a full-screen sheet with large
  serif links and the booking button pinned at the bottom.
- **WhatsApp.** A green pill on the Contact page and in the footer, never a floating bubble over content.

## 7. Motion

There is one orchestrated moment (the hero) and responses to what people do; sections do not animate in.
Libraries: GSAP for the hero timeline (ScrollTrigger only for the product measure lines), Lenis for smooth scrolling on fine pointers. All durations and easings
come from the `motion` tokens.

| Moment | What moves | Rule |
|---|---|---|
| **Through the lens** (home hero) | The headline is blurred; a frame settles over it and the words inside its lenses are sharp; at 1.1s the whole line comes into focus. | Once per visit, 1.6s total. The only blur on the site. The sharp copy is `aria-hidden`. |
| Measure lines | On the product photo, the dimension lines draw in once when it comes into view. | 600ms. Product page only. |
| Frame hover / focus | Photo zoom 1.03 and a light sweep over the lenses. | 700ms, once per hover. No lift. |
| Colour swatch | The product photo crossfades to that colour in 200ms. | No sliding carousels. |
| Configurator total | The number rolls to the new total. | 200ms. |
| Try-on | Frame snaps to the face with a 120ms ease, then tracks without easing. | No decorative motion while the camera is live. |
| Page change | 200ms fade, and the scroll resets to the top. | No page wipes. |

**Reduced motion** (`prefers-reduced-motion: reduce`): no blur, no smooth scroll, no sweep, no parallax. Elements
appear in place at full opacity; colour and focus changes stay. Nothing is hidden waiting for an animation, so content
is visible even if the JavaScript fails.

Animate only `transform`, `opacity` and `filter`, and never `transition: all`. The blur reveal runs on a single
image layer, never on text.

## 8. Imagery

- Frames: shot on white or Paper, 3/4 front view plus front, side and on-face. Transparent PNG for try-on (front view,
  1200px wide, pupils on a fixed line). Same light and grade across the catalogue.
- The shop: daylight, people's hands at work, the equipment (refractor, lensmeter), the shopfront. No stock
  "smiling doctor with eye chart".
- Hero: one frame, very close, edge of the lens catching light.
- Every image has `width`/`height`, `srcset`, `loading="lazy"` below the fold and `fetchpriority="high"` for the hero.

## 9. Accessibility

- Contrast: every text pair in §2 passes WCAG AA. The worst pair, slate on mist, is 4.8:1.
- Focus: a 2px Ink outline with 3px offset on light grounds, a 2px Gold outline on Ink (6.6:1). It is never
  removed, and the sticky header never covers it (`scroll-padding-top: 88px`).
- Targets: 44px minimum, 48px for slot and option chips.
- Language: `lang` and `dir` on `<html>` per locale; mirrored icons (arrows, chevrons) flip in RTL; numerals stay
  Western Arabic (0-9) in all three languages, as is usual in Tunisia.
- The try-on camera only starts after a clear button press and says that nothing is recorded; a photo upload is
  always offered instead.

## 10. Don't

- No gold text or gold buttons on Paper. No second action colour.
- No shadows on cards, buttons or text. Only `frame-float` under frame photos.
- No gradients or glassmorphism as decoration (the blurred sticky bar is the one functional exception).
- No carousels that move on their own. The brand row scrolls only when the user scrolls it.
- No medical-template clichés: eye charts as decoration, blue-cross icons, stock doctors.
- No fade-in on every element, no scroll-jacking, no motion longer than 1.1s.
