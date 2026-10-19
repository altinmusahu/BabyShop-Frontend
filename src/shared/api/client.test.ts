import { HttpResponse, http } from 'msw';
import { z } from 'zod/mini';
import { server } from '@mocks/node';
import { api, unwrap, unwrapAs } from './client';
import { ApiError } from './errors';

const ageRanges = z.array(z.object({ code: z.string() }));

describe('unwrapAs', () => {
  it('returns the checked body of a successful call', async () => {
    const result = await unwrapAs(ageRanges, api.GET('/api/age-ranges'));
    expect(result.map((range) => range.code)).toContain('0-3');
  });

  it('fails loudly when the API answers another shape', async () => {
    server.use(http.get('*/api/age-ranges', () => HttpResponse.json([{ id: 1 }])));
    await expect(unwrapAs(ageRanges, api.GET('/api/age-ranges'))).rejects.toThrow();
  });
});

describe('unwrap', () => {
  it('throws an ApiError with the ProblemDetails detail', async () => {
    server.use(
      http.get('*/api/age-ranges', () =>
        HttpResponse.json(
          { status: 400, title: 'Request not allowed', detail: 'Pas maintenant.' },
          { status: 400 },
        ),
      ),
    );

    await expect(unwrap(api.GET('/api/age-ranges'))).rejects.toEqual(
      new ApiError(400, 'Pas maintenant.'),
    );
  });
});
