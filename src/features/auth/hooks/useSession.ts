import { useQuery } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { sessionStore, type Session } from '@/shared/api/session';
import { authQueries } from '../api/queries';

/** The current session (token and user id), or null for guests. Follows other tabs too. */
export function useSession(): Session | null {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.get);
}

/** The signed-in customer's profile; `user` is null for guests and while it loads. */
export function useCurrentUser() {
  const session = useSession();
  const query = useQuery({ ...authQueries.me(), enabled: session !== null });
  return { session, query, user: session ? (query.data ?? null) : null };
}
