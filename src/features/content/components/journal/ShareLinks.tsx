import { useTranslations } from 'use-intl';
import { useToast } from '@/shared/ui';

/** "Partager : WhatsApp · E-mail · Copier le lien" for the page on screen. */
export function ShareLinks({ title }: { title: string }) {
  const t = useTranslations('common');
  const tJournal = useTranslations('journal');
  const toast = useToast();
  const url = window.location.href;
  const text = `${title} ${url}`;

  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-ui font-bold">
      <span>{tJournal('share')}</span>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noopener"
        className="link"
      >
        WhatsApp
      </a>
      <a
        href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}
        className="link"
      >
        {tJournal('email')}
      </a>
      <button
        type="button"
        className="link"
        onClick={() => {
          void navigator.clipboard.writeText(url).then(() => {
            toast(t('linkCopied'));
          });
        }}
      >
        {t('copyLink')}
      </button>
    </p>
  );
}
