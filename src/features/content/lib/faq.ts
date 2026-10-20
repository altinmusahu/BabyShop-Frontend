/** Questions of the help page, in the order shown. Texts live in `help.faq.<id>` messages. */
export const faqIds = [
  'delivery',
  'size',
  'giftExchange',
  'payment',
  'maternity',
  'contribution',
  'abroad',
] as const;
export type FaqId = (typeof faqIds)[number];

/** Help topics and the questions or pages each one leads to. */
export const helpTopics = [
  { id: 'orders', tint: 'soleil' },
  { id: 'delivery', tint: 'menthe' },
  { id: 'returns', tint: 'peche' },
  { id: 'sizes', tint: 'coeur' },
  { id: 'birthList', tint: 'ciel' },
  { id: 'account', tint: 'soleil' },
] as const;
export type HelpTopicId = (typeof helpTopics)[number]['id'];
