import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, pendingApi, unwrap } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { sessionStore } from '@/shared/api/session';
import type { Preferences } from './schemas';

export type AddressInput = {
  label: string | null;
  firstName: string;
  lastName: string;
  company: string | null;
  street: string;
  houseNumber: string | null;
  addressLine2: string | null;
  postalCode: string;
  city: string;
  countryCode: string;
  phoneNumber: string | null;
};

const useInvalidate = () => {
  const queryClient = useQueryClient();
  return (queryKey: readonly unknown[]) => queryClient.invalidateQueries({ queryKey });
};

export function useSaveAddress(userId: string) {
  const invalidate = useInvalidate();

  return useMutation({
    mutationFn: ({ id, address }: { id: string | null; address: AddressInput }) =>
      id
        ? unwrap(
            pendingApi.PUT('/api/users/{id}/addresses/{addressId}', {
              params: { path: { id: userId, addressId: id } },
              body: address,
            }),
          )
        : unwrap(
            api.POST('/api/users/{id}/addresses', {
              params: { path: { id: userId } },
              body: { ...address, isDefaultShipping: false, isDefaultBilling: false },
            }),
          ),
    onSettled: () => invalidate(queryKeys.addresses(userId)),
  });
}

export function useDeleteAddress(userId: string) {
  const invalidate = useInvalidate();

  return useMutation({
    mutationFn: (addressId: string) =>
      unwrap(
        pendingApi.DELETE('/api/users/{id}/addresses/{addressId}', {
          params: { path: { id: userId, addressId } },
        }),
      ),
    onSettled: () => invalidate(queryKeys.addresses(userId)),
  });
}

export function useSetDefaultAddress(userId: string) {
  const invalidate = useInvalidate();

  return useMutation({
    mutationFn: (addressId: string) =>
      unwrap(
        pendingApi.PUT('/api/users/{id}/addresses/{addressId}/default', {
          params: { path: { id: userId, addressId } },
        }),
      ),
    onSettled: () => invalidate(queryKeys.addresses(userId)),
  });
}

export type ChildInput = {
  nickname: string | null;
  dueDate: string | null;
  birthDate: string | null;
};

export function useSaveChild(userId: string) {
  const invalidate = useInvalidate();

  return useMutation({
    mutationFn: ({ id, child }: { id: string | null; child: ChildInput }) =>
      id
        ? unwrap(
            pendingApi.PUT('/api/users/{id}/children/{childId}', {
              params: { path: { id: userId, childId: id } },
              body: child,
            }),
          )
        : unwrap(
            api.POST('/api/users/{id}/children', { params: { path: { id: userId } }, body: child }),
          ),
    onSettled: () => invalidate(queryKeys.children(userId)),
  });
}

export type ProfileInput = {
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  preferredLanguage: string;
};

export function useUpdateProfile() {
  const invalidate = useInvalidate();

  return useMutation({
    mutationFn: (profile: ProfileInput) =>
      unwrap(pendingApi.PUT('/api/users/me', { body: profile })),
    onSettled: () => invalidate(queryKeys.me()),
  });
}

/** Switches flip at once and roll back if the API refuses. */
export function useUpdatePreferences(userId: string) {
  const queryClient = useQueryClient();
  const key = queryKeys.preferences(userId);

  return useMutation({
    mutationFn: (preferences: Preferences) =>
      unwrap(pendingApi.PUT('/api/users/me/preferences', { body: preferences })),
    onMutate: async (preferences) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Preferences>(key);
      queryClient.setQueryData(key, preferences);
      return { previous };
    },
    onError: (_error, _preferences, context) => {
      queryClient.setQueryData(key, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}

/** Deletes the account, then signs out. */
export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => unwrap(pendingApi.DELETE('/api/users/me')),
    onSuccess: () => {
      sessionStore.set(null);
      queryClient.removeQueries({ queryKey: queryKeys.account() });
    },
  });
}
