# lib/data

The only place screens read product data from. One file per entity exports a hook that
returns `{ status: "loading" | "error" | "ready" }`. Each entity has a mock backing in
`mock/` and a live backing that calls the generated API client. `flags.ts` picks one per
entity: `NEXT_PUBLIC_DATA_<ENTITY>=mock|live`, defaulting to `NEXT_PUBLIC_API_MODE`.

A live entity that is not wired yet returns an error state. It never falls back to fixtures.

ESLint (`.eslintrc.json`) stops files under `components/composed/journeys` from importing
fixtures or `lib/mock`. The override at the bottom of that file lists screens that still do.
Remove a file from the list when its screen moves to `lib/data`.

Entities moved so far: companies, people, match, stages, goals, the signed-in name, outreach drafts, the Today list, the founder's product and customer search, the meet people search (`meet-people.ts`, flag `NEXT_PUBLIC_DATA_MEET_PEOPLE`; its screen logic is pure in `meet-people-view.ts`), and Explore with saved items (`explore.ts`, `saved.ts`, flag `NEXT_PUBLIC_DATA_EXPLORE`; the Explore pages stay "not open yet" against the API until that flag is set). Still on fixtures: introductions and requests, keep in touch, the command palette, Projects and Ask.
