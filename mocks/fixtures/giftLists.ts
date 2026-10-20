import { products } from './catalog';
import { SARA_ID } from './users';

export type MockGiftListItem = {
  id: string;
  productVariantId: string;
  quantityWanted: number;
  quantityPurchased: number;
  priority: number;
  note: string | null;
};

export type MockGiftList = {
  id: string;
  ownerUserId: string;
  title: string;
  parentNames: string[];
  babyName: string | null;
  message: string | null;
  shareCode: string;
  eventDate: string | null;
  theme: 'menthe' | 'soleil' | 'peche' | 'ciel';
  visibility: 'Private' | 'LinkOnly' | 'Public';
  deliveryPreference: 'asOffered' | 'beforeDueDate';
  isActive: boolean;
  items: MockGiftListItem[];
  contribution: { productSlug: string; goal: number; raised: number; count: number } | null;
};

function variantId(slug: string, size: string | null = null) {
  const product = products.find((candidate) => candidate.slug === slug);
  const variant = product?.variants.find((candidate) => size === null || candidate.size === size);
  if (!variant) throw new Error(`No variant for ${slug}`);
  return variant.id;
}

/** [slug, size, wanted, purchased, note] */
const saraItems: [string, string | null, number, number, string | null][] = [
  ['gigoteuse-lune', '60 cm', 1, 0, null],
  ['body-croise', '50/56', 6, 2, 'lot conseillé'],
  ['couverture-soleil', null, 1, 0, null],
  ['biberon-verre', null, 2, 0, null],
  ['porte-bebe', null, 1, 0, null],
  ['veilleuse-lune', null, 1, 0, null],
  ['anneau-dentition', null, 1, 0, null],
  ['doudou-lapin', null, 1, 1, null],
  ['bonnet-cotele', '50/56', 1, 1, null],
  ['bavoirs-bandana', null, 3, 3, null],
  ['lange-mousseline', null, 3, 3, null],
  ['chaussons-mousseline', '50/56', 2, 2, null],
  ['pyjama-petit-coeur', '50/56', 2, 2, null],
  ['hochet-hetre', null, 1, 1, null],
  ['mobile-nuages', null, 1, 1, null],
  ['body-manches-courtes', '50/56', 2, 2, null],
];

export const giftLists: MockGiftList[] = [
  {
    id: '61f70000-0000-4000-8000-000000000001',
    ownerUserId: SARA_ID,
    title: 'La liste de Sara & Luca',
    parentNames: ['Sara', 'Luca'],
    babyName: null,
    message:
      'Merci de penser à notre petit cœur ! Tout ce qui est sur cette liste nous sera vraiment utile.',
    shareCode: 'sara-luca',
    eventDate: '2027-02-14',
    theme: 'menthe',
    visibility: 'LinkOnly',
    deliveryPreference: 'asOffered',
    isActive: true,
    items: saraItems.map(([slug, size, wanted, purchased, note], index) => ({
      id: `9f170000-0000-4000-8000-0000000000${String(index + 10)}`,
      productVariantId: variantId(slug, size),
      quantityWanted: wanted,
      quantityPurchased: purchased,
      priority: index + 1,
      note,
    })),
    contribution: { productSlug: 'poussette-citadine', goal: 690, raised: 340, count: 7 },
  },
];

export const findGiftList = (shareCode: string) =>
  giftLists.find((list) => list.shareCode === shareCode);
