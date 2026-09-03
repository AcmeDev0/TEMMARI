import type {StructureResolver} from 'sanity/structure'

export const structure: StructureResolver = (S) =>
  S.list().title('Content').items([
    S.listItem()
      .title('Products by Collection')
      .child(
        S.list().title('Products by Collection').items([
          S.listItem()
            .title('So Fly Collection')
            .child(
              S.documentList()
                .title('So Fly Collection')
                .filter('_type == "product" && collection == $collection')
                .params({collection: 'so-fly'}),
            ),
          S.listItem()
            .title("Men's Wear")
            .child(
              S.documentList()
                .title("Men's Wear")
                .filter('_type == "product" && collection == $collection')
                .params({collection: 'mens'}),
            ),
          S.listItem()
            .title("Women's Wear")
            .child(
              S.list().title("Women's Wear").items([
                S.listItem()
                  .title("All Women's Wear")
                  .child(
                    S.documentList()
                      .title("All Women's Wear")
                      .filter('_type == "product" && collection in $collections')
                      .params({collections: ['womens', 'poise']}),
                  ),
                S.listItem()
                  .title('Poise Collection')
                  .child(
                    S.documentList()
                      .title('Poise Collection')
                      .filter('_type == "product" && collection == $collection')
                      .params({collection: 'poise'}),
                  ),
              ]),
            ),
          S.listItem()
            .title('Corporate Sets')
            .child(
              S.documentList()
                .title('Corporate Sets')
                .filter('_type == "product" && collection == $collection')
                .params({collection: 'corporate'}),
            ),
          S.listItem()
            .title('Accessories')
            .child(
              S.documentList()
                .title('Accessories')
                .filter('_type == "product" && collection == $collection')
                .params({collection: 'accessories'}),
            ),
        ]),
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
