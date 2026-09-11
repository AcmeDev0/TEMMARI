export const COLLECTIONS = [
  {slug: 'so-fly', label: 'So Fly Collection', description: 'Statement tailoring, expressive textures and effortless everyday confidence.'},
  {slug: 'adire', label: 'Adire Collection', description: 'Heritage-inspired colour and pattern, reimagined for modern dressing.'},
  {slug: 'poise', label: 'Poise Collection', description: 'Considered silhouettes for composed, confident dressing.'},
  {slug: 'accessories', label: 'Accessories', description: 'The finishing touches that make a look your own.'},
  {slug: 'corporate', label: 'Corporate Set', description: 'Polished ensembles for work, occasions and everything in between.'},
] as const
export const AUDIENCES = [{value: 'men', label: 'Men'}, {value: 'women', label: 'Women'}] as const
export type CollectionSlug = typeof COLLECTIONS[number]['slug']
export type Audience = typeof AUDIENCES[number]['value']
export function isCollection(value: unknown): value is CollectionSlug {
  return COLLECTIONS.some(({slug}) => slug === value)
}
export function isAudience(value: unknown): value is Audience {
  return AUDIENCES.some(({value: audience}) => audience === value)
}
export function getCollection(value: string) {
  return COLLECTIONS.find(({slug}) => slug === value)
}
export function normalizeSearch(value: string): string {
  return value.trim().replace(/\s+/g, ' ').slice(0, 100)
}
// Parameters only: never interpolate customer text into GROQ.
export function searchTerms(value: string): string[] {
  return (normalizeSearch(value).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .slice(0, 8).map(term => `*${term}*`)
}
