# Dabbousi Optic — UX: structure, flows, component specs

Step 4 of the redesign. Visual rules are in `../DESIGN.md` (binding). This file decides **what is on each page, how
people move through it, and how each interactive component behaves**. Step 6 builds from it, step 7 builds the API it
lists (§6).

Sources: the ui-ux-pro-max knowledge base (forms, filters, navigation, drag alternatives, GSAP reveal, React code
splitting). Its "E-commerce Luxury" suggestion of glassmorphism was set aside because DESIGN.md forbids decorative
glass. Its database holds no booking-picker pattern, so the appointment calendar below is designed from general UX
rules (locale dates, 44px targets, feedback on submit), not from a database match.

## 1. Who and why

| Visitor | Comes for | Success |
|---|---|---|
| Needs new glasses (most) | Browse frames, then check price with lenses | Reserves a frame to try in store, or orders |
| Needs an exam | A time slot | Booked in under a minute |
| Sunglasses buyer | Style, brand, price | Orders (cash on delivery) or collects in store |
| Contact-lens wearer | Re-order or an adaptation visit | Orders a pack or books "Lentilles" |

Most traffic is on phones (Tunisia, social media links), so every flow is designed at 390px first.

## 2. Site map and routes

Every route lives under a language prefix: `/fr` (default), `/ar` (`dir="rtl"`), `/en`. Slugs stay in French in every
language so links can be shared.

| Route | Page | Main action |
|---|---|---|
| `/:lang` | Home | Réserver un examen |
| `/:lang/boutique` (`?categorie=vue|solaire|lentilles&forme=…`) | Shop (grid + filters) | Open a frame |
| `/:lang/monture/:slug` (`?couleur=…`) | Product | Configure lenses → add to cart |
| `/:lang/essayage/:slug?` | Virtual try-on | Back to product with the chosen colour |
| `/:lang/quiz` | Face-shape quiz | See matching frames (`/boutique?forme=…`) |
| `/:lang/rendez-vous` (`?service=…`) | Book an appointment | Confirm |
| `/:lang/panier` | Cart | Commander |
| `/:lang/commande` | Checkout | Confirm the order |
| `/:lang/commande/merci/:ref` | Order confirmation | WhatsApp / back to shop |
| `/:lang/a-propos`, `/:lang/contact`, `/:lang/faq` | Content | Book / WhatsApp |
| `/:lang/compte` | Account (JWT): orders, appointments, prescriptions | — |

Rules:
- Every route is loaded lazily (`React.lazy`), except Home. The try-on page loads MediaPipe only when the camera starts.
- Filters, sort, chosen colour and the quiz result live in the URL, so back, refresh and sharing keep the state.
- The cart and the booking draft live in a small store (Zustand) persisted in `localStorage`. The cart survives a
  reload; a booking draft expires after 30 minutes.
- Back always returns to where the person was. The shop restores its scroll position and filters.

## 3. Navigation

**Desktop (≥ 835px):** 64px sticky bar on blurred Paper.
`Logo · Lunettes de vue · Solaires · Lentilles · Examen de vue | FR/ع/EN · Cart (count) · [Réserver]`

**Phone (≤ 834px):** `Logo ……… Cart · Menu`. The menu is a full-screen sheet:
- Large serif links (Lunettes de vue, Solaires, Lentilles, Trouver ma forme, Examen de vue, La boutique, Contact).
- The language switch as three 48px buttons.
- At the bottom, pinned: [Réserver un examen] and a WhatsApp pill.
- It opens with focus on its first link, closes on Esc and on the ✕ button, and gives focus back to the Menu button.
  The page behind is `inert`.
- The menu button carries `aria-expanded` and `aria-controls`.

**Bottom action bar (phone only):** on the Product page it is the sticky price bar; on Home and content pages it shows
[Réserver] once the hero button has scrolled out of view. Never both. The page reserves its height so nothing sits
under it.

Body has `scroll-padding-top: 88px`, so the sticky bar never hides a focused field or an anchor target.

## 4. Flows

### 4.1 Browse → try on → lenses → order or reserve

