/**
 * Routes and parameters the storefront needs but the .NET API does not offer yet, in the same
 * shape `openapi-typescript` generates. MSW answers them in development (mocks/handlers).
 * Each entry is listed in docs/api-needs.md; delete it once the backend ships it.
 */
type Json<T> = { content: { 'application/json': T } };
type Ok = { 200: { headers: Record<string, unknown>; content: { 'application/json': unknown } } };
type NoContent = { 204: { headers: Record<string, unknown>; content?: never } };

export type PendingPaths = {
  /** Exists, but without the `ageRange` filter. */
  '/api/products': {
    get: {
      parameters: {
        query: {
          language: string;
          categoryId?: string | undefined;
          ageRange?: string | undefined;
          page?: number;
          pageSize?: number;
        };
      };
      responses: Ok;
    };
  };
  /** Change the quantity of a cart line. Today a line can only be added to or removed. */
  '/api/carts/{id}/items/{itemId}': {
    patch: {
      parameters: { path: { id: string; itemId: string } };
      requestBody: Json<{ quantity: number }>;
      responses: NoContent;
    };
  };
  /** Newsletter sign-up with the welcome code. */
  '/api/newsletter': {
    post: {
      requestBody: Json<{ email: string; language: string }>;
      responses: NoContent;
    };
  };
};
