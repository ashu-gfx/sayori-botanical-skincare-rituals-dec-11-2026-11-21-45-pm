export interface ProductItem {
  id: string;
  name: string;
  subtitle: string;
  volume: string;
  price: number;
  tag: string;
  image: string;
  description: string;
  keyIngredients: string[];
}

export interface IngredientNode {
  id: string;
  name: string;
  summary: string;
  concentration: string;
  benefit: string;
  targetRotation: { x: number; y: number };
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export interface TestimonialItem {
  id: string;
  title: string;
  quote: string;
  author: string;
  rating: number;
  beforeImage: string;
  afterImage: string;
  beforeCropClass: string;
  afterCropClass: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const IMAGES = {
  heroSkin: '/src/assets/images/hero_radiant_skin_1796888852485.jpg',
  aboutApplying: '/src/assets/images/about_applying_cream_1796888851380.jpg',
  aboutPeaceful: '/src/assets/images/about_peaceful_glow_1796888850755.jpg',
  statsWater: '/src/assets/images/stats_water_cleanser_1796888849624.jpg',
  handElixir: '/src/assets/images/hand_elixir_tube_1796888850192.jpg',
  ctaNature: '/src/assets/images/cta_nature_portrait_1796888850431.jpg',
} as const;

export const PRODUCTS: ProductItem[] = [
  {
    id: 'pure-skin-elixir',
    name: 'Pure Skin Facial Elixir',
    subtitle: 'Balance · Renew · Glow',
    volume: '30 ml / 1.01 fl. oz.',
    price: 58,
    tag: 'Signature Formula',
    image: IMAGES.handElixir,
    description:
      'Our flagship daily barrier elixir formulated with 5% Niacinamide, Centella Asiatica, triple-weight Hyaluronic Acid, and olive Squalane for calm, luminous skin.',
    keyIngredients: ['Niacinamide', 'Centella Asiatica', 'Hyaluronic Acid', 'Squalane'],
  },
  {
    id: 'velvet-barrier-cream',
    name: 'Silk Barrier Renewal Cream',
    subtitle: 'Deep Hydration · Calm',
    volume: '50 ml / 1.69 fl. oz.',
    price: 64,
    tag: 'Daily Moisturizer',
    image: IMAGES.aboutApplying,
    description:
      'A weightless botanical emulsion that cushions stressed skin, seals in moisture for 24 hours, and visibly softens fine texture without heaviness.',
    keyIngredients: ['Ceramide NP', 'Squalane', 'Oat Beta-Glucan'],
  },
  {
    id: 'botanical-dew-cleanser',
    name: 'Botanical Dew Gel Cleanser',
    subtitle: 'Purify · Soften',
    volume: '120 ml / 4.05 fl. oz.',
    price: 38,
    tag: 'pH-Balanced',
    image: IMAGES.statsWater,
    description:
      'Micro-foaming amino acid cleanser infused with green tea hydrosol and centella to lift impurities while leaving your moisture barrier intact.',
    keyIngredients: ['Centella Asiatica', 'Amino Surfactants', 'Panthenol'],
  },
  {
    id: 'complete-ritual-set',
    name: 'The Complete Morning Ritual',
    subtitle: '3-Step Radiance Edit',
    volume: 'Full Size Trio',
    price: 138,
    tag: 'Save $22',
    image: IMAGES.aboutPeaceful,
    description:
      'Cleanse, replenish, and seal in glow with all three SAYORI essentials in recyclable brushed olive packaging.',
    keyIngredients: ['Full Ritual Set', 'Dermatologist Tested', 'Fragrance-Free'],
  },
];

export const INGREDIENTS: IngredientNode[] = [
  {
    id: 'niacinamide',
    name: 'Niacinamide',
    summary: 'Refines pores and balances skin.',
    concentration: '5% Clinical Grade Vitamin B3',
    benefit:
      'Visibly tightens enlarged pores, evens post-blemish tone, and strengthens ceramide synthesis for a balanced complexion.',
    targetRotation: { x: 0.08, y: -0.45 },
    position: 'top-left',
  },
  {
    id: 'centella',
    name: 'Centella Asiatica',
    summary: 'Soothes and calms stressed skin.',
    concentration: 'Cold-Pressed Madecassoside',
    benefit:
      'Calms visible redness and environmental reactivity while accelerating natural skin barrier recovery overnight.',
    targetRotation: { x: 0.05, y: 0.45 },
    position: 'top-right',
  },
  {
    id: 'hyaluronic',
    name: 'Hyaluronic Acid',
    summary: 'Deeply hydrates and plumps.',
    concentration: 'Triple-Molecular Complex',
    benefit:
      'Binds up to 1,000x its weight in water across surface and deeper epidermal layers for instant bounce and dewiness.',
    targetRotation: { x: -0.14, y: -0.35 },
    position: 'bottom-left',
  },
  {
    id: 'squalane',
    name: 'Squalane',
    summary: 'Locks in moisture for soft skin.',
    concentration: '100% Bio-Fermented Olive',
    benefit:
      'Biomimetic weightless lipid that prevents transepidermal water loss without clogging pores or leaving greasy residue.',
    targetRotation: { x: -0.14, y: 0.35 },
    position: 'bottom-right',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'amara',
    title: 'Skin, Renewed',
    quote:
      '"After just six weeks, my skin feels completely different. The dry patches are gone, my complexion looks brighter and more even."',
    author: 'Amara K.',
    rating: 5,
    beforeImage: IMAGES.heroSkin,
    afterImage: IMAGES.heroSkin,
    beforeCropClass: 'object-[22%_68%] scale-125 brightness-95 saturate-[0.75] contrast-[1.08]',
    afterCropClass: 'object-[22%_68%] scale-125 brightness-105 saturate-[1.05]',
  },
  {
    id: 'maya',
    title: 'Skin, Restored',
    quote:
      '"My skin feels softer, calmer, and noticeably more hydrated. The rough texture has improved so much, and my complexion finally looks naturally healthy."',
    author: 'Maya R.',
    rating: 5,
    beforeImage: IMAGES.aboutApplying,
    afterImage: IMAGES.aboutApplying,
    beforeCropClass: 'object-[55%_45%] scale-150 brightness-95 saturate-[0.72] contrast-[1.1]',
    afterCropClass: 'object-[55%_45%] scale-150 brightness-105 saturate-[1.05]',
  },
  {
    id: 'sofia',
    title: 'A Healthier Glow',
    quote:
      '"I noticed a difference within the first few weeks. My skin looks brighter, feels smoother, and has a beautiful glow without feeling heavy or irritated."',
    author: 'Sofia L.',
    rating: 5,
    beforeImage: IMAGES.aboutPeaceful,
    afterImage: IMAGES.aboutPeaceful,
    beforeCropClass: 'object-[48%_36%] scale-140 brightness-95 saturate-[0.76] contrast-[1.08]',
    afterCropClass: 'object-[48%_36%] scale-140 brightness-105 saturate-[1.06]',
  },
  {
    id: 'elena',
    title: 'Calm & Balanced',
    quote:
      '"Redness around my cheeks settled within ten days. The Pure Skin Facial Elixir absorbs effortlessly and keeps my skin dewy under SPF all day."',
    author: 'Elena M.',
    rating: 5,
    beforeImage: IMAGES.ctaNature,
    afterImage: IMAGES.ctaNature,
    beforeCropClass: 'object-[48%_34%] scale-150 brightness-95 saturate-[0.74] contrast-[1.08]',
    afterCropClass: 'object-[48%_34%] scale-150 brightness-105 saturate-[1.06]',
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: '1. What skin types are SAYORI products suitable for?',
    answer:
      'SAYORI is designed to support a wide range of skin types, including dry, oily, combination, and sensitive skin.',
  },
  {
    id: 'faq-2',
    question: '2. How do I build a SAYORI skincare routine?',
    answer:
      'Begin morning and evening with the Botanical Dew Gel Cleanser on damp skin, press 2–3 drops of Pure Skin Facial Elixir over your face and neck, and seal with Silk Barrier Renewal Cream.',
  },
  {
    id: 'faq-3',
    question: '3. Are SAYORI products suitable for sensitive skin?',
    answer:
      'Yes. Every formula is dermatologist-tested, free from synthetic fragrance, essential oils, parabens, and drying alcohols, and centered around calming Centella Asiatica and bio-fermented Squalane.',
  },
  {
    id: 'faq-4',
    question: '4. How often should I use SAYORI products?',
    answer:
      'All SAYORI essentials are gentle enough for twice-daily use—morning and evening—every day as the foundation of your skincare ritual.',
  },
  {
    id: 'faq-5',
    question: '5. Can I use SAYORI products together?',
    answer:
      'Yes. Our formulas are purposefully layered to complement one another without pilling or active overload, pairing Niacinamide, Hyaluronic Acid, and Squalane in balanced concentrations.',
  },
  {
    id: 'faq-6',
    question: '6. When can I expect to see results?',
    answer:
      'Most customers feel immediate hydration and calmer skin comfort within the first 3–7 days, with visibly smoother texture and balanced radiance over 4–6 weeks of consistent ritual use.',
  },
];
