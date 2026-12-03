# Plasmmer Accounts v0 — Client-only WaaP Starter

This starter intentionally has **no Plasmmer backend**. WaaP provides the wallet authentication experience; Plasmmer keeps a small, browser-local record keyed by the full normalized EVM address.

## What works

- Uses WaaP SDK 2.4.2's EIP-1193 provider returned by `initWaaP`.
- Enables social authentication and configures Google plus Bluesky.
- Opens WaaP authentication through `login()`, then requests EVM accounts with `eth_requestAccounts`.
- WaaP decides whether the user is new or returning; this client does not pretend that signup and login are separate WaaP SDK operations.
- Uses WaaP's documented `eth_requestAccounts` auto-connect behavior on page load.
- Automatically creates or restores a local account record after connection and when the provider reports account changes.
- Uses a collision-resistant browser-local account ID, unique per wallet address in this browser profile.
- Ignores stale asynchronous bootstrap responses after newer requests, logout, disconnect, or unmount.
- Presents a responsive Plasmmer Accounts sign-in page with a professional, accessible layout.

## WaaP Passkey entry

WaaP support clarified on December 3, 2026 that production Passkey currently acts as a second factor for an account. The standalone **"Sign in with a passkey"** entry can therefore mislead users who have not enrolled a passkey.

The starter temporarily hides only that exact entry in the WaaP modal using a client-side MutationObserver. Google and Bluesky remain enabled. Other Passkey wording is deliberately not hidden, so a legitimate second-factor prompt is not silently suppressed.

This is a DOM-level compatibility workaround, not a WaaP-supported configuration setting. It should be removed when WaaP exposes an official option to control the standalone Passkey entry. If WaaP changes its modal markup or renders the control inside an isolated iframe/shadow root, this filter may need to be adapted.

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
- `components/waap-passkey-entry-filter.tsx` — temporary, narrowly scoped filter for the misleading standalone Passkey entry.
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
