# 2026 Implementation Plan: Plasmmer Accounts v0

## Objective

Ship a reusable, client-only WaaP wallet onboarding module with browser-local account metadata and a static Next.js deployment.

The v0 implementation deliberately does not include a Plasmmer backend, hosted database, or server-side session layer.

## Phase 1 — Client reference implementation

- Initialize WaaP once in the browser.
- Configure social authentication for Google and Bluesky.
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
- App logout releases the local WaaP provider and clears app state. This is an app-level disconnect, not a claim that the external WaaP identity session was revoked.
- A cancelled/rejected WaaP account request does not create an account record.

## Phase 2 — Compatibility and quality

- Upgrade WaaP web SDK to 2.4.2, using the EIP-1193 provider returned by `initWaaP`. Official support confirmed that Bluesky remains available in production and that SDK 2.4.2 accepts `'bluesky'` in `config.allowedSocials` when social login is enabled.
- Patch Next.js to 15.5.29 on the 15.x maintenance line; keep the Next.js 16 migration separate.
- Regenerate the npm lockfile with npm and validate the exact resolved dependency tree.
- Run unit tests, TypeScript checks, and a production static export.
- Publish the static export to GitHub Pages through GitHub Actions.
- Add browser tests for local account lifecycle and provider events.
- Document the local-only boundary for every downstream integration.

## Phase 3 — Optional identity portability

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

## Dependency and deployment note

The starter package declares WaaP SDK 2.4.2, Next.js 15.5.29, and React 18.3.1. A PR-scoped GitHub Actions workflow regenerates the npm lockfile and validates the dependency set because the editing environment cannot access the npm registry. The deployment workflow builds `output: 'export'` into `out/` and publishes it to GitHub Pages under the repository's `/Accounts` base path.
