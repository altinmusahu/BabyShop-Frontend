import { queryOptions } from '@tanstack/react-query';
import { api, unwrapAs } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { userSchema } from './schemas';

export const authQueries = {
  /** The signed-in customer. A 401 means the session is over (the client forgets it). */
  me: () =>
    queryOptions({
      queryKey: queryKeys.me(),
      queryFn: ({ signal }) => unwrapAs(userSchema, api.GET('/api/users/me', { signal })),
      staleTime: 5 * 60_000,
      retry: false,
    }),
};
