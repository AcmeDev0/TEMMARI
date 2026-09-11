// Read-only report. This script never creates, patches or deletes a document.
import {effectiveCollection, effectiveAudience} from '../lib/queries.ts'
import {isCollection, isAudience} from '../lib/catalog.ts'
try { process.loadEnvFile('.env.local') } catch (error) { if (error.code !== 'ENOENT') throw error }
const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? '1uozlcg2'
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production'
const query = `*[_type == "product" && !(_id in path("drafts.**"))] | order(name asc) {
  _id, _rev, name, collection, audience, category,
  "collectionFallback": ${effectiveCollection}, "audienceFallback": ${effectiveAudience}
}`
const url = new URL(`https://${project}.api.sanity.io/v2024-01-01/data/query/${dataset}`)
url.searchParams.set('query', query)
const response = await fetch(url)
if (!response.ok) throw new Error(`Sanity audit failed: ${response.status}`)
const {result} = await response.json()
console.log(JSON.stringify(result.map(product => ({...product,
  needsReview: !isCollection(product.collection) || !isAudience(product.audience),
  action: 'Open this existing document in Studio, choose collection and audience, then publish. No automated changes made.',
})), null, 2))
