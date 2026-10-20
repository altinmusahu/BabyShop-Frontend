import { ageRanges } from './ageRanges';

type Language = 'fr' | 'de' | 'it' | 'en';
type AgeCode = '0-3' | '3-6' | '6-12' | '12-24';
type Swatch = 'blanc' | 'peche' | 'menthe' | 'ciel' | 'pervenche' | 'soleil' | 'coeur';
type Tint = 'peche' | 'menthe' | 'ciel' | 'soleil' | 'coeur';

export const ageRangeId = (code: AgeCode) => {
  const range = ageRanges.find((candidate) => candidate.code === code);
  if (!range) throw new Error(`Unknown age range ${code}`);
  return range.id;
};

type CategorySeed = {
  slug: string;
  names: Record<Language, string>;
  tint: Tint;
  description: string;
  subcategories: { slug: string; name: string }[];
  advice: { title: string; body: string } | null;
};

const categorySeeds: CategorySeed[] = [
  {
    slug: 'vetements',
    names: { fr: 'Vêtements', de: 'Kleidung', it: 'Abbigliamento', en: 'Clothing' },
    tint: 'peche',
    description:
      'Bodies, pyjamas, bonnets et chaussettes en coton bio, de la naissance à 24 mois. Toutes les tailles sont indiquées avec l’âge.',
    subcategories: [
      { slug: 'bodies', name: 'Bodies' },
      { slug: 'pyjamas', name: 'Pyjamas' },
      { slug: 'bonnets', name: 'Bonnets' },
      { slug: 'chaussettes', name: 'Chaussettes' },
      { slug: 'ensembles', name: 'Ensembles' },
    ],
    advice: {
      title: 'Bien choisir les vêtements de bébé',
      body: 'Prévoyez 6 à 8 bodies par taille : bébé grandit vite les premiers mois. En cas de doute, prenez la taille au-dessus.',
    },
  },
  {
    slug: 'sommeil',
    names: { fr: 'Sommeil', de: 'Schlafen', it: 'Nanna', en: 'Sleep' },
    tint: 'ciel',
    description:
      'Gigoteuses adaptées à la température de la chambre, couvertures douces et veilleuses à lumière chaude.',
    subcategories: [
      { slug: 'gigoteuses', name: 'Gigoteuses' },
      { slug: 'couvertures', name: 'Couvertures' },
      { slug: 'veilleuses', name: 'Veilleuses' },
    ],
    advice: {
      title: 'Quel TOG pour quelle saison ?',
      body: '0.5 TOG au-dessus de 24 °C, 1.0 TOG entre 20 et 24 °C, 2.5 TOG entre 16 et 20 °C.',
    },
  },
  {
    slug: 'repas',
    names: { fr: 'Repas', de: 'Essen', it: 'Pappa', en: 'Mealtime' },
    tint: 'menthe',
    description: 'Biberons en verre, bavoirs qui lavent bien et premières cuillères en silicone.',
    subcategories: [
      { slug: 'biberons', name: 'Biberons' },
      { slug: 'bavoirs', name: 'Bavoirs' },
      { slug: 'vaisselle', name: 'Vaisselle' },
    ],
    advice: null,
  },
  {
    slug: 'eveil',
    names: { fr: 'Éveil', de: 'Spielen', it: 'Gioco', en: 'Play' },
    tint: 'soleil',
    description: 'Hochets en bois, doudous lavables et mobiles pour les premiers regards.',
    subcategories: [
      { slug: 'hochets', name: 'Hochets' },
      { slug: 'doudous', name: 'Doudous' },
      { slug: 'mobiles', name: 'Mobiles' },
    ],
    advice: null,
  },
  {
    slug: 'balade',
    names: { fr: 'Balade', de: 'Unterwegs', it: 'Passeggio', en: 'Outings' },
    tint: 'coeur',
    description: 'Poussettes citadines et porte-bébés pour les premières sorties.',
    subcategories: [
      { slug: 'poussettes', name: 'Poussettes' },
      { slug: 'porte-bebes', name: 'Porte-bébés' },
    ],
    advice: null,
  },
  {
    slug: 'cadeaux',
    names: { fr: 'Cadeaux', de: 'Geschenke', it: 'Regali', en: 'Gifts' },
    tint: 'peche',
    description: 'Coffrets naissance prêts à offrir, avec une carte écrite à la main.',
    subcategories: [{ slug: 'coffrets', name: 'Coffrets' }],
    advice: null,
  },
];

