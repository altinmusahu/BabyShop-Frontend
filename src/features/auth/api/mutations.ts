import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocale } from 'use-intl';
import { api, pendingApi, unwrap, unwrapAs } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { sessionStore } from '@/shared/api/session';
import { disableGoogleAutoSelect } from '../lib/googleIdentity';
import { createdSchema, externalSchema, loginResponseSchema, type LoginResponse } from './schemas';

function startSession(login: LoginResponse, remember: boolean) {
  sessionStore.set({ userId: login.userId, role: login.role }, { remember });
}

async function signIn(email: string, password: string, remember: boolean) {
  const login = await unwrapAs(
    loginResponseSchema,
    api.POST('/api/auth/login', { body: { email, password } }),
  );
  startSession(login, remember);
  return login;
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      email,
      password,
      remember,
    }: {
      email: string;
      password: string;
      remember: boolean;
    }) => signIn(email, password, remember),
    // Whatever was cached for a previous customer must not leak into this session.
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.account() });
    },
  });
}

export type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  marketingConsent: boolean;
  /** The child to adapt advice and sizes to: due date, birth date, or none (a gift). */
  child: { dueDate: string | null; birthDate: string | null } | null;
};

/** Creates the account, signs in, then records the baby so sizes and advice fit from day one. */
export function useRegister() {
  const locale = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: RegisterInput) => {
      await unwrapAs(
        createdSchema,
        api.POST('/api/auth/register', {
          body: {
            email: input.email,
            password: input.password,
            firstName: input.firstName,
            lastName: input.lastName,
            phoneNumber: null,
            preferredLanguage: locale,
            marketingConsent: input.marketingConsent,
          },
        }),
      );
      const login = await signIn(input.email, input.password, true);
      if (input.child) {
        await unwrap(
          api.POST('/api/users/{id}/children', {
            params: { path: { id: login.userId } },
            body: { nickname: null, ...input.child },
          }),
        );
      }
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.account() });
    },
  });
}

export function useForgotPassword() {
  const locale = useLocale();

  return useMutation({
    mutationFn: ({ email }: { email: string }) =>
      unwrap(pendingApi.POST('/api/auth/forgot-password', { body: { email, language: locale } })),
  });
}

export function useResetPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ token, password }: { token: string; password: string }) => {
      const login = await unwrapAs(
        loginResponseSchema,
        pendingApi.POST('/api/auth/reset-password', { body: { token, password } }),
      );
      startSession(login, true);
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.account() });
    },
  });
}

/**
 * "Sign in with Google" (button or One Tap): the API checks Google's ID token, finds or creates the
 * customer and sets the `access_token` cookie, exactly like the e-mail sign-in.
 */
export function useGoogleSignIn() {
  const locale = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credential: string) => {
      const login = await unwrapAs(
        loginResponseSchema,
        pendingApi.POST('/api/auth/google', { body: { credential, preferredLanguage: locale } }),
      );
      startSession(login, true);
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.account() });
    },
  });
}

/** "Continuer avec Apple": the API answers with the provider's page to go to. */
export function useExternalSignIn() {
  return useMutation({
    mutationFn: async ({ provider, returnUrl }: { provider: 'apple'; returnUrl: string }) => {
      const { redirectUrl } = await unwrapAs(
        externalSchema,
        pendingApi.GET('/api/auth/external/{provider}', {
          params: { path: { provider }, query: { returnUrl } },
        }),
      );
      window.location.assign(redirectUrl);
    },
  });
}

/** Forgets the token and everything cached about the customer. */
export function useSignOut() {
  const queryClient = useQueryClient();

  return () => {
    // Otherwise One Tap would sign the customer straight back in with Google.
    disableGoogleAutoSelect();
    sessionStore.set(null);
    queryClient.removeQueries({ queryKey: queryKeys.account() });
  };
}
