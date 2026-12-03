# Plasmmer Accounts v0 — Client-only WaaP Starter

This starter intentionally has **no Plasmmer backend**. WaaP provides the wallet authentication experience; Plasmmer keeps a small, browser-local record keyed by the full normalized EVM address.

## What works

- Initializes WaaP with social authentication configured for Google and Bluesky.
- Opens WaaP authentication from one entry point; WaaP decides whether the user is new or returning.
- Uses WaaP's documented `eth_requestAccounts` auto-connect behavior on page load.
- Requests EVM accounts after an interactive login and restores an existing connection through WaaP.
- Automatically creates or restores a local account record after connection and when the provider reports account changes.
- Uses a collision-resistant browser-local account ID, unique per wallet address in this browser profile.
- Migrates legacy local records that were keyed by `getLoginMethod()` when their stored address is valid, replacing the old shared ID.
- Ignores stale asynchronous bootstrap responses after newer requests, logout, disconnect, or unmount.

## Important scope and trust limits

- No Plasmmer API route, server adapter, database, session server, or cloud persistence is included.
- `localStorage` is scoped to this browser profile and origin. Clearing browser data removes the local record; another browser/device will create its own record.
- A local account ID is not a globally registered or portable Plasmmer identity.
- The current flow does not retrieve or verify a Bluesky DID. `blueskyDid` remains null.
- The browser is not a trusted authority. A client-only local record must not be treated as proof of identity or used to authorize valuable actions.
- WaaP remains an external authentication/wallet dependency. Its availability and supported social providers are controlled by WaaP.

## Install and run

    npm install
    npm run dev

Create `.env.local` only when using WalletConnect features that require a project ID:

    NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id

No Plasmmer backend environment variables are required.

## Core integration files

- `components/waap.context.tsx` — React state, provider events, automatic restoration, and stale-request protection.
- `lib/identity.ts` — WaaP initialization and browser-local account records.
- `lib/local-accounts-core.ts` — storage normalization and account isolation logic, kept independent for unit testing.
- `types/waap-window.d.ts` — TypeScript declaration for `window.waap`.

## Provider configuration

The starter currently pins WaaP SDK 1.2.0. It enables social authentication and requests Google plus Bluesky in `allowedSocials`.

On December 1, 2026, WaaP support confirmed that Bluesky remains available in production and that the published `@human.tech/waap-sdk` 2.4.2 accepts `'bluesky'` in `config.allowedSocials`. The See All Methods → Bluesky option on waap.xyz was verified to open the handle prompt. Social login must be enabled, and applications with an explicit `allowedSocials` list must include `'bluesky'`. This corrects the earlier uncertainty caused by its omission from current web documentation examples.

The starter has not yet migrated its lockfile from SDK 1.2.0 to 2.4.2. See [the confirmation record](../../docs/waap-bluesky-confirmation-2026-12-01.md) and [the engineering ToDo](../../docs/ToDo.md).

## Development checks

    npm ci
    npm run typecheck
    npm test
    npm run build

CI runs these checks for pull requests and pushes to `main`. There is not yet a standalone ESLint/Biome configuration; the old `next lint` script was removed because it prompted for an interactive setup instead of providing a reproducible lint check.
