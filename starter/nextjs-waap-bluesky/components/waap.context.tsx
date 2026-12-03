'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  bootstrapAccountForAddress,
  connectWaaP,
  disconnectWaaP,
  fetchAccountBootstrap,
  getWaaPProvider,
  type AccountBootstrapResponse,
} from '../lib/identity';

type WaaPContextValue = {
  isConnected: boolean;
  address: string | null;
  status: 'idle' | 'connecting' | 'authenticated' | 'connected' | 'error';
  error: string | null;
  bootstrap: AccountBootstrapResponse | null;
  connect: () => Promise<void>;
  logout: () => Promise<void>;
  refreshBootstrap: () => Promise<void>;
};

const WaaPContext = createContext<WaaPContextValue | undefined>(undefined);

export function WaaPProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [status, setStatus] = useState<WaaPContextValue['status']>('idle');
  const [error, setError] = useState<string | null>(null);
  const [bootstrap, setBootstrap] = useState<AccountBootstrapResponse | null>(null);

  // A generation counter prevents an older provider request from overwriting
  // a newer account selection, logout, disconnect, or component unmount.
  const bootstrapGenerationRef = useRef(0);
  const mountedRef = useRef(false);
  const authenticatedRef = useRef(false);

  const refreshBootstrap = useCallback(async (preferredAddress?: string) => {
    const generation = ++bootstrapGenerationRef.current;

    try {
      const account = preferredAddress
        ? bootstrapAccountForAddress(preferredAddress)
        : await fetchAccountBootstrap();

      if (!mountedRef.current || generation !== bootstrapGenerationRef.current) {
        return;
      }

      setBootstrap(account);
      setAddress(account.address);
      setIsConnected(Boolean(account.address));
      setStatus(account.address ? 'connected' : 'idle');
      authenticatedRef.current = Boolean(account.address);
      setError(null);
    } catch (cause) {
      if (!mountedRef.current || generation !== bootstrapGenerationRef.current) {
        return;
      }

      // A successful social login must not be relabelled as a failed
      // authentication merely because local wallet bootstrap failed.
      setStatus(authenticatedRef.current || preferredAddress ? 'authenticated' : 'error');
      setError(cause instanceof Error ? cause.message : 'Could not load the local account');
    }
  }, []);

  const connect = useCallback(async () => {
    // Invalidate any page-load/event bootstrap before opening the login modal.
    bootstrapGenerationRef.current += 1;

    try {
      setStatus('connecting');
      setError(null);

      const accounts = await connectWaaP();
      if (!accounts[0]) {
        // A cancelled login is not an error and must not erase an existing session.
        setStatus(isConnected ? 'connected' : 'idle');
        return;
      }

      // The WaaP login() flow returned successfully. Keep that fact separate
      // from the later local account/address validation step.
      authenticatedRef.current = true;
      setStatus('authenticated');

      // Use the exact address returned by eth_requestAccounts. Do not issue a
      // second provider request that could race with a wallet/account change.
      await refreshBootstrap(accounts[0]);
    } catch (cause) {
      if (!mountedRef.current) return;

      const authenticationCompleted =
        Boolean(cause) &&
        typeof cause === 'object' &&
        'authenticationCompleted' in cause &&
        (cause as { authenticationCompleted?: unknown }).authenticationCompleted === true;

      if (authenticationCompleted) {
        authenticatedRef.current = true;
        setStatus('authenticated');
        setError(cause instanceof Error ? cause.message : 'WaaP authenticated, but wallet retrieval failed');
        return;
      }

      setStatus('error');
      setError(cause instanceof Error ? cause.message : 'WaaP authentication failed');
    }
  }, [isConnected, refreshBootstrap]);

  const logout = useCallback(async () => {
    // Prevent a pending provider read from restoring state while logout is in flight.
    bootstrapGenerationRef.current += 1;

    try {
      await disconnectWaaP();
      authenticatedRef.current = false;
      setIsConnected(false);
      setAddress(null);
      setBootstrap(null);
      setStatus('idle');
      setError(null);
    } catch (cause) {
      if (!mountedRef.current) return;
      setStatus('error');
      setError(cause instanceof Error ? cause.message : 'WaaP logout failed');
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    let provider: ReturnType<typeof getWaaPProvider> | undefined;

    const clearDisconnectedState = () => {
      if (!mountedRef.current) return;
      bootstrapGenerationRef.current += 1;
      authenticatedRef.current = false;
      setIsConnected(false);
      setAddress(null);
      setBootstrap(null);
      setStatus('idle');
      setError(null);
    };

    const syncAccounts = (...args: unknown[]) => {
      if (!mountedRef.current) return;

      // EIP-1193 accountsChanged carries the new addresses. Use that exact
      // value instead of issuing another request that could race or prompt.
      const changedAccounts = args[0];
      if (Array.isArray(changedAccounts)) {
        const nextAddress = changedAccounts.find(
          (account): account is string => typeof account === 'string',
        );

        if (!nextAddress) {
          clearDisconnectedState();
          return;
        }

        authenticatedRef.current = true;
        void refreshBootstrap(nextAddress);
        return;
      }

      void refreshBootstrap();
    };

    try {
      provider = getWaaPProvider();
      provider.on?.('accountsChanged', syncAccounts);
      provider.on?.('chainChanged', syncAccounts);
      provider.on?.('connect', syncAccounts);
      provider.on?.('disconnect', clearDisconnectedState);
      void refreshBootstrap();
    } catch (cause) {
      setStatus('error');
      setError(cause instanceof Error ? cause.message : 'WaaP provider initialization failed');
    }

    return () => {
      mountedRef.current = false;
      bootstrapGenerationRef.current += 1;
      provider?.removeListener?.('accountsChanged', syncAccounts);
      provider?.removeListener?.('chainChanged', syncAccounts);
      provider?.removeListener?.('connect', syncAccounts);
      provider?.removeListener?.('disconnect', clearDisconnectedState);
    };
  }, [refreshBootstrap]);

  const value = useMemo(
    () => ({ isConnected, address, status, error, bootstrap, connect, logout, refreshBootstrap }),
    [isConnected, address, status, error, bootstrap, connect, logout, refreshBootstrap],
  );

  return <WaaPContext.Provider value={value}>{children}</WaaPContext.Provider>;
}

export function useWaaP() {
  const context = useContext(WaaPContext);
  if (!context) throw new Error('useWaaP must be used inside WaaPProvider');
  return context;
}
