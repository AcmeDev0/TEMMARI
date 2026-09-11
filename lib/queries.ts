// Explicit values always win. These read-only fallbacks do not change documents.
// Preserve the existing Poise bridge only for legacy womens records.
export const effectiveCollection = `select(
  collection in ["so-fly", "adire", "poise", "accessories", "corporate"] => collection,
  collection == "womens" && name match "*Poise*" => "poise",
  !defined(collection) && category == "Corporate" => "corporate",
  !defined(collection) && category == "Accessories" => "accessories",
  null
)`
export const effectiveAudience = `select(
  audience in ["men", "women"] => audience,
  !defined(audience) && collection == "mens" => "men",
  !defined(audience) && collection in ["womens", "poise"] => "women",
  !defined(audience) && category == "Men's Suits" => "men",
  !defined(audience) && category == "Women's Collection" => "women",
  null
)`
const categoryLabel = `select(
  (${effectiveCollection}) == "so-fly" => "So Fly Collection",
  (${effectiveCollection}) == "adire" => "Adire Collection",
  (${effectiveCollection}) == "poise" => "Poise Collection",
  (${effectiveCollection}) == "corporate" => "Corporate Set",
  (${effectiveCollection}) == "accessories" => "Accessories",
  (${effectiveAudience}) == "men" => "Men's Wear",
  (${effectiveAudience}) == "women" => "Women's Wear",
  "Temmari"
)`
export const publishedProductFilter = `_type == "product" && !(_id in path("drafts.**")) && defined(slug.current)`
export const collectionFilter = `(${effectiveCollection}) == $collection && ($audience == null || (${effectiveAudience}) == $audience)`
const cardProjection = `{
  _id, "id": _id, "slug": slug.current, name, price, compareAtPrice,
  description, image, "images": images[0...1], badge, fabric, placeholderClass,
  "collection": ${effectiveCollection}, "audience": ${effectiveAudience},
  "category": ${categoryLabel}
}`
const detailProjection = `{
  _id, "id": _id, "slug": slug.current, name, price, compareAtPrice,
  description, image, images, sizeGuide, badge, fabric, sizes, colors,
  isBespoke, careInstructions, placeholderClass,
  "collection": ${effectiveCollection}, "audience": ${effectiveAudience},
  "category": ${categoryLabel}
}`
export const productsQuery = `*[${publishedProductFilter}] | order(_createdAt desc, _id asc) ${cardProjection}`
export const productBySlugQuery = `*[${publishedProductFilter} && slug.current == $slug][0] ${detailProjection}`
export const collectionProductsQuery = `*[${publishedProductFilter} && ${collectionFilter}] | order(_createdAt desc, _id asc) ${cardProjection}`
export const audienceProductsQuery = `*[${publishedProductFilter} && (${effectiveAudience}) == $audience] | order(_createdAt desc, _id asc) ${cardProjection}`
const searchFilter = `${publishedProductFilter} && [name, description, fabric, badge, (${categoryLabel}), (${effectiveCollection})] match $terms`
export const searchProductsQuery = `{
  "total": count(*[${searchFilter}]),
  "products": *[${searchFilter}] | order((lower(name) == $exact) desc, _createdAt desc, _id asc) [$offset...$end] ${cardProjection}
}`
