export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  sizes: { label: string; price: number }[];
  image?: string;
  featured?: boolean;
}

export const products: Product[] = [
  {
    id: "burn-relief-oil",
    name: "Rosailyea Burn Relief Oil",
    description:
      "Crafted from time-tested Ayurvedic ingredients, this burn relief oil promotes natural healing, soothes skin irritation, and supports the recovery of damaged tissue without harsh chemicals.",
    category: "Oils",
    sizes: [
      { label: "100 ml", price: 225 },
      { label: "200 ml", price: 250 },
      { label: "500 ml", price: 1100 },
      { label: "1000 ml", price: 2100 },
    ],
    featured: true,
  },
  {
    id: "herbal-healing-balm",
    name: "Rosailyea Herbal Healing Balm",
    description:
      "A soothing herbal balm infused with traditional Ayurvedic herbs for quick relief from minor cuts, scrapes, and skin irritations.",
    category: "Balms",
    sizes: [
      { label: "50 g", price: 180 },
      { label: "100 g", price: 320 },
    ],
  },
  {
    id: "skin-repair-serum",
    name: "Rosailyea Skin Repair Serum",
    description:
      "A lightweight serum formulated with natural botanicals to repair and rejuvenate damaged skin, leaving it soft and supple.",
    category: "Serums",
    sizes: [
      { label: "30 ml", price: 350 },
      { label: "50 ml", price: 550 },
    ],
  },
  {
    id: "cooling-gel",
    name: "Rosailyea Cooling Relief Gel",
    description:
      "An instant cooling gel made with aloe vera and menthol extracts for soothing sunburns and heat rashes naturally.",
    category: "Gels",
    sizes: [
      { label: "100 ml", price: 200 },
      { label: "200 ml", price: 360 },
    ],
  },
];
