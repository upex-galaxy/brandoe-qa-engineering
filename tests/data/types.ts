// Test-only types; API contract types live in api/schemas/{domain}.types.ts.

export interface TestUser {
  email: string
  password: string
  name: string
  firstName?: string
  lastName?: string
}

export interface TestCredentials {
  email: string
  password: string
}

export interface TestWorkspace {
  name: string
  slug: string
}

export interface TestProject {
  name: string
  description?: string
}

export interface ApiState {
  token: string
  tokenType: string
  expiresIn: number
  refreshToken: string | null
  source: 'ui-login' | 'api-login'
  createdAt: string
}
