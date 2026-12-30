/**
 * Routes and parameters the storefront needs but the .NET API does not offer yet, in the same
 * shape `openapi-typescript` generates. Until the backend ships them, these calls fail and the pages show their error state.
 * Each entry is listed in docs/api-needs.md; delete it once the backend ships it.
 */
type Json<T> = { content: { 'application/json': T } };
type Ok = { 200: { headers: Record<string, unknown>; content: { 'application/json': unknown } } };
type NoContent = { 204: { headers: Record<string, unknown>; content?: never } };
type Language = { language: string };
type Params<Q, P> = [P] extends [undefined] ? { query?: Q } : { query?: Q; path: P };

/** A GET with query `Q` and path parameters `P` (`undefined` when there are none). */
type Get<Q = undefined, P = undefined> = {
  get: { parameters: Params<Q, P>; requestBody?: never; responses: Ok };
};

/** A POST, PUT or DELETE with body `B` (`undefined` when there is none). */
type Send<Method extends 'post' | 'put' | 'delete', B, P = undefined, R = Ok> = Record<
  Method,
  [B] extends [undefined]
    ? { parameters: Params<undefined, P>; requestBody?: never; responses: R }
    : { parameters: Params<undefined, P>; requestBody: Json<B>; responses: R }
>;

type OrderAddress = {
  firstName: string;
  lastName: string;
  company?: string | null;
  street: string;
  houseNumber?: string | null;
  addressLine2?: string | null;
  postalCode: string;
  city: string;
  countryCode: string;
  phoneNumber?: string | null;
};

