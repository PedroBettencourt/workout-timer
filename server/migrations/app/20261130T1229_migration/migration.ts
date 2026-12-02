#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/70841a6de1b383ed2248332bb01fabb8208ae55007593248560e33975523bbae/contract';
import startContract from '../../snapshots/70841a6de1b383ed2248332bb01fabb8208ae55007593248560e33975523bbae/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/7bd046ccb99595f86c2b18f8e2f3fd291d185076138a3e3f894def3ccd02263b/contract';
import endContract from '../../snapshots/7bd046ccb99595f86c2b18f8e2f3fd291d185076138a3e3f894def3ccd02263b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, placeholder, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'WorkoutSet',
        constraint: 'WorkoutSet_type_check_b8517f07',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'WorkoutSet',
        column: 'date',
        type: 'timestamptz(3)',
        using: placeholder('WorkoutSet.date:convert'),
      }),
      this.replaceStoredValue({
        schema: 'public',
        table: 'WorkoutSet',
        column: 'type',
        from: 'sicount',
        to: 'sixcount',
        codecRef: { codecId: 'pg/text@1' },
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'WorkoutSet',
        constraint: 'WorkoutSet_type_check_c851ad9d',
        expression: sql`"type" IN ('none', 'sixcount', 'navyseals')`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'WorkoutSet',
        index: 'WorkoutSet_userId_date_idx_b0e9c250',
        columns: ['userId', 'date'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
