import { HttpResponse, http } from 'msw';

export const newsletterHandlers = [
  http.post('*/api/newsletter', () => new HttpResponse(null, { status: 204 })),
];
