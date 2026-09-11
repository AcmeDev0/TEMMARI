import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import CollectionListing from '@/components/collections/CollectionListing'
import {getCollection} from '@/lib/catalog'
import {getProducts, getProductsForCollection, getProductsForAudience} from '@/lib/products'

function pageInfo(slug: string) {
  const collection = getCollection(slug)
  if (collection) return {title: collection.label, description: collection.description, collection: collection.slug}
  // Existing inbound URLs remain audience listings, not primary collections.
  if (slug === 'mens' || slug === 'womens') return {
    title: slug === 'mens' ? "Men's Wear" : "Women's Wear",
    description: 'Discover pieces across the Temmari collections.',
    collection: undefined,
  }
  if (slug === 'all') return {title: 'All pieces', description: 'Explore the complete Temmari edit.', collection: undefined}
  return null
}
export async function generateMetadata({params}: {params: {slug: string}}): Promise<Metadata> {
  const info = pageInfo(params.slug)
  return info ? {title: info.title, description: info.description, alternates: {canonical: `/collections/${params.slug}`}} : {title: 'Collection not found'}
}
export default async function CollectionPage({params}: {params: {slug: string}}) {
  const info = pageInfo(params.slug)
  if (!info) notFound()
  const products = params.slug === 'all' ? await getProducts()
    : params.slug === 'mens' || params.slug === 'womens'
      ? await getProductsForAudience(params.slug === 'mens' ? 'men' : 'women')
      : await getProductsForCollection(params.slug)
  return <CollectionListing {...info} products={products} />
}
