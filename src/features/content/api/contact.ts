import { useMutation } from '@tanstack/react-query';
import { pendingApi, unwrap } from '@/shared/api/client';

export type ContactMessage = {
  name: string;
  email: string;
  subject: string;
  orderNumber: string | null;
  message: string;
  photo: File | null;
};

/** Sends the contact form; with a photo the body goes as multipart/form-data. */
export function useSendContact() {
  return useMutation({
    mutationFn: ({ photo, ...fields }: ContactMessage) =>
      unwrap(
        pendingApi.POST('/api/contact', {
          body: fields,
          ...(photo
            ? {
                bodySerializer: (body: typeof fields) => {
                  const form = new FormData();
                  for (const [key, value] of Object.entries(body))
                    if (value !== null) form.append(key, value);
                  form.append('photo', photo);
                  return form;
                },
              }
            : {}),
        }),
      ),
  });
}
