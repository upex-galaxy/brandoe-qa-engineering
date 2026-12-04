import type { TestContextOptions } from '@TestContext';

import { LoginPage } from '@ui/LoginPage';
import { ProjectsPage } from '@ui/ProjectsPage';
import { UiBase } from '@ui/UiBase';

export class UiFixture extends UiBase {
  readonly login: LoginPage;

  readonly projects: ProjectsPage;

  constructor(options: TestContextOptions) {
    super(options);

    this.login = new LoginPage(options);
    this.projects = new ProjectsPage(options);
  }
}
