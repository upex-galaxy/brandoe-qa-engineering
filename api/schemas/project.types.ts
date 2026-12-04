/**
 * Type Facade: Project domain (Bunkai TMS).
 * Consumed by: tests/components/api/ProjectApi.ts
 */

import type { components } from '@openapi';

export type Project = components['schemas']['Project'];
export type CreateProjectRequest = components['schemas']['ProjectCreateBody'];
export type CreateProjectResponse = components['schemas']['ProjectCreateResponse'];
