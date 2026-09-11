# TEMMARI

Next.js storefront with embedded and standalone Sanity Studios.

See [Stage 1 implementation, migration and testing guide](docs/STAGE-1.md).

Run `npm install` and `npm run dev` to start the storefront. Copy the public
settings from `.env.example` into `.env.local` for embedded Studio. Configure a
private `STUDIO_PASSWORD` in production. No Sanity write token is required by
the storefront.

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
The test/audit scripts require Node 22.18+ or Node 24.

Edit the canonical Studio definitions in `sanity/`, then run `npm run sync:studio`.
Tests ensure the standalone Studio stays synchronized while retaining its own
Sanity version. `npm run audit:catalog` reports legacy classifications without
writing to Sanity.
