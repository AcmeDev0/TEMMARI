import {groq} from 'next-sanity'

export const productsQuery = groq`
  *[_type == "product"] | order(_createdAt desc) {
    "_id": _id,
    "id": _id,
    name,
    price,
    description,
    image,
    images,
    sizeGuide,
    collection,
    "category": select(
      collection == "so-fly" => "So Fly Collection",
      collection == "mens" => "Men's Wear",
      collection == "womens" => "Women's Wear",
      collection == "poise" => "Poise Collection",
      collection == "corporate" => "Corporate Sets",
      collection == "accessories" => "Accessories",
      category
    ),
    "slug": slug.current,
    badge,
    fabric,
    sizes,
    colors,
    isBespoke,
    placeholderClass
  }
`

export const productBySlugQuery = groq`
  *[_type == "product" && slug.current == $slug][0] {
    "_id": _id,
    "id": _id,
    name,
    price,
    description,
    image,
    images,
    sizeGuide,
    collection,
    "category": select(
      collection == "so-fly" => "So Fly Collection",
      collection == "mens" => "Men's Wear",
      collection == "womens" => "Women's Wear",
      collection == "poise" => "Poise Collection",
      collection == "corporate" => "Corporate Sets",
      collection == "accessories" => "Accessories",
      category
    ),
    "slug": slug.current,
    badge,
    fabric,
    sizes,
    colors,
    isBespoke,
    placeholderClass
  }
`

export const collectionProductsQuery = groq`
  *[_type == "product" && (
    collection in $collections ||
    ($includeNamedPoise && collection == "womens" && name match "*Poise*") ||
    (!defined(collection) && category == $legacyCategory)
  )] | order(_createdAt desc) {
    "_id": _id,
    "id": _id,
    name,
    price,
    description,
    image,
    images,
    sizeGuide,
    collection,
    "category": select(
      $includeNamedPoise && collection == "womens" && name match "*Poise*" => "Poise Collection",
      collection == "so-fly" => "So Fly Collection",
      collection == "mens" => "Men's Wear",
      collection == "womens" => "Women's Wear",
      collection == "poise" => "Poise Collection",
      collection == "corporate" => "Corporate Sets",
      collection == "accessories" => "Accessories",
      category
    ),
    "slug": slug.current,
    badge,
    fabric,
    sizes,
    colors,
    isBespoke,
    placeholderClass
  }
`
