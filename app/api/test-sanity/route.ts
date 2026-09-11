import { client } from '@/lib/sanity'
import { productsQuery } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export async function GET() {
  const products = await client.fetch(productsQuery, {}, {cache: 'no-store'})
  return Response.json({ count: products.length, products })
}