export const categories = categorySeeds.map((category, index) => ({
  ...category,
  categoryId: `c0a7e1d2-0000-4000-8000-00000000000${String(index + 1)}`,
  sortOrder: index + 1,
  imageUrl: `/mocks/categories/${category.slug}.svg`,
}));
export type MockCategory = (typeof categories)[number];

export const categoryId = (slug: string) =>
  categories.find((category) => category.slug === slug)?.categoryId ?? '';

/** CategoryTanslationsResponseDto plus the fields in docs/api-needs.md. */
export function categoryResponse(category: MockCategory, language: Language) {
  return {
    categoryTranslationId: `${category.categoryId}:${language}`,
    categoryId: category.categoryId,
    language,
    name: category.names[language],
    description: category.description,
    metaTitle: null,
    metaDescription: null,
    slug: category.slug,
    imageUrl: category.imageUrl,
    sortOrder: category.sortOrder,
  };
}

export function categoryDetails(category: MockCategory, language: Language) {
  return {
    ...categoryResponse(category, language),
    tint: category.tint,
    subcategories: category.subcategories,
    advice: category.advice,
  };
}

/** Clothing sizes as Swiss shops write them, with the age they usually fit. */
const sizeTable: Record<string, { age: AgeCode; hint: string }> = {
  '44': { age: '0-3', hint: 'Prématuré' },
  '50/56': { age: '0-3', hint: '0–1 mois' },
  '62': { age: '0-3', hint: '1–3 mois' },
  '68': { age: '3-6', hint: '3–6 mois' },
  '74': { age: '6-12', hint: '6–9 mois' },
  '80': { age: '6-12', hint: '9–12 mois' },
  '86/92': { age: '12-24', hint: '12–24 mois' },
  '60 cm': { age: '0-3', hint: '0–6 mois' },
  '70 cm': { age: '6-12', hint: '6–18 mois' },
  '90 cm': { age: '12-24', hint: '18–36 mois' },
};

type Colour = { label: string; swatch: Swatch; image?: string };
type VariantSeed = { size: string | null; colour: Colour; available: number };

/** Every size in every colour; `stock` overrides `size|swatch` (default 12). */
function grid(
  sizes: string[],
  colours: Colour[],
  stock: Record<string, number> = {},
): VariantSeed[] {
  return colours.flatMap((colour) =>
    sizes.map((size) => ({ size, colour, available: stock[`${size}|${colour.swatch}`] ?? 12 })),
  );
}
const oneSize = (colour: Colour, available: number): VariantSeed[] => [
  { size: null, colour, available },
];

type ProductSeed = {
  slug: string;
  name: string;
  category: string;
  subcategory: string;
  ages: AgeCode[];
  price: number;
  compareAtPrice?: number;
  isOrganic?: boolean;
  isNew?: boolean;
  badge?: { label: string; tone: 'offer' | 'info' };
  materials: string[];
  imageAlt: string;
  description: string;
  care: string;
  certification?: string;
  placeholderPhoto?: boolean;
  variants: VariantSeed[];
};

const lait: Colour = { label: 'Lait & cœur', swatch: 'blanc', image: 'body-croise' };
const pervenche: Colour = { label: 'Pervenche', swatch: 'pervenche' };
const unique = (label: string, swatch: Swatch): Colour => ({ label, swatch });