```
Home ──► Shop (filters) ──► Product ──► [Essayer] ──► Try-on ──► back to Product (colour kept)
                                 │
                                 ├─► Lens configurator (4 steps, live total)
                                 │        └─► Add to cart ──► Cart ──► Checkout ──► Thank-you
                                 │                                          ├─ Delivery, cash on delivery
                                 │                                          └─ Collect & pay in store
                                 └─► [Réserver pour essayer en boutique] (frame only, no payment)
```

- **Two ways out of the product page, equal weight:**
  - « Ajouter au panier » for the frame with its lenses.
  - « Réserver en boutique » to hold the frame 48 h for a fitting, with no lenses and no payment. This is the
    low-commitment path many people take for prescription glasses.
- The configurator never blocks: a person can add the frame alone (« Monture seule ») and choose lenses later in
  store.
- Prescription: upload now, or « Je l'apporterai en boutique », which is an equal choice. An order with an uploaded
  prescription shows « L'opticienne vérifie votre ordonnance avant le montage » on the thank-you page.
- **Checkout is one page, guest by default, with three blocks:**
  - Contact: name, phone, e-mail optional.
  - Delivery or collection: city and address only for delivery.
  - Payment: cash on delivery, or pay in store.
  - An account is offered after the order, never before it.
- After submitting, the thank-you page shows the order reference, what happens next with times, and a WhatsApp link
  with the reference pre-filled.

### 4.2 Book an eye exam in under a minute

Target: **4 interactions + typing name and phone**, about 35–50 s on a phone.

```
Any "Réserver" button ──► /rendez-vous?service=examen
  1. Service       preselected from the button (chips: Examen de vue · Lentilles · Essayage · Ajustage)
  2. Day           date strip; the first open day is preselected; a "Prochain créneau : demain 10 h" shortcut
  3. Time          slot buttons for that day (free ones only; taken ones are not shown)
  4. You           name, phone (e-mail optional), "C'est ma première visite" checkbox
  5. Confirm       one button ──► confirmation screen
```

- One page, with the steps stacked rather than a wizard, so nothing is hidden behind « Suivant ». Choosing a day
  scrolls the time slots into view, and choosing a time moves the focus to the name field.
- Confirmation screen: « C'est noté » with service, day and time in words (Intl), duration, the address, and three
  actions: add to calendar (.ics), get directions, modify by WhatsApp. It is announced to screen readers
  (`role="status"`) and the focus moves to its heading.
