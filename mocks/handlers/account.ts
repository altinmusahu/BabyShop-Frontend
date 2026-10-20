import { HttpResponse, http } from 'msw';
import {
  addresses,
  children,
  preferences,
  wishlists,
  type MockAddress,
  type MockChild,
} from '../fixtures/users';
import { created, currentUserId, forbidden, noContent, notFound, unauthorized } from './http';

/** The `{id}` in `/api/users/{id}/…` must be the signed-in customer. */
function owner(request: Request, id: unknown): string | Response {
  const userId = currentUserId(request);
  if (!userId) return unauthorized();
  if (userId !== id) return forbidden();
  return userId;
}

const defaults = { newsletter: false, ageTips: false, stockAlerts: true, deliverySms: false };

export const accountHandlers = [
  http.get('*/api/users/me/preferences', ({ request }) => {
    const userId = currentUserId(request);
    if (!userId) return unauthorized();
    return HttpResponse.json(preferences.get(userId) ?? defaults);
  }),

  http.put('*/api/users/me/preferences', async ({ request }) => {
    const userId = currentUserId(request);
    if (!userId) return unauthorized();
    preferences.set(userId, (await request.json()) as typeof defaults);
    return noContent();
  }),

  http.get('*/api/users/:id/addresses', ({ request, params }) => {
    const userId = owner(request, params.id);
    if (userId instanceof Response) return userId;
    return HttpResponse.json(addresses.get(userId) ?? []);
  }),

  http.post('*/api/users/:id/addresses', async ({ request, params }) => {
    const userId = owner(request, params.id);
    if (userId instanceof Response) return userId;
    const body = (await request.json()) as Omit<MockAddress, 'id'>;
    const current = addresses.get(userId) ?? [];
    const address = {
      ...body,
      id: crypto.randomUUID(),
      isDefaultShipping: current.length === 0 || body.isDefaultShipping,
    };
    addresses.set(userId, [
      ...current.map((item) =>
        address.isDefaultShipping ? { ...item, isDefaultShipping: false } : item,
      ),
      address,
    ]);
    return created({ id: address.id });
  }),

  http.delete('*/api/users/:id/addresses/:addressId', ({ request, params }) => {
    const userId = owner(request, params.id);
    if (userId instanceof Response) return userId;
    addresses.set(
      userId,
      (addresses.get(userId) ?? []).filter((item) => item.id !== params.addressId),
    );
    return noContent();
  }),

  http.put('*/api/users/:id/addresses/:addressId', async ({ request, params }) => {
    const userId = owner(request, params.id);
    if (userId instanceof Response) return userId;
    const body = (await request.json()) as Partial<MockAddress>;
    addresses.set(
      userId,
      (addresses.get(userId) ?? []).map((item) =>
        item.id === params.addressId ? { ...item, ...body, id: item.id } : item,
      ),
    );
    return noContent();
  }),

  http.put('*/api/users/:id/addresses/:addressId/default', ({ request, params }) => {
    const userId = owner(request, params.id);
    if (userId instanceof Response) return userId;
    const current = addresses.get(userId) ?? [];
    if (!current.some((item) => item.id === params.addressId)) return notFound();
    addresses.set(
      userId,
      current.map((item) => ({
        ...item,
        isDefaultShipping: item.id === params.addressId,
        isDefaultBilling: item.id === params.addressId,
      })),
    );
    return noContent();
  }),

  http.get('*/api/users/:id/children', ({ request, params }) => {
    const userId = owner(request, params.id);
    if (userId instanceof Response) return userId;
    return HttpResponse.json(children.get(userId) ?? []);
  }),

  http.post('*/api/users/:id/children', async ({ request, params }) => {
    const userId = owner(request, params.id);
    if (userId instanceof Response) return userId;
    const child = { ...((await request.json()) as Omit<MockChild, 'id'>), id: crypto.randomUUID() };
    children.set(userId, [...(children.get(userId) ?? []), child]);
    return created({ id: child.id });
  }),

  http.put('*/api/users/:id/children/:childId', async ({ request, params }) => {
    const userId = owner(request, params.id);
    if (userId instanceof Response) return userId;
    const body = (await request.json()) as Omit<MockChild, 'id'>;
    children.set(
      userId,
      (children.get(userId) ?? []).map((child) =>
        child.id === params.childId ? { ...child, ...body } : child,
      ),
    );
    return noContent();
  }),

  http.get('*/api/users/:id/wishlist', ({ request, params }) => {
    const userId = owner(request, params.id);
    if (userId instanceof Response) return userId;
    return HttpResponse.json(wishlists.get(userId) ?? []);
  }),

  http.post('*/api/users/:id/wishlist', async ({ request, params }) => {
    const userId = owner(request, params.id);
    if (userId instanceof Response) return userId;
    const { productId } = (await request.json()) as { productId: string };
    const current = wishlists.get(userId) ?? [];
    if (!current.some((item) => item.productId === productId)) {
      current.push({
        id: crypto.randomUUID(),
        productId,
        createdAt: new Date().toISOString(),
        backInStock: false,
      });
    }
    wishlists.set(userId, current);
    return created({ id: productId });
  }),

  http.delete('*/api/users/:id/wishlist/:productId', ({ request, params }) => {
    const userId = owner(request, params.id);
    if (userId instanceof Response) return userId;
    wishlists.set(
      userId,
      (wishlists.get(userId) ?? []).filter((item) => item.productId !== params.productId),
    );
    return noContent();
  }),
];
