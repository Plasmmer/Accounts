/**
 * Browser-local account storage rules.
 *
 * This module intentionally has no browser globals so its data handling can
 * be tested with a small in-memory Storage implementation.
 */

export type LocalAccountRecord = {
  accountId: string;
  address: string;
  createdAt: string;
  updatedAt: string;
};

export type LocalAccountStorage = Pick<Storage, 'getItem' | 'setItem'>;
export type AddressStatus = 'new' | 'existing';

const LOCAL_ACCOUNTS_KEY = 'plasmmer.accounts.v0.local';
const EVM_ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;

function normalizeAddress(rawAddress: string): string {
  const address = typeof rawAddress === 'string' ? rawAddress.trim() : '';

  if (!EVM_ADDRESS_PATTERN.test(address)) {
    throw new Error('WaaP returned an invalid EVM address');
  }

  return address.toLowerCase();
}

function isValidTimestamp(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && Number.isFinite(Date.parse(value));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function readRecords(storage: LocalAccountStorage, createId: () => string, now: () => string) {
  let raw: string | null;

  try {
    raw = storage.getItem(LOCAL_ACCOUNTS_KEY);
  } catch {
    throw new Error('Browser storage is unavailable; local account data cannot be read');
  }

  if (!raw) {
    return { records: {} as Record<string, LocalAccountRecord>, migrated: false };
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Local account data is invalid JSON; it was left untouched');
  }

  if (!isRecord(parsed)) {
    throw new Error('Local account data has an invalid format; it was left untouched');
  }

  const records: Record<string, LocalAccountRecord> = {};
  const canonicalKeys = new Set<string>();
  let migrated = false;

  for (const [storedKey, value] of Object.entries(parsed)) {
    if (!isRecord(value) || typeof value.address !== 'string') {
      migrated = true;
      continue;
    }

    let address: string;
    try {
      address = normalizeAddress(value.address);
    } catch {
      migrated = true;
      continue;
    }

    const isCanonicalKey = storedKey === address;
    const storedAccountId = typeof value.accountId === 'string' ? value.accountId : '';
    const hasAccountId = storedAccountId.trim().length > 0;
    const createdAt = isValidTimestamp(value.createdAt) ? value.createdAt : now();
    const updatedAt = isValidTimestamp(value.updatedAt) ? value.updatedAt : createdAt;

    // Older versions stored one record under a provider-method key such as
    // "waap". Never carry that potentially shared ID into an address record.
    const accountId = isCanonicalKey && hasAccountId ? storedAccountId : createId();

    const candidate: LocalAccountRecord = {
      accountId,
      address,
      createdAt,
      updatedAt,
    };

    // Prefer a canonical address-keyed record if both legacy and canonical
    // entries refer to the same address.
    if (!records[address] || (isCanonicalKey && !canonicalKeys.has(address))) {
      records[address] = candidate;
      if (isCanonicalKey) canonicalKeys.add(address);
    }

    if (
      !isCanonicalKey ||
      !hasAccountId ||
      !isValidTimestamp(value.createdAt) ||
      !isValidTimestamp(value.updatedAt) ||
      (records[address] !== candidate)
    ) {
      migrated = true;
    }
  }

  return { records, migrated };
}

function saveRecords(storage: LocalAccountStorage, records: Record<string, LocalAccountRecord>): void {
  try {
    storage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(records));
  } catch {
    throw new Error('Could not save local account data; check browser storage availability and quota');
  }
}

/**
 * Load or create the local record for one EVM address.
 *
 * IDs from legacy provider-keyed records are intentionally replaced because
 * those IDs could have been shared by multiple wallets in older releases.
 */
export function bootstrapLocalAccount(
  rawAddress: string,
  storage: LocalAccountStorage,
  createId: () => string,
  now: () => string = () => new Date().toISOString(),
): { record: LocalAccountRecord; addressStatus: AddressStatus } {
  const address = normalizeAddress(rawAddress);
  const { records, migrated } = readRecords(storage, createId, now);
  const existing = records[address];
  const timestamp = now();

  const record: LocalAccountRecord = existing
    ? { ...existing, updatedAt: timestamp }
    : {
        accountId: createId(),
        address,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

  records[address] = record;

  // Persist even on first read so legacy keys and malformed entries are
  // normalized before any future account is added.
  if (migrated || !existing || existing.updatedAt !== record.updatedAt) {
    saveRecords(storage, records);
  }

  return {
    record,
    addressStatus: existing ? 'existing' : 'new',
  };
}
