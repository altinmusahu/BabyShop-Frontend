import { useMutation } from '@tanstack/react-query';
import { useLocale } from 'use-intl';
import { pendingApi, unwrap } from '@/shared/api/client';

export function useSubscribe() {
  const locale = useLocale();

  return useMutation({
    mutationFn: ({ email }: { email: string }) =>
      unwrap(pendingApi.POST('/api/newsletter', { body: { email, language: locale } })),
  });
}
