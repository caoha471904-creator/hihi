export const FREE_SHIPPING_THRESHOLD = 180;

export const HERO_DATA = {
  kicker: 'Florence & Kyoto Craft · Autumn / Winter Edit',
  title: 'Handmade leather wallets shaped for quiet daily ritual',
  subtitle:
    'Cut from vegetable-tanned and full-grain Tuscan calfskin, saddle-stitched by hand with waxed linen thread, and fitted with solid brushed brass.',
  image: './assets/images/hero-atelier.jpg',
  imageAlt:
    'Handmade oxblood burgundy and espresso leather wallets arranged on travertine stone beside brass awl and linen thread',
  pillars: [
    {
      label: 'Full-Grain Tuscan Calfskin',
      desc: 'Unbuffed top grain that deepens in patina with everyday touch.',
    },
    {
      label: 'Two-Needle Saddle Stitch',
      desc: 'Locked waxed linen seams that never unravel like machine lockstitch.',
    },
    {
      label: 'Solid Brushed Brass',
      desc: 'Unplated Japanese and Italian snaps and zippers built to last decades.',
    },
    {
      label: 'Lifetime Edge Re-Burnishing',
      desc: 'Complimentary beeswax edge refinishing at our atelier whenever needed.',
    },
  ],
};

export const CATEGORIES = [
  { id: 'all', label: 'All Pieces' },
  { id: 'continental', label: 'Continental' },
  { id: 'bifold', label: 'Compact Bifold' },
  { id: 'cardholder', label: 'Cardholders' },
  { id: 'clutch', label: 'Clutches & Care' },
];

export const LEATHER_SWATCHES = [
  { id: 'oxblood', name: 'Oxblood', hex: '#5C1D24' },
  { id: 'espresso', name: 'Espresso', hex: '#3B2820' },
  { id: 'sage', name: 'Sage Olive', hex: '#6F7D63' },
  { id: 'cognac', name: 'Cognac', hex: '#9A542A' },
  { id: 'obsidian', name: 'Obsidian', hex: '#1F1E1D' },
];

export const PRODUCTS = [
  {
    id: 'camille-continental',
    slug: 'camille-continental',
    name: 'Camille Continental Wallet',
    category: 'continental',
    categoryLabel: 'Continental',
    tannage: 'Full-Grain Calfskin',
    availability: 'In Stock',
    featured: true,
    price: 245,
    image: './assets/images/camille-continental.jpg',
    imageAlt:
      'Handmade oxblood burgundy full-grain calfskin long continental wallet with brushed brass snap clasp on travertine stone',
    defaultColor: 'oxblood',
    colors: ['oxblood', 'espresso', 'obsidian'],
    summary:
      'Structured long flap wallet with twelve card slots, gusseted billfold, and a solid brushed brass snap.',
    description:
      'Designed to organize full-length banknotes, passports, and daily cards without bulk. Each Camille wallet is skived along every fold so the flap sits flat from day one and closes with a crisp brass snap.',
    specs: {
      dimensions: '19.5 × 10.2 × 2.4 cm',
      capacity: '12 cards, flat notes, zippered coin pocket',
      tannage: 'Tuscan full-grain vegetable-tanned calfskin',
      stitching: 'Hand saddle-stitched 0.55 mm waxed linen',
    },
  },
  {
    id: 'celeste-bifold',
    slug: 'celeste-bifold',
    name: 'Céleste Compact Bifold',
    category: 'bifold',
    categoryLabel: 'Compact Bifold',
    tannage: 'Vegetable-Tanned Hide',
    availability: 'In Stock',
    featured: true,
    price: 185,
    image: './assets/images/celeste-bifold.jpg',
    imageAlt:
      'Compact handmade espresso brown vegetable-tanned leather bifold wallet open to show hand-burnished edges and card slots',
    defaultColor: 'espresso',
    colors: ['espresso', 'cognac', 'oxblood'],
    summary:
      'Slim everyday bifold proportioned for mini crossbody bags with six tapered slots and hidden note sleeve.',
    description:
      'The Céleste balances generous note storage with a footprint sized for small evening and shoulder bags. Edges are bevelled and hand-burnished with raw beeswax until glass-smooth.',
    specs: {
      dimensions: '11.2 × 9.0 × 1.8 cm',
      capacity: '6–8 cards plus unfolded bills',
      tannage: 'Slow drum-dyed vegetable-tanned calf',
      stitching: 'Hand saddle-stitched 0.45 mm waxed linen',
    },
  },
  {
    id: 'margaux-cardholder',
    slug: 'margaux-cardholder',
    name: 'Margaux Pebbled Cardholder',
    category: 'cardholder',
    categoryLabel: 'Cardholders',
    tannage: 'Pebbled Calfskin',
    availability: 'In Stock',
    featured: true,
    price: 120,
    image: './assets/images/margaux-cardholder.jpg',
    imageAlt:
      'Slim handmade muted sage olive green pebbled leather cardholder wallet with curved pockets on travertine stone',
    defaultColor: 'sage',
    colors: ['sage', 'oxblood', 'obsidian'],
    summary:
      'Featherweight five-pocket cardholder with curved thumb cutouts for effortless card retrieval.',
    description:
      'Cut from supple milled calfskin with a natural pebble grain that resists keys and scratches in crowded totes. Features two stepped front pockets, two rear pockets, and a center note slot.',
    specs: {
      dimensions: '10.4 × 7.6 × 0.7 cm',
      capacity: '5–7 cards and folded bills',
      tannage: 'French milled pebbled calfskin',
      stitching: 'Contrast natural linen saddle stitch',
    },
  },
  {
    id: 'solene-zip',
    slug: 'solene-zip',
    name: 'Solène Bridle Zip-Around',
    category: 'bifold',
    categoryLabel: 'Compact Bifold',
    tannage: 'Bridle Leather',
    availability: 'Small Batch',
    featured: false,
    price: 215,
    image: './assets/images/solene-zip.jpg',
    imageAlt:
      'Handmade warm cognac chestnut bridle leather zip-around women wallet with solid brushed brass zipper pull',
    defaultColor: 'cognac',
    colors: ['cognac', 'espresso', 'oxblood'],
    summary:
      'Square zip-around wallet crafted in wax-infused bridle leather with an oversized solid brass pull.',
    description:
      'Enclosed on three sides by polished YKK Excella solid brass teeth, Solène keeps coins, receipts, and transit cards secure while opening wide like an accordion.',
    specs: {
      dimensions: '11.5 × 10.5 × 2.2 cm',
      capacity: '8 cards, coin gusset, folded notes',
      tannage: 'Tallows & beeswax finished bridle leather',
      stitching: 'Hand saddle-stitched waxed polyester-linen',
    },
  },
  {
    id: 'elodie-clutch',
    slug: 'elodie-clutch',
    name: 'Élodie Box-Calf Envelope Clutch',
    category: 'clutch',
    categoryLabel: 'Clutches & Care',
    tannage: 'Box Calfskin',
    availability: 'In Stock',
    featured: false,
    price: 275,
    image: './assets/images/elodie-clutch.jpg',
    imageAlt:
      'Architectural handmade obsidian black box-calf leather envelope clutch wallet with gold snap on travertine stone',
    defaultColor: 'obsidian',
    colors: ['obsidian', 'oxblood', 'espresso'],
    summary:
      'Architectural envelope wallet and evening clutch sized to hold cards, passport, and a slim phone.',
    description:
      'Tailored from satin-smooth box calfskin lined in soft lambskin suede. Transition effortlessly from daytime tote organizer to minimalist dinner clutch.',
    specs: {
      dimensions: '20.5 × 11.8 × 2.0 cm',
      capacity: '10 cards, smartphone, flat bills',
      tannage: 'Architectural French box calfskin',
      stitching: 'Fine tonal linen saddle stitch',
    },
  },
  {
    id: 'atelier-care-folio',
    slug: 'atelier-care-folio',
    name: 'Atelier Beeswax & Care Folio',
    category: 'clutch',
    categoryLabel: 'Clutches & Care',
    tannage: 'Care Essentials',
    availability: 'In Stock',
    featured: false,
    price: 58,
    image: null,
    svgVisual: 'care-folio',
    imageAlt: 'Illustrated blueprint of the Maison Vera beeswax leather balm and horsehair buffing brush set',
    defaultColor: 'espresso',
    colors: ['espresso'],
    summary:
      'Cold-pressed lanolin and beeswax conditioning balm, mini horsehair brush, and unbleached cotton cloth.',
    description:
      'Formulated specifically for our vegetable-tanned and full-grain hides to replenish natural oils, nourish dry edges, and protect against seasonal humidity.',
    specs: {
      dimensions: '16.0 × 11.0 × 4.5 cm linen pouch',
      capacity: '50 ml balm + brush + polishing cloth',
      tannage: 'Safe for all smooth & pebbled calfskin',
      stitching: 'Unbleached Japanese canvas travel pouch',
    },
  },
];

