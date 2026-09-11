import {NextRequest, NextResponse} from 'next/server'
import {searchProducts} from '@/lib/products'
import {normalizeSearch, searchTerms} from '@/lib/catalog'
export const dynamic = 'force-dynamic'
export async function GET(request: NextRequest) {
  const query = normalizeSearch(request.nextUrl.searchParams.get('q') ?? '')
  const headers = {'Cache-Control': 'no-store'}
  if (!searchTerms(query).length) return NextResponse.json({products: [], total: 0}, {headers})
  try {
    return NextResponse.json(await searchProducts(query, 1, 6), {headers})
  } catch {
    return NextResponse.json({error: 'Search is temporarily unavailable. Please try again.'}, {status: 503, headers})
  }
}
