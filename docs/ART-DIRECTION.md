# Dabbousi Optic — art direction

Step 5. DESIGN.md holds the tokens; this file says **what the site looks and feels like**, and where its one bold idea
lives. Prototype of the two signature effects: `docs/art-direction/prototype.html` (open it in a browser).

## Subject

An independent optician in Tunis that sells frames as objects worth looking at, and measures eyes with care. Its
audience: adults choosing glasses they will wear every day for two years, mostly on a phone. The site's main job is to
make a frame look desirable and an appointment feel easy.

The world it draws from is the optician's own material: lenses, focus, measurement lines (52 □ 18 – 145), acetate
grain, the light caught on a lens edge, a mirror. It does not draw from the clinic world (eye charts, crosses,
white coats).

## The one bold idea: "through the lens"

The home hero sets the headline very large across the screen, **out of focus**. A frame, drawn as a fine outline at
first and later the shop's own frame photo on a transparent background, settles over the words, and **inside its two
lenses the text is sharp**. A beat later the whole line comes into focus, and the frame stays where it is, resting on
the type.

It says what an optician does without a word of explanation, and no other site in this trade opens like it. Everything
else on the site stays quiet so this moment carries.

- It happens once per visit, about 1.6 s in total. With reduced motion, everything is sharp at once and the frame sits
  in place.
- The headline is a real `<h1>` read once by screen readers. The sharp copy inside the lenses is a decorative
  duplicate, `aria-hidden`.
- The lens geometry is set in em, so on every width the frame sits on « clarté » and scales with the type. On
  phones the headline is set at 16vw so it still fills the screen.
- After the reveal nothing follows the pointer. One orchestrated moment, then calm.

## Second signature: light on glass

On frame photos, the response to a person's hover or focus is a single soft band of light that crosses the lenses
diagonally (700 ms), the way light slides over a lens when you turn glasses in your hand. It plays once per hover,
never on a loop or on scroll. It is the only hover effect on frame photos besides a 1.03 zoom; cards do not lift.

## Third device (structure, not decoration): measurement lines

The industry measurement line **52 □ 18 – 145** is real information, so it becomes the site's graphic language:
- On the product page, the front photo of the frame carries hairline dimension lines with arrowheads for lens width,
  bridge and temple length, labelled in tabular figures. They are drawn in Ink at 1px and fade in when the photo is
  in view.
- In the shop grid, each frame shows its measurement line under the price, in slate. It helps people who already know
  their size, and looks like a boutique tag.
- Nowhere else: no decorative rules, no numbered 01/02/03 markers. The configurator steps are a real sequence, so they
  are the one place numbers appear.

## Plan

### Colour (from DESIGN.md, unchanged)

| Name | Hex | Role here |
|---|---|---|
| Paper | `#F7F6F3` | The page, cool soft white like an optician's display table, not cream. |
| White | `#FFFFFF` | The product stage: frame photos sit on pure white tiles cut into Paper. |
| Ink | `#14213D` | Type, every action, the one dark tile. |
| Mist | `#E9E7E1` | Fields, footer. |
| Gold | `#C9A227` | The glint: the light band's warm edge, the selected dot. Never text on Paper. |

### Type

- **Instrument Serif** for the large type moments only: the hero, section titles, review quotes. Set big and tight
  (−0.02em), left-aligned, in sentence case, never italic, never bold.
- **Instrument Sans** for everything else, at 17px with a 1.55 line height, and measures in tabular figures.
- Arabic: Amiri and IBM Plex Sans Arabic, mirrored layout. In Arabic the hero effect works the same, since the blur
  does not depend on letterforms.

### Layout concept

Editorial and asymmetric. Text is left-aligned (right-aligned in Arabic), photos are large and break the column, and
air is used as a material.

