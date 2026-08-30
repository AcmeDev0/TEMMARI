import type {StructureResolver} from 'sanity/structure'

const collections = [
  {title: 'So Fly Collection', value: 'so-fly'},
  {title: "Men's Wear", value: 'mens'},
  {title: "Women's Wear", value: 'womens'},
  {title: 'Corporate Sets', value: 'corporate'},
  {title: 'Accessories', value: 'accessories'},
]

export const structure: StructureResolver = (S) =>
  S.list().title('Content').items([
    S.listItem()
      .title('Products by Collection')
      .child(
        S.list().title('Products by Collection').items(
          collections.map(({title, value}) =>
            S.listItem()
              .title(title)
              .child(
                S.documentList()
                  .title(title)
                  .filter('_type == "product" && collection == $collection')
                  .params({collection: value}),
              ),
          ),
        ),
      ),
    S.listItem()
      .title('Unassigned Products')
      .child(
        S.documentList()
          .title('Unassigned Products')
          .filter('_type == "product" && !defined(collection)'),
      ),
    S.divider(),
    S.documentTypeListItem('product').title('All Products'),
  ])
