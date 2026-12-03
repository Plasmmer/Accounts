# WaaP Bluesky availability confirmation

**Status:** confirmed available in production  
**Confirmation received:** 2026-12-01  
**Repository follow-up:** 2026-12-03

## Official response recorded by the project maintainer

The maintainer asked WaaP whether Bluesky had been removed from WaaP's login options. WaaP's response was:

> Bluesky is still available in production. The published `@human.tech/waap-sdk` v2.4.2 accepts 'bluesky' in config.allowedSocials, and I verified that See All Methods → Bluesky opens the handle prompt on waap.xyz.
>
> If an app sets allowedSocials, it needs to include 'bluesky' and have social login enabled.

This is the authoritative project evidence available to this repository. The production UI check and the published 2.4.2 SDK declaration/runtime check are distinct pieces of evidence.

## Consequences for Plasmmer Accounts

- The starter's `authenticationMethods: ['social']` enables social login.
- The starter's `allowedSocials: ['google', 'bluesky']` explicitly includes Bluesky.
- The earlier concern was based on Bluesky being omitted from a current web documentation/example list. That omission was not evidence of removal and must not be described as such.
- The current starter lockfile still resolves `@human.tech/waap-sdk` to 1.2.0. This repository has **not** yet migrated to 2.4.2. The support confirmation settles provider availability in 2.4.2; it does not replace the dependency migration, lockfile regeneration, or end-to-end staging tests.

## Historical record

PR #14 added Bluesky to the WaaP social options on 2026-03-23. PR #25 merged on 2026-11-20 and correctly retained the existing 1.2.0 configuration while the compatibility question was unresolved. This document supersedes only that unresolved conclusion. It does not rewrite, discard, or invalidate the historical commits or investigation.

- PR #14: https://github.com/Plasmmer/Accounts/pull/14
- PR #25: https://github.com/Plasmmer/Accounts/pull/25
- Published SDK package: https://www.npmjs.com/package/@human.tech/waap-sdk
