export type Buyer = "Shoprite" | "Woolworths" | "Export";
export type Crop = "Leafy Greens" | "Tomatoes" | "Herbs";

export type Lesson = {
  title: string;
  text: string;
  image?: string; // optional illustrative image path in /public
};

export type StandardModule = {
  buyer: Buyer;
  crop: Crop;
  lessons: Lesson[];
  checklist: string[]; // concise, actionable points
};

export const BEST_PRACTICES: Record<string, { title: string; text: string }> = {
  Planting: {
    title: "Planting Best Practices",
    text:
      "Prepare a fine seedbed, ensure adequate moisture, and plant at recommended spacing. Use certified seed. Mulch to retain soil moisture.",
  },
  Fertilizer: {
    title: "Fertilizer Best Practices",
    text:
      "Base fertilizer rates on soil tests. Split nitrogen applications. Avoid over-fertilization near harvest. Follow local extension guidance.",
  },
  "Pest Control": {
    title: "Pest Control Best Practices",
    text:
      "Use integrated pest management: monitor pests, rotate crops, select resistant varieties, and apply targeted controls only when thresholds are met.",
  },
  Harvest: {
    title: "Harvest Best Practices",
    text:
      "Harvest at maturity, avoid bruising. Use clean containers. Pre-cool where possible and move produce promptly to shade or cold storage.",
  },
  Soil: {
    title: "Soil Best Practices",
    text:
      "Test soil every season. Maintain organic matter via compost or cover crops. Practice minimal tillage to preserve structure.",
  },
};

export const BUYER_STANDARDS: StandardModule[] = [
  {
    buyer: "Shoprite",
    crop: "Leafy Greens",
    lessons: [
      {
        title: "Quality Grades",
        text:
          "Leaves must be fresh, crisp, free from pest damage, and uniform in size. Remove yellowed or wilted leaves.",
        image: "/globe.svg",
      },
      {
        title: "Hygiene & Handling",
        text:
          "Use clean, food-grade crates. Wash with potable water. Keep produce off the ground. Workers should follow hand-washing protocols.",
        image: "/window.svg",
      },
      {
        title: "Temperature & Transport",
        text:
          "Hydro-cool or pre-cool where possible. Transport at 0–5°C. Minimize time from harvest to delivery.",
        image: "/file.svg",
      },
    ],
    checklist: [
      "Harvest early morning; avoid midday heat",
      "Use clean, food-grade containers",
      "Remove damaged or yellow leaves",
      "Wash with potable water; drip-dry",
      "Keep cold chain: 0–5°C if possible",
      "Label crates with farm name and harvest date",
    ],
  },
  {
    buyer: "Woolworths",
    crop: "Tomatoes",
    lessons: [
      {
        title: "Ripeness & Uniformity",
        text:
          "Supply at Uniform Stage 3–4 ripeness. Size within buyer-specified ranges with consistent color and minimal defects.",
        image: "/next.svg",
      },
      {
        title: "Residues & Certification",
        text:
          "Follow approved crop protection schedules. Respect PHI (pre-harvest intervals). Keep records of inputs and dates.",
        image: "/vercel.svg",
      },
      {
        title: "Packaging & Traceability",
        text:
          "Use breathable packaging and traceability labels. Include farm ID, batch, and packing date.",
      },
    ],
    checklist: [
      "Sort by ripeness and size; remove splits",
      "Use breathable packaging",
      "Traceability: farm ID + batch + date",
      "Keep pesticide log and PHI records",
      "Store at 12–20°C; avoid chilling injury",
    ],
  },
  {
    buyer: "Export",
    crop: "Herbs",
    lessons: [
      {
        title: "Phytosanitary & Cleanliness",
        text:
          "Meet destination phytosanitary requirements. Leaves free of soil and foreign matter. No pests or diseases.",
      },
      {
        title: "Cooling & Moisture",
        text:
          "Rapid cooling post-harvest. Maintain high humidity without free water. Use perforated bags or clamshells.",
      },
      {
        title: "Documentation",
        text:
          "Prepare invoices, packing lists, plant health certificates, and traceability documentation as required.",
      },
    ],
    checklist: [
      "Confirm destination phytosanitary rules",
      "Remove soil and damaged leaves",
      "Rapid cooling; maintain humidity",
      "Use perforated packs or clamshells",
      "Prepare required export documents",
    ],
  },
];

// Lightweight lookup helpers
export function getStandards(buyer: Buyer, crop: Crop): StandardModule | null {
  return BUYER_STANDARDS.find((m) => m.buyer === buyer && m.crop === crop) ?? null;
}

export function listKB() {
  return {
    bestPractices: BEST_PRACTICES,
    buyers: Array.from(new Set(BUYER_STANDARDS.map((m) => m.buyer))),
    crops: Array.from(new Set(BUYER_STANDARDS.map((m) => m.crop))),
    modules: BUYER_STANDARDS.map((m) => ({ buyer: m.buyer, crop: m.crop, lessons: m.lessons.length })),
  };
}