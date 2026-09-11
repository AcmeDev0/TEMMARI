'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useCallback, useEffect, useRef, useState} from 'react'
import {COLLECTIONS, AUDIENCES} from '@/lib/catalog'
import {WA_LINK} from '@/lib/commerce'
import ProductSearch from '@/components/search/ProductSearch'

export default function Navbar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [collectionsOpen, setCollectionsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const collectionsButton = useRef<HTMLButtonElement>(null)
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const closeNavigation = () => { setMenuOpen(false); setCollectionsOpen(false) }

  useEffect(() => { setMenuOpen(false); setCollectionsOpen(false); setSearchOpen(false) }, [pathname])
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) { setMenuOpen(false); setCollectionsOpen(false) }
    }
    const resize = () => { setMenuOpen(false); setCollectionsOpen(false) }
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', resize)
    return () => {document.removeEventListener('pointerdown', outside); window.removeEventListener('resize', resize)}
  }, [])
  useEffect(() => {
    if (!menuOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {document.body.style.overflow = previous}
  }, [menuOpen])

  return <>
    <header ref={header} className="site-nav" onKeyDown={event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (collectionsOpen) {setCollectionsOpen(false); collectionsButton.current?.focus()}
        else {setMenuOpen(false); menuButton.current?.focus()}
      }
      if (event.key === 'Tab' && menuOpen) {
        const focusable = Array.from(header.current?.querySelectorAll<HTMLElement>('a[href], button') ?? [])
          .filter(element => element.getClientRects().length > 0)
        const first = focusable[0], last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {event.preventDefault(); last?.focus()}
        if (!event.shiftKey && document.activeElement === last) {event.preventDefault(); first?.focus()}
      }
    }}>
      <div className="site-nav__inner">
        <Link className="site-nav__logo" href="/" aria-label="Temmari home" onClick={closeNavigation}>TEMMARI</Link>
        <button ref={menuButton} type="button" className="site-nav__toggle" aria-controls="main-navigation" aria-expanded={menuOpen}
          onClick={() => {setMenuOpen(!menuOpen); setCollectionsOpen(false)}}>
          {menuOpen ? 'Close ×' : 'Menu ☰'}
        </button>
        <nav id="main-navigation" aria-label="Main navigation" className={`site-nav__links ${menuOpen ? 'is-open' : ''}`}>
          <div className="site-nav__collections" onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget as Node) && !menuOpen) setCollectionsOpen(false)
          }}>
            <button ref={collectionsButton} type="button" className="site-nav__link" aria-controls="collections-menu"
              aria-expanded={collectionsOpen} onClick={() => setCollectionsOpen(!collectionsOpen)}>
              Collections <span aria-hidden="true" className={collectionsOpen ? 'chevron is-open' : 'chevron'}>⌄</span>
            </button>
            <div id="collections-menu" className="collection-menu" hidden={!collectionsOpen}>
              <div className="collection-menu__intro"><span>The Temmari edit</span><Link href="/collections/all" prefetch={false} onClick={closeNavigation}>All pieces ↗</Link></div>
              <div className="collection-menu__grid">
                {COLLECTIONS.map(({slug, label}, index) => <section key={slug} aria-label={label}>
                  <span className="collection-menu__number" aria-hidden="true">0{index + 1}</span>
                  <Link prefetch={false} className="collection-menu__title" href={`/collections/${slug}`} onClick={closeNavigation}>{label}</Link>
                  <div className="collection-menu__audiences">{AUDIENCES.map(({value, label: audience}) =>
                    <Link prefetch={false} key={value} href={`/collections/${slug}/${value}`} aria-label={`${label} · ${audience}`}
                      aria-current={pathname === `/collections/${slug}/${value}` ? 'page' : undefined} onClick={closeNavigation}>{audience} ↗</Link>)}</div>
                </section>)}
              </div>
              <Link className="collection-menu__all" href="/collections" onClick={closeNavigation}>Discover the collections →</Link>
            </div>
          </div>
          <button type="button" className="site-nav__link" aria-haspopup="dialog" aria-controls="product-search-dialog" onClick={() => {closeNavigation(); setSearchOpen(true)}}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg> Search
          </button>
          <Link className="site-nav__link" href="/bespoke" aria-current={pathname === '/bespoke' ? 'page' : undefined} onClick={closeNavigation}>Bespoke</Link>
          <Link className="site-nav__link" href="/about" aria-current={pathname === '/about' ? 'page' : undefined} onClick={closeNavigation}>About</Link>
          <a className="site-nav__order" href={WA_LINK} target="_blank" rel="noopener noreferrer" onClick={closeNavigation}>Order Now <span aria-hidden="true">↗</span></a>
        </nav>
      </div>
    </header>
    {menuOpen && <div className="site-nav__backdrop" aria-hidden="true" onClick={closeNavigation} />}
    <ProductSearch open={searchOpen} onClose={closeSearch} />
  </>
}
