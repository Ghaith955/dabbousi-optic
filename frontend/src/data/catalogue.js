// Local catalogue, used until the API of step 7 answers (same field names as GET /api/produits/).
// Every name, price and line below is EXAMPLE DATA, to be replaced in the Django admin.
// Colours: `monture` is the frame colour, `verre` the lens tint drawn over the lens.

export const COULEURS = {
  ecaille:   { monture: '#5A3A22', motif: 'ecaille', verre: 'rgb(190 205 225 / .28)' },
  noir:      { monture: '#1B1B1F', verre: 'rgb(190 205 225 / .28)' },
  cristal:   { monture: 'rgb(170 185 200 / .55)', verre: 'rgb(190 205 225 / .22)' },
  miel:      { monture: '#B4782E', motif: 'ecaille', verre: 'rgb(190 205 225 / .28)' },
  or:        { monture: '#B08D2E', verre: 'rgb(190 205 225 / .25)' },
  argent:    { monture: '#8C939E', verre: 'rgb(190 205 225 / .25)' },
  nuit:      { monture: '#2A1D15', verre: 'rgb(190 205 225 / .28)' },
  olive:     { monture: '#4F5A36', verre: 'rgb(190 205 225 / .28)' },
  rose:      { monture: '#C99A92', verre: 'rgb(190 205 225 / .28)' },
  // sun versions: same frame colours, dark lenses
  'ecaille-sol': { monture: '#5A3A22', motif: 'ecaille', verre: 'rgb(52 42 30 / .82)' },
  'noir-sol':    { monture: '#1B1B1F', verre: 'rgb(30 34 40 / .86)' },
  'or-sol':      { monture: '#B08D2E', verre: 'rgb(60 78 60 / .80)' },
  'miel-sol':    { monture: '#B4782E', motif: 'ecaille', verre: 'rgb(110 70 30 / .72)' },
}

export const MARQUES = [
  { slug: 'atelier-dabbousi', nom: 'Atelier Dabbousi' },
  { slug: 'medina', nom: 'Médina' },
  { slug: 'sidi-bou', nom: 'Sidi Bou' },
  { slug: 'kerkennah-sun', nom: 'Kerkennah Sun' },
]

const m = (verre, pont, branche) => ({ verre, pont, branche })

