import { HttpResponse, http } from 'msw';
import { server } from '@mocks/node';
import { api, unwrap } from './client';
import { ApiError } from './errors';

describe('unwrap', () => {
  it('returns the body of a successful call', async () => {
    await expect(unwrap(api.GET('/api/age-ranges'))).resolves.toEqual(
      expect.arrayContaining([expect.objectContaining({ code: '0-3' })]),
    );
  });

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
