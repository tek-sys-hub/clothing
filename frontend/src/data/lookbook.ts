export interface GarmentColorOption {
  name: string;
  hex: string;
}

export interface GarmentProduct {
  id: string;
  lookNumber: number;
  name: string;
  price: number;
  category: string;
  image: string;
  images?: string[];
  colorway: string;
  colors?: GarmentColorOption[];
  fabrication: string;
  sizes: string[];
}

export interface RunwayLook {
  id: string;
  lookNumber: number; // 1..7 (displayed as LOOK 01 .. LOOK 07)
  title: string;
  editorialNote: string;
  modelImage: string;
  products: [GarmentProduct, GarmentProduct];
}

export const COLLECTION_META = {
  season: 'AUTUMN WINTER 2026',
  defaultCopy:
    'Architectural silhouettes and tactile monochrome layering. Heavyweight Japanese jersey, brushed wool pleats, and technical cargo tailoring engineered for the modern wardrobe.',
};

/**
 * Owner Collection Film Configuration:
 * Replace public/videos/collection.mp4 (or change videoSrc to any URL/path) to update the raw campaign video.
 */
export const COLLECTION_VIDEO_CONFIG = {
  videoSrc: '/videos/collection.mp4',
  eyebrow: 'NOIR STUDIO FILM · AW26',
  heading: 'MOTION IN MONOCHROME',
  subtext:
    'Heavyweight drape, matte technical shells, and tailored volume captured in raw studio motion.',
};

