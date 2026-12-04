import { expect, test as setup } from '@TestFixture';
import { config } from '@variables';

setup.use({ storageState: config.auth.storageStatePath });

setup('UI Setup: confirm the saved session reaches the app', async ({ ui, page }) => {
  await ui.projects.goto();

  await expect(page).not.toHaveURL(/\/login/);
});
