import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { AuthApi } from '@api/AuthApi';
import { ProjectApi } from '@api/ProjectApi';
import { WorkspaceApi } from '@api/WorkspaceApi';

export class ApiFixture extends ApiBase {
  readonly auth: AuthApi;

  readonly workspaces: WorkspaceApi;

  readonly projects: ProjectApi;

  constructor(options: TestContextOptions) {
    super(options);

    this.auth = new AuthApi(options);
    this.workspaces = new WorkspaceApi(options);
    this.projects = new ProjectApi(options);
  }

  override setAuthToken(token: string) {
    super.setAuthToken(token);
    this.auth.setAuthToken(token);
    this.workspaces.setAuthToken(token);
    this.projects.setAuthToken(token);
  }

  override clearAuthToken() {
    super.clearAuthToken();
    this.auth.clearAuthToken();
    this.workspaces.clearAuthToken();
    this.projects.clearAuthToken();
  }
}
