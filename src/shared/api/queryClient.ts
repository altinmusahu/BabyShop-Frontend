import { QueryClient } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { ApiError } from './errors';

const MAX_RETRIES = 2;

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        // A 4xx or a response that does not match its schema will not fix itself by asking again;
        // network blips and 5xx might.
        retry: (failureCount, error) =>
          !(error instanceof ApiError && error.status < 500) &&
          !(error instanceof z.core.$ZodError) &&
          failureCount < MAX_RETRIES,
      },
    },
  });
}
