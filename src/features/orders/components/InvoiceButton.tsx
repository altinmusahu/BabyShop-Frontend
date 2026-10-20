import { useLocale, useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { cn } from '@/shared/lib/cn';
import { buttonVariants, useToast } from '@/shared/ui';
import { useDownloadInvoice } from '../api/queries';

type InvoiceButtonProps = { orderId: string; orderNumber: number; className?: string };

/** "Facture PDF": downloads the invoice of an order. */
export function InvoiceButton({ orderId, orderNumber, className }: InvoiceButtonProps) {
  const t = useTranslations('orders');
  const tErrors = useTranslations('errors');
  const locale = useLocale();
  const toast = useToast();
  const download = useDownloadInvoice();

  return (
    <button
      type="button"
      aria-busy={download.isPending || undefined}
      onClick={() => {
        download.mutate(
          { orderId, orderNumber, locale },
          {
            onError: (error) => {
              toast(userMessage(error, tErrors));
            },
          },
        );
      }}
      className={cn(buttonVariants({ variant: 'ghost' }), 'min-h-11', className)}
    >
      {t('invoice')}
    </button>
  );
}
