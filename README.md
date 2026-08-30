# Temmari

Temmari is a Next.js storefront with an embedded Sanity Studio at `/studio`.

## Local setup

1. Copy `.env.example` to `.env.local` and replace the Studio password.
2. Install dependencies with `npm ci`.
3. Run the storefront and embedded Studio with `npm run dev`.

## Required Vercel environment variables

- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `NEXT_PUBLIC_SANITY_API_VERSION`
- `NEXT_PUBLIC_WA_NUMBER`
- `STUDIO_USERNAME`
- `STUDIO_PASSWORD`

The production Sanity dataset is shared by the storefront and Studio. Content published in Studio is immediately available to deployed storefronts that query that dataset.

## Product publishing

Each product must have a collection and at least one image. New products should use Product Gallery; existing products can continue using the legacy image until migrated. The first gallery image is used as the collection-card image.
