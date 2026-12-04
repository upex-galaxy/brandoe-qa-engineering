import type { TestContextOptions } from '@TestContext';

import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { atc, step } from '@utils/decorators';

export class ProjectsPage extends UiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async goto(): Promise<void> {
    await this.page.goto(this.buildUrl('/projects'));
  }

  // ATCs do not navigate: call goto() first.
  @atc('BK-1021')
  async seeProjectsHeading(): Promise<void> {
    await expect(this.page).toHaveURL(/\/projects/);
    await expect(this.page.getByRole('heading', { name: 'Projects', level: 1 })).toBeVisible();
  }
}
