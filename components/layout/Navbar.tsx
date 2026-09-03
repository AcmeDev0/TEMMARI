'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { WA_LINK } from '@/lib/products'

const NAV_LINKS = [
  { label: 'Collections', href: '/collections' },
  { label: 'Men', href: '/collections/mens' },
  { label: 'Women', href: '/collections/womens' },
  { label: 'Bespoke', href: '/bespoke' },
  { label: 'About', href: '/about' },
]

export default function Navbar() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return

    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const handleResize = () => {
      if (window.innerWidth > 768) setMenuOpen(false)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleResize)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleResize)
    }
  }, [menuOpen])

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''} ${menuOpen ? 'navbar--menu-open' : ''}`}>
      <div className="navbar__inner">
        <Link href="/" className="navbar__logo" aria-label="Temmari — home">
          TEMMARI
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={menuOpen}
          aria-controls="navbar-menu"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((current) => !current)}
        >
          <span className="navbar__toggle-label" aria-hidden="true">{menuOpen ? 'Close' : 'Menu'}</span>
          <span className="navbar__toggle-icon" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>

        <nav id="navbar-menu" className={`navbar__menu ${menuOpen ? 'navbar__menu--open' : ''}`} aria-label="Main navigation">
          <div className="navbar__menu-heading">
            <span>Explore Temmari</span>
            <span aria-hidden="true">TM</span>
          </div>

          <ul className="navbar__links">
            {NAV_LINKS.map(({ label, href }, index) => {
              const active = href === '/collections'
                ? pathname === href
                : pathname === href || pathname.startsWith(`${href}/`)

              return (
                <li key={href} style={{ transitionDelay: menuOpen ? `${70 + index * 45}ms` : '0ms' }}>
                  <Link
                    href={href}
                    className={`navbar__link ${active ? 'navbar__link--active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="navbar__link-index" aria-hidden="true">0{index + 1}</span>
                    <span>{label}</span>
                    <span className="navbar__link-arrow" aria-hidden="true">↗</span>
                  </Link>
                </li>
              )
            })}
          </ul>

          <a
            href={WA_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="navbar__mobile-cta"
            onClick={() => setMenuOpen(false)}
          >
            <WhatsAppIcon />
            <span>Chat with our style team</span>
            <span aria-hidden="true">→</span>
          </a>
        </nav>

        <div className="navbar__actions">
          <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="navbar__wa">
            <WhatsAppIcon />
            Chat with us
          </a>
        </div>
      </div>

      <button
        type="button"
        className={`navbar__backdrop ${menuOpen ? 'navbar__backdrop--open' : ''}`}
        aria-label="Close navigation menu"
        tabIndex={menuOpen ? 0 : -1}
        onClick={() => setMenuOpen(false)}
      />

      <style jsx>{`
        .navbar {
          position: fixed;
          inset: 0 0 auto;
          z-index: 1000;
          background: rgba(250, 248, 245, 0.93);
          backdrop-filter: blur(18px);
          border-bottom: 1px solid rgba(191, 155, 95, 0.16);
          transition: box-shadow 0.3s ease, background 0.3s ease;
        }
        .navbar--scrolled,
        .navbar--menu-open {
          background: rgba(250, 248, 245, 0.98);
          box-shadow: 0 10px 35px rgba(28, 26, 46, 0.06);
        }
        .navbar__inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          max-width: 1400px;
          height: 72px;
          margin: 0 auto;
          padding: 0 56px;
          position: relative;
          z-index: 102;
        }
        .navbar__logo {
          font-family: 'Playfair Display SC', var(--font-serif);
          font-size: 16px;
          font-weight: 400;
          letter-spacing: 0.35em;
          line-height: 1.15;
          text-transform: uppercase;
          color: var(--slate);
          text-decoration: none;
          position: relative;
          padding: 8px 0;
          display: inline-block;
        }
        .navbar__logo::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0.35em;
          bottom: 4px;
          height: 1px;
          background: var(--wine);
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 0.3s ease;
        }
        .navbar__logo:hover::after,
        .navbar__logo:focus-visible::after {
          transform: scaleX(1);
        }
        .navbar__menu-heading,
        .navbar__mobile-cta,
        .navbar__link-index,
        .navbar__link-arrow {
          display: none;
        }
        .navbar__links {
          display: flex;
          gap: 36px;
          list-style: none;
        }
        .navbar__link {
          display: inline-flex;
          align-items: center;
          min-height: 44px;
          font-size: 11px;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          color: var(--mid-gray);
          font-weight: 400;
          transition: color 0.25s ease;
          position: relative;
        }
        .navbar__link::after {
          content: '';
          position: absolute;
          bottom: 7px;
          left: 0;
          width: 0;
          height: 2px;
          background: var(--wine);
          transition: width 0.3s var(--ease-out);
        }
        .navbar__link:hover,
        .navbar__link:focus-visible,
        .navbar__link--active {
          color: var(--wine);
        }
        .navbar__link:hover::after,
        .navbar__link:focus-visible::after,
        .navbar__link--active::after {
          width: 100%;
        }
        .navbar__actions {
          display: flex;
          align-items: center;
        }
        .navbar__wa {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 9px 20px;
          background: linear-gradient(135deg, var(--wine), var(--wine-deep));
          color: #fff;
          font-size: 10px;
          letter-spacing: 2px;
          text-transform: uppercase;
          font-weight: 500;
          border-radius: 4px;
          box-shadow: 0 8px 20px rgba(90, 16, 40, 0.16);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .navbar__wa:hover,
        .navbar__wa:focus-visible {
          transform: translateY(-2px);
          box-shadow: 0 12px 28px rgba(90, 16, 40, 0.24);
        }
        .navbar__toggle,
        .navbar__backdrop {
          display: none;
        }

        @media (max-width: 1024px) {
          .navbar__inner { padding: 0 32px; }
          .navbar__links { gap: 22px; }
        }

        @media (max-width: 768px) {
          .navbar__inner {
            height: 68px;
            padding: 0 20px;
          }
          .navbar__logo {
            font-size: 15px;
            letter-spacing: 0.28em;
          }
          .navbar__actions {
            display: none;
          }
          .navbar__toggle {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            min-width: 78px;
            min-height: 44px;
            padding: 0 12px;
            color: var(--slate);
            border: 1px solid rgba(28, 26, 46, 0.12);
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.68);
            font-size: 9px;
            letter-spacing: 1.6px;
            text-transform: uppercase;
            transition: color 0.25s ease, border-color 0.25s ease, background 0.25s ease;
          }
          .navbar__toggle:hover,
          .navbar__toggle:focus-visible,
          .navbar__toggle[aria-expanded='true'] {
            color: #fff;
            border-color: var(--wine);
            background: var(--wine);
          }
          .navbar__toggle-icon {
            display: grid;
            gap: 5px;
            width: 17px;
          }
          .navbar__toggle-icon span {
            display: block;
            width: 100%;
            height: 1px;
            background: currentColor;
            transform-origin: center;
            transition: transform 0.3s var(--ease-out);
          }
          .navbar__toggle[aria-expanded='true'] .navbar__toggle-icon span:first-child {
            transform: translateY(3px) rotate(45deg);
          }
          .navbar__toggle[aria-expanded='true'] .navbar__toggle-icon span:last-child {
            transform: translateY(-3px) rotate(-45deg);
          }
          .navbar__backdrop {
            display: block;
            position: fixed;
            inset: 68px 0 0;
            z-index: 99;
            width: 100%;
            height: calc(100dvh - 68px);
            background: rgba(13, 11, 14, 0.52);
            backdrop-filter: blur(4px);
            opacity: 0;
            visibility: hidden;
            pointer-events: none;
            transition: opacity 0.35s ease, visibility 0.35s ease;
          }
          .navbar__backdrop--open {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
          }
          .navbar__menu {
            position: fixed;
            top: 80px;
            left: 14px;
            right: 14px;
            z-index: 103;
            max-height: calc(100dvh - 96px);
            padding: 22px;
            overflow-y: auto;
            overscroll-behavior: contain;
            color: #fff;
            background:
              radial-gradient(circle at 92% 4%, rgba(191, 155, 95, 0.22), transparent 31%),
              linear-gradient(145deg, #2e1d2b 0%, var(--wine-deep) 52%, var(--slate) 100%);
            border: 1px solid rgba(212, 185, 122, 0.28);
            border-radius: 18px;
            box-shadow: 0 26px 70px rgba(13, 11, 14, 0.32);
            opacity: 0;
            visibility: hidden;
            pointer-events: none;
            transform: translateY(-12px) scale(0.985);
            transform-origin: top center;
            transition: opacity 0.32s ease, transform 0.32s var(--ease-out), visibility 0.32s ease;
          }
          .navbar__menu::before {
            content: '';
            display: block;
            position: absolute;
            top: 0;
            left: 22px;
            width: 52px;
            height: 2px;
            background: linear-gradient(90deg, var(--gold-light), transparent);
          }
          .navbar__menu--open {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
            transform: translateY(0) scale(1);
          }
          .navbar__menu-heading {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 2px 2px 16px;
            color: var(--gold-light);
            font-size: 9px;
            letter-spacing: 2.5px;
            text-transform: uppercase;
          }
          .navbar__menu-heading span:last-child {
            font-family: var(--font-serif);
            font-size: 24px;
            font-style: italic;
            letter-spacing: 0;
            color: rgba(255, 255, 255, 0.12);
          }
          .navbar__links {
            display: grid;
            gap: 0;
            width: 100%;
          }
          .navbar__links li {
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            opacity: 0;
            transform: translateY(-7px);
            transition: opacity 0.3s ease, transform 0.3s var(--ease-out);
          }
          .navbar__menu--open .navbar__links li {
            opacity: 1;
            transform: translateY(0);
          }
          .navbar__link {
            display: grid;
            grid-template-columns: 28px minmax(0, 1fr) auto;
            align-items: center;
            gap: 10px;
            width: 100%;
            min-height: 58px;
            padding: 9px 2px;
            color: rgba(255, 255, 255, 0.78);
            font-family: var(--font-serif);
            font-size: clamp(20px, 6vw, 25px);
            line-height: 1.15;
            letter-spacing: 0;
            text-transform: none;
          }
          .navbar__link::after {
            display: none;
          }
          .navbar__link:hover,
          .navbar__link:focus-visible,
          .navbar__link--active {
            color: #fff;
          }
          .navbar__link-index,
          .navbar__link-arrow {
            display: inline-block;
            font-family: var(--font-sans);
            font-size: 8px;
            letter-spacing: 1px;
            color: var(--gold-light);
          }
          .navbar__link-arrow {
            font-size: 14px;
            transform: translateX(0);
            transition: transform 0.25s ease;
          }
          .navbar__link:hover .navbar__link-arrow,
          .navbar__link:focus-visible .navbar__link-arrow {
            transform: translateX(4px);
          }
          .navbar__mobile-cta {
            display: grid;
            grid-template-columns: auto minmax(0, 1fr) auto;
            align-items: center;
            gap: 10px;
            width: 100%;
            min-height: 50px;
            margin-top: 16px;
            padding: 12px 16px;
            border: 1px solid rgba(212, 185, 122, 0.4);
            border-radius: 9px;
            background: rgba(255, 255, 255, 0.07);
            color: var(--gold-pale);
            font-size: 10px;
            line-height: 1.4;
            letter-spacing: 1.4px;
            text-transform: uppercase;
            transition: background 0.25s ease, border-color 0.25s ease;
          }
          .navbar__mobile-cta:hover,
          .navbar__mobile-cta:focus-visible {
            background: rgba(255, 255, 255, 0.12);
            border-color: var(--gold-light);
          }
        }

        @media (max-width: 360px) {
          .navbar__inner { padding: 0 15px; }
          .navbar__logo { font-size: 14px; }
          .navbar__toggle { min-width: 72px; padding: 0 10px; }
          .navbar__menu { left: 10px; right: 10px; padding: 18px; }
          .navbar__link { min-height: 54px; }
        }
      `}</style>
    </header>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  )
}
