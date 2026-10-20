import { Link, useSearchParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useCurrentUser } from '@/features/auth';
import { ContactForm } from '@/features/content';
import { paths } from '@/shared/i18n/paths';
import { Card, Container } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { PageHeading } from '../shared/PageHeading';

const channels = [
  { id: 'email', tone: 'soleil' },
  { id: 'phone', tone: 'menthe' },
  { id: 'whatsapp', tone: 'ciel' },
] as const;

/** `/fr/aide/contact?commande=BB-10248`: the ways to reach us and the form, pre-filled when known. */
export function ContactPage() {
  const t = useTranslations('contact');
  const locale = useLocale();
  const { user } = useCurrentUser();
  const [params] = useSearchParams();

  return (
    <Container className="grid gap-8 py-8 sm:py-12 lg:grid-cols-[1fr_1.2fr] lg:gap-12">
      <PageMeta title={t('metaTitle')} />
      <div className="flex flex-col gap-6">
        <PageHeading eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
        <ul className="flex flex-col gap-4">
          {channels.map((channel) => (
            <li key={channel.id}>
              <Card tone={channel.tone} padding="md">
                <h2 className="text-heading font-medium">{t(`${channel.id}Title`)}</h2>
                <p className="mt-1 text-encre/80">
                  {channel.id === 'email' ? (
                    <a href={`mailto:${t('emailValue')}`} className="link">
                      {t('emailValue')}
                    </a>
                  ) : (
                    t(`${channel.id}Value`)
                  )}
                </p>
              </Card>
            </li>
          ))}
        </ul>
        <p className="text-ui text-encre/80">
          {t.rich('faqHint', {
            link: (chunks) => (
              <Link to={paths.help(locale)} className="link">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
      <ContactForm
        defaults={{
          name: user ? `${user.firstName} ${user.lastName}` : '',
          email: user?.email ?? '',
          orderNumber: params.get('commande') ?? '',
        }}
      />
    </Container>
  );
}
