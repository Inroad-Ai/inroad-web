# lib/data

The only place screens read product data from. One file per entity exports a hook that
returns `{ status: "loading" | "error" | "ready" }`, backed by the generated API client.

A screen whose backend does not exist yet shows `NotOpenYet`. There is no sample data and
no mock mode; the last version that had both is on the `mock/field-notebook` branch.

Explore and saved items read live through `explore.ts` and `saved.ts`, with no flag.
