import { faker } from '@faker-js/faker';

import { Mocker } from './factory';

interface MockTeamWorkspaceInput {
  id: string;
  quantity: number;
}

/**
 * kamayuq: sin planes, todo workspace se comporta como Team. Este mock ya no
 * escribe nada; se mantiene para no tocar los tests que lo usan.
 */
export class MockTeamWorkspace extends Mocker<
  MockTeamWorkspaceInput,
  { id: string }
> {
  override async create(input?: Partial<MockTeamWorkspaceInput>) {
    return { id: input?.id ?? faker.string.uuid() };
  }
}
