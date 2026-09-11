import {cache} from 'react'
import type {Product, Category} from '@/types'
import type {Audience} from './catalog'
import {COLLECTIONS, isCollection, normalizeSearch, searchTerms} from './catalog'
import {client} from './sanity'
import {productsQuery, productBySlugQuery, collectionProductsQuery, audienceProductsQuery, searchProductsQuery} from './queries'

export const categories: Category[] = COLLECTIONS.map((collection, index) => ({
  id: collection.slug, name: collection.label, label: 'The collection',
  href: `/collections/${collection.slug}`, placeholderClass: `cb-${index % 3 + 1}`,
}))
// Published edits are visible on the next request, without a Next data cache.
const fresh = {cache: 'no-store' as const}
export async function getProducts(): Promise<Product[]> {
  return client.fetch(productsQuery, {}, fresh)
}
export const getProductBySlug = cache(async (slug: string): Promise<Product | null> =>
  client.fetch(productBySlugQuery, {slug}, fresh))
export async function getProductsForCollection(collection: string, audience?: Audience): Promise<Product[]> {
  if (!isCollection(collection)) return []
  return client.fetch(collectionProductsQuery, {collection, audience: audience ?? null}, fresh)
}
export async function getProductsForAudience(audience: Audience): Promise<Product[]> {
  return client.fetch(audienceProductsQuery, {audience}, fresh)
}
export interface SearchResults { products: Product[]; total: number }
export async function searchProducts(query: string, page = 1, limit = 24): Promise<SearchResults> {
  const terms = searchTerms(query)
  if (!terms.length) return {products: [], total: 0}
  const size = Math.min(24, Math.max(1, limit))
  const offset = (Math.min(100, Math.max(1, page)) - 1) * size
  return client.fetch(searchProductsQuery, {
    terms, exact: normalizeSearch(query).toLowerCase(), offset, end: offset + size,
  }, fresh)
}