export const RUNWAY_LOOKS: RunwayLook[] = [
  {
    id: 'look-01',
    lookNumber: 1,
    title: 'MONOLITH UTILITY',
    editorialNote:
      'Oversized drop-shoulder emblem jersey paired with six-pocket technical twill cargo trousers in matte jet black.',
    modelImage: '/looks/look_01.png',
    products: [
      {
        id: 'noir-top-01',
        lookNumber: 1,
        name: 'ECLIPSE EMBLEM HEAVY TEE',
        price: 2450,
        category: 'TOPS',
        image: '/products/top_01.png',
        colorway: 'Jet Black',
        fabrication: '320gsm Combed Organic Cotton',
        sizes: ['S', 'M', 'L', 'XL'],
      },
      {
        id: 'noir-bot-01',
        lookNumber: 1,
        name: 'TACTICAL BELLOWS CARGO TROUSER',
        price: 4200,
        category: 'TROUSERS',
        image: '/products/bot_01.png',
        colorway: 'Obsidian',
        fabrication: 'Water-Repellent Cotton Ripstop',
        sizes: ['28', '30', '32', '34'],
      },
    ],
  },
  {
    id: 'look-02',
    lookNumber: 2,
    title: 'OFF-DUTY STUDIO',
    editorialNote:
      'Crisp optic-white boxy studio jersey balanced against vintage sun-faded wide-leg Japanese selvedge denim.',
    modelImage: '/looks/look_02.png',
    products: [
      {
        id: 'noir-top-02',
        lookNumber: 2,
        name: 'ATELIER BOXY STUDIO TEE',
        price: 2150,
        category: 'TOPS',
        image: '/products/top_02.png',
        colorway: 'Chalk White',
        fabrication: '300gsm Compact Supima Jersey',
        sizes: ['S', 'M', 'L', 'XL'],
      },
      {
        id: 'noir-bot-02',
        lookNumber: 2,
        name: 'WASHED SELVEDGE RELAXED JEAN',
        price: 3950,
        category: 'TROUSERS',
        image: '/products/bot_02.png',
        colorway: 'Archive Ice Blue',
        fabrication: '14oz Kurabo Non-Stretch Denim',
        sizes: ['28', '30', '32', '34'],
      },
    ],
  },
  {
    id: 'look-03',
    lookNumber: 3,
    title: 'NOCTURNE FLEECE',
    editorialNote:
      'Sculpted double-lined hood proportions softened by fluid double-pleated wide-leg wool gabardine trousers.',
    modelImage: '/looks/look_03.png',
    products: [
      {
        id: 'noir-top-03',
        lookNumber: 3,
        name: 'SIGNATURE LOOPBACK PULLOVER HOODIE',
        price: 3650,
        category: 'TOPS',
        image: '/products/top_03.png',
        colorway: 'Pitch Black',
        fabrication: '510gsm Heavy French Terry',
        sizes: ['S', 'M', 'L', 'XL'],
      },
      {
        id: 'noir-bot-03',
        lookNumber: 3,
        name: 'PLEATED WIDE-LEG TAILORED TROUSER',
        price: 4600,
        category: 'TROUSERS',
        image: '/products/bot_03.png',
        colorway: 'Carbon Black',
        fabrication: 'Virgin Wool & Tropical Twill',
        sizes: ['28', '30', '32', '34'],
      },
    ],
  },
  {
    id: 'look-04',
    lookNumber: 4,
    title: 'BORDEAUX TAILORING',
    editorialNote:
      'Deep oxblood brushed cotton shirting contrasted with structured stone twill field cargos and clean monochrome footwear.',
    modelImage: '/looks/look_04.png',
    products: [
      {
        id: 'noir-top-04',
        lookNumber: 4,
        name: 'SPECKLED OXBLOOD POPLIN SHIRT',
        price: 3250,
        category: 'TOPS',
        image: '/products/top_04.png',
        colorway: 'Deep Bordeaux',
        fabrication: 'Italian Brushed Cotton Poplin',
        sizes: ['S', 'M', 'L', 'XL'],
      },
      {
        id: 'noir-bot-04',
        lookNumber: 4,
        name: 'DESERT FIELD CARGO PANT',
        price: 4100,
        category: 'TROUSERS',
        image: '/products/bot_04.png',
        colorway: 'Warm Stone',
        fabrication: 'Garment-Dyed Peached Twill',
        sizes: ['28', '30', '32', '34'],
      },
    ],
  },
  {
    id: 'look-05',
    lookNumber: 5,
    title: 'VARSITY ARCHIVE',
    editorialNote:
      'Melton wool and supple ivory leather sleeve varsity outerwear grounded with heavyweight heather lounge trousers.',
    modelImage: '/looks/look_05.png',
    products: [
      {
        id: 'noir-top-05',
        lookNumber: 5,
        name: 'BOUCLÉ EMBLEM STADIUM JACKET',
        price: 7800,
        category: 'OUTERWEAR',
        image: '/products/top_05.png',
        colorway: 'Noir / Bone',
        fabrication: 'Melton Wool & Full-Grain Calfskin',
        sizes: ['S', 'M', 'L', 'XL'],
      },
      {
        id: 'noir-bot-05',
        lookNumber: 5,
        name: 'HEAVYWEIGHT FLEECE LOUNGE PANT',
        price: 2950,
        category: 'TROUSERS',
        image: '/products/bot_05.png',
        colorway: 'Ash Heather',
        fabrication: '480gsm Brushed Cotton Fleece',
        sizes: ['S', 'M', 'L', 'XL'],
      },
    ],
  },
  {
    id: 'look-06',
    lookNumber: 6,
    title: 'MINIMALIST VOLUME',
    editorialNote:
      'Drop-shoulder heather marl script crewneck engineered with structured rib trim and relaxed athletic fleece shorts.',
    modelImage: '/looks/look_06.png',
    products: [
      {
        id: 'noir-top-06',
        lookNumber: 6,
        name: 'SCRIPT EMBROIDERED CREWNECK',
        price: 3100,
        category: 'KNITWEAR',
        image: '/products/top_06.png',
        colorway: 'Silver Marl',
        fabrication: '460gsm Loopback Cotton Jersey',
        sizes: ['S', 'M', 'L', 'XL'],
      },
      {
        id: 'noir-bot-06',
        lookNumber: 6,
        name: 'COURT RELAXED FLEECE SHORT',
        price: 2250,
        category: 'TROUSERS',
        image: '/products/bot_06.png',
        colorway: 'Jet Black',
        fabrication: '440gsm Organic Terry',
        sizes: ['S', 'M', 'L', 'XL'],
      },
    ],
  },
  {
    id: 'look-07',
    lookNumber: 7,
    title: 'ALPINE OUTERWEAR',
    editorialNote:
      'High-loft matte ripstop down puffer layered over fine-gauge Breton ivory-stripe merino knitwear for winter depth.',
    modelImage: '/looks/look_07.png',
    products: [
      {
        id: 'noir-top-07',
        lookNumber: 7,
        name: 'APEX MATTE DOWN PUFFER JACKET',
        price: 8950,
        category: 'OUTERWEAR',
        image: '/products/top_07.png',
        colorway: 'Matte Onyx',
        fabrication: '700-Fill Goose Down & Nylon Ripstop',
        sizes: ['S', 'M', 'L', 'XL'],
      },
      {
        id: 'noir-bot-07',
        lookNumber: 7,
        name: 'BRETON STRIPE MERINO CREW KNIT',
        price: 3850,
        category: 'KNITWEAR',
        image: '/products/bot_07.png',
        colorway: 'Noir / Ivory',
        fabrication: '100% Extra-Fine Australian Merino',
        sizes: ['S', 'M', 'L', 'XL'],
      },
    ],
  },
];

export const ALL_PRODUCTS: GarmentProduct[] = RUNWAY_LOOKS.flatMap(
  (look) => look.products
);
