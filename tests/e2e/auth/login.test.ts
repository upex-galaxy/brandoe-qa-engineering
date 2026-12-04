import { expect, test } from '@TestFixture';

// The saved storage state (ui-setup) already holds a session; these checks use it.
test.describe('BK-1021: Signed-in session', { tag: ['@critical'] }, () => {
  test('BK-1021: should show the projects page for a saved session', async ({ ui }) => {
    await ui.projects.goto();
    await ui.projects.seeProjectsHeading();
  });

  test('BK-1021: should return the current user through the cookie session', async ({ api }) => {
    api.clearAuthToken();

    const [response, me] = await api.auth.getCurrentUser();

    expect(response.status()).toBe(200);
    expect(me.auth.source).toBe('cookie');
  });
});
