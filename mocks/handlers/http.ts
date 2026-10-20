import { HttpResponse } from 'msw';
import { sessions, users } from '../fixtures/users';

export type Language = 'fr' | 'de' | 'it' | 'en';

export const language = (url: URL): Language => {
  const value = url.searchParams.get('language');
  return value === 'de' || value === 'it' || value === 'en' ? value : 'fr';
};

export const round = (value: number) => Math.round(value * 100) / 100;

/** ProblemDetails with a sentence written for customers, as the storefront expects (400). */
export const badRequest = (detail: string) =>
  HttpResponse.json({ status: 400, title: 'Request not allowed', detail }, { status: 400 });

export const notFound = () =>
  HttpResponse.json({ status: 404, title: 'Not found' }, { status: 404 });
export const unauthorized = () =>
  HttpResponse.json({ status: 401, title: 'Unauthorized' }, { status: 401 });
export const forbidden = () =>
  HttpResponse.json({ status: 403, title: 'Forbidden' }, { status: 403 });
export const noContent = () => new HttpResponse(null, { status: 204 });
export const created = (body: Record<string, unknown>) => HttpResponse.json(body, { status: 201 });

/** The user behind `Authorization: Bearer …`, or null for guests. */
export function currentUserId(request: Request): string | null {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
  if (!token) return null;
  const userId = sessions.get(token) ?? /^mock\.([0-9a-f-]{36})\./.exec(token)?.[1];
  return userId && users.some((user) => user.id === userId) ? userId : null;
}

/** Comma-separated query parameter → list (`?ages=0-3,3-6`). */
export const list = (url: URL, name: string) =>
  url.searchParams.get(name)?.split(',').filter(Boolean) ?? [];

/** Lower case without accents, for forgiving search. */
export const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Today plus `days` working days (Saturday and Sunday skipped), as `2026-10-21`. */
export function addWorkingDays(from: Date, days: number): string {
  const date = new Date(from);
  let left = days;
  while (left > 0) {
    date.setUTCDate(date.getUTCDate() + 1);
    const weekday = date.getUTCDay();
    if (weekday !== 0 && weekday !== 6) left -= 1;
  }
  return date.toISOString().slice(0, 10);
}
