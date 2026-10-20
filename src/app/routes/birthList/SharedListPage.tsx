import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useAddToCart } from '@/features/cart';
import { birthListQueries, GiftListItems, ListHero, type GiftItem } from '@/features/birthList';
import { ShareLinks } from '@/features/content';
import { userMessage } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { Button, buttonVariants, Container, EmptyState, Skeleton, useToast } from '@/shared/ui';
import { PageMeta } from '../PageMeta';

/** "Offrir ce cadeau": adds the wish to the cart, tied to the list so it is reserved. */
function OfferButton({ item }: { item: GiftItem }) {
  const t = useTranslations('birthList');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const add = useAddToCart();

  return (
    <Button
      className="min-h-11"
      loading={add.isPending}
      disabled={item.available <= 0}
      onClick={() => {
        add.mutate(
          { variantId: item.productVariantId, giftListItemId: item.id },
          {
            onSuccess: () => {
              toast(t('offerAdded', { name: item.productName }));
            },
            onError: (error) => {
              toast(userMessage(error, tErrors));
            },
          },
        );
      }}
    >
      {t('offer')}
    </Button>
  );
}

/** `/fr/liste/sara-luca`: the parents' page for family and friends. */
export function SharedListPage() {
  const t = useTranslations('birthList');
  const locale = useLocale();
  const { shareCode = '' } = useParams();
  const list = useQuery(birthListQueries.shared(shareCode, locale));

  return (
    <Container className="flex flex-col gap-8 py-8 sm:py-12">
      {list.data && <PageMeta title={`${list.data.title} · babyin shop`} />}
      <meta name="robots" content="noindex" />
      {list.isError ? (
        <EmptyState
          title={t('notFoundTitle')}
          body={t('notFoundBody')}
          tint="menthe"
          action={
            <Link to={paths.birthList(locale)} className={buttonVariants()}>
              {t('landing.findTitle')}
            </Link>
          }
        />
      ) : list.isPending ? (
        <Skeleton className="h-96" />
      ) : (
        <>
          <ListHero list={list.data} />
          <GiftListItems list={list.data} renderOffer={(item) => <OfferButton item={item} />} />
          <ShareLinks title={list.data.title} />
        </>
      )}
    </Container>
  );
}
