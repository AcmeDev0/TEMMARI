'use client'
import Image from 'next/image'
import Link from 'next/link'
import {useEffect, useRef, useState} from 'react'
import {useRouter} from 'next/navigation'
import type {Product} from '@/types'
import {normalizeSearch, searchTerms} from '@/lib/catalog'
import {urlFor} from '@/lib/sanity'
import ProductPrice from '@/components/ui/ProductPrice'

interface ResultState { query: string; products: Product[]; total: number; error?: string }
export default function ProductSearch({open, onClose}: {open: boolean; onClose: () => void}) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<ResultState>({query: '', products: [], total: 0})
  const cleaned = normalizeSearch(query)
  const hasQuery = searchTerms(cleaned).length > 0

  useEffect(() => {
    const element = dialog.current
    if (!open) {element?.close(); return}
    const previousFocus = document.activeElement as HTMLElement | null
    setResult({query: '', products: [], total: 0})
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    element?.showModal()
    input.current?.focus()
    return () => {
      element?.close()
      document.body.style.overflow = previousOverflow
      // A mobile trigger can be hidden after its navigation closes.
      if (previousFocus?.getClientRects().length) previousFocus.focus()
      else document.querySelector<HTMLButtonElement>('.site-nav__toggle')?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open || !hasQuery) return
    const controller = new AbortController()
    let current = true
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(cleaned)}`, {signal: controller.signal, cache: 'no-store'})
        if (!response.ok) throw new Error('Search unavailable')
        const data: {products: Product[]; total: number} = await response.json()
        if (current) setResult({query: cleaned, ...data})
      } catch {
        if (current && !controller.signal.aborted) setResult({query: cleaned, products: [], total: 0, error: 'Search is temporarily unavailable. Please try again.'})
      }
    }, 250)
    return () => {current = false; clearTimeout(timer); controller.abort()}
  }, [cleaned, hasQuery, open])

  const visible = open && hasQuery && result.query === cleaned
  const loading = open && hasQuery && !visible
  return <dialog id="product-search-dialog" ref={dialog} className="search-dialog" aria-labelledby="search-title" onCancel={onClose}
    onClick={event => {if (event.target === dialog.current) onClose()}}>
    <div className="search-dialog__body">
      <div className="search-dialog__heading"><h2 id="search-title">Find your <em>signature piece.</em></h2><button type="button" onClick={onClose} aria-label="Close search">×</button></div>
      <form role="search" action="/search" onSubmit={event => {
        event.preventDefault()
        if (!hasQuery) return
        router.push(`/search?q=${encodeURIComponent(cleaned)}`); onClose()
      }}>
        <label className="sr-only" htmlFor="nav-search">Search products</label>
        <input ref={input} id="nav-search" name="q" type="search" autoComplete="off" maxLength={100} value={query}
          placeholder="Product, collection or fabric…" aria-describedby="search-status"
          onChange={event => {setQuery(event.target.value); setResult({query: '', products: [], total: 0})}}
          onKeyDown={event => {if (event.key === 'ArrowDown' && visible) {event.preventDefault(); list.current?.querySelector('a')?.focus()}}} />
        <button type="submit" className="btn btn-fill">Search</button>
      </form>
      <p id="search-status" className="search-status" role="status" aria-live="polite">
        {!hasQuery ? 'Discover by name, collection, fabric or description.' : loading ? 'Searching…' : result.error ?? (result.total ? `${result.total} ${result.total === 1 ? 'piece' : 'pieces'} found` : 'No pieces found. Try another name, collection or fabric.')}
      </p>
      {visible && !result.error && <><ul ref={list} className="search-results" aria-label="Product results" onKeyDown={event => {
        if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
        event.preventDefault()
        const links = Array.from(list.current?.querySelectorAll('a') ?? [])
        const index = links.indexOf(document.activeElement as HTMLAnchorElement)
        const next = index + (event.key === 'ArrowDown' ? 1 : -1)
        if (next < 0) input.current?.focus()
        else links[Math.min(next, links.length - 1)]?.focus()
      }}>
        {result.products.map(product => {
          const source = product.image ?? product.images?.[0]
          const image = source ? typeof source === 'string' ? source : urlFor(source).width(100).height(130).fit('crop').auto('format').url() : null
          return <li key={product.id}><Link href={`/products/${product.slug}`} prefetch={false} onClick={onClose}>
            <span className="search-results__image">{image && <Image src={image} alt="" width={60} height={78} />}</span>
            <span className="search-results__copy"><span className="search-results__category">{product.category}</span><strong>{product.name}</strong><ProductPrice price={product.price} compareAtPrice={product.compareAtPrice} /></span>
            <span aria-hidden="true">↗</span>
          </Link></li>
        })}
      </ul>{result.total > 0 && <Link className="search-view-all" href={`/search?q=${encodeURIComponent(cleaned)}`} onClick={onClose}>View all results →</Link>}</>}
    </div>
  </dialog>
}