```
HOME (desktop)
┌───────────────────────────────────────────────────────────────┐
│ logo        Vue  Solaires  Lentilles  Examen     FR ع EN  ◻ [Réserver] │
│                                                               │
│   La clarté,  ◯━◯   sur mesure.         ← headline 160px, blurred,       │
│               (frame over the words: sharp inside lenses)     │
│                                                               │
│   Examen de vue en 30 minutes, du lundi au samedi.  [Réserver un examen] │
├───────────────────────────────────────────────────────────────┤
│  ┌────────────── 7 cols ─────────────┐  ┌──── 5 cols ────┐     │
│  │  Lunettes de vue (big photo)       │  │ Solaires        │     │
│  │                                    │  ├─────────────────┤     │
│  └────────────────────────────────────┘  │ Lentilles       │     │
│                                          └─────────────────┘     │
│  Trouver ma forme ──► quiz (one line + 4 face outlines)          │
│  …brands (manual scroll) · services · reviews                    │
│ ███████████ INK TILE: "Votre examen de vue en 30 minutes" [Réserver] ███ │
│  address + hours · footer (Mist)                                 │
└───────────────────────────────────────────────────────────────┘

PRODUCT (desktop)
┌──────────── 7 cols: gallery on white ─────────┐ ┌── 5 cols, sticky ──┐
│      ◯━━◯   with dimension lines              │ │ Brand / Name        │
│  ├── 52 ──┤├18┤                                │ │ 390 DT              │
│                                                │ │ ● ● ● colours       │
│  thumbnails: front · 3/4 · side · on face      │ │ [Essayer] [Réserver]│
└────────────────────────────────────────────────┘ │ Configurator 1–4   │
                                                   └────────────────────┘
```

Shop grid: photos on white tiles flush to each other with 1px Paper gaps, like a display case, with the text under
each photo on Paper. **No card boxes, no shadows on tiles**. The frame inside the photo carries the `frame-float`
shadow, not the card.

### Principles

1. The frame is the only ornament. If a section has no frame or person in it, it is type on Paper and nothing else.
2. One blur, one light, one line: the hero focus, the light on glass, the measurement lines. No other effects.
3. Large or nothing: a frame photo is at least half the viewport width on desktop, or it is a thumbnail. Nothing
   mid-size and timid.
4. Write like the shop talks: short sentences that state facts and say what happens next.

## Review against the generic defaults (what I changed and why)

| Default I caught in my first plan | Changed to | Why |
|---|---|---|
| A headline with one italic word (« La clarté, *sur mesure* »), which DESIGN.md had allowed | **No accent word.** The headline is the plain line, and the focus effect is its emphasis. DESIGN.md is updated. | A single italic word is the commonest tell of a generated page, and the focus effect already does the job. |
| An arrow added to every button (« Réserver → »), from the old kit | No arrows in labels. Buttons are an Ink pill with plain words. | « → » after links is template chrome. |
| Product cards as identical rounded white boxes that lift on hover | A grid of photos on white like a display case, with no boxes and no lift; light on glass is the hover. | The SaaS-card kit reads as any shop. A display case is this subject. |
| A small all-caps eyebrow above each section title (« NOS SERVICES ») | None. A section starts with its title. | Template chrome; it says nothing the title doesn't. |
| Fade-and-rise on every section | Only the hero moment, plus the dimension lines drawing on the product photo. Sections are simply there. | Scattered entrance effects dilute the one moment and read as generated. DESIGN.md §7 is updated. |
| Cream ground with a serif and a warm accent (the previous site) | Cool soft white `#F7F6F3`, Ink blue, and gold used only as light. | The cream, serif and clay combination is the commonest generated look; the brief asks for clarity, which is cool. |
| Meta strings with middle dots (« Acétate · Écaille · 52 mm ») | Labelled values in a definition list, and the measurement line in its own industry format. | Middle-dot strings are template chrome; the measurement line is real notation. |

## Imagery direction (for the shoot)

- **Frames:** on seamless white, daylight from the left, a soft shadow under the frame. Front, 3/4 and side views, plus
  a front view on a transparent background for try-on. The camera sits level with the lenses, and the lenses stay
  clean, without reflections of the studio.
- **Close-ups:** the hinge, the acetate grain, the edge of the lens catching light. These fill the large tiles.
- **People:** real customers or staff who agreed to it, in daylight in the shop. Hands adjusting a temple, a face
  looking into the mirror. No stock models and no white coats.
- **The shop:** the display wall, the refractor, the lensmeter, and the shopfront from across the street.
- Until the shoot happens, the stand-in photos are listed in `frontend/public/credits.html`.
