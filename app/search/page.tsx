import type {Metadata} from 'next'
import Link from 'next/link'
import ProductCard from '@/components/ui/ProductCard'
import {searchProducts} from '@/lib/products'
import {normalizeSearch, searchTerms} from '@/lib/catalog'
export const metadata: Metadata = {title: 'Search', robots: {index: false, follow: true}}
export default async function SearchPage({searchParams}: {searchParams: {q?: string; page?: string}}) {
  const query = normalizeSearch(typeof searchParams.q === 'string' ? searchParams.q : '')
  const page = Math.min(100, Math.max(1, Number.parseInt(searchParams.page ?? '1', 10) || 1))
  const {products, total} = await searchProducts(query, page)
  const hasQuery = searchTerms(query).length > 0
  return <main className="page page--collection"><div className="page__inner">
    <div className="eyebrow"><span className="eyebrow-line" /><span className="eyebrow-text">Find your next piece</span></div>
    <h1 className="section-heading">Search <em>Temmari</em></h1>
    <form action="/search" className="search-page-form" role="search">
      <label className="sr-only" htmlFor="page-search">Search products</label>
      <input id="page-search" type="search" name="q" defaultValue={query} maxLength={100} placeholder="Try Poise, tweed or a product name" />
      <button className="btn btn-fill" type="submit">Search</button>
    </form>
    <p className="catalog-count">{hasQuery ? `${total} ${total === 1 ? 'result' : 'results'} for “${query}”` : 'Search by product name, collection, fabric or description.'}</p>
    {products.length ? <div className="collection-products">{products.map(product => <ProductCard key={product.id} product={product} />)}</div>
      : hasQuery ? <div className="catalog-empty"><h2>No pieces found.</h2><p>Try a different name, fabric or collection.</p><Link href="/collections/all" className="btn btn-ghost">Explore all pieces</Link></div> : null}
    {(page > 1 || page * 24 < total) && <nav className="collection-filters" aria-label="Search result pages">
      {page > 1 && <Link href={`/search?q=${encodeURIComponent(query)}&page=${page - 1}`}>Previous</Link>}
      {page * 24 < total && page < 100 && <Link href={`/search?q=${encodeURIComponent(query)}&page=${page + 1}`}>Next</Link>}
    </nav>}
  </div></main>
}
