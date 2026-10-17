import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocale } from 'use-intl';
import { api, pendingApi, unwrap, unwrapAs } from '@/shared/api/client';
import { ApiError } from '@/shared/api/errors';
import { queryKeys } from '@/shared/api/keys';
import { cartIdStore } from '../lib/cartIdStore';
import { createdSchema, type Cart, type CartLine } from './schemas';

async function addItem(cartId: string, productVariantId: string, quantity: number) {
  await unwrap(
    api.POST('/api/carts/{id}/items', {
      params: { path: { id: cartId } },
      body: { productVariantId, quantity, giftListItemId: null },
    }),
  );
}

async function createCart(): Promise<string> {
  const { id } = await unwrapAs(
    createdSchema,
    api.POST('/api/carts', { body: { userId: null, anonymousId: crypto.randomUUID() } }),
  );
  return id;
}

/** Adds a variant; creates the guest cart on the first add, or again if the old one is gone. */
export function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ variantId, quantity = 1 }: { variantId: string; quantity?: number }) => {
      const cartId = cartIdStore.get();
      if (cartId) {
        try {
          await addItem(cartId, variantId, quantity);
          return;
        } catch (error) {
          if (!(error instanceof ApiError && error.status === 404)) throw error;
        }
      }
      // Publish the new id only once it holds the item: the cart query then fetches it filled,
      // instead of racing an empty fetch against the add.
      const newCartId = await createCart();
      await addItem(newCartId, variantId, quantity);
      cartIdStore.set(newCartId);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.carts() }),
  });
}

type LineChange = { cartId: string; line: CartLine };

/**
 * Optimistic change of one cart line: the cart shows it at once, rolls back if the API refuses.
 * Only the line itself changes locally — totals always come from the API on the refetch.
 */
function useOptimisticLineChange<V extends LineChange>(
  request: (variables: V) => Promise<unknown>,
  apply: (items: CartLine[], variables: V) => CartLine[],
) {
  const queryClient = useQueryClient();
  const locale = useLocale();

  return useMutation({
    mutationFn: request,
    onMutate: async (variables: V) => {
      const key = queryKeys.cart(variables.cartId, locale);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Cart | null>(key);
      queryClient.setQueryData<Cart | null>(key, (cart) =>
        cart ? { ...cart, items: apply(cart.items, variables) } : cart,
      );
      return { key, previous };
    },
    onError: (_error, _variables, context) => {
      if (context) queryClient.setQueryData(context.key, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.carts() }),
  });
}

export function useChangeQuantity() {
  return useOptimisticLineChange(
    ({ cartId, line, quantity }: LineChange & { quantity: number }) =>
      unwrap(
        pendingApi.PATCH('/api/carts/{id}/items/{itemId}', {
          params: { path: { id: cartId, itemId: line.id } },
          body: { quantity },
        }),
      ),
    (items, { line, quantity }) =>
      items.map((item) => (item.id === line.id ? { ...item, quantity } : item)),
  );
}

export function useRemoveLine() {
  return useOptimisticLineChange(
    ({ cartId, line }: LineChange) =>
      unwrap(
        api.DELETE('/api/carts/{id}/items/{itemId}', {
          params: { path: { id: cartId, itemId: line.id } },
        }),
      ),
    (items, { line }) => items.filter((item) => item.id !== line.id),
  );
}