export type PendingPaths = {
  /** Exists; needs these filters (listing, search, favourites, recommendations). */
  '/api/products': Get<
    Language & {
      categoryId?: string | undefined;
      category?: string | undefined;
      subcategory?: string | undefined;
      q?: string | undefined;
      ageRange?: string | undefined;
      ages?: string | undefined;
      sizes?: string | undefined;
      colors?: string | undefined;
      materials?: string | undefined;
      maxPrice?: number | undefined;
      inStock?: boolean | undefined;
      isNew?: boolean | undefined;
      onSale?: boolean | undefined;
      sort?: string | undefined;
      ids?: string | undefined;
      relatedTo?: string | undefined;
      recommendedForCart?: string | undefined;
      page?: number | undefined;
      pageSize?: number | undefined;
    }
  >;
  '/api/products/{Id}': Get<Language, { Id: string }>;
  '/api/categories/by-slug/{slug}': Get<Language, { slug: string }>;
  '/api/search': Get<Language & { q: string }>;
  '/api/variants/{variantId}/stock-alerts': Send<
    'post',
    { email: string },
    { variantId: string },
    NoContent
  >;

  /** Change the quantity of a cart line. Today a line can only be added to or removed. */
  '/api/carts/{id}/items/{itemId}': {
    patch: {
      parameters: { path: { id: string; itemId: string } };
      requestBody: Json<{ quantity: number }>;
      responses: NoContent;
    };
  };
  /** Totals, discount, VAT and shipping prices, all computed by the API. */
  '/api/carts/{id}/quote': Get<
    Language & { shippingMethodId?: string | undefined },
    { id: string }
  >;
  '/api/carts/{id}/coupon': Send<'put', { code: string }, { id: string }, NoContent> &
    Send<'delete', undefined, { id: string }, NoContent>;
  '/api/carts/{id}/gift-wrap': Send<'put', { enabled: boolean }, { id: string }, NoContent>;

  '/api/auth/forgot-password': Send<
    'post',
    { email: string; language: string },
    undefined,
    NoContent
  >;
  '/api/auth/reset-password': Send<'post', { token: string; password: string }>;
  '/api/auth/external/{provider}': Get<{ returnUrl: string }, { provider: string }>;
  '/api/auth/google': Send<'post', { credential: string; preferredLanguage: string }>;
  '/api/users/me': Send<
    'put',
    { firstName: string; lastName: string; phoneNumber: string | null; preferredLanguage: string },
    undefined,
    NoContent
  > &
    Send<'delete', undefined, undefined, NoContent>;
  '/api/users/me/preferences': Get &
    Send<
      'put',
      { newsletter: boolean; ageTips: boolean; stockAlerts: boolean; deliverySms: boolean },
      undefined,
      NoContent
    >;
  '/api/users/{id}/addresses/{addressId}': Send<
    'delete',
    undefined,
    { id: string; addressId: string },
    NoContent
  > &
    Send<
      'put',
      OrderAddress & { label: string | null },
      { id: string; addressId: string },
      NoContent
    >;
  '/api/users/{id}/addresses/{addressId}/default': Send<
    'put',
    undefined,
    { id: string; addressId: string },
    NoContent
  >;
  '/api/users/{id}/children/{childId}': Send<
    'put',
    { nickname: string | null; dueDate: string | null; birthDate: string | null },
    { id: string; childId: string },
    NoContent
  >;

  '/api/orders/by-number/{orderNumber}': Get<Language, { orderNumber: string }>;
  '/api/orders/lookup': Send<'post', { orderNumber: string; emailOrPostalCode: string }>;
  '/api/orders/tracking/{orderNumber}': Get<
    Language & { code?: string | undefined },
    { orderNumber: string }
  >;
  /** Answered by server/payments.mjs (Payrexx), not by the .NET API. */
  '/api/orders/{id}/payment-session': Get<undefined, { id: string }> &
    Send<'post', { method: string; voucherCode: string | null; returnUrl: string }, { id: string }>;
  '/api/orders/{id}/invoice': Get<Language, { id: string }>;
  /** Exists; needs the shop's extra fields (payment method, newsletter, gift wrap). */
  '/api/orders': Send<
    'post',
    {
      cartId: string;
      email: string;
      language: string;
      shippingMethodId: string;
      shippingAddress: OrderAddress;
      billingAddress: OrderAddress;
      isGift: boolean;
      giftMessage: string | null;
      customerNote: string | null;
      paymentMethod: string;
      newsletter: boolean;
    }
  >;
  '/api/returns/quote': Send<
    'post',
    { orderId: string; items: { orderItemId: string; quantity: number }[]; returnMethod: string }
  >;
  /** Exists (POST); needs listing by customer and the way the parcel comes back. */
  '/api/returns': Get<{ userId: string }> &
    Send<
      'post',
      {
        orderId: string;
        resolution: 'Refund' | 'StoreCredit' | 'Exchange';
        customerComment: string | null;
        returnMethod: 'QrCode' | 'Label' | 'Pickup';
        items: { orderItemId: string; quantity: number; reason: string; restock: boolean }[];
      }
    >;

  /** Exists; needs the parents, theme and delivery preference. */
  '/api/gift-lists': Send<
    'post',
    {
      ownerUserId: string;
      title: string;
      parentNames: string[];
      babyName: string | null;
      message: string | null;
      eventDate: string | null;
      theme: string;
      visibility: 'Private' | 'LinkOnly' | 'Public';
      deliveryPreference: 'asOffered' | 'beforeDueDate';
      shippingAddressId: string | null;
    }
  >;
  '/api/gift-lists/search': Get<{ q: string }>;
  '/api/gift-lists/shared/{shareCode}/contributions': Send<
    'post',
    { amount: number; name: string; message: string | null },
    { shareCode: string },
    NoContent
  >;

  '/api/journal': Get<Language & { topic?: string | undefined }>;
  '/api/journal/{slug}': Get<Language, { slug: string }>;
  /** Contact form; sent as multipart/form-data when a photo is attached. */
  '/api/contact': Send<
    'post',
    { name: string; email: string; subject: string; orderNumber: string | null; message: string },
    undefined,
    NoContent
  >;

  /** Newsletter sign-up with the welcome code. */
  '/api/newsletter': {
    post: {
      requestBody: Json<{ email: string; language: string }>;
      responses: NoContent;
    };
  };
};
