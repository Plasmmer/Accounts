# Plasmmer Accounts — Engineering To-Do

Updated: 2026-12-03

The current product decision is **no Plasmmer-hosted backend**. This list tracks work that remains outside the client-only v0.

## Completed — WaaP Bluesky availability investigation

- [x] On December 1, 2026, WaaP support confirmed that Bluesky remains available in production.
- [x] WaaP support confirmed that the published `@human.tech/waap-sdk` 2.4.2 accepts `'bluesky'` in `config.allowedSocials`.
- [x] The See All Methods → Bluesky path on waap.xyz was verified to open the handle prompt.
- [x] Record the configuration requirement: social login must be enabled, and an application that supplies `allowedSocials` must include `'bluesky'`.
- [x] Correct the old inference: omission from a documentation sample or maintained example is not evidence that the web SDK removed Bluesky.
- [x] Preserve the earlier investigation and PR #25 history; this confirmation supersedes the unresolved conclusion without rewriting historical commits.

Evidence and scope are recorded in [waap-bluesky-confirmation-2026-12-01.md](waap-bluesky-confirmation-2026-12-01.md). The starter already enables social login and includes Google plus Bluesky in `allowedSocials`.

## P0 — Regenerate dependencies and complete the WaaP v2 migration

- [ ] Migrate `@human.tech/waap-sdk` from the currently locked 1.2.0 to the officially confirmed 2.4.2 release. Review the v1→v2 change notes and verify the exact provider methods/types used by this starter.
- [ ] Regenerate `package-lock.json` with npm after the SDK version change. Do not hand-edit resolved URLs, integrity hashes, or transitive dependency entries.
- [ ] Run the starter build and typecheck against the regenerated lockfile.
- [ ] Run real browser tests against a WaaP staging project for Google and Bluesky, including the handle prompt, cancel behavior, reload auto-connect, logout, and account-change events.
- [ ] Keep the platform distinction explicit: this repository integrates the **web** SDK. The separate React Native SDK is a different package and its provider list must not be used as proof of web behavior.

## P0 — Patch the framework dependency

- [ ] Upgrade Next.js from the currently locked 15.5.15 to at least 15.5.29 on the 15.x maintenance line, regenerating the lockfile with npm. Version 15.5.15 predates the 15.5.24 security baseline; 15.5.29 includes additional security fixes.
- [ ] Re-run dependency advisories after lockfile regeneration and review the complete resolved dependency tree, not only top-level package versions.
- [ ] Keep the Next.js 16 migration separate from this security patch. Next.js 16 also requires a React/tooling migration and removal of `next lint`; do not bundle that major migration into the WaaP compatibility fix.
- [ ] Configure ESLint CLI or Biome explicitly when dependency installation is refreshed. The previous `next lint` script had no ESLint configuration and could launch an interactive setup prompt; it has been removed in favor of an explicit typecheck command.

## P1 — Client-only identity boundaries

- [ ] Decide whether the local account ID should remain a browser-local UUID or whether the product needs a portable identifier derived from a verified identity.
- [ ] Design optional wallet linking that requires an explicit wallet signature/challenge. Never identify a human by `getLoginMethod()` or by a truncated wallet address.
- [ ] Investigate a client-only AT Protocol DID resolution/verification flow. Document its trust and phishing limitations; do not treat a user-entered DID or a client-side value as a verified identity.
- [ ] Define behavior when the user changes/replaces a WaaP wallet. Current local records are keyed independently by full normalized wallet address and do not automatically merge identities.
- [ ] Decide whether local profile export/import is needed for browser migration and recovery.
- [ ] Make the browser-local nature explicit in downstream app integrations. Different origins have separate localStorage and therefore separate Plasmmer local records.

## P1 — Tests and CI

- [x] Add dependency-free unit tests for EVM address normalization, address isolation, legacy record migration, and malformed local storage.
- [x] Add CI to install from the committed lockfile and run tests, typecheck, and a production build on pushes to main and pull requests.
- [ ] Add browser tests for first login, returning login, logout, account changes, disconnect events, and page reload restoration.
- [ ] Add WaaP staging smoke tests for the configured social providers.
- [ ] Add a regression test proving that two different wallet addresses never share one local account ID.

## P2 — Solidity reference mocks (not production contracts)

- [ ] Keep `claude-work-190226/PlasmmmerIdentity.sol` explicitly marked as a design mock; do not deploy it.
- [ ] Redesign authorization for `PlasmmmerACL.grantAppPermission`; an arbitrary caller must not grant permissions on behalf of another owner.
- [ ] Fix `Visibility.Followers` semantics and document that on-chain data cannot be made private by a `canView()` function.
- [ ] Add DID ownership proof/verification before any on-chain DID-to-wallet registration.
- [ ] Complete Social Recovery so an approved request changes the authoritative owner/wallet state. Clear approvals safely between requests, prevent request replacement attacks, and define cancellation/expiry.
- [ ] Add membership creation/activation and delegated voting accounting to `DAOMembership`.
- [ ] Add allowlist membership management and Ceramic access grant/revoke lifecycle.
- [ ] Add Solidity unit, fuzz, and invariant tests before considering any production implementation.
- [ ] Revisit contract architecture against the planned Safe-based continuity model before writing deployable contracts.

## Explicit non-goals under the current product decision

- No Plasmmer-hosted API or serverless bootstrap route.
- No Plasmmer database or server-side session service.
- No automatic cross-device or cross-origin account synchronization.
- No backend DID verification pipeline.

These are not missing implementation tasks for the current client-only v0. They require an explicit product decision to change the no-backend scope.