export const PRODUITS = [
  { slug: 'carthage', nom: 'Carthage', marque: 'Atelier Dabbousi', categorie: 'vue', genre: 'mixte', forme: 'rectangle', matiere: 'acetate', coloris: ['ecaille', 'noir', 'cristal'], prix: 390, mesures: m(52, 18, 145), nouveau: true },
  { slug: 'sidi-bou-said', nom: 'Sidi Bou Saïd', marque: 'Sidi Bou', categorie: 'vue', genre: 'mixte', forme: 'rond', matiere: 'titane', coloris: ['or', 'argent', 'nuit'], prix: 520, mesures: m(49, 21, 140) },
  { slug: 'la-marsa', nom: 'La Marsa', marque: 'Médina', categorie: 'vue', genre: 'femme', forme: 'papillon', matiere: 'acetate', coloris: ['ecaille', 'rose', 'noir'], prix: 420, mesures: m(53, 17, 140), nouveau: true },
  { slug: 'kasbah', nom: 'Kasbah', marque: 'Médina', categorie: 'vue', genre: 'homme', forme: 'carre', matiere: 'acetate', coloris: ['noir', 'olive', 'ecaille'], prix: 360, mesures: m(54, 19, 145) },
  { slug: 'byrsa', nom: 'Byrsa', marque: 'Atelier Dabbousi', categorie: 'vue', genre: 'mixte', forme: 'pantos', matiere: 'acetate', coloris: ['miel', 'cristal', 'nuit'], prix: 410, mesures: m(50, 20, 145) },
  { slug: 'medjerda', nom: 'Medjerda', marque: 'Sidi Bou', categorie: 'vue', genre: 'femme', forme: 'ovale', matiere: 'metal', coloris: ['or', 'rose', 'argent'], prix: 340, mesures: m(51, 19, 140) },
  { slug: 'hammamet', nom: 'Hammamet', marque: 'Atelier Dabbousi', categorie: 'vue', genre: 'homme', forme: 'rectangle', matiere: 'titane', coloris: ['argent', 'nuit'], prix: 560, mesures: m(55, 17, 145) },
  { slug: 'dougga', nom: 'Dougga', marque: 'Médina', categorie: 'vue', genre: 'mixte', forme: 'rond', matiere: 'acetate', coloris: ['ecaille', 'noir', 'miel'], prix: 380, mesures: m(48, 22, 145) },
  { slug: 'djerba', nom: 'Djerba', marque: 'Kerkennah Sun', categorie: 'solaire', genre: 'mixte', forme: 'aviateur', matiere: 'metal', coloris: ['or-sol', 'noir-sol'], prix: 450, mesures: m(58, 14, 140), nouveau: true },
  { slug: 'tabarka', nom: 'Tabarka', marque: 'Kerkennah Sun', categorie: 'solaire', genre: 'femme', forme: 'papillon', matiere: 'acetate', coloris: ['ecaille-sol', 'noir-sol'], prix: 430, mesures: m(55, 18, 145) },
  { slug: 'gammarth', nom: 'Gammarth', marque: 'Kerkennah Sun', categorie: 'solaire', genre: 'homme', forme: 'carre', matiere: 'acetate', coloris: ['noir-sol', 'miel-sol'], prix: 400, mesures: m(56, 19, 145) },
  { slug: 'kelibia', nom: 'Kélibia', marque: 'Sidi Bou', categorie: 'solaire', genre: 'mixte', forme: 'rond', matiere: 'metal', coloris: ['or-sol', 'ecaille-sol'], prix: 380, mesures: m(50, 21, 140) },
  { slug: 'lentilles-journalieres', nom: 'Journalières', marque: 'Atelier Dabbousi', categorie: 'lentilles', genre: 'mixte', forme: null, matiere: null, coloris: [], prix: 95, lentilles: { boite: 30, rythme: 'jour' } },
  { slug: 'lentilles-mensuelles', nom: 'Mensuelles', marque: 'Atelier Dabbousi', categorie: 'lentilles', genre: 'mixte', forme: null, matiere: null, coloris: [], prix: 120, lentilles: { boite: 6, rythme: 'mois' } },
  { slug: 'solution-entretien', nom: 'Solution d\'entretien', marque: 'Atelier Dabbousi', categorie: 'lentilles', genre: 'mixte', forme: null, matiere: null, coloris: [], prix: 35, lentilles: { boite: 1, rythme: 'solution' } },
]

// Lens options for the configurator (EXAMPLE prices, in TND; the real list comes from the admin).
export const VERRES = {
  usage: [
    { code: 'monture-seule', prix: 0 },
    { code: 'unifocaux', prix: 120 },
    { code: 'progressifs', prix: 450 },
    { code: 'lecture', prix: 90 },
    { code: 'solaires-correctrices', prix: 220 },
  ],
  epaisseur: [
    { code: '1.5', prix: 0 },
    { code: '1.6', prix: 80 },
    { code: '1.67', prix: 160 },
  ],
  traitements: [
    { code: 'antireflet', prix: 60 },
    { code: 'lumiere-bleue', prix: 70 },
    { code: 'photochromique', prix: 180 },
    { code: 'durci', prix: 0 },
  ],
}

// Opening hours (same as the backend seed). 0 = Monday.
export const HORAIRES = [
  [0, '09:00', '19:00'], [1, '09:00', '19:00'], [2, '09:00', '19:00'], [3, '09:00', '19:00'],
  [4, '09:00', '19:00'], [5, '09:00', '17:00'],
]

// Contact details: null until the shop confirms them (UX.md §8). The UI hides what is null.
export const BOUTIQUE = {
  quartier: 'Centre-ville',
  ville: 'Tunis',
  telephone: null,     // e.g. '+21671000000'
  whatsapp: null,      // e.g. '21698000000' (digits only, for wa.me)
  email: null,
  carte: 'https://www.openstreetmap.org/search?query=Centre-ville%2C%20Tunis',
}

export const FORMES = ['rond', 'ovale', 'rectangle', 'carre', 'papillon', 'aviateur', 'pantos']
export const MATIERES = ['acetate', 'titane', 'metal']
export const GENRES = ['femme', 'homme', 'mixte']
export const TEINTES = ['ecaille', 'noir', 'cristal', 'miel', 'or', 'argent', 'nuit', 'olive', 'rose']
