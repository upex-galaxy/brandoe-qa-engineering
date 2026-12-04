import type { APIResponse } from '@playwright/test';
import type { ErrorEnvelope } from '@schemas/auth.types';
import type { CreateProjectRequest, CreateProjectResponse } from '@schemas/project.types';
import type { TestContextOptions } from '@TestContext';

import { randomUUID } from 'node:crypto';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { atc } from '@utils/decorators';

export type { CreateProjectRequest, CreateProjectResponse, Project } from '@schemas/project.types';

export class ProjectApi extends ApiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  @atc('BK-1005')
  async createProjectSuccessfully(
    workspaceId: string,
    payload: CreateProjectRequest,
  ): Promise<[APIResponse, CreateProjectResponse, CreateProjectRequest]> {
    const [response, body, sentPayload] = await this.apiPOST<CreateProjectResponse, CreateProjectRequest>(
      `/workspaces/${workspaceId}/projects`,
      payload,
      { headers: { 'Idempotency-Key': randomUUID() } },
    );

    expect(response.status()).toBe(201);
    expect(body.project.name).toBe(payload.name);
    expect(body.project.workspace_id).toBe(workspaceId);

    return [response, body, sentPayload];
  }

  @atc('BK-1006')
  async createProjectWithInvalidName(
    workspaceId: string,
    payload: CreateProjectRequest,
  ): Promise<[APIResponse, ErrorEnvelope, CreateProjectRequest]> {
    const [response, body, sentPayload] = await this.apiPOST<ErrorEnvelope, CreateProjectRequest>(
      `/workspaces/${workspaceId}/projects`,
      payload,
      { headers: { 'Idempotency-Key': randomUUID() } },
    );

    expect(response.status()).toBe(422);
    expect(body.error.code).toBe('validation_failed');

    return [response, body, sentPayload];
  }
}
