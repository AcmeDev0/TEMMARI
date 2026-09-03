import type { Product, Category } from '@/types'
import { client } from '@/lib/sanity'
import { productsQuery, productBySlugQuery, collectionProductsQuery } from '@/lib/queries'

export const categories: Category[] = [
  {
    id: 'mens',
    name: 'Suits & Blazers',
    label: "Men's Wear",
    href: '/collections/mens',
    placeholderClass: 'cb-1',
  },
  {
    id: 'womens',
    name: 'Power Dressing',
    label: "Women's Wear",
    href: '/collections/womens',
    placeholderClass: 'cb-2',
  },
  {
    id: 'corporate',
    name: 'Complete Looks',
    label: 'Corporate Sets',
    href: '/collections/corporate',
    placeholderClass: 'cb-3',
  },
]

export async function getProducts(): Promise<Product[]> {
  try {
    const results = await client.fetch(productsQuery, {}, {next: {revalidate: 60}})
    console.log('Sanity products fetched:', results.length)
    return results
  } catch (error) {
    console.error('Failed to fetch products:', error)
    return []
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    return await client.fetch(productBySlugQuery, {slug}, {next: {revalidate: 60}})
  } catch (error) {
    console.error('Failed to fetch product:', error)
    return null
  }
}

export async function getProductsForCollection(collectionSlug: string): Promise<Product[]> {
  try {
    const legacyCategoryMap: Record<string, string> = {
      'so-fly': '__no_legacy_collection__',
      mens: "Men's Suits",
      womens: "Women's Collection",
      poise: '__no_legacy_collection__',
      corporate: 'Corporate',
      accessories: 'Accessories',
    }

    const collectionMap: Record<string, string[]> = {
      'so-fly': ['so-fly'],
      mens: ['mens'],
      womens: ['womens', 'poise'],
      poise: ['poise'],
      corporate: ['corporate'],
      accessories: ['accessories'],
    }

    const legacyCategory = legacyCategoryMap[collectionSlug]
    const collections = collectionMap[collectionSlug]
    if (!legacyCategory || !collections) return []

    return await client.fetch(collectionProductsQuery, {
      collections,
      includeNamedPoise: collectionSlug === 'poise',
      legacyCategory,
    }, {next: {revalidate: 60}})
  } catch (error) {
    console.error('Failed to fetch collection products:', error)
    return []
  }
}

export function formatPrice(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`
}

export const WA_NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER ?? '2348164599116'
export const WA_LINK = `https://wa.me/${WA_NUMBER}`
