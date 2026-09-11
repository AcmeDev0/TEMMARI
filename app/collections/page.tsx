import type {Metadata} from 'next'
import Link from 'next/link'
import {COLLECTIONS, AUDIENCES} from '@/lib/catalog'

export const metadata: Metadata = {title: 'Collections', description: 'Discover the five Temmari collections. Explore pieces for men and women.'}
export default function CollectionsPage() {
  return <main className="page page--collections"><div className="page__inner">
    <div className="eyebrow"><span className="eyebrow-line" /><span className="eyebrow-text">The Temmari edit</span></div>
    <h1 className="section-heading">A collection for <em>every expression.</em></h1>
    <p className="page__intro">Discover your next signature piece.</p>
    <Link className="catalog-all" prefetch={false} href="/collections/all">Explore all pieces →</Link>
    <div className="collections__grid">
      {COLLECTIONS.map((collection, index) => <article key={collection.slug} className="collection-card">
        <span className="collection-card__parent">0{index + 1} / TEMMARI</span>
        <h2><Link prefetch={false} href={`/collections/${collection.slug}`}>{collection.label}</Link></h2>
        <p>{collection.description}</p>
        <div className="collection-filters">{AUDIENCES.map(({value, label}) =>
          <Link prefetch={false} key={value} aria-label={`${collection.label} · ${label}`} href={`/collections/${collection.slug}/${value}`}>{label} ↗</Link>)}</div>
      </article>)}
    </div>
  </div></main>
}