const seeds: ProductSeed[] = [
  {
    slug: 'body-croise',
    name: 'Body croisé en coton bio',
    category: 'vetements',
    subcategory: 'bodies',
    ages: ['0-3', '3-6'],
    price: 24.9,
    isOrganic: true,
    materials: ['coton-bio'],
    imageAlt: 'Body croisé blanc avec un cœur rose',
    description:
      'Body à manches longues en jersey de coton bio, coupe croisée pour un habillage tout en douceur. Coutures plates, étiquette imprimée pour éviter les frottements.',
    care: '100 % coton bio certifié GOTS. Lavage à 40°, séchage à basse température.',
    certification: 'Coton bio GOTS',
    placeholderPhoto: true,
    variants: grid(
      ['44', '50/56', '62', '68', '74'],
      [
        lait,
        { label: 'Soleil', swatch: 'soleil', image: 'body-croise-soleil' },
        { label: 'Menthe', swatch: 'menthe', image: 'body-croise-menthe' },
        { label: 'Ciel', swatch: 'ciel', image: 'body-croise-ciel' },
      ],
      { '50/56|blanc': 4, '62|blanc': 26, '68|blanc': 18, '74|blanc': 0 },
    ),
  },
  {
    slug: 'gigoteuse-lune',
    name: 'Gigoteuse Lune 2.5 TOG',
    category: 'sommeil',
    subcategory: 'gigoteuses',
    ages: ['0-3', '3-6', '6-12'],
    price: 69,
    isOrganic: true,
    isNew: true,
    badge: { label: 'Nouveau', tone: 'offer' },
    materials: ['coton-bio'],
    imageAlt: 'Gigoteuse violette avec une lune jaune',
    description:
      'Gigoteuse ouatinée 2.5 TOG pour une chambre entre 16 et 20 °C. Zip latéral sur toute la longueur et pressions aux épaules.',
    care: 'Coton bio, garnissage polyester recyclé. Lavage à 40°.',
    variants: grid(['60 cm', '70 cm', '90 cm'], [pervenche], { '60 cm|pervenche': 3 }),
  },
  {
    slug: 'couverture-soleil',
    name: 'Couverture tricotée Soleil',
    category: 'sommeil',
    subcategory: 'couvertures',
    ages: ['0-3', '3-6', '6-12', '12-24'],
    price: 54,
    isOrganic: true,
    materials: ['coton-bio'],
    imageAlt: 'Couverture jaune tricotée',
    description: 'Grande couverture tricotée, 80 × 100 cm, pour le berceau puis la poussette.',
    care: 'Coton bio. Lavage à 30°, à plat.',
    variants: oneSize(unique('Soleil', 'soleil'), 8),
  },
  {
    slug: 'hochet-hetre',
    name: 'Hochet en bois de hêtre',
    category: 'eveil',
    subcategory: 'hochets',
    ages: ['3-6', '6-12', '12-24'],
    price: 18.5,
    materials: ['bois'],
    imageAlt: 'Hochet rond vert menthe',
    description: 'Hochet en hêtre suisse, peint avec des couleurs à base d’eau.',
    care: 'Bois brut et peinture à l’eau. Essuyer avec un linge humide.',
    variants: oneSize(unique('Menthe', 'menthe'), 20),
  },
  {
    slug: 'biberon-verre',
    name: 'Biberon en verre 240 ml',
    category: 'repas',
    subcategory: 'biberons',
    ages: ['0-3', '3-6', '6-12', '12-24'],
    price: 22,
    materials: ['verre'],
    imageAlt: 'Biberon en verre avec tétine jaune',
    description: 'Biberon en verre borosilicate, tétine débit lent en silicone.',
    care: 'Verre borosilicate, tétine silicone. Passe au lave-vaisselle et au stérilisateur.',
    variants: oneSize(unique('Transparent', 'blanc'), 15),
  },
  {
    slug: 'bonnet-cotele',
    name: 'Bonnet naissance côtelé',
    category: 'vetements',
    subcategory: 'bonnets',
    ages: ['0-3'],
    price: 16.9,
    isOrganic: true,
    materials: ['coton-bio'],
    imageAlt: 'Bonnet pêche côtelé',
    description: 'Le premier bonnet de la maternité, en maille côtelée qui ne serre pas.',
    care: 'Coton bio. Lavage à 30°.',
    variants: grid(['44', '50/56'], [unique('Pêche', 'peche')], { '50/56|peche': 3 }),
  },
  {
    slug: 'doudou-lapin',
    name: 'Doudou lapin Câlin',
    category: 'eveil',
    subcategory: 'doudous',
    ages: ['0-3', '3-6', '6-12', '12-24'],
    price: 29,
    badge: { label: 'Lavable 40°', tone: 'info' },
    materials: ['coton-bio'],
    imageAlt: 'Doudou lapin blanc aux oreilles roses',
    description: 'Un lapin tout doux aux oreilles qui se mâchouillent, brodé plutôt que cousu.',
    care: 'Coton bio, rembourrage polyester. Lavage à 40° dans un filet.',
    variants: oneSize(unique('Blanc', 'blanc'), 12),
  },
  {
    slug: 'coffret-premier-jour',
    name: 'Coffret « Premier jour »',
    category: 'cadeaux',
    subcategory: 'coffrets',
    ages: ['0-3'],
    price: 89,
    badge: { label: 'Idée cadeau', tone: 'offer' },
    materials: ['coton-bio'],
    imageAlt: 'Coffret cadeau pêche avec ruban violet',
    description:
      'Body et bonnet en coton bio taille 50/56, lange en mousseline et doudou lapin, dans une boîte prête à offrir.',
    care: 'Voir chaque article.',
    variants: oneSize(unique('Pêche', 'peche'), 6),
  },
  {
    slug: 'pyjama-petit-coeur',
    name: 'Pyjama zippé Petit cœur',
    category: 'vetements',
    subcategory: 'pyjamas',
    ages: ['0-3', '3-6', '6-12'],
    price: 34.9,
    isOrganic: true,
    isNew: true,
    badge: { label: 'Nouveau', tone: 'offer' },
    materials: ['coton-bio'],
    imageAlt: 'Pyjama violet avec un cœur jaune',
    description: 'Pyjama à pieds avec zip à double curseur, pour les changes de nuit sans réveil.',
    care: 'Coton bio. Lavage à 40°.',
    variants: grid(['50/56', '62', '68', '74'], [pervenche], { '62|pervenche': 3 }),
  },
  {
    slug: 'bavoirs-bandana',
    name: 'Bavoirs bandana, lot de 3',
    category: 'repas',
    subcategory: 'bavoirs',
    ages: ['3-6', '6-12', '12-24'],
    price: 19.9,
    isOrganic: true,
    materials: ['coton-bio'],
    imageAlt: 'Bavoir bandana bleu ciel',
    description: 'Trois bavoirs bandana doublés, avec deux pressions pour grandir avec bébé.',
    care: 'Coton bio, envers absorbant. Lavage à 60°.',
    variants: oneSize(unique('Ciel', 'ciel'), 30),
  },
  {
    slug: 'chaussettes',
    name: 'Chaussettes antidérapantes',
    category: 'vetements',
    subcategory: 'chaussettes',
    ages: ['6-12', '12-24'],
    price: 14.9,
    materials: ['coton-bio'],
    imageAlt: 'Paire de chaussettes menthe et pervenche',
    description: 'Deux paires avec picots sous la plante, pour les premiers pas à quatre pattes.',
    care: 'Coton bio et élasthanne. Lavage à 40°.',
    variants: grid(['74', '86/92'], [unique('Menthe', 'menthe')]),
  },
  {
    slug: 'gigoteuse-ete',
    name: 'Gigoteuse été 0.5 TOG',
    category: 'sommeil',
    subcategory: 'gigoteuses',
    ages: ['3-6', '6-12', '12-24'],
    price: 49,
    materials: ['mousseline'],
    imageAlt: 'Gigoteuse légère menthe',
    description: 'Gigoteuse légère en double gaze de coton, pour les nuits au-dessus de 24 °C.',
    care: 'Mousseline de coton. Lavage à 40°.',
    variants: grid(['70 cm', '90 cm'], [unique('Menthe', 'menthe')], { '70 cm|menthe': 4 }),
  },
  {
    slug: 'body-manches-courtes',
    name: 'Body manches courtes, lot de 3',
    category: 'vetements',
    subcategory: 'bodies',
    ages: ['0-3', '3-6'],
    price: 39,
    isOrganic: true,
    badge: { label: 'Lot', tone: 'info' },
    materials: ['coton-bio'],
    imageAlt: 'Body menthe à manches courtes',
    description: 'Trois bodies à manches courtes, pressions à l’épaule et à l’entrejambe.',
    care: 'Coton bio. Lavage à 40°.',
    variants: grid(['50/56', '62', '68'], [unique('Menthe', 'menthe')]),
  },
  {
    slug: 'bonnet-merinos',
    name: 'Bonnet laine mérinos',
    category: 'vetements',
    subcategory: 'bonnets',
    ages: ['3-6', '6-12'],
    price: 22,
    materials: ['laine-merinos'],
    imageAlt: 'Bonnet bleu ciel à pompon pervenche',
    description: 'Bonnet en mérinos extra-fin qui ne gratte pas, avec un petit pompon.',
    care: 'Laine mérinos. Lavage à la main à 30°.',
    variants: grid(['68', '74'], [unique('Ciel', 'ciel')]),
  },
  {
    slug: 'body-croise-soleil',
    name: 'Body croisé Soleil',
    category: 'vetements',
    subcategory: 'bodies',
    ages: ['0-3', '3-6'],
    price: 24.9,
    isOrganic: true,
    materials: ['coton-bio'],
    imageAlt: 'Body croisé jaune soleil',
    description: 'Le body croisé dans un jaune soleil, pour égayer les premières photos.',
    care: '100 % coton bio certifié GOTS. Lavage à 40°.',
    variants: grid(['50/56', '62', '68'], [unique('Soleil', 'soleil')]),
  },
  {
    slug: 'pyjama-nuage',
    name: 'Pyjama Nuage, coton bio',
    category: 'vetements',
    subcategory: 'pyjamas',
    ages: ['3-6', '6-12'],
    price: 34.9,
    compareAtPrice: 43.6,
    isOrganic: true,
    badge: { label: '−20 %', tone: 'offer' },
    materials: ['coton-bio'],
    imageAlt: 'Pyjama bleu ciel',
    description: 'Pyjama sans pieds, idéal avec des chaussettes antidérapantes.',
    care: 'Coton bio. Lavage à 40°.',
    variants: grid(['68', '74', '80'], [unique('Ciel', 'ciel')]),
  },
  {
    slug: 'chaussons-mousseline',
    name: 'Chaussons en mousseline',
    category: 'vetements',
    subcategory: 'chaussettes',
    ages: ['0-3'],
    price: 12.9,
    materials: ['mousseline'],
    imageAlt: 'Chaussons pêche et blancs',
    description: 'Des chaussons légers qui restent en place grâce à un élastique doux.',
    care: 'Mousseline de coton. Lavage à 40°.',
    variants: grid(['50/56', '62'], [unique('Pêche', 'peche')]),
  },
  {
    slug: 'ensemble-naissance',
    name: 'Ensemble naissance 3 pièces',
    category: 'vetements',
    subcategory: 'ensembles',
    ages: ['0-3'],
    price: 49,
    isOrganic: true,
    isNew: true,
    badge: { label: 'Nouveau', tone: 'offer' },
    materials: ['coton-bio'],
    imageAlt: 'Ensemble naissance pêche',
    description: 'Body, pantalon et bonnet assortis pour la sortie de la maternité.',
    care: 'Coton bio. Lavage à 30°.',
    variants: grid(['44', '50/56'], [unique('Pêche', 'peche')]),
  },
  {
    slug: 'body-soleil',
    name: 'Body manches longues Soleil',
    category: 'vetements',
    subcategory: 'bodies',
    ages: ['6-12', '12-24'],
    price: 26.9,
    isOrganic: true,
    materials: ['coton-bio'],
    imageAlt: 'Body jaune à manches longues',
    description: 'Body à manches longues pour les plus grands, encolure américaine.',
    care: 'Coton bio. Lavage à 40°.',
    variants: grid(['74', '80', '86/92'], [unique('Soleil', 'soleil')], {
      '74|soleil': 0,
      '80|soleil': 0,
      '86/92|soleil': 0,
    }),
  },
  {
    slug: 'gigoteuse-nuage',
    name: 'Gigoteuse 1.0 TOG Nuage',
    category: 'sommeil',
    subcategory: 'gigoteuses',
    ages: ['0-3', '3-6', '6-12'],
    price: 59,
    isOrganic: true,
    materials: ['coton-bio'],
    imageAlt: 'Gigoteuse bleu ciel avec un point jaune',
    description: 'Gigoteuse mi-saison 1.0 TOG pour une chambre entre 20 et 24 °C.',
    care: 'Coton bio. Lavage à 40°.',
    variants: grid(['60 cm', '70 cm'], [unique('Ciel', 'ciel')]),
  },
  {
    slug: 'gigoteuse-naissance',
    name: 'Gigoteuse naissance Soleil',
    category: 'sommeil',
    subcategory: 'gigoteuses',
    ages: ['0-3', '3-6'],
    price: 64,
    isOrganic: true,
    materials: ['coton-bio'],
    imageAlt: 'Gigoteuse naissance jaune soleil',
    description: 'Gigoteuse 2.5 TOG avec emmaillotage intégré pour les premières semaines.',
    care: 'Coton bio. Lavage à 40°.',
    variants: grid(['60 cm'], [unique('Soleil', 'soleil')]),
  },
  {
    slug: 'veilleuse-lune',
    name: 'Veilleuse Lune à lumière ambrée',
    category: 'sommeil',
    subcategory: 'veilleuses',
    ages: ['0-3', '3-6', '6-12', '12-24'],
    price: 39,
    materials: ['silicone'],
    imageAlt: 'Veilleuse en forme de lune jaune',
    description:
      'Lumière chaude qui ne réveille pas, rechargeable par USB-C, 10 heures d’autonomie.',
    care: 'Silicone alimentaire. Essuyer avec un linge humide.',
    variants: oneSize(unique('Soleil', 'soleil'), 14),
  },
  {
    slug: 'cuillere-silicone',
    name: 'Cuillères en silicone, lot de 2',
    category: 'repas',
    subcategory: 'vaisselle',
    ages: ['6-12', '12-24'],
    price: 12.5,
    materials: ['silicone'],
    imageAlt: 'Cuillère pêche au manche pervenche',
    description: 'Deux cuillères souples pour les premières purées.',
    care: 'Silicone alimentaire. Passe au lave-vaisselle.',
    variants: oneSize(unique('Pêche', 'peche'), 25),
  },
  {
    slug: 'assiette-ventouse',
    name: 'Assiette à ventouse Sourire',
    category: 'repas',
    subcategory: 'vaisselle',
    ages: ['6-12', '12-24'],
    price: 18,
    materials: ['silicone'],
    imageAlt: 'Assiette menthe avec un sourire',
    description: 'Assiette qui tient à la table, même quand bébé teste la gravité.',
    care: 'Silicone alimentaire. Passe au micro-ondes et au lave-vaisselle.',
    variants: oneSize(unique('Menthe', 'menthe'), 18),
  },
  {
    slug: 'anneau-dentition',
    name: 'Anneau de dentition Cœur',
    category: 'eveil',
    subcategory: 'hochets',
    ages: ['3-6', '6-12'],
    price: 14.9,
    materials: ['silicone'],
    imageAlt: 'Anneau de dentition rose',
    description: 'Anneau texturé à mettre au frais pour soulager les gencives.',
    care: 'Silicone alimentaire. Rincer à l’eau chaude.',
    variants: oneSize(unique('Cœur', 'coeur'), 22),
  },
  {
    slug: 'mobile-nuages',
    name: 'Mobile Nuages et étoile',
    category: 'eveil',
    subcategory: 'mobiles',
    ages: ['0-3', '3-6'],
    price: 45,
    materials: ['coton-bio'],
    imageAlt: 'Mobile avec deux nuages et une étoile',
    description: 'Mobile en feutrine à suspendre au-dessus du lit, sans musique ni piles.',
    care: 'Feutrine de laine. Dépoussiérer délicatement.',
    variants: oneSize(unique('Ciel', 'ciel'), 9),
  },
  {
    slug: 'poussette-citadine',
    name: 'Poussette citadine Compacte',
    category: 'balade',
    subcategory: 'poussettes',
    ages: ['0-3', '3-6', '6-12', '12-24'],
    price: 690,
    materials: [],
    imageAlt: 'Poussette citadine rose et blanche',
    description:
      'Poussette pliable d’une main, compatible avec les trams et les petits ascenseurs.',
    care: 'Housse lavable à 30°.',
    variants: oneSize(unique('Cœur', 'coeur'), 0),
  },
  {
    slug: 'porte-bebe',
    name: 'Porte-bébé physiologique',
    category: 'balade',
    subcategory: 'porte-bebes',
    ages: ['0-3', '3-6', '6-12'],
    price: 129,
    isOrganic: true,
    materials: ['coton-bio'],
    imageAlt: 'Porte-bébé pervenche',
    description: 'Porte-bébé ventral et dorsal, assise réglable de 3,5 à 15 kg.',
    care: 'Coton bio. Lavage à 30°.',
    variants: oneSize(pervenche, 7),
  },
  {
    slug: 'coffret-douceur',
    name: 'Coffret Douceur du soir',
    category: 'cadeaux',
    subcategory: 'coffrets',
    ages: ['0-3', '3-6'],
    price: 69,
    badge: { label: 'Idée cadeau', tone: 'offer' },
    materials: ['coton-bio'],
    imageAlt: 'Coffret cadeau menthe avec ruban violet',
    description: 'Une gigoteuse 1.0 TOG, une veilleuse Lune et un lange, pour des soirées calmes.',
    care: 'Voir chaque article.',
    variants: oneSize(unique('Menthe', 'menthe'), 5),
  },
  {
    slug: 'lange-mousseline',
    name: 'Langes en mousseline, lot de 3',
    category: 'sommeil',
    subcategory: 'couvertures',
    ages: ['0-3', '3-6'],
    price: 24,
    isOrganic: true,
    materials: ['mousseline'],
    imageAlt: 'Lange en mousseline menthe',
    description: 'Trois grands langes 120 × 120 cm : emmaillotage, sieste, allaitement.',
    care: 'Mousseline de coton bio. Lavage à 60°.',
    variants: oneSize(unique('Menthe', 'menthe'), 40),
  },
];

