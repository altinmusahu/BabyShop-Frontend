import { ageTone } from '@/shared/lib/sizes';

/** Realistic sample data for the styleguide only. Real pages get this from the API. */
export const sampleAges = [
  { code: '0-3', label: '0–3 mois', sizeLabel: '50/56 · 62', tone: ageTone(0) },
  { code: '3-6', label: '3–6 mois', sizeLabel: '62/68', tone: ageTone(3) },
  { code: '6-12', label: '6–12 mois', sizeLabel: '74/80', tone: ageTone(6) },
  { code: '12-24', label: '12–24 mois', sizeLabel: '86/92', tone: ageTone(12) },
];

export const sampleProducts = [
  {
    productId: '1d6c2f0e-5b1a-4c8e-9f00-000000000001',
    name: 'Body croisé en coton bio',
    image: { src: '/illustrations/samples/body-croise.svg', alt: 'Body croisé blanc avec un cœur rose' },
    ages: '0–3 · 3–6 mois',
    amount: 24.9,
    badge: 'Coton bio',
    available: 24,
  },
  {
    productId: '1d6c2f0e-5b1a-4c8e-9f00-000000000002',
    name: 'Gigoteuse Lune 2.5 TOG',
    image: {
      src: '/illustrations/samples/gigoteuse-lune.svg',
      alt: 'Gigoteuse violette avec une lune jaune',
    },
    ages: '0–3 · 3–6 · 6–12 mois',
    amount: 59,
    compareAtAmount: 69,
    available: 2,
  },
  {
    productId: '1d6c2f0e-5b1a-4c8e-9f00-000000000003',
    name: 'Doudou lapin Câlin',
    image: {
      src: '/illustrations/samples/doudou-lapin.svg',
      alt: 'Doudou lapin blanc aux oreilles roses',
    },
    ages: '0 à 24 mois',
    amount: 29,
    badge: 'Lavable à 40°',
    available: 12,
  },
  {
    productId: '1d6c2f0e-5b1a-4c8e-9f00-000000000004',
    name: 'Biberon en verre 240 ml',
    image: { src: '/illustrations/samples/biberon-verre.svg', alt: 'Biberon en verre avec tétine jaune' },
    ages: '0–3 · 3–6 mois',
    amount: 22,
    available: 0,
  },
];
