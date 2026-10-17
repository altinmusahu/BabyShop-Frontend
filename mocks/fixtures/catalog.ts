import { ageRanges } from './ageRanges';

type Language = 'fr' | 'de' | 'it' | 'en';
type AgeCode = '0-3' | '3-6' | '6-12' | '12-24';

export const ageRangeId = (code: AgeCode) => {
  const range = ageRanges.find((candidate) => candidate.code === code);
  if (!range) throw new Error(`Unknown age range ${code}`);
  return range.id;
};

export const categories = [
  {
    slug: 'vetements',
    names: { fr: 'Vêtements', de: 'Kleidung', it: 'Abbigliamento', en: 'Clothing' },
  },
  { slug: 'sommeil', names: { fr: 'Sommeil', de: 'Schlafen', it: 'Nanna', en: 'Sleep' } },
  { slug: 'repas', names: { fr: 'Repas', de: 'Essen', it: 'Pappa', en: 'Mealtime' } },
  { slug: 'eveil', names: { fr: 'Éveil', de: 'Spielen', it: 'Gioco', en: 'Play' } },
  { slug: 'balade', names: { fr: 'Balade', de: 'Unterwegs', it: 'Passeggio', en: 'Outings' } },
  { slug: 'cadeaux', names: { fr: 'Cadeaux', de: 'Geschenke', it: 'Regali', en: 'Gifts' } },
].map((category, index) => ({
  ...category,
  categoryId: `c0a7e1d2-0000-4000-8000-00000000000${String(index + 1)}`,
  sortOrder: index + 1,
  imageUrl: `/mocks/categories/${category.slug}.svg`,
}));

export const categoryId = (slug: string) =>
  categories.find((category) => category.slug === slug)?.categoryId ?? '';

export function categoryResponse(category: (typeof categories)[number], language: Language) {
  return {
    categoryTranslationId: `${category.categoryId}:${language}`,
    categoryId: category.categoryId,
    language,
    name: category.names[language],
    description: null,
    metaTitle: null,
    metaDescription: null,
    // Not in the API yet (docs/api-needs.md):
    slug: category.slug,
    imageUrl: category.imageUrl,
    sortOrder: category.sortOrder,
  };
}

type VariantSeed = { age: AgeCode | null; size: string | null; available: number };

function product(
  index: number,
  seed: {
    slug: string;
    name: string;
    category: string;
    ages: AgeCode[];
    price: number;
    compareAtPrice?: number;
    isOrganic?: boolean;
    imageAlt: string;
    variants: VariantSeed[];
  },
) {
  const id = `9e51b7a4-0000-4000-8000-0000000000${String(index).padStart(2, '0')}`;
  return {
    ...seed,
    productId: id,
    categoryId: categoryId(seed.category),
    imageUrl: `/mocks/products/${seed.slug}.svg`,
    variants: seed.variants.map((variant, position) => ({
      id: `7a2c9f10-0000-4000-8000-0000000${String(index).padStart(2, '0')}${String(position).padStart(3, '0')}`,
      barcode: `76100000${String(index).padStart(2, '0')}${String(position)}`,
      ageRangeId: variant.age ? ageRangeId(variant.age) : null,
      size: variant.size,
      color: null,
      price: seed.price,
      weightGrams: null,
      isActive: true,
      sortOrder: position + 1,
      available: variant.available,
    })),
  };
}

const sizes: Record<AgeCode, string> = {
  '0-3': '50/56',
  '3-6': '62/68',
  '6-12': '74/80',
  '12-24': '86/92',
};
const clothing = (ages: AgeCode[], available: number[]): VariantSeed[] =>
  ages.map((age, index) => ({ age, size: sizes[age], available: available[index] ?? 10 }));
const oneSize = (available: number): VariantSeed[] => [{ age: null, size: null, available }];

