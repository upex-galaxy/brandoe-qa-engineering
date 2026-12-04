/**
 * Type Facade: Workspace domain (Bunkai TMS).
 * Consumed by: tests/components/api/WorkspaceApi.ts
 */

import type { components } from '@openapi';

export type Workspace = components['schemas']['Workspace'];
export type WorkspaceWithRole = components['schemas']['WorkspaceWithRole'];
export type CreateWorkspaceRequest = components['schemas']['WorkspaceCreateBody'];
export type CreateWorkspaceResponse = components['schemas']['WorkspaceCreateResponse'];
export type ListWorkspacesResponse = components['schemas']['WorkspaceListResponse'];
export type DeleteWorkspaceResponse = components['schemas']['WorkspaceDeleteResponse'];