const pad = (value: number, length: number) => String(value).padStart(length, '0');

export const products = seeds.map((seed, offset) => {
  const index = offset + 1;
  const id = `9e51b7a4-0000-4000-8000-0000000000${pad(index, 2)}`;
  return {
    ...seed,
    productId: id,
    categoryId: categoryId(seed.category),
    imageUrl: `/mocks/products/${seed.slug}.svg`,
    variants: seed.variants.map((variant, position) => {
      const size = variant.size ? sizeTable[variant.size] : undefined;
      return {
        id: `7a2c9f10-0000-4000-8000-0000000${pad(index, 2)}${pad(position, 3)}`,
        barcode: `76100000${pad(index, 2)}${String(position)}`,
        ageRangeId: size ? ageRangeId(size.age) : null,
        size: variant.size,
        ageHint: size?.hint ?? null,
        color: variant.colour.label,
        swatch: variant.colour.swatch,
        image: variant.colour.image ?? seed.slug,
        price: seed.price,
        compareAtPrice: seed.compareAtPrice ?? null,
        weightGrams: null,
        isActive: true,
        sortOrder: position + 1,
        available: variant.available,
      };
    }),
  };
});

export type MockProduct = (typeof products)[number];
export type MockVariant = MockProduct['variants'][number];

export const materialLabels: Record<string, string> = {
  'coton-bio': 'Coton bio',
  'laine-merinos': 'Laine mérinos',
  mousseline: 'Mousseline',
  bois: 'Bois de hêtre',
  verre: 'Verre',
  silicone: 'Silicone',
};

