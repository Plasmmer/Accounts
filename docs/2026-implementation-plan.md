# 2026 Implementation Plan: Plasmmer Accounts v0

## Objective

Ship a reusable, client-only WaaP wallet onboarding module with browser-local account metadata.

The v0 implementation deliberately does not include a Plasmmer backend, hosted database, or server-side session layer.

## Phase 1 — Client reference implementation

- Initialize WaaP once in the browser.
- Configure the selected social authentication methods.
- Request wallet accounts through EIP-1193.
- Store a local account record per full normalized EVM address.
- Restore a previous WaaP connection on page load using the documented `eth_requestAccounts` auto-connect behavior.
- Listen to provider account, chain, connection, and disconnection events.
- Explain local persistence and trust limits in the UI and README.

### Exit criteria

- First-time connection creates a unique browser-local account ID.
- Reconnecting the same wallet in the same browser profile restores the same ID.
- Two different wallet addresses never share the same local account ID.
- A page reload restores available provider state.
- A provider account change loads the matching local record.
- Logout clears app state and follows the pinned WaaP SDK's logout behavior.
- A cancelled WaaP login does not proceed to request wallet accounts.

## Phase 2 — Compatibility and quality

- Migrate the starter from WaaP web SDK 1.2.0 to 2.4.2 after regenerating the npm lockfile. WaaP support confirmed on December 1, 2026 that Bluesky remains available in production and is accepted by SDK 2.4.2 when social login is enabled and `allowedSocials` includes `'bluesky'`.
- Patch Next.js 15.5.15 to at least 15.5.29 on the 15.x maintenance line; keep the Next.js 16 migration separate.
- Add unit and browser tests for local account lifecycle and provider events.
- Keep CI running tests, typecheck, and production build on every PR.
- Refresh dependencies with a regenerated lockfile.
- Document the local-only boundary for every downstream integration.

## Phase 3 — Optional future identity portability

This phase requires a separate product decision and is not required for v0:

- Explore wallet linking with explicit signatures.
- Explore trustworthy AT Protocol DID resolution and claims.
- Define export/import and multi-wallet recovery.
- Decide whether a portable Plasmmer identity is worth introducing a trusted external service or another verifiable mechanism.

## Non-goals

- Plasmmer backend APIs.
- Server-side account persistence.
- Server-side session issuance.
- Cross-device account synchronization.
- Backend DID verification or database account linking.
- Production smart contracts for the settings mock.

## Dependency note

The starter remains pinned to WaaP SDK 1.2.0, Next.js 15.5.15, and React 18.3.1 until npm can regenerate the lockfile and the dependency changes can be validated. The Bluesky compatibility question is no longer open: WaaP support confirmed web SDK 2.4.2 accepts the provider. Dependency updates must not be performed by hand-editing `package-lock.json`.
