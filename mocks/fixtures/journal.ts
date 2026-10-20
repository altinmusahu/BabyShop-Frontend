import { products } from './catalog';

type Tint = 'peche' | 'menthe' | 'ciel' | 'soleil' | 'coeur';

export const topics = [
  { slug: 'grossesse', name: 'Grossesse' },
  { slug: 'sommeil', name: 'Sommeil' },
  { slug: 'repas', name: 'Repas' },
  { slug: 'vetements', name: 'Vêtements' },
  { slug: 'preparer-arrivee', name: 'Préparer l’arrivée' },
  { slug: 'eveil', name: 'Éveil' },
];

export type ArticleBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | {
      type: 'table';
      caption: string;
      columns: string[];
      rows: string[][];
      highlightRow: number | null;
    }
  | { type: 'tip'; text: string };

type MockArticle = {
  slug: string;
  title: string;
  excerpt: string;
  topic: string;
  readingMinutes: number;
  illustration: string;
  tint: Tint;
  featured: boolean;
  publishedAt: string;
  author: string;
  blocks: ArticleBlock[];
  citedSlugs: string[];
};

const basic = (lead: string, heading: string, body: string, tip: string): ArticleBlock[] => [
  { type: 'paragraph', text: lead },
  { type: 'heading', text: heading },
  { type: 'paragraph', text: body },
  { type: 'tip', text: tip },
];