export const swatchLabels: Record<Swatch, string> = {
  blanc: 'Blanc',
  peche: 'Pêche',
  menthe: 'Menthe',
  ciel: 'Ciel',
  pervenche: 'Pervenche',
  soleil: 'Soleil',
  coeur: 'Cœur',
};

export const findProduct = (productId: string) =>
  products.find((product) => product.productId === productId);

export function findVariant(variantId: string) {
  for (const product of products) {
    const variant = product.variants.find((candidate) => candidate.id === variantId);
    if (variant) return { product, variant };
  }
  return undefined;
}

/** "Lait & cœur · 50/56" — how a variant reads in carts and orders. */
export const variantName = (product: MockProduct, variant: MockVariant) =>
  [
    product.variants.some((other) => other.color !== variant.color) ? variant.color : null,
    variant.size,
  ]
    .filter(Boolean)
    .join(' · ') || null;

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
    slug: item.slug,
    primaryImageAlt: item.imageAlt,
    compareAtPrice: item.compareAtPrice ?? null,
    ageRangeIds: item.ages.map(ageRangeId),
    available,
    defaultVariantId:
      item.variants.find((variant) => variant.available > 0)?.id ?? item.variants[0]?.id ?? '',
    variantCount: item.variants.length,
    badge: item.badge ?? (item.isOrganic ? { label: 'Coton bio', tone: 'info' } : null),
    isNew: item.isNew ?? false,
  };
}

