import { ApiError, toApiError, userMessage } from './errors';

const t = (key: string) => `[${key}]`;

describe('toApiError', () => {
  it('keeps the ProblemDetails detail', () => {
    const error = toApiError(400, { title: 'Request not allowed', detail: 'Ce bon a expiré.' });
    expect(error).toMatchObject({ status: 400, detail: 'Ce bon a expiré.' });
  });

  it('accepts a body that is not ProblemDetails', () => {
    expect(toApiError(502, 'Bad gateway').detail).toBeUndefined();
  });
});

describe('userMessage', () => {
  it('shows the business rule sentence from the API', () => {
    expect(userMessage(new ApiError(400, 'Ce bon a expiré.'), t)).toBe('Ce bon a expiré.');
  });

  it('asks to log in on 401', () => {
    expect(userMessage(new ApiError(401, 'Token expired'), t)).toBe('[unauthorized]');
  });

  it.each([404, 409, 500])('never shows the details of a %d', (status) => {
    expect(userMessage(new ApiError(status, 'Internal text'), t)).toBe('[generic]');
  });

  it('recognises a network failure', () => {
    expect(userMessage(new TypeError('Failed to fetch'), t)).toBe('[network]');
  });
});
