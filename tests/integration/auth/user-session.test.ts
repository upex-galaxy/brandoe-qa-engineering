import { config, expect, test } from '@TestFixture';

// This spec sends credentials, and a trace would carry them into the published report.
test.use({ trace: 'off' });

test.describe('BK-1001: Auth API', { tag: ['@critical'] }, () => {
  test('BK-1001: should return the current user with the saved PAT', async ({ api }) => {
    const [response, me] = await api.auth.getCurrentUser();

    expect(response.status()).toBe(200);
    expect(me.user.id).toBeDefined();
    expect(me.auth.source).toBe('bearer');
  });

  test('BK-1001: should refuse a request without a token', async ({ api }) => {
    api.clearAuthToken();

    const [response] = await api.auth.getCurrentUser();

    expect(response.status()).toBe(401);
  });

  test('BK-1002: should reject a wrong password', async ({ api }) => {
    const [response] = await api.auth.loginWithInvalidCredentials({
      email: config.testUser.email,
      password: 'definitely-not-the-password',
    });

    expect(response.status()).toBe(401);
  });
});
