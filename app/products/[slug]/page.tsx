import Image from 'next/image'
import type {Metadata} from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug } from '@/lib/products'
import { WA_LINK } from '@/lib/commerce'
import ProductPrice from '@/components/ui/ProductPrice'
import { urlFor } from '@/lib/sanity'
import type {ProductImage} from '@/types'

const viewLabels: Record<NonNullable<ProductImage['view']>, string> = {
  front: 'Front',
  back: 'Back',
  side: 'Side',
  detail: 'Detail',
  lifestyle: 'Lifestyle',
  other: 'Additional view',
}

function getGalleryImageUrl(image?: ProductImage | string) {
  if (!image) return undefined
  if (typeof image === 'string') return image
  return urlFor(image).width(900).height(1200).fit('crop').quality(88).auto('format').url()
}

function getSizeGuideUrl(image?: ProductImage | string) {
  if (!image) return undefined
  if (typeof image === 'string') return image
  return urlFor(image).width(1400).fit('max').quality(90).auto('format').url()
}

export async function generateMetadata({params}: {params: {slug: string}}): Promise<Metadata> {
  const product = await getProductBySlug(params.slug)
  return product ? {title: product.name, description: product.description, alternates: {canonical: `/products/${params.slug}`}} : {title: 'Product not found'}
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug)

  if (!product) {
    return notFound()
  }

  const galleryImages: (ProductImage | string)[] = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : []
  const sizeGuideUrl = getSizeGuideUrl(product.sizeGuide)

  return (
    <main className="page page--product">
      <div className="page__inner">
        <div className="eyebrow">
          <span className="eyebrow-line" />
          <span className="eyebrow-text">{product.category}</span>
        </div>
        <div className="product__layout">
          <section className="product__gallery" aria-label={`${product.name} image gallery`}>
            {galleryImages.map((galleryImage, index) => {
              const imageUrl = getGalleryImageUrl(galleryImage)
              if (!imageUrl) return null

              const details = typeof galleryImage === 'string' ? {} : galleryImage
              const label = details.view ? viewLabels[details.view] : `View ${index + 1}`
              return (
                <figure className="product__gallery-item" key={details._key ?? `${label}-${index}`}>
                  <Image
                    src={imageUrl}
                    alt={details.alt || `${product.name} — ${label}`}
                    width={900}
                    height={1200}
                    sizes="(max-width: 768px) 100vw, 42vw"
                    className="product__gallery-image"
                    priority={index === 0}
                  />
                  <figcaption>{label}</figcaption>
                </figure>
              )
            })}
          </section>

          <section className="product__details">
            <h1 className="section-heading">{product.name}</h1>
            {product.description && <p className="page__intro">{product.description}</p>}

            <div className="product__meta">
              {product.fabric && <p><strong>Fabric</strong><span>{product.fabric}</span></p>}
              {product.colors?.length ? <p><strong>Colors</strong><span>{product.colors.join(', ')}</span></p> : null}
              <p><strong>Price</strong><ProductPrice price={product.price} compareAtPrice={product.compareAtPrice} /></p>
            </div>

            {product.sizes?.length ? (
              <div className="product__sizes">
                <h2>Available sizes</h2>
                <ul aria-label="Available sizes">
                  {product.sizes.map((size) => <li key={size}>{size}</li>)}
                </ul>
              </div>
            ) : null}

            {sizeGuideUrl && (
              <figure className="product__size-guide">
                <figcaption>Size guide</figcaption>
                <Image
                  src={sizeGuideUrl}
                  alt={`Size guide for ${product.name}`}
                  width={1400}
                  height={1000}
                  sizes="(max-width: 768px) 100vw, 36vw"
                />
              </figure>
            )}

            <a id="quote" href={`${WA_LINK}?text=${encodeURIComponent(`Hi! I want to order: ${product.name}`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-fill">
              Enquire on WhatsApp
            </a>
          </section>
        </div>
      </div>
    </main>
  )
}