/** ProductDetailsResponseDto plus the product page's fields. */
export function productDetails(item: MockProduct, language: Language) {
  const category = categories.find((candidate) => candidate.slug === item.category);
  const subcategory = category?.subcategories.find(
    (candidate) => candidate.slug === item.subcategory,
  );
  const images = [...new Map(item.variants.map((variant) => [variant.image, variant])).values()];
  return {
    ...productListItem(item),
    language,
    description: item.description,
    care: item.care,
    certification: item.certification ?? null,
    placeholderPhoto: item.placeholderPhoto ?? false,
    metaTitle: `${item.name} pour bébé | babyin`,
    metaDescription: item.description,
    vatRate: 2.6,
    publishedAt: '2026-09-01T08:00:00Z',
    categorySlug: item.category,
    categoryName: category?.names[language] ?? '',
    subcategorySlug: item.subcategory,
    subcategoryName: subcategory?.name ?? '',
    reviewCount: 0,
    ratingAverage: null,
    variants: item.variants,
    images: images.map((variant, position) => ({
      id: `${item.productId.slice(0, -2)}i${String(position)}`,
      productVariantId: variant.id,
      fileUrl: `/mocks/products/${variant.image}.svg`,
      alt: `${item.imageAlt}${position > 0 ? `, coloris ${variant.color}` : ''}`,
      swatch: variant.swatch,
      isPrimary: position === 0,
    })),
  };
}

