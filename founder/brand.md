# Dabbousi Optic — brand

Optician in Tunis: prescription glasses, sunglasses, contact lenses, eye exams.
Name and logo are kept. This file sets the voice, the promise and the look; `DESIGN.md` (step 3) turns it into tokens.

Direction: **Clarity, crafted.** Calm, precise, premium but welcoming. A boutique, not a clinic.

## 1. Promise

> **FR** Une vue mesurée avec précision, une monture choisie avec vous, réglée avant que vous repartiez.
> **EN** Your eyes measured with care, a frame chosen with you, fitted before you leave.
> **AR** فحص دقيق لنظرك، وإطار نختاره معك، ونضبطه على وجهك قبل أن تغادر.

What the customer can count on every time: a precise measurement, unhurried advice, glasses adjusted to their face on the spot.

## 2. Tagline

| | FR | EN | AR |
|---|---|---|---|
| **1 (chosen)** | La clarté, sur mesure. | Clarity, crafted. | الوضوح، بإتقان. |
| 2 | Voir juste. | See it right. | رؤية دقيقة. |
| 3 | À votre mesure. | Made to your measure. | على مقاسك. |

Option 1 keeps the starting direction and works in all three languages without a pun to lose in translation.
The Arabic lines are a first draft: have a native speaker in Tunis read them before print.

## 3. Voice

| Adjective | Do | Don't |
|---|---|---|
| **Precise** | Give the fact: "Examen de vue en 30 minutes", "verres prêts sous 5 jours". | Vague superlatives: "le meilleur service", "une qualité exceptionnelle". |
| **Calm** | Short sentences, one idea each, plenty of space around them. | Urgency and noise: "PROMO !!!", countdowns, exclamation marks. |
| **Warm** | Speak to one person with *vous*, say what happens next. | Clinical or cold: "Le patient doit se présenter muni de son ordonnance." |

**Before:** « Examen de vue sur rendez-vous, du lundi au samedi, de 9 h à 19 h. »
**After:** « Votre examen de vue en 30 minutes, du lundi au samedi. Vous repartez avec une monture réglée sur votre visage. »

Words we use: mesurer, régler, choisir ensemble, clarté, lumière, sur mesure.
Words we avoid: patient (say *client·e*), défaut visuel, discount, low-cost, « révolutionnaire ».

## 4. Colour

| Token | Hex | Job |
|---|---|---|
| Paper | `#F7F6F3` | Page ground: soft white, lots of air. |
| Ink | `#14213D` | Text, headings, the dark band, primary buttons. |
| Gold | `#C9A227` | Accent on Ink only: focus ring, a thin rule, the hover glint on a lens, a badge. |
| Gold text | `#7A5C08` | The gold for text and links on Paper (the bright gold fails there). |
| Mist | `#E9E7E1` | Surfaces: cards, form fields, the visit panel. |
| Slate | `#5B6478` | Secondary text. |

Contrast (WCAG 2.1, AA needs 4.5:1 for body text, 3:1 for large text and UI):

| Text on ground | Ratio | Use |
|---|---|---|
| Ink on Paper | 14.8 | All text ✓ |
| Slate on Paper | 5.5 | Secondary text ✓ |
| Gold text on Paper | 5.8 | Links, prices, small accents ✓ |
| Gold `#C9A227` on Paper | 2.2 | **Never text, never a button.** Decoration only. |
| Gold on Ink / Ink on Gold | 6.6 | Accent text on the dark band, a gold button with Ink text ✓ |
| Paper on Ink | 14.8 | Text on the dark band ✓ |
| Ink on Mist | 12.9 | Text in cards and fields ✓ |
| Slate on Mist | 4.8 | Secondary text in cards ✓ |

Proportion: about 80 % Paper and Mist, 15 % Ink, under 5 % Gold. Gold is the glint, not the paint.

## 5. Type

All free under the SIL Open Font License, served by Google Fonts.

| Role | Latin (FR, EN) | Arabic (AR) |
|---|---|---|
| Display (headlines) | **Instrument Serif**: high contrast, narrow, editorial. Kept from the current site. | **Amiri**: a classical naskh with real contrast, the closest Arabic match to a fine serif. |
| Text (body, UI, prices) | **Instrument Sans**: clean, slightly condensed, has a tabular figure set. Kept from the current site. | **IBM Plex Sans Arabic**: clear at small sizes, several weights. |

Rules:
- Headlines in the display face at weight 400, never bold. Body text 16 to 18 px.
- Italic serif is allowed for **one** word in a headline (« La clarté, *sur mesure* »). Arabic has no italics: there, the accent word takes Gold text colour.
- Prices and measurements (lens 52 □ 18 – 145) in tabular figures.
- In Arabic, bump the text size by about 2 px and the line height to 1.7. Amiri sits smaller on its line than Instrument Serif.

## 6. Logo (kept)

Keep the current wordmark « Dabbousi Optic » in Instrument Serif and the two-lens favicon. Brief for a refinement, if the shop wants one later:
- It must say: precise, an optician, a family name (not a chain).
- Where it must work: the shopfront sign at 3 m, a glasses case stamp in one colour (Ink or Gold foil), a 32 px browser icon, a WhatsApp avatar.
- The mark: two circles joined by a short bridge, drawn with the same stroke as the serif's hairline. It is legible at 16 px as two dots.
- Avoid: an eye, an eye chart, a lens flare, a stethoscope cross. All of these read as a clinic or a chain.
- The Arabic wordmark « دبوسي أوبتيك » goes in Amiri, set beside the Latin one, never squeezed under it.

## 7. The first five touchpoints

1. **Homepage hero.** A large close-up of one frame on Paper, in sharp focus. The headline « La clarté, *sur mesure*. » and one button, « Réserver un examen de vue ». The hours sit under it.
2. **The case and the cloth.** An Ink case with the wordmark in Gold foil, and a Mist cloth printed « Réglées pour vous, le JJ/MM ». The fitting date is written by hand.
3. **Booking confirmation** (screen, e-mail, WhatsApp): « C'est noté : examen de vue mardi 22 décembre à 11 h. Prévoyez 30 minutes et vos lunettes actuelles. Pour déplacer l'heure, répondez à ce message. »
4. **First Instagram post.** One frame, one hand adjusting a temple, daylight. Caption: « Chaque monture est réglée sur votre visage avant que vous repartiez. Examen de vue en 30 minutes, sur rendez-vous. »
5. **Reply to the first complaint:** « Merci de nous l'avoir dit. Passez quand vous voulez cette semaine : nous réglons la monture devant vous, sans frais. Si le problème vient des verres, nous les refaisons. » Thank them, offer a fix with a date, then do it.

## 8. Checks for the shop

- **Name protection:** the name is kept, so no naming search was run. If « Dabbousi Optic » is not registered yet, check it with INNORPI (Tunisia's industrial property office) in the classes for optical goods (9) and optician services (44). A trademark lawyer confirms it; this is not legal advice.
- **Domain and handles:** not checked here. See whether `dabbousi-optic.tn` / `.com` and @dabbousioptic are free before printing them.
