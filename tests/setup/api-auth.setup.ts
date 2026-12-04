import type { ApiState } from '@data/types';

import { writeFileSync } from 'node:fs';
import { test as setup } from '@TestFixture';
import { attachRequestResponseToAllure } from '@utils/allure';
import { config } from '@variables';

const apiStateFile = config.auth.apiStatePath;

setup('API Setup: authenticate via API', async ({ api }) => {
  console.log(`[API Setup] Target: ${config.apiUrl}${config.auth.loginEndpoint}`);

  const credentials = {
    email: config.testUser.email,
    password: config.testUser.password,
  };
  const [response, body] = await api.auth.authenticateSuccessfully(credentials);

  await attachRequestResponseToAllure({
    url: response.url(),
    method: 'POST',
    responseBody: { user: body.user, pat: { id: body.pat.id, name: body.pat.name, scopes: body.pat.scopes, expires_at: body.pat.expires_at } },
    requestBody: { email: credentials.email, password: '***' },
  });

  const apiState: ApiState = {
    token: body.pat.token,
    tokenType: 'Bearer',
    expiresIn: config.auth.tokenLifetimeSeconds,
    refreshToken: null,
    source: 'api-login',
    createdAt: new Date().toISOString(),
  };

  writeFileSync(apiStateFile, JSON.stringify(apiState, null, 2));
  await api.auth.saveCookieSession(config.auth.storageStatePath);
  console.log(`[API Setup] PAT saved to ${apiStateFile} (expires ${body.pat.expires_at})`);
});
