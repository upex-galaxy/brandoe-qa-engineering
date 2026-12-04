import type { APIResponse } from '@playwright/test';
import type { MeResponse } from '@schemas/auth.types';
import type {
  CreateWorkspaceRequest,
  CreateWorkspaceResponse,
  DeleteWorkspaceResponse,
  ListWorkspacesResponse,
} from '@schemas/workspace.types';
import type { TestContextOptions } from '@TestContext';

import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { atc, step } from '@utils/decorators';

export type { CreateWorkspaceRequest, CreateWorkspaceResponse, DeleteWorkspaceResponse, Workspace } from '@schemas/workspace.types';

const ORPHAN_AGE_MS = 24 * 60 * 60 * 1000;

export class WorkspaceApi extends ApiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async listWorkspaces(): Promise<[APIResponse, ListWorkspacesResponse]> {
    const [response, body] = await this.apiGET<ListWorkspacesResponse>('/workspaces');
    expect(response.status()).toBe(200);
    return [response, body];
  }

  @atc('BK-1003')
  async createWorkspaceSuccessfully(
    payload: CreateWorkspaceRequest,
  ): Promise<[APIResponse, CreateWorkspaceResponse, CreateWorkspaceRequest]> {
    const [response, body, sentPayload] = await this.apiPOST<CreateWorkspaceResponse, CreateWorkspaceRequest>(
      '/workspaces',
      payload,
      { headers: { 'Idempotency-Key': randomUUID() } },
    );

    expect(response.status()).toBe(201);
    expect(body.workspace.name).toBe(payload.name);
    expect(body.workspace.slug).toBe(payload.slug);

    return [response, body, sentPayload];
  }

  // Deleting a workspace is cookie-only (a PAT is refused): reuse the cookie session the api-setup saved, never a new signin.
  private readSessionCookie(): string {
    const file = this.config.auth.storageStatePath;
    if (!existsSync(file)) {
      throw new Error(`No cookie session at ${file}: run the api-setup project first`);
    }
    const { cookies } = JSON.parse(readFileSync(file, 'utf-8')) as { cookies: Array<{ name: string, value: string }> };
    const header = cookies.map(c => `${c.name}=${c.value}`).join('; ');
    expect(header).not.toBe('');
    return header;
  }

  @atc('BK-1004')
  async deleteWorkspaceSuccessfully(
    workspaceId: string,
  ): Promise<[APIResponse, DeleteWorkspaceResponse]> {
    const savedToken = this.authToken;
    this.clearAuthToken();
    try {
      const cookie = this.readSessionCookie();
      const [response, body] = await this.apiDELETE<DeleteWorkspaceResponse>(`/workspaces/${workspaceId}`, {
        headers: { Cookie: cookie },
      });
      expect(response.status()).toBe(200);
      expect(body.workspaceId).toBe(workspaceId);
      return [response, body];
    }
    finally {
      if (savedToken) {
        this.setAuthToken(savedToken);
      }
    }
  }

  // Safety net for runs that crashed before their own cleanup: only workspaces the caller owns,
  // named with the automation prefix and older than 24h.
  @step
  async deleteOrphanWorkspaces(prefix: string): Promise<number> {
    const [, me] = await this.apiGET<MeResponse>(this.config.auth.meEndpoint);
    const [, list] = await this.listWorkspaces();
    const cutoff = Date.now() - ORPHAN_AGE_MS;
    const orphans = list.workspaces.filter(w =>
      w.name.startsWith(prefix)
      && w.owner_user_id === me.user.id
      && Date.parse(w.created_at) < cutoff,
    );
    for (const workspace of orphans) {
      await this.deleteWorkspaceSuccessfully(workspace.id);
    }
    return orphans.length;
  }
}
