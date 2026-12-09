export interface NoirChapter {
  id: string;
  number: string;
  title: string;
  eyebrow: string;
  tagline: string;
  items: string[];
  copy: string;
}

export const NOIR_ABOUT_INTRO =
  "Our approach is built to shape garments with clarity and permanence. Here's how we turn raw fiber into uniforms people actually live in.";

export const NOIR_CHAPTERS: NoirChapter[] = [
  {
    id: "ethos",
    number: "01",
    title: "ETHOS",
    eyebrow: "[ WHERE SILHOUETTE BEGINS ]",
    tagline: "FROM FORM TO PRESENCE",
    items: [
      "Architectural Tailoring",
      "Monochrome Permanence",
      "Seasonless Uniforms",
    ],
    copy:
      "We begin with proportion, restraint, and how a garment moves with the body. Clean lines, deliberate volume, and zero visual noise, building a clear silhouette before cutting a single pattern.",
  },
  {
    id: "atelier",
    number: "02",
    title: "ATELIER",
    eyebrow: "[ WHERE CRAFT MEETS PRECISION ]",
    tagline: "NUMBERED SMALL-BATCH RUNS",
    items: [
      "Pattern Engineering",
      "Hand-Finished Seams",
      "Small-Batch Production",
    ],
    copy:
      "Each piece is cut and sewn in numbered runs so nothing is produced without intent. Seams are finished by hand where structure demands it. Sharp tailoring built for real wear.",
  },
  {
    id: "textiles",
    number: "03",
    title: "TEXTILES",
    eyebrow: "[ WHERE CHARACTER LIVES ]",
    tagline: "WEIGHT, GRAIN & PROVENANCE",
    items: [
      "Heavyweight Japanese Cotton",
      "Organic Raw Wool",
      "Custom Matte Hardware",
      "Traceable Mill Origins",
    ],
    copy:
      "Weight. Drape. Grain. Hardware. From dense milled cottons to custom matte-dyed closures, we source tactile materials that deepen in character every time they are worn.",
  },
  {
    id: "archive",
    number: "04",
    title: "ARCHIVE",
    eyebrow: "[ WHERE IT ALL ENDURES ]",
    tagline: "CORE EDITIONS 001-012",
    items: [
      "Core Editions 001-012",
      "Lifetime Garment Repair",
      "Permanent Wardrobe System",
    ],
    copy:
      "We build every release into a lasting wardrobe system: core editions refined season after season, backed by lifetime repair and made to outlive trends.",
  },
];
