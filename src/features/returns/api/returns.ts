import { keepPreviousData, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { pendingApi, unwrapAs } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';

export const returnReasons = [
  'TooSmall',
  'TooLarge',
  'ChangedMind',
  'NotAsDescribed',
  'Damaged',
  'WrongItem',
  'Other',
] as const;
export type ReturnReason = (typeof returnReasons)[number];
export const resolutions = ['Refund', 'Exchange', 'StoreCredit'] as const;
export type Resolution = (typeof resolutions)[number];
export const returnMethods = ['QrCode', 'Label', 'Pickup'] as const;
export type ReturnMethod = (typeof returnMethods)[number];

/** What a return gives back, computed by the API (requested, docs/api-needs.md). */
export const returnQuoteSchema = z.object({
  itemCount: z.number(),
  itemsTotal: z.number(),
  fee: z.number(),
  refund: z.number(),
});
export type ReturnQuote = z.output<typeof returnQuoteSchema>;

const createdReturnSchema = z.object({
  id: z.string(),
  number: z.number(),
  qrCodeUrl: z.nullable(z.string()),
  labelUrl: z.nullable(z.string()),
});
export type CreatedReturn = z.output<typeof createdReturnSchema>;

/** ReturnRequestResponseDto + order number, amount and pictures (requested). */
export const returnRecordSchema = z.object({
  id: z.string(),
  number: z.number(),
  orderNumber: z.number(),
  status: z.enum(['Requested', 'Approved', 'Rejected', 'Received', 'Completed']),
  resolution: z.enum(resolutions),
  createdAt: z.string(),
  refundedAt: z.nullable(z.string()),
  amount: z.number(),
  items: z.array(
    z.object({ productName: z.string(), imageUrl: z.nullable(z.string()), quantity: z.number() }),
  ),
});
export type ReturnRecord = z.output<typeof returnRecordSchema>;

type Selection = { orderItemId: string; quantity: number }[];

export const returnQueries = {
  mine: (userId: string) =>
    queryOptions({
      queryKey: queryKeys.returns(userId),
      queryFn: ({ signal }) =>
        unwrapAs(
          z.array(returnRecordSchema),
          pendingApi.GET('/api/returns', { params: { query: { userId } }, signal }),
        ),
    }),

  quote: (orderId: string, items: Selection, returnMethod: ReturnMethod) =>
    queryOptions({
      queryKey: queryKeys.returnQuote(orderId, JSON.stringify(items), returnMethod),
      queryFn: ({ signal }) =>
        unwrapAs(
          returnQuoteSchema,
          pendingApi.POST('/api/returns/quote', { body: { orderId, items, returnMethod }, signal }),
        ),
      placeholderData: keepPreviousData,
    }),
};

export type ReturnInput = {
  orderId: string;
  items: { orderItemId: string; quantity: number; reason: ReturnReason }[];
  resolution: Resolution;
  returnMethod: ReturnMethod;
};

export function useCreateReturn(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: ReturnInput) =>
      unwrapAs(
        createdReturnSchema,
        pendingApi.POST('/api/returns', {
          body: {
            orderId: input.orderId,
            resolution: input.resolution,
            customerComment: null,
            returnMethod: input.returnMethod,
            items: input.items.map((item) => ({ ...item, restock: true })),
          },
        }),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.returns(userId) }),
  });
}
