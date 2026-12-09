import {
  ALL_PRODUCTS,
  COLLECTION_META,
  COLLECTION_VIDEO_CONFIG,
  RUNWAY_LOOKS,
  type GarmentColorOption,
  type GarmentProduct,
  type RunwayLook,
} from "@/data/lookbook";
import { NOIR_ABOUT_INTRO, NOIR_CHAPTERS } from "@/data/noirAbout";
import type {
  NoirClientProfile,
  NoirOrder,
  NoirPaymentMethod,
  NoirSupportMessage,
} from "@/lib/noirStore";

export const MOCK_DEFAULT_CATEGORIES: string[] = [
  "OUTERWEAR",
  "KNITWEAR",
  "TOPS",
  "TROUSERS",
  "TAILORING",
  "SHIRTING",
];

const PRODUCT_COLOR_SWATCHES: Record<string, GarmentColorOption[]> = {
  "noir-top-01": [
    { name: "Jet Black", hex: "#141518" },
    { name: "Chalk White", hex: "#ECECE8" },
    { name: "Slate Ash", hex: "#5A5F6B" },
  ],
  "noir-bot-01": [
    { name: "Obsidian", hex: "#17181C" },
    { name: "Warm Stone", hex: "#C8BEB0" },
  ],
  "noir-top-02": [
    { name: "Chalk White", hex: "#F2F2EE" },
    { name: "Jet Black", hex: "#141518" },
  ],
  "noir-bot-02": [
    { name: "Archive Ice Blue", hex: "#9EB2C6" },
    { name: "Raw Indigo", hex: "#283344" },
  ],
  "noir-top-03": [
    { name: "Pitch Black", hex: "#111215" },
    { name: "Charcoal Marl", hex: "#3B3E46" },
  ],
  "noir-bot-03": [
    { name: "Carbon Black", hex: "#1A1B1F" },
    { name: "Graphite Wool", hex: "#43464E" },
  ],
  "noir-top-04": [
    { name: "Deep Bordeaux", hex: "#5B1E26" },
    { name: "Midnight Ink", hex: "#1B1E28" },
  ],
  "noir-bot-04": [
    { name: "Warm Stone", hex: "#C9BFB0" },
    { name: "Obsidian", hex: "#18191D" },
  ],
  "noir-top-05": [
    { name: "Noir / Bone", hex: "#16171A" },
    { name: "All Black", hex: "#0F1012" },
  ],
  "noir-bot-05": [
    { name: "Ash Heather", hex: "#B5B8BF" },
    { name: "Pitch Black", hex: "#16171A" },
  ],
  "noir-top-06": [
    { name: "Silver Marl", hex: "#C4C7CE" },
    { name: "Jet Black", hex: "#16171A" },
  ],
  "noir-bot-06": [
    { name: "Jet Black", hex: "#151619" },
    { name: "Ash Heather", hex: "#B2B5BC" },
  ],
  "noir-top-07": [
    { name: "Matte Onyx", hex: "#15161A" },
    { name: "Steel Olive", hex: "#3F453E" },
  ],
  "noir-bot-07": [
    { name: "Noir / Ivory", hex: "#1B1C20" },
    { name: "Oatmeal", hex: "#D6CFC3" },
  ],
};

export const MOCK_PRODUCTS: GarmentProduct[] = ALL_PRODUCTS.map((product) => ({
  ...product,
  images: product.images && product.images.length > 0 ? product.images : [product.image],
  colors:
    product.colors && product.colors.length > 0
      ? product.colors
      : PRODUCT_COLOR_SWATCHES[product.id] ?? [
          { name: product.colorway, hex: "#141518" },
        ],
}));

const productById = new Map(MOCK_PRODUCTS.map((p) => [p.id, p]));

export const MOCK_LANDING_LOOKS: RunwayLook[] = RUNWAY_LOOKS.map((look) => ({
  ...look,
  products: [
    productById.get(look.products[0].id) ?? look.products[0],
    productById.get(look.products[1].id) ?? look.products[1],
  ],
}));

export const MOCK_SEASON_TITLE = COLLECTION_META.season;

