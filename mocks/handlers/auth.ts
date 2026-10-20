import { HttpResponse, http } from 'msw';
import { resetTokens, sessions, userResponse, users, type MockUser } from '../fixtures/users';
import { badRequest, created, currentUserId, noContent, notFound, unauthorized } from './http';

const SESSION_HOURS = 12;

function login(user: MockUser) {
  // Like a JWT, the token names its user, so a session survives a page reload in development.
  const accessToken = `mock.${user.id}.${crypto.randomUUID()}`;
  sessions.set(accessToken, user.id);
  return {
    accessToken,
    expiresAt: new Date(Date.now() + SESSION_HOURS * 3_600_000).toISOString(),
    userId: user.id,
    role: 'Customer',
  };
}

const byEmail = (email: string) =>
  users.find((user) => user.email.toLowerCase() === email.trim().toLowerCase());

export const authHandlers = [
  http.post('*/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    const user = byEmail(body.email);
    if (user?.password !== body.password) {
      return badRequest(
        'E-mail ou mot de passe incorrect. Vérifiez-les, ou choisissez « Mot de passe oublié ».',
      );
    }
    return HttpResponse.json(login(user));
  }),

  http.post('*/api/auth/register', async ({ request }) => {
    const body = (await request.json()) as {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      phoneNumber: string | null;
      preferredLanguage: string;
      marketingConsent: boolean;
    };
    if (byEmail(body.email)) {
      return badRequest(
        'Un compte existe déjà avec cette adresse. Connectez-vous, ou choisissez « Mot de passe oublié ».',
      );
    }
    const user: MockUser = {
      id: crypto.randomUUID(),
      email: body.email.trim(),
      password: body.password,
      firstName: body.firstName,
      lastName: body.lastName,
      phoneNumber: body.phoneNumber,
      preferredLanguage: body.preferredLanguage,
      marketingConsent: body.marketingConsent,
      createdAt: new Date().toISOString(),
      passwordChangedAt: new Date().toISOString(),
      googleLinked: false,
    };
    users.push(user);
    return created(userResponse(user));
  }),

  http.post('*/api/auth/forgot-password', async ({ request }) => {
    const { email, language } = (await request.json()) as { email: string; language: string };
    const user = byEmail(email);
    if (user) {
      const token = crypto.randomUUID();
      resetTokens.set(token, user.id);
      // In development the e-mail is not sent: the link is printed for testing.
      console.info(
        `[mock] Lien de réinitialisation : /${language}/mot-de-passe-oublie?jeton=${token}`,
      );
    }
    // Same answer whether the account exists or not, so addresses cannot be probed.
    return noContent();
  }),

  http.post('*/api/auth/reset-password', async ({ request }) => {
    const { token, password } = (await request.json()) as { token: string; password: string };
    const user = users.find((candidate) => candidate.id === resetTokens.get(token));
    if (!user)
      return badRequest('Ce lien a expiré. Demandez-en un nouveau, il arrive en une minute.');
    resetTokens.delete(token);
    user.password = password;
    user.passwordChangedAt = new Date().toISOString();
    return HttpResponse.json(login(user));
  }),

  http.get('*/api/auth/external/:provider', ({ params }) =>
    badRequest(
      `La connexion avec ${params.provider === 'apple' ? 'Apple' : 'Google'} arrive bientôt. En attendant, utilisez votre e-mail.`,
    ),
  ),

  http.get('*/api/users/me', ({ request }) => {
    const user = users.find((candidate) => candidate.id === currentUserId(request));
    return user ? HttpResponse.json(userResponse(user)) : unauthorized();
  }),

  http.put('*/api/users/me', async ({ request }) => {
    const user = users.find((candidate) => candidate.id === currentUserId(request));
    if (!user) return unauthorized();
    const body = (await request.json()) as Pick<
      MockUser,
      'firstName' | 'lastName' | 'phoneNumber' | 'preferredLanguage'
    >;
    Object.assign(user, body);
    return noContent();
  }),

  http.delete('*/api/users/me', ({ request }) => {
    const index = users.findIndex((candidate) => candidate.id === currentUserId(request));
    if (index < 0) return notFound();
    users.splice(index, 1);
    return noContent();
  }),
];
