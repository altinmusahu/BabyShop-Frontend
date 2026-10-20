import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { formatDate } from '@/shared/lib/dates';
import { Card, CardTitle, Dialog, Skeleton } from '@/shared/ui';
import { accountQueries } from '../api/queries';
import type { Child } from '../api/schemas';
import { suggestedSize } from '../lib/childAge';
import { ChildForm } from './ChildForm';

/** "Mes enfants": each child with the size we would suggest, and a slot to add one. */
export function ChildrenPanel({ userId }: { userId: string }) {
  const t = useTranslations('account');
  const locale = useLocale();
  const children = useQuery(accountQueries.children(userId));
  const [editing, setEditing] = useState<Child | 'new' | null>(null);

  return (
    <Card>
      <CardTitle>{t('childrenTitle')}</CardTitle>
      <p className="mt-2 text-ui text-encre/75">{t('childrenBody')}</p>
      <ul className="mt-5 grid gap-4 md:grid-cols-2">
        {children.isPending && <Skeleton className="h-28" />}
        {children.data?.map((child) => (
          <li key={child.id} className="flex items-center gap-4 rounded-card bg-tint-soleil p-5">
            <img
              src={
                child.dueDate && !child.birthDate
                  ? '/illustrations/moon.svg'
                  : '/illustrations/onesie-mint.svg'
              }
              alt=""
              className="size-16 sticker"
            />
            <div className="flex flex-col gap-0.5">
              <p className="font-display text-heading font-medium">
                {child.nickname ?? (child.birthDate ? t('childBorn') : t('childExpected'))}
              </p>
              <p className="text-ui font-bold text-encre/75">
                {child.birthDate
                  ? t('bornOn', { date: formatDate(child.birthDate, locale) })
                  : t('dueOn', { date: formatDate(child.dueDate ?? '', locale) })}{' '}
                · {t('suggestedSize', { size: suggestedSize(child) })}
              </p>
              <button
                type="button"
                className="link self-start text-ui"
                onClick={() => {
                  setEditing(child);
                }}
              >
                {t('edit')}
              </button>
            </div>
          </li>
        ))}
        <li className="grid">
          <button
            type="button"
            onClick={() => {
              setEditing('new');
            }}
            className="min-h-28 cursor-pointer rounded-card border-2 border-dashed border-line font-display text-heading font-medium text-deep transition-colors hover:bg-lilas"
          >
            + {t('addChild')}
          </button>
        </li>
      </ul>
      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        {editing && (
          <ChildForm
            userId={userId}
            child={editing === 'new' ? null : editing}
            onDone={() => {
              setEditing(null);
            }}
          />
        )}
      </Dialog>
    </Card>
  );
}
