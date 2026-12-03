# Plasmmer Accounts

Plasmmer Accounts v0 is a **client-only WaaP wallet onboarding layer**. There is no Plasmmer-hosted backend or cloud account database in the current scope.

## Current focus

- WaaP as the external wallet authentication entry point.
- Browser-local account records keyed by the full normalized EVM address.
- Automatic restoration through WaaP's documented `eth_requestAccounts` auto-connect behavior.
- A clear separation between wallet connection, social identity, and a Plasmmer local account ID.
- Static Next.js export for GitHub Pages, with no Node.js server required at runtime.

The starter dependency declarations have been upgraded to WaaP web SDK 2.4.2 and Next.js 15.5.29, while retaining React 18.3.1. The PR includes a scoped GitHub Actions lockfile regeneration and validation workflow because npm registry access is not available to the editing environment. The final regenerated lockfile and build validation are tracked by the PR checks.

On December 1, 2026, WaaP support confirmed that Bluesky remains available in production and that the published `@human.tech/waap-sdk` 2.4.2 accepts `'bluesky'` in `config.allowedSocials`. Social login must be enabled, and apps with an explicit `allowedSocials` list must include `'bluesky'`. The See All Methods → Bluesky path on waap.xyz was verified to open the handle prompt. See [the confirmation record](docs/waap-bluesky-confirmation-2026-12-01.md).

## GitHub Pages

The starter is configured for static export into `out/`. GitHub Actions builds and deploys it with the Pages artifact/deploy actions. For the repository project site, the base path is `/Accounts`.

After merging the deployment workflow, configure **Settings → Pages → Build and deployment → Source → GitHub Actions**. The deployment workflow will then publish the static site from `main`.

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
