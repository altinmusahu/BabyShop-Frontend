import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, Callout, Card, CardTitle, Field, Input, Select, Textarea } from '@/shared/ui';
import { useSendContact } from '@/features/content/api/contact';
import {
  contactSchema,
  contactSubjects,
  type ContactOutput,
  type ContactValues,
} from '@/features/content/schemas/contactSchema';
import { PhotoPicker } from './PhotoPicker';

type ContactFormProps = { defaults: { name: string; email: string; orderNumber: string } };

/** "Écrivez-nous": who, about what, the order number if any, the message and an optional photo. */
export function ContactForm({ defaults }: ContactFormProps) {
  const t = useTranslations('contact');
  const tErrors = useTranslations('errors');
  const send = useSendContact();
  const [photo, setPhoto] = useState<File | null>(null);
  const { register, handleSubmit, control, formState } = useForm<
    ContactValues,
    unknown,
    ContactOutput
  >({
    resolver: zodResolver(contactSchema),
    defaultValues: { ...defaults, subject: defaults.orderNumber ? 'order' : 'size', message: '' },
  });
  const errors = formState.errors;

  if (send.isSuccess) {
    return (
      <Card tone="menthe" role="status" className="flex flex-col gap-3">
        <CardTitle>{t('sentTitle')}</CardTitle>
        <p>{t('sentBody')}</p>
      </Card>
    );
  }

  return (
    <Card>
      <CardTitle id="contact-form-title" className="text-title">
        {t('formTitle')}
      </CardTitle>
      <form
        noValidate
        aria-labelledby="contact-form-title"
        className="mt-6 grid gap-5 sm:grid-cols-2"
        onSubmit={(event) => {
          void handleSubmit((values) => {
            send.mutate({ ...values, orderNumber: values.orderNumber || null, photo });
          })(event);
        }}
      >
        <Field label={t('name')} error={errors.name?.message}>
          {(field) => <Input {...field} {...register('name')} autoComplete="name" />}
        </Field>
        <Field label={t('email')} error={errors.email?.message}>
          {(field) => <Input {...field} {...register('email')} type="email" autoComplete="email" />}
        </Field>
        <Field label={t('subject')}>
          {(field) => (
            <Controller
              control={control}
              name="subject"
              render={({ field: { value, onChange } }) => (
                <Select
                  value={value}
                  onValueChange={onChange}
                  options={contactSubjects.map((subject) => ({
                    value: subject,
                    label: t(`subjects.${subject}`),
                  }))}
                  triggerProps={field}
                />
              )}
            />
          )}
        </Field>
        <Field label={t('orderNumber')}>
          {(field) => <Input {...field} {...register('orderNumber')} placeholder="BB-" />}
        </Field>
        <Field label={t('message')} error={errors.message?.message} className="sm:col-span-2">
          {(field) => <Textarea {...field} {...register('message')} rows={7} />}
        </Field>
        <PhotoPicker photo={photo} onChange={setPhoto} className="sm:col-span-2" />
        {send.isError && (
          <Callout tint="peche" withHeart={false} role="alert" className="sm:col-span-2">
            {userMessage(send.error, tErrors)}
          </Callout>
        )}
        <Button type="submit" size="lg" loading={send.isPending} className="justify-self-start">
          {t('send')}
        </Button>
      </form>
    </Card>
  );
}
