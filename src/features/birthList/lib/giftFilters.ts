import type { GiftItem } from '../api/birthList';

export const tabs = ['disponibles', 'offerts', 'tout'] as const;
export type Tab = (typeof tabs)[number];
export const budgets = ['tous', 'moins-30', '30-60', 'plus-60'] as const;
export type Budget = (typeof budgets)[number];

const left = (item: GiftItem) => item.quantityWanted - item.quantityPurchased;

export const readTab = (value: string | null): Tab =>
  tabs.find((tab) => tab === value) ?? 'disponibles';
export const readBudget = (value: string | null): Budget =>
  budgets.find((budget) => budget === value) ?? 'tous';

/** The wishes of a tab and budget (prices compared, never added up). */
export function filterGifts(items: readonly GiftItem[], tab: Tab, budget: Budget): GiftItem[] {
  return items
    .filter((item) =>
      tab === 'tout' ? true : tab === 'offerts' ? left(item) <= 0 : left(item) > 0,
    )
    .filter((item) => {
      if (budget === 'moins-30') return item.price < 30;
      if (budget === '30-60') return item.price >= 30 && item.price <= 60;
      if (budget === 'plus-60') return item.price > 60;
      return true;
    })
    .toSorted((a, b) => Number(left(a) <= 0) - Number(left(b) <= 0));
}

/** Gifts per tab, counted in pieces as the parents' counter does (18 offered of 29). */
export function tabCounts(items: readonly GiftItem[]): Record<Tab, number> {
  const wanted = items.reduce((sum, item) => sum + item.quantityWanted, 0);
  const offered = items.reduce(
    (sum, item) => sum + Math.min(item.quantityPurchased, item.quantityWanted),
    0,
  );
  return { disponibles: wanted - offered, offerts: offered, tout: wanted };
}