- If the slot is taken between loading and submit, the error appears under the time field, the free times reload, and
  the focus moves there. Everything else the person typed stays. (This works already in step 1's fix.)

### 4.3 Face-shape quiz

Five questions, one per screen, each with large picture choices (illustrated face outlines, not photos of people):
1. The widest part of the face (forehead, cheekbones, jaw, about equal).
2. The face length compared with its width.
3. The jaw (rounded, angular, pointed).
4. Use (every day, screen work, sun, an occasion).
5. The look wanted (discreet, classic, bold).

The result shows the face shape in one sentence, three recommended frame shapes with a reason each, and
« Voir 18 montures » linking to `/boutique?forme=…&usage=…`. Progress shows as « 2 / 5 », back works between
questions, and answers sit in the URL so the result can be shared.

## 5. Component specs

Each spec lists: content, states, behaviour, accessibility. Visual tokens come from DESIGN.md.

### 5.1 Frame card

- **Content:** photo (4:3 on white, `frame-float`), brand (caption, slate), name (title), colour dots (max 5, then
  « +2 »), price « dès 390 DT » (price, gold-text), badges at most one (« Nouveau », « Essayage virtuel »).
- **Interaction:** the whole card links to the product with the shown colour. Two buttons sit inside the card:
  - « Aperçu » opens the quick view;
  - a try-on icon goes straight to the try-on page.

  On hover or focus, the photo zooms 1.03 and a light sweeps across the lenses once; the card does not lift. Hovering a colour dot swaps
  the photo, and clicking it does the same; on touch it does nothing but navigate.
- **States:** loading uses a skeleton with the same ratio (no layout shift); « Rupture » mutes the photo to 60% and
  replaces the price with « Sur commande ».
- **Accessibility:**
  - The card is an `<article>`, and its link is the name (stretched link). The two buttons have their own labels,
    for example « Aperçu de Carthage » and « Essayer Carthage ».
  - The colour dots are buttons with the colour's name (`aria-label` and a tooltip).

### 5.2 Lens configurator (product page)

Four stacked steps, each a group of option chips (`role="radiogroup"` or checkboxes):

| Step | Options (price comes from the API) | Rule |
|---|---|---|
| 1. Usage | Monture seule · Unifocaux · Progressifs · Lecture · Solaires correctrices | « Monture seule » hides steps 2–4 |
| 2. Épaisseur | Standard 1.5 · Aminci 1.6 · Extra-fin 1.67 | Recommended one marked « Conseillé si > ±4 » |
| 3. Traitements (several) | Antireflet · Filtre lumière bleue · Photochromique · Durci | Photochromique disabled for Solaires correctrices |
| 4. Ordonnance | Téléverser · Je l'apporterai · Saisir mes valeurs | Required for anything but Monture seule |

- Each chip shows its price delta (« + 60 DT », « Inclus »). The total in the **sticky price bar** updates at once.
  The number rolls in 200ms, and an `aria-live="polite"` region says « Total : 610 DT ».
- A summary line under the steps repeats the choices in words. « Modifier » on each step scrolls back to it.
- The configuration is kept in the URL hash, so a shared link shows the same lenses.
- **Validation:** if step 4 is missing, the button stays enabled. On press, the focus moves to step 4 and an error
  appears under it. The button is never disabled with no explanation.

### 5.3 Appointment calendar

- **Date strip:** the next 14 open days as cards (« mar. 22 déc. »), with horizontal scroll and snap, plus « Plus
  tard » to open a month view for days 15–90. Closed days are not shown in the strip; in the month view they are
  disabled, and focusing one says why (« Fermé : dimanche »). Arrow keys move between days and Enter selects one.
- **Slots:** grouped « Matin » and « Après-midi », with 48px chips in rows of 4 (3 on a phone). A taken slot is not
  shown, which keeps the list short; « Aucun créneau ce jour-là » appears with a link to the next open day.
- **Data:**
  - `GET /api/creneaux/?date=` (exists) and `GET /api/creneaux/prochains/?n=14`, which returns the 14 open days with
    their number of free slots (step 7);
  - a day with 0 free slots shows « Complet ».
- **Loading:** the slot area keeps its height and shows « Recherche des heures libres… ». A failure shows a retry
  button.
- **Accessibility:** the strip is a `radiogroup` of days and the slots are another. The selected values are announced,
  and the time zone is fixed to the shop's, with no conversion.

### 5.4 Prescription upload

- A dashed zone with « Glissez votre ordonnance ici » and a **« Choisir un fichier » button** inside it. The button
  matters: dragging must not be the only way (WCAG 2.2 « mouvements de glisser »). On phones, the button opens the
  camera or the gallery (`accept="image/*,application/pdf"`, `capture` not forced).
- Accepted: JPG, PNG, HEIC, PDF up to 10 MB. Checked before upload, with the reason in the error (« Fichier trop
  lourd (14 Mo). Maximum 10 Mo : prenez une photo plutôt qu'un scan. »).
- **States:**
  - idle;
  - dragging over: an Ink border on a Mist ground;
  - uploading: a progress bar with a percentage;
  - done: thumbnail or PDF icon, file name, and a « Retirer » button;
  - error: the message under the zone, and the zone stays usable.
- **Alternatives of equal weight:** « Je l'apporterai en boutique » and « Saisir mes valeurs » (sphere, cylinder,
  axis and addition for each eye; numeric selects, not free text).
- **Privacy line:** « Votre ordonnance n'est visible que par l'équipe de la boutique. » Uploads go to private
  storage; the API never returns a public URL (step 7).

### 5.5 Filters (shop)

- **Facets:** Catégorie, Genre, Forme (with icons), Matière, Couleur (swatches), Marque (searchable when more than
  8), Prix (two number fields plus preset chips: < 300, 300–600, > 600 DT). Sort options: Nouveautés, Prix
  croissant, Prix décroissant.
- **Desktop:** a 280px left column with each facet open, and counts next to each value (« Acétate (12) »).
- **Phone:** a « Filtrer (2) » button opens a bottom sheet (88vh, `overscroll-behavior: contain`, with a focus
  trap). Its footer has « Effacer » and « Voir 24 montures », and the live count updates as filters change.
- **Active filters:** removable chips above the grid that wrap rather than clip; « Tout effacer » sits at the end.
- **URL:** every filter is in the query string. Changing one updates the grid without reloading the page and keeps
  the scroll position.
- **Empty result:** « Aucune monture ne correspond » with the last filter named and a button to remove it.

### 5.6 Mobile navigation

As in §3. On top of that, **touch targets** are ≥ 44px with at least 8px between them. The sticky elements
(top bar, bottom bar) never cover content: the page adds padding equal to their height. Swipe is never the only way
to close a sheet; there is always a ✕ button and Esc.

### 5.7 Forms (all)

- The label sits above each field, never only a placeholder. The keyboard matches the field (`type="tel"`,
  `inputmode="numeric"` for millimetres, `type="email"`), and `autocomplete` is set.
- **Validation:**
  - on blur for format errors (e-mail, phone);
  - on submit for the rest;
  - an inline error under each field, linked with `aria-describedby`;
  - on a failed submit with more than one error, an error summary at the top of the form takes the focus and links
    to each field.
- **The submit button:**
  - stays enabled until the request starts, then shows « Envoi… » and is disabled while it runs;
  - success replaces the form with a confirmation;
  - on failure the typed values stay.
- Tunisian phone numbers: 8 digits, with an optional +216. The field shows `+216` as a fixed prefix.

## 6. What the frontend needs from the API (input to step 7)

| Need | Endpoint |
|---|---|
| Catalogue with facets and counts | `GET /api/produits/?categorie&genre&forme&matiere&couleur&marque&prix_min&prix_max&tri` → items + facet counts |
| Product | `GET /api/produits/:slug/` (images per colour, measurements, try-on PNG, stock) |
| Brands | `GET /api/marques/` |
| Lens options | `GET /api/options-verres/` (type, thickness, treatments, price, rules) |
| Slots | `GET /api/creneaux/?date=` · `GET /api/creneaux/prochains/?n=14` · `GET /api/services/` |
| Booking | `POST /api/rendez-vous/` (service, date, time, name, phone, optional e-mail) |
| Prescription | `POST /api/ordonnances/` (multipart; returns an id, never a URL) |
| Order | `POST /api/commandes/` (items + lens options + prescription id or « en boutique ») → reference |
| Reserve in store | `POST /api/reservations/` (frame, colour, name, phone) |
| Reviews, newsletter | `GET /api/avis/` · `POST /api/newsletter/` |
| Account | `POST /api/auth/token/` (JWT) · `GET /api/compte/` |

Prices are always computed again on the server from IDs. The client's total is only a display.

## 7. Content per page (order of sections)

- **Home:**
  - hero « through the lens » (docs/ART-DIRECTION.md) on « La clarté, sur mesure. » plus [Réserver un examen];
  - three collections (Vue, Solaires, Lentilles);
  - « Trouvez votre forme » (quiz teaser);
  - brands row (manual scroll);
  - services (examen, réparations, ajustages);
  - reviews (real ones only, from the API);
  - the Ink tile « Examen de vue en 30 minutes » with [Réserver];
  - address and hours;
  - footer.
- **Shop:** title and count, active chips, grid (24 per page, then « Voir plus » rather than infinite scroll, so the
  footer and back keep working).
- **Product:**
  - gallery: multi-angle images, with a 360° spin when the images exist;
  - name, brand, price;
  - colours;
  - measurements with a labelled diagram;
  - [Essayer] and [Réserver en boutique];
  - the configurator;
  - details (material, origin, warranty);
  - « Vous aimerez aussi ».
- **About:** the story, the team (real photos only, with consent), the equipment.
- **Contact:**
  - map: a static image linking to OpenStreetMap (no third-party script);
  - phone (tap to call), WhatsApp, hours with today marked;
  - a short form.
- **FAQ:** grouped (Verres, Livraison, Garantie, Remboursement / CNAM), as native `<details>`, with search. The CNAM
  answers stay general until the shop confirms its own rules.

## 8. Open questions for the shop (before step 6 ships)

1. Delivery: which cities, at what price, and in how many days?
2. Lens prices: the real price list for each option, which goes into the admin in step 7.
3. Does the shop work with the CNAM, and with which mutual insurers?
4. Brands sold: names and logos the shop is allowed to show.
5. Real photographs of the frames (front, 3/4, side, try-on PNG) and of the shop and team.
6. The exact address, phone number and WhatsApp number.
