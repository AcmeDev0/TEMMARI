import type { Metadata } from 'next'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import '../styles/globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.temmari.com'),
  title: {
    default: 'Temmari — Limitless Classic Styling',
    template: '%s | Temmari',
  },
  description:
    'Sophisticated fashion for every body and every budget. Shop the So Fly Collection — suits, blazers, corporate wear, and bespoke tailoring.',
  keywords: ['fashion', 'suits', 'bespoke tailoring', 'Nigerian fashion', 'women suits', 'men suits', 'Temmari'],
  openGraph: {
    type: 'website',
    siteName: 'Temmari',
    title: 'Temmari — Limitless Classic Styling',
    description: 'Sophisticated fashion for every body and every budget.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <div id="main-content">{children}</div>
        <Footer />
      </body>
    </html>
  )
}
