import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bootstrapLocalAccount,
  type LocalAccountStorage,
} from '../lib/local-accounts-core';

const STORAGE_KEY = 'plasmmer.accounts.v0.local';
const ADDRESS_A = '0xAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const ADDRESS_B = '0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';

class MemoryStorage implements LocalAccountStorage {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

function ids(...values: string[]) {
  let index = 0;
  return () => values[index++] ?? `acct_local_test_${index}`;
}

const fixedTime = () => '2026-12-03T12:00:00.000Z';

test('normalizes EVM addresses and preserves the account ID for the same wallet', () => {
  const storage = new MemoryStorage();
  const createId = ids('acct_local_a');

  const first = bootstrapLocalAccount(ADDRESS_A, storage, createId, fixedTime);
  const second = bootstrapLocalAccount(ADDRESS_A.toLowerCase(), storage, createId, fixedTime);

  assert.equal(first.record.address, ADDRESS_A.toLowerCase());
  assert.equal(first.addressStatus, 'new');
  assert.equal(second.addressStatus, 'existing');
  assert.equal(second.record.accountId, first.record.accountId);
});

test('rejects malformed EVM addresses before accessing storage', () => {
  const storage = new MemoryStorage();

  assert.throws(
    () => bootstrapLocalAccount('not-an-address', storage, ids('unused'), fixedTime),
    /invalid EVM address/,
  );
  assert.equal(storage.getItem(STORAGE_KEY), null);
});

test('keeps different wallet addresses in separate local records with different IDs', () => {
  const storage = new MemoryStorage();
  const createId = ids('acct_local_a', 'acct_local_b');

  const first = bootstrapLocalAccount(ADDRESS_A, storage, createId, fixedTime);
  const second = bootstrapLocalAccount(ADDRESS_B, storage, createId, fixedTime);
  const stored = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}') as Record<string, { accountId: string }>;

  assert.notEqual(first.record.accountId, second.record.accountId);
  assert.equal(Object.keys(stored).length, 2);
  assert.equal(stored[ADDRESS_A.toLowerCase()].accountId, first.record.accountId);
  assert.equal(stored[ADDRESS_B].accountId, second.record.accountId);
});

test('migrates provider-method keyed records and replaces their shared ID', () => {
  const storage = new MemoryStorage();
  storage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      waap: {
        accountId: 'acct_local_shared_legacy',
        address: ADDRESS_A,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
      },
    }),
  );

  const result = bootstrapLocalAccount(ADDRESS_A, storage, ids('acct_local_migrated'), fixedTime);
  const stored = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}') as Record<string, { accountId: string }>;

  assert.equal(result.addressStatus, 'existing');
  assert.equal(result.record.accountId, 'acct_local_migrated');
  assert.notEqual(result.record.accountId, 'acct_local_shared_legacy');
  assert.deepEqual(Object.keys(stored), [ADDRESS_A.toLowerCase()]);
});

test('prefers a canonical address record over a duplicate legacy provider record', () => {
  const storage = new MemoryStorage();
  storage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      waap: {
        accountId: 'acct_local_legacy',
        address: ADDRESS_A,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
      },
      [ADDRESS_A.toLowerCase()]: {
        accountId: 'acct_local_canonical',
        address: ADDRESS_A.toLowerCase(),
        createdAt: '2026-02-01T00:00:00.000Z',
        updatedAt: '2026-02-02T00:00:00.000Z',
      },
    }),
  );

  const result = bootstrapLocalAccount(ADDRESS_A, storage, ids('acct_local_unused'), fixedTime);

  assert.equal(result.record.accountId, 'acct_local_canonical');
  assert.equal(result.record.createdAt, '2026-02-01T00:00:00.000Z');
});

test('leaves malformed JSON untouched and reports the error', () => {
  const storage = new MemoryStorage();
  storage.setItem(STORAGE_KEY, '{not valid json');

  assert.throws(
    () => bootstrapLocalAccount(ADDRESS_A, storage, ids('unused'), fixedTime),
    /invalid JSON/,
  );
  assert.equal(storage.getItem(STORAGE_KEY), '{not valid json');
});

test('reports browser storage read and write failures', () => {
  const readFailure: LocalAccountStorage = {
    getItem() {
      throw new Error('blocked');
    },
    setItem() {
      throw new Error('blocked');
    },
  };

  assert.throws(
    () => bootstrapLocalAccount(ADDRESS_A, readFailure, ids('unused'), fixedTime),
    /storage is unavailable/,
  );

  const writeFailure: LocalAccountStorage = {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error('quota exceeded');
    },
  };

  assert.throws(
    () => bootstrapLocalAccount(ADDRESS_A, writeFailure, ids('acct_local_write_fail'), fixedTime),
    /Could not save local account data/,
  );
});
