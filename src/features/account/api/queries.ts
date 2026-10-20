import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { api, pendingApi, unwrapAs } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { addressSchema, childSchema, preferencesSchema } from './schemas';

export const accountQueries = {
  /** Default delivery address first. */
  addresses: (userId: string) =>
    queryOptions({
      queryKey: queryKeys.addresses(userId),
      queryFn: async ({ signal }) =>
        (
          await unwrapAs(
            z.array(addressSchema),
            api.GET('/api/users/{id}/addresses', { params: { path: { id: userId } }, signal }),
          )
        ).toSorted((a, b) => Number(b.isDefaultShipping) - Number(a.isDefaultShipping)),
    }),

  children: (userId: string) =>
    queryOptions({
      queryKey: queryKeys.children(userId),
      queryFn: ({ signal }) =>
        unwrapAs(
          z.array(childSchema),
          api.GET('/api/users/{id}/children', { params: { path: { id: userId } }, signal }),
        ),
    }),

  preferences: (userId: string) =>
    queryOptions({
      queryKey: queryKeys.preferences(userId),
      queryFn: ({ signal }) =>
        unwrapAs(preferencesSchema, pendingApi.GET('/api/users/me/preferences', { signal })),
    }),
};
