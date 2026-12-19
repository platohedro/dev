# Donation exchange conversion
Objective: convert USD monthly plans to COP at selection and each charge. Branch: staging. Delivery: ask-on-risk; local implementation, no remote operations.
Checks: node scripts/test-donation-exchange.mjs; pnpm typecheck; pnpm test:migrations; pnpm test:seo; pnpm build. Forecast: approximately 350 authored lines.

## Specs
- S1: "si  haz que el prograam lo recalcule cuando lo sea necesrio" — recalculate the selected USD plan in COP and each monthly charge; preserve custom COP donations.
- S2: "validar que el tema de loss planes de suscrpcion een habilitadas en wompi" — check integration against documentation; actual merchant activation and remote charges require separate authorization.

## Tasks
- T1 | S1–S2 | inline (one integrated behavior; mapping delegated) | in progress | Risk: item 1 (additive persisted subscription pricing), item 4 (existing scheduled charge flow). Commit: pending checks.

## Log
- L1: "en la parte de donaciones la gente puede elegir  varios planes [Image #1] quiero que cuando el usuario lol seleccione calcule al cambio del dolar a peso colombiano, o cualcules siempre el valkor y validar que el tema de loss planes de suscrpcion een habilitadas en wompi"
- User confirmed monthly recalculation, then: "si  haz que el prograam lo recalcule cuando lo sea necesrio".
- Existing modified recurring/cron routes and AGENTS.md must be preserved. Public TRM source: datos.gov.co dataset 32sa-8pi3, supplied by Superfinanciera. Fail closed on missing current rate; keep existing COP subscriptions unchanged. Remote database migration and Wompi account checks are not authorized.
