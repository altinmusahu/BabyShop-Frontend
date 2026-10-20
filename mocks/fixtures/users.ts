import { products } from './catalog';

/** Demo customer. Sign in with sara.meier@exemple.ch and the password below. */
export const DEMO_PASSWORD = 'petitbonheur';

export type MockUser = {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  preferredLanguage: string;
  marketingConsent: boolean;
  createdAt: string;
  passwordChangedAt: string;
  googleLinked: boolean;
};

export const SARA_ID = '3f8a2b10-0000-4000-8000-000000000001';

export const users: MockUser[] = [
  {
    id: SARA_ID,
    email: 'sara.meier@exemple.ch',
    password: DEMO_PASSWORD,
    firstName: 'Sara',
    lastName: 'Meier',
    phoneNumber: '+41790000000',
    preferredLanguage: 'fr',
    marketingConsent: true,
    createdAt: '2026-08-12T09:20:00Z',
    passwordChangedAt: '2026-08-19T09:20:00Z',
    googleLinked: true,
  },
];

/** UserResponseDto, plus the account page's extras (docs/api-needs.md). */
export function userResponse(user: MockUser) {
  return {
    id: user.id,
    email: user.email,
    emailConfirmed: true,
    firstName: user.firstName,
    lastName: user.lastName,
    phoneNumber: user.phoneNumber,
    preferredLanguage: user.preferredLanguage,
    role: 'Customer',
    status: 'Active',
    marketingConsent: user.marketingConsent,
    createdAt: user.createdAt,
    passwordChangedAt: user.passwordChangedAt,
    googleLinked: user.googleLinked,
  };
}

export type MockAddress = {
  id: string;
  label: string | null;
  firstName: string;
  lastName: string;
  company: string | null;
  street: string;
  houseNumber: string | null;
  addressLine2: string | null;
  postalCode: string;
  city: string;
  canton: string | null;
  countryCode: string;
  phoneNumber: string | null;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
};

export const addresses = new Map<string, MockAddress[]>([
  [
    SARA_ID,
    [
      {
        id: 'ad000000-0000-4000-8000-000000000001',
        label: 'Domicile',
        firstName: 'Sara',
        lastName: 'Meier',
        company: null,
        street: 'Rue du Marché',
        houseNumber: '12',
        addressLine2: null,
        postalCode: '1003',
        city: 'Lausanne',
        canton: 'VD',
        countryCode: 'CH',
        phoneNumber: '+41790000000',
        isDefaultShipping: true,
        isDefaultBilling: true,
      },
      {
        id: 'ad000000-0000-4000-8000-000000000002',
        label: 'Hôpital, pour le jour J',
        firstName: 'Sara',
        lastName: 'Meier',
        company: 'Maternité du CHUV',
        street: 'Avenue Pierre-Decker',
        houseNumber: '2',
        addressLine2: 'Service maternité',
        postalCode: '1011',
        city: 'Lausanne',
        canton: 'VD',
        countryCode: 'CH',
        phoneNumber: null,
        isDefaultShipping: false,
        isDefaultBilling: false,
      },
    ],
  ],
]);

export type MockChild = {
  id: string;
  nickname: string | null;
  dueDate: string | null;
  birthDate: string | null;
};

export const children = new Map<string, MockChild[]>([
  [
    SARA_ID,
    [
      {
        id: 'cd000000-0000-4000-8000-000000000001',
        nickname: null,
        dueDate: '2027-02-14',
        birthDate: null,
      },
    ],
  ],
]);

export const preferences = new Map([
  [SARA_ID, { newsletter: true, ageTips: true, stockAlerts: true, deliverySms: false }],
]);

const productId = (slug: string) =>
  products.find((product) => product.slug === slug)?.productId ?? '';

export const wishlists = new Map<
  string,
  { id: string; productId: string; createdAt: string; backInStock: boolean }[]
>([
  [
    SARA_ID,
    [
      ['gigoteuse-ete', true],
      ['couverture-soleil', false],
      ['pyjama-petit-coeur', false],
      ['hochet-hetre', false],
      ['bavoirs-bandana', false],
      ['poussette-citadine', false],
    ].map(([slug, backInStock], index) => ({
      id: `e1000000-0000-4000-8000-00000000000${String(index + 1)}`,
      productId: productId(String(slug)),
      createdAt: '2026-09-20T10:00:00Z',
      backInStock: backInStock === true,
    })),
  ],
]);

/** Access tokens handed out by the mock login, mapped to the user they belong to. */
export const sessions = new Map<string, string>();

/** Reset links sent by "Mot de passe oublié". */
export const resetTokens = new Map<string, string>();