export const articles: MockArticle[] = [
  {
    slug: 'quel-tog-choisir',
    title: 'Quel TOG choisir selon la température de la chambre ?',
    excerpt: 'Un petit repère pour habiller bébé la nuit, saison par saison.',
    topic: 'sommeil',
    readingMinutes: 6,
    illustration: '/illustrations/moon.svg',
    tint: 'ciel',
    featured: true,
    publishedAt: '2026-10-02T08:00:00Z',
    author: 'l’équipe babyin',
    citedSlugs: ['gigoteuse-lune', 'gigoteuse-ete'],
    blocks: [
      {
        type: 'paragraph',
        text: 'Le TOG mesure la chaleur d’un textile. Plus le chiffre est élevé, plus la gigoteuse est chaude. Le plus simple est de regarder le thermomètre de la chambre, puis d’ajuster ce que bébé porte en dessous.',
      },
      { type: 'heading', text: 'Le tableau à garder sous la main' },
      {
        type: 'table',
        caption: 'Gigoteuse et vêtements selon la température de la chambre',
        columns: ['Température', 'Gigoteuse', 'En dessous'],
        rows: [
          ['Plus de 24 °C', '0.5 TOG', 'Body manches courtes'],
          ['20 à 24 °C', '1.0 TOG', 'Body manches longues'],
          ['16 à 20 °C', '2.5 TOG', 'Body + pyjama léger'],
          ['Moins de 16 °C', '3.5 TOG', 'Body + pyjama chaud'],
        ],
        highlightRow: 2,
      },
      { type: 'heading', text: 'Comment savoir si bébé a trop chaud ?' },
      {
        type: 'paragraph',
        text: 'Touchez sa nuque ou son dos plutôt que ses mains, qui sont souvent fraîches. S’il transpire, retirez une couche.',
      },
      {
        type: 'tip',
        text: 'Le conseil de l’équipe : prévoyez deux gigoteuses du même TOG, pour en avoir toujours une propre.',
      },
    ],
  },
  {
    slug: 'valise-maternite',
    title: 'La valise de maternité : la liste complète',
    excerpt: 'Ce qu’il faut vraiment pour vous, pour bébé, et ce qui peut rester à la maison.',
    topic: 'preparer-arrivee',
    readingMinutes: 8,
    illustration: '/illustrations/gift-box.svg',
    tint: 'peche',
    featured: false,
    publishedAt: '2026-09-24T08:00:00Z',
    author: 'l’équipe babyin',
    citedSlugs: ['coffret-premier-jour', 'bonnet-cotele'],
    blocks: basic(
      'Préparez la valise vers la 34e semaine : elle attend tranquillement près de la porte.',
      'Pour bébé',
      'Trois bodies et trois pyjamas en 50/56, un bonnet, des chaussettes, un lange et une couverture pour le retour.',
      'Le conseil de l’équipe : lavez les premiers vêtements une fois à 30°, sans adoucissant.',
    ),
  },
  {
    slug: 'tailles-bebe-expliquees',
    title: '50/56, 62/68… les tailles bébé expliquées simplement',
    excerpt: 'La taille correspond à la longueur de bébé en centimètres, pas à son âge.',
    topic: 'vetements',
    readingMinutes: 4,
    illustration: '/illustrations/onesie-green.svg',
    tint: 'menthe',
    featured: false,
    publishedAt: '2026-09-15T08:00:00Z',
    author: 'l’équipe babyin',
    citedSlugs: ['body-croise', 'pyjama-petit-coeur'],
    blocks: basic(
      'En Suisse, la taille d’un vêtement bébé est la longueur de l’enfant, mesurée allongé.',
      'Pourquoi deux chiffres ?',
      '50/56 couvre les bébés de 45 à 56 cm. Les marques regroupent les tailles qui ne servent que quelques semaines.',
      'Le conseil de l’équipe : en cas de doute, prenez la taille au-dessus.',
    ),
  },
  {
    slug: 'biberon-verre-ou-plastique',
    title: 'Biberon en verre ou en plastique : que choisir ?',
    excerpt: 'Poids, solidité, entretien : les deux ont leurs avantages.',
    topic: 'repas',
    readingMinutes: 5,
    illustration: '/illustrations/bottle.svg',
    tint: 'soleil',
    featured: false,
    publishedAt: '2026-09-05T08:00:00Z',
    author: 'l’équipe babyin',
    citedSlugs: ['biberon-verre'],
    blocks: basic(
      'Le verre ne garde ni odeur ni rayure ; le plastique sans BPA est plus léger dans le sac.',
      'À la maison et en balade',
      'Beaucoup de parents gardent un biberon en verre à la maison et un en plastique pour sortir.',
      'Le conseil de l’équipe : changez les tétines tous les deux mois.',
    ),
  },
  {
    slug: 'assurer-bebe-avant-naissance',
    title: 'Assurer bébé avant la naissance : pourquoi c’est important',
    excerpt:
      'Inscrire votre enfant avant sa naissance lui garantit la complémentaire sans questionnaire.',
    topic: 'grossesse',
    readingMinutes: 7,
    illustration: '/illustrations/moon-coeur.svg',
    tint: 'coeur',
    featured: false,
    publishedAt: '2026-08-28T08:00:00Z',
    author: 'l’équipe babyin',
    citedSlugs: [],
    blocks: basic(
      'L’assurance de base est obligatoire dès la naissance ; les complémentaires peuvent poser des questions de santé.',
      'Le bon moment',
      'Une inscription pendant la grossesse évite toute réserve, quelle que soit la santé du bébé à la naissance.',
      'Le conseil de l’équipe : comparez les primes sur babyin.ch, c’est gratuit.',
    ),
  },
  {
    slug: 'jouets-0-6-mois',
    title: 'Les jouets utiles de 0 à 6 mois (et ceux qui attendront)',
    excerpt: 'Bébé a surtout besoin de contrastes, de sons doux et de vos bras.',
    topic: 'eveil',
    readingMinutes: 4,
    illustration: '/illustrations/rattle.svg',
    tint: 'ciel',
    featured: false,
    publishedAt: '2026-08-20T08:00:00Z',
    author: 'l’équipe babyin',
    citedSlugs: ['hochet-hetre', 'mobile-nuages'],
    blocks: basic(
      'Les premières semaines, un mobile et un doudou suffisent largement.',
      'Vers trois mois',
      'Un hochet léger qui tient dans la main, puis un anneau de dentition à mettre au frais.',
      'Le conseil de l’équipe : moins de jouets, mais à portée de main.',
    ),
  },
  {
    slug: 'liste-naissance-essentiels',
    title: 'Liste de naissance : les 15 essentiels vraiment utiles',
    excerpt: 'Ce que les parents utilisent tous les jours, d’après notre équipe.',
    topic: 'preparer-arrivee',
    readingMinutes: 6,
    illustration: '/illustrations/stroller.svg',
    tint: 'soleil',
    featured: false,
    publishedAt: '2026-08-12T08:00:00Z',
    author: 'l’équipe babyin',
    citedSlugs: ['porte-bebe', 'gigoteuse-lune'],
    blocks: basic(
      'Une bonne liste mélange petits prix et un ou deux gros cadeaux à offrir à plusieurs.',
      'Les indispensables',
      'Gigoteuses, bodies en plusieurs tailles, langes, porte-bébé, veilleuse douce et une couverture.',
      'Le conseil de l’équipe : ajoutez une participation libre pour la poussette.',
    ),
  },
];

const productIds = (slugs: string[]) =>
  slugs.flatMap((slug) => products.find((product) => product.slug === slug)?.productId ?? []);

export function articleSummary(article: MockArticle) {
  const topic = topics.find((candidate) => candidate.slug === article.topic) ?? {
    slug: article.topic,
    name: article.topic,
  };
  return {
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    topic,
    readingMinutes: article.readingMinutes,
    illustrationUrl: article.illustration,
    tint: article.tint,
    featured: article.featured,
    publishedAt: article.publishedAt,
  };
}

export function articleDetails(article: MockArticle) {
  return {
    ...articleSummary(article),
    author: article.author,
    blocks: article.blocks,
    citedProductIds: productIds(article.citedSlugs),
  };
}
