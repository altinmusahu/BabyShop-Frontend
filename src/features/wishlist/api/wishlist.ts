import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { api, unwrap, unwrapAs } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';

/** WishlistItemResponseDto + "back in stock" since it was saved (requested, docs/api-needs.md). */
export const wishlistItemSchema = z.object({
  id: z.string(),
  productId: z.string(),
  createdAt: z.string(),
  backInStock: z.optional(z.boolean()),
});
export type WishlistItem = z.output<typeof wishlistItemSchema>;

export const wishlistQueries = {
  items: (userId: string) =>
    queryOptions({
      queryKey: queryKeys.wishlist(userId),
      queryFn: ({ signal }) =>
        unwrapAs(
          z.array(wishlistItemSchema),
          api.GET('/api/users/{id}/wishlist', { params: { path: { id: userId } }, signal }),
        ),
    }),
};

/** Adds or removes a favourite at once on screen, and rolls back if the API refuses. */
export function useToggleFavorite(userId: string) {
  const queryClient = useQueryClient();
  const key = queryKeys.wishlist(userId);

  return useMutation({
    mutationFn: ({ productId, favorite }: { productId: string; favorite: boolean }) =>
      favorite
        ? unwrap(
            api.POST('/api/users/{id}/wishlist', {
              params: { path: { id: userId } },
              body: { productId },
            }),
          )
        : unwrap(
            api.DELETE('/api/users/{id}/wishlist/{productId}', {
              params: { path: { id: userId, productId } },
            }),
          ),
    onMutate: async ({ productId, favorite }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<WishlistItem[]>(key);
      queryClient.setQueryData<WishlistItem[]>(key, (items = []) =>
        favorite
          ? [
              ...items,
              { id: `pending-${productId}`, productId, createdAt: new Date().toISOString() },
            ]
          : items.filter((item) => item.productId !== productId),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(key, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}
