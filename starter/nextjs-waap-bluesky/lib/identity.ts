import { initWaaP } from '@human.tech/waap-sdk';
import { bootstrapLocalAccount } from './local-accounts-core';

let initialized = false;
let waapProvider: WaaPProvider | null = null;

const EVM_ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;

export type AccountBootstrapResponse = {
  /** Browser-local identifier. It is not a globally registered Plasmmer ID. */
  accountId: string;
  address: string | null;
  walletProvider: 'waap' | null;
  /** No verified Bluesky DID is exposed by this client-only flow yet. */
  blueskyDid: null;
  sessionFlags: {
    needsWaaPReauth: boolean;
    walletUnlinked: boolean;
  };
  metadata?: {
    storage: 'local';
    addressStatus: 'new' | 'existing';
    createdAt: string;
    updatedAt: string;
  };
};

type WaaPEventProvider = {
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
};

function getWaaPConfig() {
  const authenticationMethods: ['social'] = ['social'];
  const allowedSocials: ['google', 'bluesky'] = ['google', 'bluesky'];

  return {
    authenticationMethods,
    allowedSocials,
    styles: {
      darkMode: false,
    },
  };
}

function ensureWaaP() {
  if (typeof window === 'undefined') {
    throw new Error('WaaP can only be initialized in the browser');
  }

  if (!initialized || !waapProvider) {
    // SDK 2.x returns the EIP-1193 provider directly. Keep that instance as
    // the source of truth instead of relying on a legacy global side effect.
    waapProvider = initWaaP({
      walletConnectProjectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID,
      config: getWaaPConfig(),
      project: {
        name: 'Plasmmer Accounts',
        entryTitle: 'Continue with WaaP',
      },
    }) as unknown as WaaPProvider;
    window.waap = waapProvider;
    initialized = true;
  }

  return waapProvider;
}

/**
 * Validate the EVM address before touching localStorage. Keep diagnostics
 * useful without logging or displaying the complete wallet address.
 */
function assertEvmAddress(value: unknown): asserts value is string {
  if (typeof value === 'string' && EVM_ADDRESS_PATTERN.test(value.trim())) {
    return;
  }

  const shape = typeof value;
  const details =
    typeof value === 'string'
      ? `string (length ${value.length}, startsWith0x=${value.trim().startsWith('0x')})`
      : shape;

  throw new Error(
    `WaaP authentication may have succeeded, but eth_requestAccounts did not return a valid EVM address (${details}). The wallet response needs investigation; this is not proof that Google/Bluesky authentication failed.`,
  );
}

/** Exposes the provider for EIP-1193 event subscriptions in the React context. */
export function getWaaPProvider(): WaaPEventProvider {
  return ensureWaaP() as unknown as WaaPEventProvider;
}

/** Generate a collision-resistant ID local to this browser profile. */
function makeLocalAccountId() {
  if (typeof window === 'undefined') {
    throw new Error('Local account IDs can only be generated in the browser');
  }

  const cryptoApi = window.crypto;
  if (!cryptoApi || typeof cryptoApi.getRandomValues !== 'function') {
    throw new Error('Secure random number generation is unavailable in this browser');
  }

  if (typeof cryptoApi.randomUUID === 'function') {
    return 'acct_local_' + cryptoApi.randomUUID();
  }

  // UUID v4 fallback for browsers that have getRandomValues but not randomUUID.
  const bytes = new Uint8Array(16);
  cryptoApi.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  const uuid = [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');

  return 'acct_local_' + uuid;
}

function localBootstrapByAddress(rawAddress: string): AccountBootstrapResponse {
  if (typeof window === 'undefined') {
    throw new Error('Local account storage is only available in the browser');
  }

  assertEvmAddress(rawAddress);

  const { record, addressStatus } = bootstrapLocalAccount(
    rawAddress.trim(),
    window.localStorage,
    makeLocalAccountId,
  );

  return {
    accountId: record.accountId,
    address: record.address,
    walletProvider: 'waap',
    blueskyDid: null,
    sessionFlags: {
      needsWaaPReauth: false,
      walletUnlinked: false,
    },
    metadata: {
      storage: 'local',
      addressStatus,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    },
  };
}

/** Bootstrap the exact address returned by an interactive EIP-1193 request. */
export function bootstrapAccountForAddress(address: string): AccountBootstrapResponse {
  return localBootstrapByAddress(address);
}

/** Opens WaaP's interactive login UI, then retrieves its EVM account. */
export async function connectWaaP(): Promise<string[]> {
  const waap = ensureWaaP();

  try {
    // WaaP's documented interactive flow is login() followed by
    // eth_requestAccounts. A null login type means the user cancelled.
    const loginType = await waap.login();
    if (!loginType) {
      return [];
    }

    let result: unknown;
    try {
      result = await waap.request({ method: 'eth_requestAccounts' });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Unknown provider error';
      const error = new Error(
        `WaaP authentication completed, but wallet address retrieval failed: ${message}`,
      );
      Object.assign(error, { authenticationCompleted: true });
      throw error;
    }

    if (!Array.isArray(result)) {
      const error = new Error(
        'WaaP authentication completed, but eth_requestAccounts returned a non-array response.',
      );
      Object.assign(error, { authenticationCompleted: true });
      throw error;
    }

    if (result.length > 0 && typeof result[0] !== 'string') {
      const error = new Error(
        `WaaP authentication completed, but the first eth_requestAccounts item was ${typeof result[0]}, not an EVM address string.`,
      );
      Object.assign(error, { authenticationCompleted: true });
      throw error;
    }

    return result.filter((account): account is string => typeof account === 'string');
  } catch (cause) {
    // EIP-1193 code 4001 means the user rejected or cancelled the request.
    if (
      cause &&
      typeof cause === 'object' &&
      'code' in cause &&
      (cause as { code?: unknown }).code === 4001
    ) {
      return [];
    }

    throw cause;
  }
}

/**
 * Releases the SDK provider and clears this app's connection state.
 * The EIP-1193 facade's destroy() is not a promise that WaaP's external
 * identity session has been revoked; this is an app-level disconnect.
 */
export function disconnectWaaP() {
  waapProvider?.destroy();
  waapProvider = null;
  initialized = false;

  if (typeof window !== 'undefined') {
    window.waap = undefined;
  }
}

/**
 * Restores the current WaaP account and creates/loads its browser-local record.
 * WaaP documents eth_requestAccounts as the returning-user auto-connect path.
 * This is deliberately not a server bootstrap and does not verify a social DID.
 */
export async function fetchAccountBootstrap(): Promise<AccountBootstrapResponse> {
  const waap = ensureWaaP();
  const result = await waap.request({ method: 'eth_requestAccounts' });

  if (!Array.isArray(result)) {
    throw new Error('WaaP returned an unexpected eth_requestAccounts response (expected an array).');
  }

  const address = result[0];
  if (address === undefined || address === null) {
    return {
      accountId: 'anonymous',
      address: null,
      walletProvider: null,
      blueskyDid: null,
      sessionFlags: {
        needsWaaPReauth: true,
        walletUnlinked: true,
      },
    };
  }

  assertEvmAddress(address);
  return localBootstrapByAddress(address);
}
