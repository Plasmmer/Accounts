# Plasmmer Accounts

Plasmmer Accounts v0 is a **client-only WaaP wallet onboarding layer**. There is no Plasmmer-hosted backend or cloud account database in the current scope.

## Current focus

- WaaP as the external wallet authentication entry point.
- Browser-local account records keyed by the full normalized EVM address.
- Automatic restoration through WaaP's documented `eth_requestAccounts` auto-connect behavior.
- A clear separation between wallet connection, social identity, and a Plasmmer local account ID.

The starter currently pins WaaP web SDK 1.2.0 and configures Google plus Bluesky. On December 1, 2026, WaaP support confirmed that Bluesky remains available in production and that the published `@human.tech/waap-sdk` 2.4.2 accepts `'bluesky'` in `config.allowedSocials`. The confirmation also states that social login must be enabled and applications with an explicit `allowedSocials` list must include `'bluesky'`. The handle prompt was verified through See All Methods → Bluesky on waap.xyz. The prior inference that Bluesky might have been removed is therefore withdrawn. The starter's SDK pin is still 1.2.0; migration to 2.4.2 remains a dependency-and-lockfile task. See [the confirmation record](docs/waap-bluesky-confirmation-2026-12-01.md) and [the engineering ToDo](docs/ToDo.md).

## Repository layout

- starter/nextjs-waap-bluesky/: client-only Next.js starter.
- docs/plasmmer-accounts-v0.md: v0 scope, client flow, data model, and trust boundaries.
- docs/2026-implementation-plan.md: implementation phases.
- docs/ToDo.md: pending compatibility migration, dependency, test, identity, and contract work.
- docs/waap-bluesky-confirmation-2026-12-01.md: official WaaP Bluesky availability confirmation.
- claude-work-190226/: UI and Solidity design references.
- legacy/: archived historical materials.

## Scope policy

- Current v0 account metadata lives in browser localStorage.
- No API route, server adapter, database, or server-side session is part of v0.
- A browser-local account ID is not a portable/global Plasmmer identity.
- Design and implementation gaps belong in docs/ToDo.md.
