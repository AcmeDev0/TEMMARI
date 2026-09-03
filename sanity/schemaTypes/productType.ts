import {defineField, defineType} from 'sanity'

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
      options: {
        source: 'name',
      },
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
      description: 'Move this product by choosing a different collection, then publish the change.',
      options: {
        list: [
          {title: 'So Fly Collection', value: 'so-fly'},
          {title: "Men's Wear", value: 'mens'},
          {title: "Women's Wear", value: 'womens'},
          {title: "Poise Collection — Women's Wear", value: 'poise'},
          {title: 'Corporate Sets', value: 'corporate'},
          {title: 'Accessories', value: 'accessories'},
        ],
        layout: 'dropdown',
      },
      validation: Rule => Rule.required(),
    }),

    defineField({
      name: 'category',
      title: 'Legacy Category',
      type: 'string',
      description: 'Retained for older products. Use Collection for all new changes.',
      hidden: true,
      readOnly: true,
      options: {
        list: [
          "Men's Suits",
          "Women's Collection",
          'Corporate',
          'Accessories',
        ],
      },
    }),

    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
    }),

    // Main image used on product cards
    defineField({
      name: 'image',
      title: 'Cover Image',
      description: 'Main image shown on product cards and listings',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),

    // Multiple product photos
    defineField({
      name: 'images',
      title: 'Product Gallery',
      description: 'Upload additional product photos',
      type: 'array',

      of: [
        {
          type: 'image',

          options: {
            hotspot: true,
          },

          fields: [
            defineField({
              name: 'alt',
              title: 'Alternative Text',
              type: 'string',
              description: 'Describe this image for accessibility',
            }),
          ],
        },
      ],

      options: {
        layout: 'grid',
      },

      validation: Rule => Rule.max(10),
    }),

    defineField({
      name: 'badge',
      title: 'Badge',
      type: 'string',
      options: {
        list: [
          'New Arrival',
          'Bestseller',
          'Limited',
        ],
      },
    }),

    defineField({
      name: 'fabric',
      title: 'Fabric',
      type: 'string',
    }),

    // Available sizes
    defineField({
      name: 'sizes',
      title: 'Available Sizes',
      type: 'array',

      of: [
        {
          type: 'string',
        },
      ],

      options: {
        list: [
          {title: 'Extra Small', value: 'XS'},
          {title: 'Small', value: 'S'},
          {title: 'Medium', value: 'M'},
          {title: 'Large', value: 'L'},
          {title: 'Extra Large', value: 'XL'},
          {title: 'Double Extra Large', value: 'XXL'},
        ],

        layout: 'grid',
      },
    }),

    // Size guide
    defineField({
      name: 'sizeGuide',
      title: 'Size Guide Image',
      description: 'Upload the size chart for this product',
      type: 'image',

      options: {
        hotspot: true,
      },
    }),

    defineField({
      name: 'colors',
      title: 'Colors',
      type: 'array',

      of: [
        {
          type: 'string',
        },
      ],
    }),

    defineField({
      name: 'isBespoke',
      title: 'Bespoke Available',
      type: 'boolean',
    }),
  ],
})
