# Plasmmer Accounts v0 — Client-only WaaP Starter

This starter intentionally has **no Plasmmer backend**. WaaP provides the wallet authentication experience; Plasmmer keeps a small, browser-local record keyed by the full normalized EVM address.

## What works

- Uses WaaP SDK 2.4.2's EIP-1193 provider returned by `initWaaP`.
- Enables social authentication and configures Google plus Bluesky.
- Opens the unchanged WaaP authentication modal through the **Log in** button, then requests EVM accounts with `eth_requestAccounts`.
- Keeps WaaP's native provider choices intact, including Google, Bluesky, and Passkey.
- Provides a separate **Sign up ↗** link that opens WaaP's own signup entry point at <https://waap.xyz/> in a new tab.
- Provides **Testdrive login**, a local-only preview of the post-login account screen with a clearly fictional Ethereum address and sample settings. It does not authenticate or connect a wallet.
- Uses WaaP's documented `eth_requestAccounts` auto-connect behavior on page load.
- Automatically creates or restores a local account record after connection and when the provider reports account changes.
- Uses a collision-resistant browser-local account ID, unique per wallet address in this browser profile.
- Ignores stale asynchronous bootstrap responses after newer requests, logout, disconnect, or unmount.
- Presents a responsive Plasmmer Accounts sign-in page with a professional, accessible layout.

## Login and signup

The **Log in** button opens the WaaP modal without filtering or modifying its available authentication methods. The **Sign up ↗** link opens <https://waap.xyz/> directly in a new tab. Account creation is handled by WaaP itself; Plasmmer does not implement a separate signup flow in this client-only starter.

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

The starter uses WaaP SDK 2.4.2 and Next.js 15.5.29. The v2 integration uses the provider returned directly by `initWaaP`, requests accounts through EIP-1193, and releases the provider with `destroy()`.

On December 1, 2026, WaaP support confirmed that Bluesky remains available in production and that the published `@human.tech/waap-sdk` 2.4.2 accepts `'bluesky'` in `config.allowedSocials`. The See All Methods → Bluesky option on waap.xyz was verified to open the handle prompt. Social login must be enabled, and applications with an explicit `allowedSocials` list must include `'bluesky'`. This corrects the earlier uncertainty caused by its omission from current web documentation examples.

See [the confirmation record](../../docs/waap-bluesky-confirmation-2026-12-01.md) and [the engineering ToDo](../../docs/ToDo.md) for the provider evidence and migration validation.

## GitHub Pages deployment

The starter is configured for a static Next.js export:

- `next.config.ts` uses `output: 'export'`, `trailingSlash: true`, and disables server-side image optimization.
- GitHub Actions builds the app into `out/` and publishes it with the official Pages artifact/deploy actions.
- For the repository project site, the build uses `basePath: '/Accounts'` so assets and links work at `https://plasmmer.github.io/Accounts/`.
- In GitHub repository settings, choose **Settings → Pages → Build and deployment → Source → GitHub Actions**.

The site is static at runtime. WaaP connects directly from the browser; there is no Node.js server, API route, or Plasmmer backend. Static export cannot use Next.js features that require a running server, such as API routes, Server Actions, ISR, or the default server image optimizer.

## Development checks

    npm ci
    npm run typecheck
    npm test
    npm run build

CI runs these checks for pull requests and pushes to `main`. There is not yet a standalone ESLint/Biome configuration; the old `next lint` script was removed because it prompted for an interactive setup instead of providing a reproducible lint check.


### Typeface attribution

The Sui Generis V2 typeface is by [OnlineWebFonts](https://www.onlinewebfonts.com) and is used under the [Creative Commons Attribution 3.0 License](https://creativecommons.org/licenses/by/3.0/).


## Post-login dashboard and Testdrive

After a successful WaaP authentication, the home page opens the restored Plasmmer account dashboard. The **Testdrive login** button opens the same sections with a fictional session and sample wallet address. Both modes expose the historical February 2026 dashboard concepts: identity, settings, subscriptions/integrations, Human Passport, OpenClawd agents, app-access consent, and family/dependant management.

Every displayed section identifies its data source:

- **REAL** — returned by the current WaaP session (authentication state and, when available, the EVM address).
- **PARTIAL** — the session is real, but the requested profile field or integration is not available from the current adapter.
- **MOCK** — illustrative data or a UI concept only; it is not fetched, persisted, attested, or enforced.

Human Passport scores, subscription status, agent status, app-consent requests, family records, and settings remain MOCK until their respective services and secure persistence/authorization flows are implemented. Preview-only actions are disabled. Testdrive never authenticates, connects a wallet, or mutates a real account.
