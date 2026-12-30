import * as migration_20261230_134704_initial from './20261230_134704_initial';
import * as migration_20261230_140647_publishing from './20261230_140647_publishing';

export const migrations = [
  {
    up: migration_20261230_134704_initial.up,
    down: migration_20261230_134704_initial.down,
    name: '20261230_134704_initial',
  },
  {
    up: migration_20261230_140647_publishing.up,
    down: migration_20261230_140647_publishing.down,
    name: '20261230_140647_publishing'
  },
];
