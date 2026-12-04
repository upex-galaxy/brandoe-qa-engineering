/**
 * Type Facade: Auth domain (Bunkai TMS).
 * Consumed by: tests/components/api/AuthApi.ts, tests/setup/*.setup.ts
 */

import type { components, paths } from '@openapi';

export type SigninResponse = components['schemas']['SigninResponse'];
export type SigninBody = components['schemas']['SigninBody'];
export type MeResponse = components['schemas']['MeResponse'];
export type ErrorEnvelope = components['schemas']['ErrorEnvelope'];

type SigninPath = paths['/api/v1/auth/signin']['post'];
export type SigninErrorResponse = SigninPath['responses']['401']['content']['application/json'];

export type LoginPayload = Pick<SigninBody, 'email' | 'password'> & Partial<Pick<SigninBody, 'pat_name' | 'pat_expires_in_days'>>;
