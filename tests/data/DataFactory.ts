import type { TestCredentials, TestProject, TestUser, TestWorkspace } from '@data/types';

import { faker } from '@faker-js/faker';

export class DataFactory {
  private static uniqueId(): string {
    return `${Date.now()}-${faker.string.alphanumeric(6)}`;
  }

  private static testEmail(prefix = 'test'): string {
    const id = faker.string.alphanumeric(6).toLowerCase();
    const name = faker.person.firstName().toLowerCase();
    return `${prefix}.${name}.${id}@example.com`;
  }

  private static securePassword(): string {
    return `Test${faker.string.alphanumeric(8)}!`;
  }

  static createUser(overrides?: Partial<TestUser>): TestUser {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();

    return {
      email: this.testEmail(),
      password: this.securePassword(),
      name: `${firstName} ${lastName}`,
      firstName,
      lastName,
      ...overrides,
    };
  }

  static createCredentials(overrides?: Partial<TestCredentials>): TestCredentials {
    return {
      email: this.testEmail(),
      password: this.securePassword(),
      ...overrides,
    };
  }

  static createTestId(prefix = 'test'): string {
    return `${prefix}-${this.uniqueId()}`;
  }

  // Every workspace an automated run creates carries this prefix, so teardown can sweep leftovers
  // without ever touching a real tenant (one database backs local, staging and production).
  static readonly WORKSPACE_PREFIX = 'qa-auto-';

  static createWorkspace(envName: string, overrides?: Partial<TestWorkspace>): TestWorkspace {
    const stamp = `${Date.now().toString(36)}-${faker.string.alphanumeric({ length: 4, casing: 'lower' })}`;
    const slug = `${this.WORKSPACE_PREFIX}${envName.toLowerCase().slice(0, 4)}-${stamp}`;
    return { name: slug, slug, ...overrides };
  }

  static createProject(overrides?: Partial<TestProject>): TestProject {
    return {
      name: `QA Project ${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`,
      description: 'Created by automated tests.',
      ...overrides,
    };
  }
}

export default DataFactory;
