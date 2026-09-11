import type {StructureResolver} from 'sanity/structure'
import {COLLECTIONS, AUDIENCES} from '../lib/catalog'
import {collectionFilter} from '../lib/queries'

export const structure: StructureResolver = S =>
  S.list().title('Content').items([
    S.listItem().title('Products by Collection').child(
      S.list().title('Collections').items(COLLECTIONS.map(({slug, label}) =>
        S.listItem().title(label).child(S.list().title(label).items([
          S.listItem().title('All pieces').child(S.documentList().title(label)
            .filter(`_type == "product" && ${collectionFilter}`).params({collection: slug, audience: null})),
          ...AUDIENCES.map(({value, label: audienceLabel}) =>
            S.listItem().title(audienceLabel).child(S.documentList().title(`${label} · ${audienceLabel}`)
              .filter(`_type == "product" && ${collectionFilter}`).params({collection: slug, audience: value}))),
        ])))),
    ),
    S.listItem().title('Needs classification').child(
      S.documentList().title('Choose a collection and audience, then publish')
        .filter('_type == "product" && (!defined(collection) || !(collection in $collections) || !defined(audience) || !(audience in ["men", "women"]))')
        .params({collections: COLLECTIONS.map(({slug}) => slug)}),
    ),
    S.divider(),
    S.documentTypeListItem('product').title('All Products'),
  ])