export const MOCK_VIDEO_CONFIG = {
  videoSrc: COLLECTION_VIDEO_CONFIG.videoSrc,
  eyebrow: COLLECTION_VIDEO_CONFIG.eyebrow,
  headingLine1: "MOTION IN",
  headingLine2: "MONOCHROME",
  subtext: COLLECTION_VIDEO_CONFIG.subtext,
};

export const MOCK_ABOUT_CONTENT = {
  intro: NOIR_ABOUT_INTRO,
  chapters: NOIR_CHAPTERS,
};

const p = (id: string): GarmentProduct =>
  productById.get(id) ?? MOCK_PRODUCTS[0];

export const MOCK_ADMIN_ORDERS: NoirOrder[] = [
  {
    id: "ord-1001",
    orderCode: "NR-260184",
    date: "Dec 08, 2026",
    status: "PROCESSING",
    total: 12400,
    items: [
      {
        product: p("noir-top-05"),
        size: "L",
        color: "Noir / Bone",
        quantity: 1,
      },
      {
        product: p("noir-bot-03"),
        size: "32",
        color: "Carbon Black",
        quantity: 1,
      },
    ],
  },
  {
    id: "ord-1002",
    orderCode: "NR-260179",
    date: "Dec 06, 2026",
    status: "IN TRANSIT",
    total: 8950,
    items: [
      {
        product: p("noir-top-07"),
        size: "M",
        color: "Matte Onyx",
        quantity: 1,
      },
    ],
  },
  {
    id: "ord-1003",
    orderCode: "NR-260171",
    date: "Dec 03, 2026",
    status: "DELIVERED",
    total: 6650,
    items: [
      {
        product: p("noir-top-01"),
        size: "M",
        color: "Jet Black",
        quantity: 1,
      },
      {
        product: p("noir-bot-01"),
        size: "30",
        color: "Obsidian",
        quantity: 1,
      },
    ],
  },
  {
    id: "ord-1004",
    orderCode: "NR-260162",
    date: "Nov 29, 2026",
    status: "RESERVED",
    total: 7350,
    items: [
      {
        product: p("noir-top-04"),
        size: "L",
        color: "Deep Bordeaux",
        quantity: 1,
      },
      {
        product: p("noir-bot-04"),
        size: "32",
        color: "Warm Stone",
        quantity: 1,
      },
    ],
  },
  {
    id: "ord-1005",
    orderCode: "NR-260148",
    date: "Nov 24, 2026",
    status: "DELIVERED",
    total: 7500,
    items: [
      {
        product: p("noir-top-03"),
        size: "XL",
        color: "Pitch Black",
        quantity: 1,
      },
      {
        product: p("noir-bot-07"),
        size: "XL",
        color: "Noir / Ivory",
        quantity: 1,
      },
    ],
  },
  {
    id: "ord-1006",
    orderCode: "NR-260135",
    date: "Nov 19, 2026",
    status: "CANCELLED",
    total: 3950,
    items: [
      {
        product: p("noir-bot-02"),
        size: "30",
        color: "Archive Ice Blue",
        quantity: 1,
      },
    ],
  },
];

export interface MockClientRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  preferredSize: string;
  ordersCount: number;
  totalSpend: number;
  lastActive: string;
  isLongOffline?: boolean;
  avatar?: string;
}

