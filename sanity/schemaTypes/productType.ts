import {defineField, defineType} from 'sanity'

const collections = [
  {title: 'So Fly Collection', value: 'so-fly'},
  {title: "Men's Wear", value: 'mens'},
  {title: "Women's Wear", value: 'womens'},
  {title: 'Corporate Sets', value: 'corporate'},
  {title: 'Accessories', value: 'accessories'},
]

const collectionLabels = Object.fromEntries(
  collections.map(({title, value}) => [value, title]),
) as Record<string, string>

const productSizes = [
  {title: 'Extra Small (XS)', value: 'XS'},
  {title: 'Small (S)', value: 'S'},
  {title: 'Medium (M)', value: 'M'},
  {title: 'Large (L)', value: 'L'},
  {title: 'Extra Large (XL)', value: 'XL'},
  {title: 'Double Extra Large (XXL)', value: 'XXL'},
  {title: 'Triple Extra Large (XXXL)', value: 'XXXL'},
]

const imageViews = [
  {title: 'Front', value: 'front'},
  {title: 'Back', value: 'back'},
  {title: 'Side', value: 'side'},
  {title: 'Detail', value: 'detail'},
  {title: 'Lifestyle', value: 'lifestyle'},
  {title: 'Other', value: 'other'},
]

export default defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Product Name',
      type: 'string',
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'name'},
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'price',
      title: 'Price',
      type: 'number',
      validation: Rule => Rule.required().positive(),
    }),
    defineField({
      name: 'collection',
      title: 'Collection',
      type: 'string',
      description: 'Choose the storefront collection where this product should appear.',
      options: {list: collections, layout: 'radio'},
      validation: Rule => Rule.required().error('Select a collection before publishing.'),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'images',
      title: 'Product Gallery',
      type: 'array',
      description: 'Upload the front image first, followed by back, side, detail, and lifestyle images. Drag items to reorder them.',
      of: [
        {
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'view',
              title: 'View',
              type: 'string',
              options: {list: imageViews},
              validation: Rule => Rule.required(),
            }),
            defineField({
              name: 'alt',
              title: 'Alternative Text',
              type: 'string',
              description: 'Briefly describe this image for accessibility.',
            }),
          ],
        },
      ],
      options: {layout: 'grid'},
      validation: Rule => Rule.max(10).custom((images, context) => {
        if (Array.isArray(images) && images.length > 0) return true
        return context.document?.image ? true : 'Upload at least one product image.'
      }),
    }),
    defineField({
      name: 'image',
      title: 'Legacy Product Image',
      type: 'image',
      description: 'Kept for existing products. New products should use Product Gallery above.',
      options: {hotspot: true},
      hidden: ({document}) => Array.isArray(document?.images) && document.images.length > 0,
    }),
    defineField({
      name: 'badge',
      title: 'Badge',
      type: 'string',
      options: {list: ['New Arrival', 'Bestseller', 'Limited']},
    }),
    defineField({name: 'fabric', title: 'Fabric', type: 'string'}),
    defineField({
      name: 'sizes',
      title: 'Available Sizes',
      type: 'array',
      of: [{type: 'string'}],
      options: {list: productSizes, layout: 'grid'},
      validation: Rule => Rule.unique(),
    }),
    defineField({
      name: 'sizeGuide',
      title: 'Size Guide',
      type: 'image',
      description: 'Upload the size chart customers should use for this product.',
      options: {hotspot: false},
    }),
    defineField({name: 'colors', title: 'Colors', type: 'array', of: [{type: 'string'}]}),
    defineField({name: 'isBespoke', title: 'Bespoke Available', type: 'boolean'}),
  ],
  preview: {
    select: {title: 'name', collection: 'collection', media: 'images.0', legacyMedia: 'image'},
    prepare({title, collection, media, legacyMedia}) {
      return {
        title,
        subtitle: collectionLabels[collection] ?? 'Unassigned — select a collection',
        media: media ?? legacyMedia,
      }
    },
  },
})
