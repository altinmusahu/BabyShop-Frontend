import '@testing-library/jest-dom/vitest';
import { resetCarts } from '@mocks/handlers/cart';
import { server } from '@mocks/node';

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => {
  server.resetHandlers();
  resetCarts();
  window.localStorage.clear();
});
afterAll(() => {
  server.close();
});
