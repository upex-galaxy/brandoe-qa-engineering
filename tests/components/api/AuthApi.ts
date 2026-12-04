import type { APIResponse } from '@playwright/test';
import type { ErrorEnvelope, LoginPayload, MeResponse, SigninResponse } from '@schemas/auth.types';
import type { TestContextOptions } from '@TestContext';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { atc, step } from '@utils/decorators';

export type { ErrorEnvelope, LoginPayload, MeResponse, SigninResponse } from '@schemas/auth.types';

export class AuthApi extends ApiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  @step
  async getCurrentUser(): Promise<[APIResponse, MeResponse]> {
    const [response, body] = await this.apiGET<MeResponse>(this.config.auth.meEndpoint);
    return [response, body];
  }

  @step
  async saveCookieSession(path: string): Promise<void> {
    await this.request.storageState({ path });
  }

  @atc('BK-1001')
  async authenticateSuccessfully(
    credentials: LoginPayload,
  ): Promise<[APIResponse, SigninResponse, LoginPayload]> {
    const payload: LoginPayload = { pat_name: `qa-auto-${this.env}`, pat_expires_in_days: 1, ...credentials };
    this.clearAuthToken();
    const [response, body, sentPayload] = await this.apiPOST<SigninResponse, LoginPayload>(
      this.config.auth.loginEndpoint,
      payload,
    );

    expect(response.status()).toBe(200);
    expect(body.pat.token).toMatch(/^bk_pat_/);
    expect(body.user.email?.toLowerCase()).toBe(credentials.email.toLowerCase());

    this.setAuthToken(body.pat.token);

    const [meResponse, meBody] = await this.getCurrentUser();
    expect(meResponse.status()).toBe(200);
    expect(meBody.user.id).toBe(body.user.id);
    expect(meBody.auth.source).toBe('bearer');

    return [response, body, sentPayload];
  }

  @atc('BK-1002')
  async loginWithInvalidCredentials(
    credentials: LoginPayload,
  ): Promise<[APIResponse, ErrorEnvelope, LoginPayload]> {
    this.clearAuthToken();
    const [response, body, sentPayload] = await this.apiPOST<ErrorEnvelope, LoginPayload>(
      this.config.auth.loginEndpoint,
      credentials,
    );

    expect(response.status()).toBe(401);
    expect(body.error.code).toBe('unauthorized');

    const [meResponse] = await this.getCurrentUser();
    expect(meResponse.status()).toBe(401);

    return [response, body, sentPayload];
  }
}
