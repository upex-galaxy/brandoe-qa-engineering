# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: setup/api-auth.setup.ts >> API Setup: authenticate via API
- Location: tests/setup/api-auth.setup.ts:10:1

# Error details

```
Error: Test user for TEST_ENV=staging is not set: STAGING_USER_EMAIL, STAGING_USER_PASSWORD (declared in config/variables.ts, values in .env). No login in your app? Remove the ui-setup / api-setup projects from playwright.config.ts.
```

# Test source

```ts
  43  | // so the read stays here rather than in the synced core.
  44  | //
  45  | // Nothing validates these up front: not the installer, not the doctor, not the
  46  | // env schema, not `test:env:check`. The framework has no opinion on whether
  47  | // your app has a login. The one consumer that needs a value is `config.testUser`
  48  | // below, which throws a NAMED error the moment something reads it while the
  49  | // pair for the active environment is empty. The two auth setups in
  50  | // `tests/setup/` read it at t=0, so a missing credential is the first line of
  51  | // the run instead of an app-side login failure.
  52  | // ============================================
  53  | 
  54  | const {
  55  |   LOCAL_USER_EMAIL, // Used when TEST_ENV=local
  56  |   LOCAL_USER_PASSWORD, // Used when TEST_ENV=local
  57  |   STAGING_USER_EMAIL, // Used when TEST_ENV=staging
  58  |   STAGING_USER_PASSWORD, // Used when TEST_ENV=staging
  59  | } = process.env;
  60  | 
  61  | const userCredentialsMap: [redacted] { email: string, password: [redacted] }> = {
  62  |   local: {
  63  |     email: LOCAL_USER_EMAIL ?? '',
  64  |     password: [redacted] ?? '',
  65  |   },
  66  |   staging: {
  67  |     email: STAGING_USER_EMAIL ?? '',
  68  |     password: [redacted] ?? '',
  69  |   },
  70  | };
  71  | 
  72  | /**
  73  |  * The names `.env` uses for each environment's pair, for the error message
  74  |  * only. Keep in step with the destructuring above when you rename them.
  75  |  */
  76  | const userCredentialVarNames: [redacted] { email: string, password: [redacted] }> = {
  77  |   local: { email: 'LOCAL_USER_EMAIL', password: '[redacted]' },
  78  |   staging: { email: 'STAGING_USER_EMAIL', password: '[redacted]' },
  79  | };
  80  | 
  81  | // ============================================
  82  | // Environment Detection
  83  | // ============================================
  84  | 
  85  | export const env = {
  86  |   ...CORE_ENV,
  87  |   current: CORE_ENV.current as Environment,
  88  |   isLocal: CORE_ENV.current === 'local',
  89  |   isStaging: CORE_ENV.current === 'staging',
  90  | } as const;
  91  | 
  92  | // ============================================
  93  | // ENV DATA Mapping (hardcoded - not secrets because these are not sensitive data like credentials)
  94  | // ============================================
  95  | 
  96  | const envDataMap: Record<
  97  |   Environment,
  98  |   { base: string, api: string, user: { email: string, password: [redacted] } }
  99  | > = {
  100 |   local: {
  101 |     base: 'http://localhost:3000',
  102 |     api: 'http://localhost:3000/api/v1',
  103 |     user: userCredentialsMap.local,
  104 |   },
  105 |   staging: {
  106 |     base: 'https://staging-upexbunkai.vercel.app',
  107 |     api: 'https://staging-upexbunkai.vercel.app/api/v1',
  108 |     user: userCredentialsMap.staging,
  109 |   },
  110 | };
  111 | // The point of use for TEST_ENV. A value this file does not declare used to
  112 | // crash on `undefined.base` a few lines down; now it says which variable, which
  113 | // value, and which names this project accepts.
  114 | function resolveEnvData(): (typeof envDataMap)[Environment] {
  115 |   const data: (typeof envDataMap)[Environment] | undefined = envDataMap[env.current];
  116 |   if (data === undefined) {
  117 |     throw new Error(
  118 |       `TEST_ENV=${String(env.current)} names an environment this project does not declare. `
  119 |       + `Valid values (config/variables.ts envDataMap): ${Object.keys(envDataMap).join(', ')}. `
  120 |       + 'Add the environment there (and to the Environment type) or fix TEST_ENV in .env.',
  121 |     );
  122 |   }
  123 |   return data;
  124 | }
  125 | const envData = resolveEnvData();
  126 | 
  127 | /**
  128 |  * The active environment's test user, read at the point of use.
  129 |  *
  130 |  * Throws a NAMED error when either half is empty, so an unset credential fails
  131 |  * on the first read (the `ui-setup` / `api-setup` projects, or `bun run
  132 |  * api:login`) with the variable names, instead of surfacing later as a login
  133 |  * rejected by the app under test. A project whose app has no login never reads
  134 |  * this and never sees the error: remove the setup projects from
  135 |  * `playwright.config.ts` and `testUser` is simply never touched.
  136 |  */
  137 | function readTestUser(): { email: string, password: [redacted] } {
  138 |   const user = envData.user;
  139 |   if (user.email !== '' && user.password !== '') { return user; }
  140 |   const names = userCredentialVarNames[env.current];
  141 |   const missing = [user.email === '' ? names.email : null, user.password === '' ? names.password : null]
  142 |     .filter((n): n is string => n !== null);
> 143 |   throw new Error(
      |             ^ Error: Test user for TEST_ENV=staging is not set: STAGING_USER_EMAIL, STAGING_USER_PASSWORD (declared in config/variables.ts, values in .env). No login in your app? Remove the ui-setup / api-setup projects from playwright.config.ts.
  144 |     `Test user for TEST_ENV=${env.current} is not set: ${missing.join(', ')} `
  145 |     + '(declared in config/variables.ts, values in .env). '
  146 |     + 'No login in your app? Remove the ui-setup / api-setup projects from playwright.config.ts.',
  147 |   );
  148 | }
  149 | 
  150 | // ============================================
  151 | // Main Configuration Object
  152 | // ============================================
  153 | 
  154 | export const config = {
  155 |   // URLs - selected by TEST_ENV from urlMap
  156 |   baseUrl: envData.base,
  157 |   apiUrl: envData.api,
  158 | 
  159 |   // Authentication config (Bunkai TMS endpoints - relative to apiUrl, which already ends in /api/v1)
  160 |   auth: {
  161 |     loginEndpoint: '/auth/signin',
  162 |     tokenEndpoint: '[redacted]', // Endpoint the UI login form calls (used by page.waitForResponse)
  163 |     meEndpoint: '/me',
  164 |     tokenLifetimeSeconds: [redacted] // PATs minted by the test setups are requested with pat_expires_in_days: 1
  165 |     // Storage paths for authenticated sessions
  166 |     storageStatePath: '.auth/user.json',
  167 |     apiStatePath: '.auth/api-state.json',
  168 |   },
  169 | 
  170 |   // Test User (configure in .env). A getter: validated on first read, by name.
  171 |   get testUser(): { email: string, password: [redacted] } {
  172 |     return readTestUser();
  173 |   },
  174 | 
  175 |   // TMS / Browser / Reporting — synced (config/variables.core.ts)
  176 |   tms: TMS_CONFIG,
  177 |   browser: BROWSER_CONFIG,
  178 |   reporting: REPORTING_CONFIG,
  179 | } as const;
  180 | 
```