/** Minimal EIP-1193 provider shape used by the client app. */
interface WaaPProvider {
  request(args: { method: string; params?: unknown[] | object }): Promise<unknown>;
  on?(event: string, listener: (...args: unknown[]) => void): void;
  removeListener?(event: string, listener: (...args: unknown[]) => void): void;
  destroy(): void;
}

declare global {
  interface Window {
    waap?: WaaPProvider;
  }
}

export {};
