/** Minimal EIP-1193 provider shape used by the client app. */
declare global {
  interface WaaPProvider {
    login(): Promise<'waap' | 'injected' | 'walletconnect' | null>;
    request(args: { method: string; params?: unknown[] | object }): Promise<unknown>;
    on?(event: string, listener: (...args: unknown[]) => void): void;
    removeListener?(event: string, listener: (...args: unknown[]) => void): void;
    destroy(): void;
  }

  interface Window {
    waap?: WaaPProvider;
  }
}

export {};
