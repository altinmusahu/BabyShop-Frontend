import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { api, pendingApi, unwrap, unwrapAs } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import type { Locale } from '@/shared/i18n/config';

export const themes = ['menthe', 'soleil', 'peche', 'ciel'] as const;
export type Theme = (typeof themes)[number];

/** GiftListItemResponseDto + the product it stands for (requested, docs/api-needs.md). */
export const giftItemSchema = z.object({
  id: z.string(),
  productVariantId: z.string(),
  productId: z.string(),
  productSlug: z.string(),
  productName: z.string(),
  variantName: z.nullable(z.string()),
  imageUrl: z.nullable(z.string()),
  price: z.number(),
  available: z.number(),
  quantityWanted: z.number(),
  quantityPurchased: z.number(),
  note: z.nullable(z.string()),
});
export type GiftItem = z.output<typeof giftItemSchema>;

/** GiftListResponseDto + parents, theme, counts and the free contribution (requested). */
export const giftListSchema = z.object({
  id: z.string(),
  ownerUserId: z.string(),
  title: z.string(),
  parentNames: z.array(z.string()),
  babyName: z.nullable(z.string()),
  message: z.nullable(z.string()),
  shareCode: z.string(),
  eventDate: z.nullable(z.string()),
  theme: z.enum(themes),
  totalCount: z.number(),
  offeredCount: z.number(),
  items: z.array(giftItemSchema),
  contribution: z.nullable(
    z.object({
      productName: z.string(),
      imageUrl: z.nullable(z.string()),
      goal: z.number(),
      raised: z.number(),
      count: z.number(),
    }),
  ),
});
export type GiftList = z.output<typeof giftListSchema>;

const foundListSchema = z.object({
  shareCode: z.string(),
  title: z.string(),
  eventDate: z.nullable(z.string()),
});

export const birthListQueries = {
  shared: (shareCode: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.giftList(shareCode, locale),
      queryFn: ({ signal }) =>
        unwrapAs(
          giftListSchema,
          api.GET('/api/gift-lists/shared/{shareCode}', {
            params: { path: { shareCode } },
            signal,
          }),
        ),
    }),

  /** The signed-in parent's list (one per account), or null. */
  mine: (userId: string) =>
    queryOptions({
      queryKey: queryKeys.myGiftLists(userId),
      queryFn: async ({ signal }) =>
        (
          await unwrapAs(
            z.array(giftListSchema),
            api.GET('/api/gift-lists', { params: { query: { userId } }, signal }),
          )
        )[0] ?? null,
    }),

  search: (q: string) =>
    queryOptions({
      queryKey: queryKeys.giftListSearch(q),
      queryFn: ({ signal }) =>
        unwrapAs(
          z.array(foundListSchema),
          pendingApi.GET('/api/gift-lists/search', { params: { query: { q } }, signal }),
        ),
    }),
};

export type CreateListInput = {
  ownerUserId: string;
  parentNames: string[];
  babyName: string | null;
  message: string | null;
  eventDate: string | null;
  theme: Theme;
  linkOnly: boolean;
  deliveryPreference: 'asOffered' | 'beforeDueDate';
  shippingAddressId: string | null;
  /** First wishes, added right after the list is created. */
  variantIds: string[];
  title: string;
};

export function useCreateList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ variantIds, linkOnly, ...input }: CreateListInput) => {
      const created = await unwrapAs(
        z.object({ id: z.string(), shareCode: z.string() }),
        pendingApi.POST('/api/gift-lists', {
          body: { ...input, visibility: linkOnly ? 'LinkOnly' : 'Public' },
        }),
      );
      for (const [index, productVariantId] of variantIds.entries()) {
        await addItem(created.id, productVariantId, index);
      }
      return created;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.account() }),
  });
}

const addItem = (listId: string, productVariantId: string, priority: number) =>
  unwrap(
    api.POST('/api/gift-lists/{id}/items', {
      params: { path: { id: listId } },
      body: { productVariantId, quantityWanted: 1, priority, note: null },
    }),
  );

/** "+ Ajouter à ma liste de naissance" from a product page. */
export function useAddToList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listId, variantId }: { listId: string; variantId: string }) =>
      addItem(listId, variantId, 99),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.account() }),
  });
}

/** "Participation libre": a guest chips in for a big gift. */
export function useContribute(shareCode: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: { amount: number; name: string; message: string | null }) =>
      unwrap(
        pendingApi.POST('/api/gift-lists/shared/{shareCode}/contributions', {
          params: { path: { shareCode } },
          body,
        }),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.giftLists(shareCode) }),
  });
}