export const MOCK_ADMIN_CLIENTS: MockClientRecord[] = [
  {
    id: "cl-01",
    name: "Aarav Shrestha",
    email: "aarav.shrestha@noir.studio",
    phone: "+977 9841-204819",
    address: "Jhamsikhel Road, Lalitpur 44700",
    preferredSize: "L",
    ordersCount: 4,
    totalSpend: 28450,
    lastActive: "Last login: Dec 09, 2026",
  },
  {
    id: "cl-02",
    name: "Rohan Karki",
    email: "rohan.karki@atelier.np",
    phone: "+977 9803-551920",
    address: "Lazimpat, Ward 2, Kathmandu",
    preferredSize: "M",
    ordersCount: 3,
    totalSpend: 19600,
    lastActive: "Last login: Dec 08, 2026",
  },
  {
    id: "cl-03",
    name: "Siddharth Rana",
    email: "siddharth.rana@studio.co",
    phone: "+977 9851-773104",
    address: "Sanepa Height, Lalitpur",
    preferredSize: "L",
    ordersCount: 2,
    totalSpend: 15250,
    lastActive: "Last login: Dec 05, 2026",
  },
  {
    id: "cl-04",
    name: "Vikram Thapa",
    email: "vikram.thapa@gmail.com",
    phone: "+977 9849-610283",
    address: "Baluwatar, Kathmandu 44600",
    preferredSize: "XL",
    ordersCount: 2,
    totalSpend: 11800,
    lastActive: "Last login: Dec 01, 2026",
  },
  {
    id: "cl-05",
    name: "Devansh Gurung",
    email: "devansh.g@outlook.com",
    phone: "+977 9818-442910",
    address: "Lakeside North, Pokhara",
    preferredSize: "S",
    ordersCount: 1,
    totalSpend: 6100,
    lastActive: "Last login: Nov 22, 2026",
  },
  {
    id: "cl-06",
    name: "Kabir Joshi",
    email: "kabir.joshi@archive.np",
    phone: "+977 9801-998412",
    address: "Durbar Marg, Kathmandu",
    preferredSize: "M",
    ordersCount: 1,
    totalSpend: 4600,
    lastActive: "Last login: Oct 14, 2026",
    isLongOffline: true,
  },
];

export const MOCK_SUPPORT_MESSAGES: NoirSupportMessage[] = [
  {
    id: "msg-01",
    clientName: "Aarav Shrestha",
    clientEmail: "aarav.shrestha@noir.studio",
    message:
      "Could I reserve a private showroom fitting for the Bouclé Emblem Stadium Jacket in size L this Friday afternoon?",
    date: "Dec 09, 2026",
    status: "OPEN",
  },
  {
    id: "msg-02",
    clientName: "Rohan Karki",
    clientEmail: "rohan.karki@atelier.np",
    message:
      "Checking if the Apex Matte Down Puffer Jacket runs oversized enough to layer over the Breton Merino Crew Knit in size M.",
    date: "Dec 07, 2026",
    status: "OPEN",
  },
  {
    id: "msg-03",
    clientName: "Siddharth Rana",
    clientEmail: "siddharth.rana@studio.co",
    message:
      "Received order NR-260171 today — the wool drape on the pleated trousers is unreal. Do you offer complimentary hemming?",
    date: "Dec 04, 2026",
    status: "RESOLVED",
  },
  {
    id: "msg-04",
    clientName: "Vikram Thapa",
    clientEmail: "vikram.thapa@gmail.com",
    message:
      "Requesting care instructions for the 510gsm French Terry hoodie to preserve the matte pitch-black dye.",
    date: "Nov 28, 2026",
    status: "RESOLVED",
  },
];

export const MOCK_DEFAULT_PROFILE: NoirClientProfile = {
  name: "Aarav Shrestha",
  email: "aarav.shrestha@noir.studio",
  phone: "+977 9841-204819",
  address: "Jhamsikhel Road, Lalitpur 44700",
  preferredSize: "L",
};

export const MOCK_DEFAULT_WISHLIST: string[] = [
  "noir-top-05",
  "noir-bot-03",
  "noir-top-07",
];

export const MOCK_DEFAULT_CLIENT_ORDERS: NoirOrder[] = [
  MOCK_ADMIN_ORDERS[0],
  MOCK_ADMIN_ORDERS[2],
];

export const MOCK_DEFAULT_PAYMENTS: NoirPaymentMethod[] = [
  {
    id: "pm-cod",
    kind: "COD",
    label: "Cash on Delivery",
    detail: "Available across Kathmandu Valley",
    isDefault: true,
  },
  {
    id: "pm-visa-4821",
    kind: "CARD",
    label: "Aarav Shrestha",
    detail: "•••• •••• •••• 4821",
    expiry: "09/28",
    isDefault: false,
  },
];

