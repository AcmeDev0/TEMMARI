# Stage 1: navigation, catalogue, Studio and search

Stage 2 (cart, customer accounts and checkout) is intentionally not implemented. The user subsequently authorized committing and pushing Stage 1; a push to `main` triggers the existing Vercel production integration. Product content is not automatically migrated by deployment.

## Architecture and implementation

The existing Next.js 14 App Router application remains intact. Product and collection pages are server components. Navbar, disclosure menus, product-card descriptions and the search dialog use client components. Orders and bespoke enquiries still open the existing WhatsApp destination.

`lib/catalog.ts` owns the five collection identifiers and the two audiences. `lib/queries.ts` owns the effective classification expressions and projections, reused by storefront listings, search and Studio navigation. `lib/products.ts` reads published Sanity content without the CDN or Next data cache, so edits and deletions take effect on the next request/page reload. An already open page is not a realtime subscription. Fresh reads trade some caching efficiency for predictable content updates.

The navbar exposes Collections, Search, Bespoke, About and Order Now. Each collection has Men and Women links. The mobile menu scrolls within the viewport; keyboard focus stays within it while open. Search uses a native modal dialog, labels, Escape/Tab support and arrow-key navigation through links. Requests wait 250ms, return at most six results, abort when superseded, and hide responses for an outdated input. Enter opens a server-rendered search page with 24 results per page. Empty and punctuation-only queries do not fetch Sanity. Search fields include name, collection label, description, fabric and badge.

`/collections/[slug]/[audience]` renders all ten combinations using one reusable listing. `/collections/[slug]` shows all audiences for that collection. `/collections/all` keeps every published product discoverable, including content awaiting classification. Existing `/collections/mens` and `/collections/womens` URLs remain audience listings across collections. Existing product slugs and bespoke URLs remain unchanged.

## Why there are two Studio folders

The root Sanity configuration serves the embedded `/studio` route using Sanity 4. `studio-temmari` is a separately buildable Sanity 5 Studio for the same project and dataset. Neither entry point is removed. Cross-version schema and builder types are incompatible, so both retain local Sanity imports. Edit the canonical schema/structure under `sanity/`, run `npm run sync:studio`, and run `npm test`. The standalone definitions are identical synchronized copies; a regression test rejects drift. Both use the shared collection constants and query expressions. Build standalone Studio from the full repository, not an isolated copy of its folder. Its own dependency installation is still required.

The duplicate `app/studio/[[...tool]]/page.jsx` contained the same route as `page.tsx`; the `.tsx` implementation remains.

## Schema and migration

`collection` is a required single string selected from `so-fly`, `adire`, `poise`, `accessories`, `corporate`. `audience` is a required radio choice of `men` or `women`. Validation blocks publishing unsupported legacy values until an editor classifies the document. No existing document is deleted, duplicated or automatically patched.

`price` remains the current selling price. Optional `compareAtPrice` must be positive and higher than `price`. Cards, product pages and search previews show a crossed-out former price only when that condition holds, including when old/API-created data bypasses Studio validation.

Name, slug, description, cover, gallery, sizes, size guide, colors, fabric, badge and bespoke availability are preserved. Gallery entries also expose the existing frontend view labels (front/back/side/detail/lifestyle/other). Legacy `category` stays read-only and is visible on documents that contain it.

Temporary read compatibility follows this order:

| Stored value | Effective collection | Effective audience if missing |
| --- | --- | --- |
| Any valid new collection/audience | Explicit value wins | Explicit value wins |
| `collection: mens` | Unassigned; editor decides | Men |
| `collection: womens` | Unassigned, except the existing Poise-name bridge below | Women |
| `collection: womens` with name matching Poise | Poise, preserving the prior storefront behaviour | Women |
| `collection: poise` | Poise | Women, preserving the former women-only collection |
| No collection, `category: Corporate` | Corporate | Unknown; editor decides |
| No collection, `category: Accessories` | Accessories | Unknown; editor decides |
| `category: Men's Suits` | Unassigned unless an explicit collection exists | Men |
| `category: Women's Collection` | Unassigned unless an explicit collection exists | Women |
| Other/missing values | Unassigned | Unknown |

New explicit classifications always override legacy values, including a Poise-named product moved to Adire. Unknown audiences are not shown in either gender filter. Unknown collections remain visible in All pieces, search, old audience URLs where applicable, and direct product pages. No new name-based Adire rule is introduced.

Run `npm run audit:catalog` for a read-only report of published documents, stored values, fallbacks and review status. It requires no write token and has no apply mode. At audit time (11 September 2026), all 12 published products lacked audience. Four were explicitly So Fly, three Poise gowns used `womens`, one Adire-named suit used `womens`, and four used only legacy categories. Some new gender pages will be empty until classification is completed.

Migration procedure:

1. Keep a Sanity dataset export/backup before a bulk editorial migration.
2. Open Studio → Needs classification. Open each existing document; keep its ID and slug.
3. Choose its actual collection and Men/Women audience. Do not infer audience solely from a collection name or product title.
4. Publish, then reload the relevant listing and product page.
5. Confirm it no longer appears in the old collection/audience. Repeat until the review list is empty, including any drafts awaiting publication.
6. Remove temporary compatibility rules only in a later change after all stored documents use the new model.

Publishing from local Studio changes the shared production dataset. For a completely isolated publish/move test, use a separately provisioned Sanity test dataset and set both local Studio/frontend configurations to that dataset first. No test dataset or production content mutation was performed as part of implementation.

## Configuration and security

No new environment variable names are required. The existing `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` and `NEXT_PUBLIC_SANITY_API_VERSION` configure embedded Studio. Storefront project/dataset now respect the same existing variables, falling back to the existing public project/dataset values. Storefront GROQ retains its pinned `2024-01-01` API version. The standalone Studio retains its existing project/dataset configuration.

