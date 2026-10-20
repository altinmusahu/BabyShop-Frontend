import { useQuery } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useSession } from '@/features/auth';
import { userMessage } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { buttonVariants, useToast } from '@/shared/ui';
import { birthListQueries, useAddToList } from '../api/birthList';

type AddToListButtonProps = {
  variantId: string | undefined;
  productName: string;
  variant?: 'button' | 'link';
};

/** "+ Ajouter à ma liste de naissance": signs in, or creates the list, first when needed. */
export function AddToListButton({
  variantId,
  productName,
  variant = 'button',
}: AddToListButtonProps) {
  const t = useTranslations('birthList');
  const tErrors = useTranslations('errors');
  const locale = useLocale();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const toast = useToast();
  const session = useSession();
  const mine = useQuery({
    ...birthListQueries.mine(session?.userId ?? ''),
    enabled: session !== null,
  });
  const add = useAddToList();

  const onClick = () => {
    if (!session) {
      void navigate(paths.login(locale, `${pathname}${search}`));
      return;
    }
    if (!mine.data) {
      void navigate(paths.createBirthList(locale));
      return;
    }
    if (!variantId) return;
    add.mutate(
      { listId: mine.data.id, variantId },
      {
        onSuccess: () => {
          toast(t('addedToList', { name: productName }));
        },
        onError: (error) => {
          toast(userMessage(error, tErrors));
        },
      },
    );
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-busy={add.isPending || undefined}
      disabled={!variantId}
      className={cn(
        variant === 'button'
          ? buttonVariants({ variant: 'ghost', className: 'self-start' })
          : 'link self-start',
      )}
    >
      + {t('addToMyList')}
    </button>
  );
}
