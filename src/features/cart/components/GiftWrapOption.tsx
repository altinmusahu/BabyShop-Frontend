import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { formatChf } from '@/shared/lib/money';
import { Checkbox, useToast } from '@/shared/ui';
import { useSetGiftWrap } from '../api/mutations';
import type { Quote } from '../api/schemas';

/** "Emballage cadeau avec carte écrite à la main · CHF 4.90", on the Cœur tint. */
export function GiftWrapOption({ cartId, quote }: { cartId: string; quote: Quote }) {
  const t = useTranslations('cart');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const setGiftWrap = useSetGiftWrap();
  const checked = setGiftWrap.isPending ? setGiftWrap.variables.enabled : quote.giftWrap.selected;

  return (
    <div className="rounded-card bg-tint-coeur px-5 py-1.5">
      <Checkbox
        id="gift-wrap"
        checked={checked}
        disabled={setGiftWrap.isPending}
        onChange={(event) => {
          setGiftWrap.mutate(
            { cartId, enabled: event.target.checked },
            {
              onError: (error) => {
                toast(userMessage(error, tErrors));
              },
            },
          );
        }}
        label={
          <span className="font-extrabold">
            {t('giftWrap', { price: formatChf(quote.giftWrap.price) })}
          </span>
        }
      />
    </div>
  );
}
