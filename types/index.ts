import type {Audience, CollectionSlug} from '@/lib/catalog'

export interface ProductImage {
  _key?: string
  asset?: {_ref?: string; _type?: string}
  crop?: Record<string, number>
  hotspot?: Record<string, number>
  view?: 'front' | 'back' | 'side' | 'detail' | 'lifestyle' | 'other'
  alt?: string
}

export interface Product {
  _id?: string
  id: string
  slug: string
  name: string
  category: string
  collection?: CollectionSlug | null
  audience?: Audience | null
  price: number
  compareAtPrice?: number | null
  badge?: 'New Arrival' | 'Bestseller' | 'Limited'
  description?: string
  fabric?: string
  sizes?: string[]
  colors?: string[]
  careInstructions?: string
  isBespoke?: boolean
  /** Placeholder gradient class until real photos are ready */
  placeholderClass?: string
  image?: ProductImage | string
  images?: ProductImage[]
  sizeGuide?: ProductImage | string
}

export interface Collection {
  id: string
  slug: string
  name: string
  tagline: string
  description?: string
  products: Product[]
}

export interface Category {
  id: string
  name: string
  label: string
  href: string
  placeholderClass: string
}
