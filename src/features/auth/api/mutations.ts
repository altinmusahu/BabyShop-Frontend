import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useLocale } from 'use-intl';
import { api, pendingApi, unwrap, unwrapAs } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { sessionStore } from '@/shared/api/session';
import { disableGoogleAutoSelect } from '../lib/googleIdentity';
import { createdSchema, externalSchema, loginResponseSchema, type LoginResponse } from './schemas';

/**
 * Whatever was cached for a previous customer must not leak into this session. Cleared before it
 * starts: pages load the profile as soon as there is a session, and clearing would cancel that.
 */
function startSession(queryClient: QueryClient, login: LoginResponse, remember: boolean) {
  queryClient.removeQueries({ queryKey: queryKeys.account() });
  sessionStore.set({ userId: login.userId, role: login.role }, { remember });
}

async function signIn(
  queryClient: QueryClient,
  email: string,
  password: string,
  remember: boolean,
) {
  const login = await unwrapAs(
    loginResponseSchema,
    api.POST('/api/auth/login', { body: { email, password } }),
  );
  startSession(queryClient, login, remember);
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
    }) => signIn(queryClient, email, password, remember),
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
      const login = await signIn(queryClient, input.email, input.password, true);
      if (input.child) {
        await unwrap(
          api.POST('/api/users/{id}/children', {
            params: { path: { id: login.userId } },
            body: { nickname: null, ...input.child },
          }),
        );
      }
    },
    // The baby was recorded after the sign-in: whatever loaded in between is out of date.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.account() }),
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
      startSession(queryClient, login, true);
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
      startSession(queryClient, login, true);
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
