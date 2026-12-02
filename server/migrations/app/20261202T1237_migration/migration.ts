#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1cc24ad3a839d9c98c931cf0a1d6980648b54668d470cbbdcf8d7ab18ec77e7c/contract';
import endContract from '../../snapshots/1cc24ad3a839d9c98c931cf0a1d6980648b54668d470cbbdcf8d7ab18ec77e7c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/7bd046ccb99595f86c2b18f8e2f3fd291d185076138a3e3f894def3ccd02263b/contract';
import startContract from '../../snapshots/7bd046ccb99595f86c2b18f8e2f3fd291d185076138a3e3f894def3ccd02263b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'WorkoutSet',
        constraint: 'WorkoutSet_userId_fkey',
        kind: 'foreignKey',
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WorkoutSet',
        foreignKey: {
          name: 'WorkoutSet_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
