import { config, test } from '@TestFixture';

test.use({ storageState: { cookies: [], origins: [] }, trace: 'off' });

test.describe('BK-1011: Login form', { tag: ['@critical'] }, () => {
  test('BK-1011: should sign in with valid credentials through the form', async ({ ui }) => {
    await ui.login.goto();
    await ui.login.loginSuccessfully({ email: config.testUser.email, password: config.testUser.password });
  });
});
