import Link from 'next/link'
import ProductCard from '@/components/ui/ProductCard'
import type {Product} from '@/types'
import {AUDIENCES, type Audience, type CollectionSlug} from '@/lib/catalog'

interface Props {
  title: string
  description: string
  products: Product[]
  collection?: CollectionSlug
  audience?: Audience
}
export default function CollectionListing({title, description, products, collection, audience}: Props) {
  return (
    <main className="page page--collection">
      <div className="page__inner">
        <div className="eyebrow"><span className="eyebrow-line" /><Link className="eyebrow-text" href="/collections">The collections</Link></div>
        <h1 className="section-heading">{title}</h1>
        <p className="page__intro">{description}</p>
        {collection && <nav className="collection-filters" aria-label="Filter by audience">
          <Link prefetch={false} href={`/collections/${collection}`} aria-current={!audience ? 'page' : undefined}>All pieces</Link>
          {AUDIENCES.map(({value, label}) => <Link prefetch={false} key={value} href={`/collections/${collection}/${value}`} aria-current={audience === value ? 'page' : undefined}>{label}</Link>)}
        </nav>}
        <p className="catalog-count">{products.length} {products.length === 1 ? 'piece' : 'pieces'}</p>
        {products.length ? <div className="collection-products">
          {products.map(product => <ProductCard key={product.id} product={product} />)}
        </div> : <div className="catalog-empty">
          <h2>A new edit is on its way.</h2>
          <p>Explore our other pieces, or let us create something just for you.</p>
          <Link className="btn btn-ghost" href="/collections/all">Explore all pieces</Link>
          <Link className="btn btn-fill" href="/bespoke">Discover bespoke</Link>
        </div>}
      </div>
    </main>
  )
}
