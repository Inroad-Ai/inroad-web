# lib/data

The only place screens read product data from. One file per entity exports a hook that
returns `{ status: "loading" | "error" | "ready" }`. Each entity has a mock backing in
`mock/` and a live backing that calls the generated API client. `flags.ts` picks one per
entity: `NEXT_PUBLIC_DATA_<ENTITY>=mock|live`, defaulting to `NEXT_PUBLIC_API_MODE`.

A live entity that is not wired yet returns an error state. It never falls back to fixtures.

ESLint (`.eslintrc.json`) stops files under `components/composed/journeys` from importing
fixtures or `lib/mock`. The override at the bottom of that file lists screens that still do.
Remove a file from the list when its screen moves to `lib/data`.

Entities moved so far: companies (list screen only).