/** ShippingMethodResponseDto. The cheapest standard method sets "Livraison offerte dès CHF 80". */
export const shippingMethods = [
  {
    id: '5d1f0000-0000-4000-8000-000000000002',
    code: 'POST_PRIORITY',
    carrier: 'SwissPost',
    name: 'La Poste Priority',
    description: 'Livré le jour ouvrable suivant, si commandé avant 14 h',
    price: 9,
    freeShippingThreshold: 80,
    minDeliveryDays: 1,
    maxDeliveryDays: 1,
  },
  {
    id: '5d1f0000-0000-4000-8000-000000000001',
    code: 'POST_ECONOMY',
    carrier: 'SwissPost',
    name: 'La Poste Economy',
    description: '2 à 3 jours ouvrables',
    price: 7,
    freeShippingThreshold: 80,
    minDeliveryDays: 2,
    maxDeliveryDays: 3,
  },
  {
    id: '5d1f0000-0000-4000-8000-000000000003',
    code: 'POST_PICKUP',
    carrier: 'Pickup',
    name: 'Point de retrait ou automate My Post 24',
    description: 'Choisissez un lieu près de chez vous',
    price: 6,
    freeShippingThreshold: 80,
    minDeliveryDays: 1,
    maxDeliveryDays: 2,
  },
  {
    id: '5d1f0000-0000-4000-8000-000000000004',
    code: 'MATERNITY',
    carrier: 'SwissPost',
    name: 'Livraison à la maternité',
    description: 'Indiquez l’hôpital et le nom de la maman',
    price: 9,
    freeShippingThreshold: null,
    minDeliveryDays: 1,
    maxDeliveryDays: 1,
  },
  {
    id: '5d1f0000-0000-4000-8000-000000000005',
    code: 'LIECHTENSTEIN',
    carrier: 'SwissPost',
    name: 'Liechtenstein',
    description: '2 à 3 jours ouvrables',
    price: 12,
    freeShippingThreshold: null,
    minDeliveryDays: 2,
    maxDeliveryDays: 3,
  },
];
