import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import CollectionListing from '@/components/collections/CollectionListing'
import {getCollection, isAudience} from '@/lib/catalog'
import {getProductsForCollection} from '@/lib/products'

type Props = {params: {slug: string; audience: string}}
export async function generateMetadata({params}: Props): Promise<Metadata> {
  const collection = getCollection(params.slug)
  if (!collection || !isAudience(params.audience)) return {title: 'Collection not found'}
  const label = params.audience === 'men' ? 'Men' : 'Women'
  return {title: `${collection.label} · ${label}`, description: collection.description,
    alternates: {canonical: `/collections/${collection.slug}/${params.audience}`}}
}
export default async function AudienceCollectionPage({params}: Props) {
  const collection = getCollection(params.slug)
  if (!collection || !isAudience(params.audience)) notFound()
  const products = await getProductsForCollection(collection.slug, params.audience)
  return <CollectionListing title={`${collection.label} · ${params.audience === 'men' ? 'Men' : 'Women'}`}
    description={collection.description} collection={collection.slug} audience={params.audience} products={products} />
}
