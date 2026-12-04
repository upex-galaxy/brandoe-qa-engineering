import type { TestContextOptions } from '@TestContext';

import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { atc, step } from '@utils/decorators';

export interface LoginCredentials {
  email: string
  password: string
}

export class LoginPage extends UiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  // The form is email-first: email, continue, then the password step.
  private async fillAndSubmitLoginForm(credentials: LoginCredentials): Promise<void> {
    await this.page.getByTestId('login-email').fill(credentials.email);
    await this.page.getByTestId('login-continue').click();
    await this.fillSecret(this.page.getByTestId('login-password'), credentials.password);
    await this.page.getByTestId('login-signin').click();
  }

  @step
  async goto(): Promise<void> {
    await this.page.goto(this.buildUrl('/login'));
  }

  // ATCs do not navigate: call goto() first.
  @atc('BK-1011')
  async loginSuccessfully(credentials: LoginCredentials): Promise<void> {
    await this.fillAndSubmitLoginForm(credentials);

    await this.page.waitForURL(/\/(projects|onboarding)/, { timeout: 15000 });
    await expect(this.page).not.toHaveURL(/\/login/);
  }

  @atc('BK-1012')
  async loginWithInvalidCredentials(credentials: LoginCredentials): Promise<void> {
    await this.fillAndSubmitLoginForm(credentials);

    await expect(this.page.getByTestId('login-error')).toBeVisible({ timeout: 10000 });
    await expect(this.page).toHaveURL(/\/login/);
  }
}
