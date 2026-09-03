import { client } from '@/lib/sanity'
import { productsQuery } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export async function GET() {
  const products = await client.fetch(productsQuery, {}, {next: {revalidate: 60}})
  return Response.json({ count: products.length, products })
}