export const CRAFT_STEPS = [
  {
    num: '01',
    title: 'Full-Grain Hide Selection',
    summary:
      'We inspect every Tuscan shoulder by hand under raking daylight, cutting only from tight-fibered bends free of weak belly grain.',
  },
  {
    num: '02',
    title: 'Hand Skiving & Pattern Clicking',
    summary:
      'T-slot card pockets are tapered along their edges to 0.4 mm with a Japanese skiving knife so folded wallets remain slim even when filled.',
  },
  {
    num: '03',
    title: 'Two-Needle Saddle Stitching',
    summary:
      'Each stitch hole is pricked at a 45-degree slant and sewn by hand with two blunt harness needles passing waxed linen in opposite directions.',
  },
  {
    num: '04',
    title: 'Multi-Stage Beeswax Burnishing',
    summary:
      'Raw edges are sanded through four progressive grits, sealed with tragacanth gum, and slicked with warm beeswax for a rounded, sealed finish.',
  },
];

export const CARE_PROFILES = {
  smooth: {
    id: 'smooth',
    label: 'Full-Grain Smooth',
    schedule: 'Condition every 4–6 months',
    daily: 'Wipe lightly with a dry unbleached cotton cloth after rain or hand-cream contact.',
    conditioning:
      'Warm a pea-sized drop of beeswax balm between fingertips and work evenly along stress folds.',
    storage: 'Store upright in its breathable linen dust bag away from direct radiators or sunlit sills.',
  },
  vegtan: {
    id: 'vegtan',
    label: 'Vegetable-Tanned',
    schedule: 'Condition every 3–4 months',
    daily: 'Embrace natural darkening; light surface scuffs blend out with gentle thumb warmth.',
    conditioning:
      'Apply neutral lanolin-beeswax balm sparingly—over-conditioning softens structured card slots.',
    storage: 'Keep cards inside slots during long storage so the leather retains its sculpted tension.',
  },
  pebbled: {
    id: 'pebbled',
    label: 'Pebbled Calfskin',
    schedule: 'Condition every 6 months',
    daily: 'Brush gently along the milled grain with a soft horsehair brush to lift dust from valleys.',
    conditioning:
      'Buff lightly with a barely damp balm cloth so wax does not pool in the textured grain.',
    storage: 'Avoid overstuffing single pockets with multiple embossed cards to preserve crisp edges.',
  },
};
