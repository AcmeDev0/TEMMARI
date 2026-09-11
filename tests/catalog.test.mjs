import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse, evaluate} from 'groq-js'
import {COLLECTIONS, AUDIENCES, searchTerms, normalizeSearch} from '../lib/catalog.ts'
import {hasSalePrice} from '../lib/commerce.ts'
import {collectionProductsQuery, productsQuery, productBySlugQuery, searchProductsQuery, audienceProductsQuery} from '../lib/queries.ts'

const make = (id, collection, audience, extra = {}) => ({
  _id: id, _type: 'product', _createdAt: '2026-01-01T00:00:00Z', name: `Piece ${id}`,
  slug: {current: id}, collection, audience, price: 75000, ...extra,
})
const run = async (query, dataset, params = {}) => (await evaluate(parse(query, {params}), {dataset, params})).get()
const list = (dataset, collection, audience = null) => run(collectionProductsQuery, dataset, {collection, audience})

test('both Studio versions have synchronized schemas and structures', () => {
  for (const file of ['schemaTypes/productType.ts', 'structure.ts']) {
    const source = readFileSync(new URL(`../sanity/${file}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
    const standalone = readFileSync(new URL(`../studio-temmari/${file}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
    assert.equal(standalone, source, 'Run npm run sync:studio after editing canonical Studio files')
  }
})

test('all ten collection/audience combinations isolate products', async () => {
  const dataset = COLLECTIONS.flatMap(({slug}) => AUDIENCES.map(({value}) => make(`${slug}-${value}`, slug, value)))
  for (const {slug} of COLLECTIONS) for (const {value} of AUDIENCES) {
    const result = await list(dataset, slug, value)
    assert.deepEqual(result.map(p => p.id), [`${slug}-${value}`])
  }
})
test('moving one document removes it from its old collection and audience', async () => {
  const original = make('same-id', 'poise', 'women', {name: 'Poise gown', category: "Women's Collection"})
  assert.equal((await list([original], 'poise', 'women')).length, 1)
  const moved = {...original, collection: 'adire', audience: 'men'}
  assert.equal((await list([moved], 'poise', 'women')).length, 0)
  const result = await list([moved], 'adire', 'men')
  assert.equal(result.length, 1)
  assert.equal(result[0].id, original._id)
  assert.equal(result[0].slug, original.slug.current)
  assert.equal((await run(audienceProductsQuery, [moved], {audience: 'women'})).length, 0)
})
test('legacy fallbacks are deterministic and do not guess unknown audiences', async () => {
  const dataset = [
    make('legacy-poise', 'womens', undefined, {name: 'The Poise Gown'}),
    make('corporate', undefined, undefined, {category: 'Corporate'}),
    make('legacy-woman', undefined, undefined, {category: "Women's Collection"}),
    make('unknown', 'so-fly', undefined),
  ]
  assert.equal((await list(dataset, 'poise', 'women')).length, 1)
  assert.equal((await list(dataset, 'corporate')).length, 1)
  assert.equal((await list(dataset, 'corporate', 'men')).length, 0)
  assert.equal((await list(dataset, 'so-fly', 'women')).length, 0)
  assert.equal((await run(productsQuery, dataset)).length, 4)
  assert.equal((await run(audienceProductsQuery, dataset, {audience: 'women'})).length, 2)
})
test('draft, deleted and slugless products never leak into the catalogue', async () => {
  const dataset = [make('published', 'adire', 'women'), make('drafts.hidden', 'adire', 'women'), {...make('no-slug', 'adire', 'women'), slug: null}]
  assert.deepEqual((await list(dataset, 'adire', 'women')).map(p => p.id), ['published'])
  assert.equal(await run(productBySlugQuery, dataset, {slug: 'deleted'}), null)
})
test('details preserve gallery, cover, sizes, size guide, colors and bespoke fields', async () => {
  const product = make('detail', 'so-fly', 'men', {
    images: [{_key: 'front', view: 'front'}, {_key: 'back', view: 'back'}],
    image: {asset: {_ref: 'cover'}}, sizeGuide: {asset: {_ref: 'chart'}},
    sizes: ['S', 'L'], colors: ['Wine'], isBespoke: true, compareAtPrice: 95000,
  })
  const result = await run(productBySlugQuery, [product], {slug: 'detail'})
  for (const key of ['images', 'image', 'sizeGuide', 'sizes', 'colors', 'isBespoke', 'compareAtPrice']) assert.deepEqual(result[key], product[key])
})
test('search matches exact, partial, case-insensitive and multiple field terms', async () => {
  const dataset = [make('navy', 'so-fly', 'men', {name: 'Navy Senator Set', description: 'Elegant tailoring', fabric: 'Linen', badge: 'Limited'})]
  for (const term of ['Navy Senator Set', 'nav', 'NAVY', 'linen', 'Elegant', 'Limited', 'So Fly', 'navy linen']) {
    const result = await run(searchProductsQuery, dataset, {terms: searchTerms(term), exact: term.toLowerCase(), offset: 0, end: 6})
    assert.equal(result.total, 1, term)
    assert.equal(result.products[0].slug, 'navy')
  }
  const empty = await run(searchProductsQuery, dataset, {terms: searchTerms('notfound'), exact: 'notfound', offset: 0, end: 6})
  assert.equal(empty.total, 0)
})
test('search bounds payloads and ranks exact name matches first', async () => {
  const dataset = Array.from({length: 30}, (_, i) => make(`p${i}`, 'poise', 'women', {name: i === 29 ? 'Poise' : `Poise dress ${i}`}))
  const result = await run(searchProductsQuery, dataset, {terms: searchTerms('poise'), exact: 'poise', offset: 0, end: 6})
  assert.equal(result.total, 30)
  assert.equal(result.products.length, 6)
  assert.equal(result.products[0].name, 'Poise')
})
test('empty, punctuation-only and hostile search input is bounded and parameterized', () => {
  assert.deepEqual(searchTerms('   * [] " '), [])
  assert.equal(normalizeSearch('x'.repeat(150)).length, 100)
  assert.ok(searchTerms('x" ] | *').every(token => /^\*[\p{L}\p{N}]+\*$/u.test(token)))
})
test('discounts require a real former price greater than the current price', () => {
  assert.equal(hasSalePrice(75000, 95000), true)
  for (const previous of [undefined, null, 75000, 60000, 0, NaN, Infinity]) assert.equal(hasSalePrice(75000, previous), false)
  assert.equal(hasSalePrice(-1, 95000), false)
})