An ignored `.env.local` was created from the four public settings in `.env.example` for local verification. It contains no write token or credentials. Keep private variables in `.env.local` or deployment settings. No privileged Sanity token is sent to the browser; search uses parameterized queries.

The existing Studio Basic Auth gate is unchanged in this release so `/studio` retains its current access behaviour. It has a pre-existing hard-coded fallback password when `STUDIO_PASSWORD` is unset; replace that fallback in a separate security change after confirming a private `STUDIO_PASSWORD` in Vercel. The existing username is `admin`. The example's `STUDIO_USERNAME` is not currently used by that middleware. Sanity's own authorization still controls actual document editing. No customer authentication was added in Stage 1.

## Dependencies and commands

No runtime dependency was added. `groq-js` is now an explicit dev dependency (already present transitively through Sanity) so regression tests execute the real GROQ expressions against isolated fixtures. ESLint uses the already-installed Next core-web-vitals config.

Use Node 22.18+ or Node 24 for the test/audit commands, which import TypeScript using native type stripping. Node may emit a harmless module-type detection warning for these commands; the application keeps its existing CommonJS configuration files.

```powershell
npm install
npm run typecheck
npm run lint
npm test
npm run build
npm run dev
```

Open `http://localhost:3000`. For standalone Studio:

```powershell
cd studio-temmari
npm install
npm run build
npm run dev
```

The query suite checks all ten filters, same-document moves, legacy precedence, draft/slug exclusion, missing products, gallery and size-guide projections, search matching/pagination, input limits and pricing conditions. These isolated fixtures never write to Sanity.

## Manual review before production

- At desktop, tablet and small-phone widths: open Collections; check all five collections and ten audience links; use Escape and Tab; confirm the menu fits and scrolls.
- Follow the logo, Bespoke, About and Order Now. Order Now should open WhatsApp; do not send a test order unless intended.
- Search `Zuri`, `zuri`, `tweed`, `Poise`, an exact product name, and an unlikely word. Type quickly, clear the query, and check no stale results remain. Use ArrowDown/ArrowUp, Enter and Escape. Confirm a result opens the correct product URL.
- Check `/collections/all`, `/collections/poise/women`, `/collections/so-fly`, old Men/Women URLs and an invalid collection URL.
- Inspect a multi-image product and its size-guide image, sizes, colors and enquiry link. Inspect an older cover-only product.
- In Studio, verify Collection/Audience controls, the review list and preserved editing fields. On an approved test dataset, publish a product, move collection/audience, and verify removal from the old listing after reload.
- In that test dataset, set current price 75000 and former price 95000. Check cards, search and details. Remove the former price and confirm the discount disappears; equal/lower former prices should be rejected.
- Confirm Vercel's existing public Sanity settings. Set a private `STUDIO_PASSWORD` if currently relying on the pre-existing fallback. The user confirmed `https://www.temmari.com/studio` is the editing URL, so Studio ships with the website deployment.

## File inventory

Created:

- `.eslintrc.json`
- `lib/catalog.ts`, `lib/commerce.ts`
- `components/collections/CollectionListing.tsx`
- `components/search/ProductSearch.tsx`
- `components/ui/ProductPrice.tsx`
- `app/collections/[slug]/[audience]/page.tsx`
- `app/search/page.tsx`, `app/api/search/route.ts`, `app/error.tsx`
- `scripts/audit-catalog.mjs`, `scripts/sync-studio.mjs`
- `tests/catalog.test.mjs`
- `docs/STAGE-1.md`
- `.env.local` (ignored, local public settings only)

Modified:

- `app/collections/page.tsx`, `app/collections/[slug]/page.tsx`
- `app/products/[slug]/page.tsx`, `app/layout.tsx`, `app/api/test-sanity/route.ts`
- `app/bespoke/page.tsx`, `app/contact/page.tsx` (shared WhatsApp helper import)
- `components/layout/Navbar.tsx`, `components/layout/Footer.tsx`
- `components/sections/Categories.tsx`, `components/sections/BespokeTeaser.tsx`, `components/sections/CtaStrip.tsx`, `components/sections/Hero.tsx`
- `components/ui/ProductCard.tsx`
- `lib/products.ts`, `lib/queries.ts`, `lib/sanity.ts`, `types/index.ts`
- `sanity/schemaTypes/productType.ts`, `sanity/structure.ts`
- `studio-temmari/schemaTypes/productType.ts`, `studio-temmari/structure.ts`
- `styles/globals.css`, `tsconfig.json`
- `package.json`, `package-lock.json`, `README.md`

Removed: only the duplicate `app/studio/[[...tool]]/page.jsx`; the identical TypeScript route remains. Generated build artifacts and local dependencies are excluded from the commit.

## Verification notes

The automated query suite passes all ten tests, including all ten collection/audience routes represented by isolated data fixtures. TypeScript, lint and both production builds pass. A read-only request against the real Sanity API returned both Zuri products for partial-name search. All ten real HTTP collection/audience routes return 200; invalid collection/audience routes return 404. Empty search returns zero results, Zuri and ZURI both return two products, and an unmatched query returns zero. Browser checks at 1440px, 768px and 320px verified menu behaviour, real search results, keyboard product navigation, full search-page submission and no horizontal overflow. No browser errors/warnings were observed. A selected Zuri product rendered two gallery images and its size guide.

Publishing/moving production documents has deliberately not been used as a test. Authenticated Studio editing and price changes on an approved test dataset remain part of the manual checklist above. No write token, new hosted service, customer authentication or payment dependency was introduced.
