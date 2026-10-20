import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Card, CardTitle, Skeleton, Switch, useToast } from '@/shared/ui';
import { useUpdatePreferences } from '../api/mutations';
import { accountQueries } from '../api/queries';
import type { Preferences } from '../api/schemas';

const choices = [
  'newsletter',
  'ageTips',
  'stockAlerts',
  'deliverySms',
] as const satisfies readonly (keyof Preferences)[];

/** Newsletter, age tips, back-in-stock alerts and delivery SMS, each switched on its own. */
export function CommunicationsPanel({ userId }: { userId: string }) {
  const t = useTranslations('account');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const preferences = useQuery(accountQueries.preferences(userId));
  const update = useUpdatePreferences(userId);

  return (
    <Card className="flex flex-col">
      <CardTitle>{t('communicationsTitle')}</CardTitle>
      <div className="mt-3 flex flex-col divide-y-2 divide-dashed divide-line">
        {preferences.data
          ? choices.map((choice) => (
              <Switch
                key={choice}
                label={t(`preferences.${choice}`)}
                checked={preferences.data[choice]}
                onCheckedChange={(checked) => {
                  update.mutate(
                    { ...preferences.data, [choice]: checked },
                    {
                      onError: (error) => {
                        toast(userMessage(error, tErrors));
                      },
                    },
                  );
                }}
              />
            ))
          : choices.map((choice) => <Skeleton key={choice} className="my-3 h-8" />)}
      </div>
    </Card>
  );
}
