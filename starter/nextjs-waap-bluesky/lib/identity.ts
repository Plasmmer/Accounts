import { initWaaP } from '@human.tech/waap-sdk';
import type { AuthenticationMethod, SocialProvider } from '@human.tech/waap-interface-core';
import { bootstrapLocalAccount } from './local-accounts-core';

let initialized = false;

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
  const authenticationMethods: AuthenticationMethod[] = ['social'];
  const allowedSocials: SocialProvider[] = ['google', 'bluesky'];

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

  if (!initialized) {
    initWaaP({
      walletConnectProjectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID,
      config: getWaaPConfig(),
      project: {
        name: 'Plasmmer Accounts',
        entryTitle: 'Continue with WaaP',
      },
    });
    initialized = true;
  }

  if (!window.waap) {
    throw new Error('WaaP provider was not initialized');
  }

  return window.waap;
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

  const { record, addressStatus } = bootstrapLocalAccount(
    rawAddress,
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

/** Opens WaaP's own authentication UI and returns the connected EVM addresses. */
export async function connectWaaP(): Promise<string[]> {
  const waap = ensureWaaP();
  const loginType = await waap.login();

  // WaaP returns null when the user closes/cancels the login modal.
  if (loginType === null) {
    return [];
  }

  const result = await waap.request({ method: 'eth_requestAccounts' });
  if (!Array.isArray(result)) {
    throw new Error('WaaP returned an unexpected account response');
  }

  return result.filter((account): account is string => typeof account === 'string');
}

/** Ends the WaaP session using the logout method exposed by the pinned SDK version. */
export async function disconnectWaaP() {
  const waap = ensureWaaP();
  await waap.logout();
}

/**
 * Restores the current WaaP account and creates/loads its browser-local record.
 * WaaP documents eth_requestAccounts as the returning-user auto-connect path.
 * This is deliberately not a server bootstrap and does not verify a social DID.
 */
export async function fetchAccountBootstrap(): Promise<AccountBootstrapResponse> {
  const waap = ensureWaaP();
  const result = await waap.request({ method: 'eth_requestAccounts' });
  const address = Array.isArray(result) && typeof result[0] === 'string' ? result[0] : null;

  if (!address) {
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

  return localBootstrapByAddress(address);
}