export const products = [
  product(1, {
    slug: 'body-croise',
    name: 'Body croisé en coton bio',
    category: 'vetements',
    ages: ['0-3', '3-6'],
    price: 24.9,
    isOrganic: true,
    imageAlt: 'Body croisé blanc avec un cœur rose',
    variants: clothing(['0-3', '3-6'], [14, 9]),
  }),
  product(2, {
    slug: 'gigoteuse-lune',
    name: 'Gigoteuse Lune 2.5 TOG',
    category: 'sommeil',
    ages: ['0-3', '3-6', '6-12'],
    price: 59,
    compareAtPrice: 69,
    imageAlt: 'Gigoteuse violette avec une lune jaune',
    variants: clothing(['0-3', '3-6', '6-12'], [2, 5, 0]),
  }),
  product(3, {
    slug: 'couverture-soleil',
    name: 'Couverture tricotée Soleil',
    category: 'sommeil',
    ages: ['0-3', '3-6', '6-12', '12-24'],
    price: 54,
    imageAlt: 'Couverture jaune tricotée',
    variants: oneSize(8),
  }),
  product(4, {
    slug: 'hochet-hetre',
    name: 'Hochet en bois de hêtre',
    category: 'eveil',
    ages: ['3-6', '6-12', '12-24'],
    price: 18.5,
    imageAlt: 'Hochet rond vert menthe',
    variants: oneSize(20),
  }),
  product(5, {
    slug: 'biberon-verre',
    name: 'Biberon en verre 240 ml',
    category: 'repas',
    ages: ['0-3', '3-6', '6-12', '12-24'],
    price: 22,
    imageAlt: 'Biberon en verre avec tétine jaune',
    variants: oneSize(0),
  }),
  product(6, {
    slug: 'bonnet-cotele',
    name: 'Bonnet naissance côtelé',
    category: 'vetements',
    ages: ['0-3'],
    price: 16.9,
    isOrganic: true,
    imageAlt: 'Bonnet pêche côtelé',
    variants: clothing(['0-3'], [3]),
  }),
  product(7, {
    slug: 'doudou-lapin',
    name: 'Doudou lapin Câlin',
    category: 'eveil',
    ages: ['0-3', '3-6', '6-12', '12-24'],
    price: 29,
    imageAlt: 'Doudou lapin blanc aux oreilles roses',
    variants: oneSize(12),
  }),
  product(8, {
    slug: 'coffret-premier-jour',
    name: 'Coffret « Premier jour »',
    category: 'cadeaux',
    ages: ['0-3'],
    price: 89,
    imageAlt: 'Coffret cadeau pêche avec ruban violet',
    variants: oneSize(6),
  }),
  product(9, {
    slug: 'bavoirs-bandana',
    name: 'Bavoirs bandana, lot de 3',
    category: 'repas',
    ages: ['3-6', '6-12', '12-24'],
    price: 19.9,
    isOrganic: true,
    imageAlt: 'Bavoir bandana bleu ciel',
    variants: oneSize(30),
  }),
  product(10, {
    slug: 'chaussettes',
    name: 'Chaussettes antidérapantes',
    category: 'vetements',
    ages: ['6-12', '12-24'],
    price: 14.9,
    imageAlt: 'Paire de chaussettes menthe et pervenche',
    variants: clothing(['6-12', '12-24'], [11, 7]),
  }),
  product(11, {
    slug: 'pyjama-petit-coeur',
    name: 'Pyjama zippé Petit cœur',
    category: 'vetements',
    ages: ['0-3', '3-6', '6-12'],
    price: 34.9,
    isOrganic: true,
    imageAlt: 'Pyjama violet avec un cœur jaune',
    variants: clothing(['0-3', '3-6', '6-12'], [6, 3, 8]),
  }),
  product(12, {
    slug: 'gigoteuse-ete',
    name: 'Gigoteuse été 0.5 TOG',
    category: 'sommeil',
    ages: ['3-6', '6-12', '12-24'],
    price: 49,
    imageAlt: 'Gigoteuse légère menthe',
    variants: clothing(['3-6', '6-12', '12-24'], [4, 9, 5]),
  }),
];

export type MockProduct = (typeof products)[number];

/** ProductListItemResponseDto plus the fields the storefront still needs (docs/api-needs.md). */
export function productListItem(item: MockProduct) {
  const available = item.variants.reduce((sum, variant) => sum + variant.available, 0);
  return {
    productId: item.productId,
    categoryId: item.categoryId,
    brandId: 'b7a1c0de-0000-4000-8000-000000000001',
    brandName: 'babyin',
    name: item.name,
    status: 'Published',
    isOrganic: item.isOrganic ?? false,
    isFeatured: true,
    fromPrice: item.price,
    primaryImageUrl: item.imageUrl,
    // Not in the API yet:
    slug: item.slug,
    primaryImageAlt: item.imageAlt,
    compareAtPrice: item.compareAtPrice ?? null,
    ageRangeIds: item.ages.map(ageRangeId),
    available,
    defaultVariantId: item.variants[0]?.id ?? '',
    variantCount: item.variants.length,
  };
}

/** ProductDetailsResponseDto. */
export function productDetails(item: MockProduct, language: Language) {
  return {
    ...productListItem(item),
    language,
    description: null,
    metaTitle: null,
    metaDescription: null,
    vatRate: 8.1,
    publishedAt: '2026-09-01T08:00:00Z',
    variants: item.variants,
    images: [
      {
        id: `${item.productId.slice(0, -1)}f`,
        productVariantId: item.variants[0]?.id ?? '',
        fileUrl: item.imageUrl,
        isPrimary: true,
      },
    ],
  };
}

/** ShippingMethodResponseDto. */
export const shippingMethods = [
  {
    id: '5d1f0000-0000-4000-8000-000000000001',
    code: 'POST_ECONOMY',
    carrier: 'SwissPost',
    name: 'PostPac Economy',
    description: null,
    price: 7,
    freeShippingThreshold: 80,
    minDeliveryDays: 2,
    maxDeliveryDays: 3,
  },
  {
    id: '5d1f0000-0000-4000-8000-000000000002',
    code: 'POST_PRIORITY',
    carrier: 'SwissPost',
    name: 'PostPac Priority',
    description: null,
    price: 9,
    freeShippingThreshold: null,
    minDeliveryDays: 1,
    maxDeliveryDays: 1,
  },
];
