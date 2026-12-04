import { test as setup } from '@TestFixture';
import { config } from '@variables';

const storageStateFile = config.auth.storageStatePath;

setup('UI Setup: authenticate via UI', async ({ ui, page }) => {
  console.log('[UI Setup] Target: /login');

  await ui.login.goto();
  await ui.login.loginSuccessfully({
    email: config.testUser.email,
    password: config.testUser.password,
  });

  // The session lives in Supabase cookies; page.request reuses them for API calls in e2e tests.
  await page.context().storageState({ path: storageStateFile });
  console.log(`[UI Setup] Storage state saved to ${storageStateFile}`);
  console.log(`[UI Setup] Current URL: ${page.url()}`);
});
