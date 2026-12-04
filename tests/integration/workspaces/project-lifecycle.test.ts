import { DataFactory } from '@data/DataFactory';
import { config, env, expect, test } from '@TestFixture';

// Q1 isolation rule: one workspace per test, named with the automation prefix, deleted afterwards.
// Never run against production: one database backs every environment.
test.use({ trace: 'off' });

test.describe('BK-1005: Project creation in an isolated workspace', { tag: ['@critical'] }, () => {
  test('BK-1005: should create a project inside a throwaway workspace', async ({ api }) => {
    const credentials = { email: config.testUser.email, password: config.testUser.password };
    const workspaceData = DataFactory.createWorkspace(env.current);
    const [, created] = await api.workspaces.createWorkspaceSuccessfully(workspaceData);
    const workspaceId = created.workspace.id;

    try {
      const projectData = DataFactory.createProject();
      const [response, body] = await api.projects.createProjectSuccessfully(workspaceId, projectData);

      expect(response.status()).toBe(201);
      expect(body.project.workspace_id).toBe(workspaceId);
    }
    finally {
      await api.workspaces.deleteWorkspaceSuccessfully(workspaceId, credentials);
    }
  });

  test('BK-1006: should reject a project name that is too short', async ({ api }) => {
    const credentials = { email: config.testUser.email, password: config.testUser.password };
    const [, created] = await api.workspaces.createWorkspaceSuccessfully(DataFactory.createWorkspace(env.current));
    const workspaceId = created.workspace.id;

    try {
      const [response, body] = await api.projects.createProjectWithInvalidName(workspaceId, { name: 'ab' });

      expect(response.status()).toBe(422);
      expect(body.error.code).toBe('validation_failed');
    }
    finally {
      await api.workspaces.deleteWorkspaceSuccessfully(workspaceId, credentials);
    }
  });
});
