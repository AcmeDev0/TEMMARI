import Image from 'next/image'
import {notFound} from 'next/navigation'
import {formatPrice, getProductBySlug, WA_LINK} from '@/lib/products'
import {urlFor} from '@/lib/sanity'
import type {ProductImage} from '@/types'

const viewLabels: Record<NonNullable<ProductImage['view']>, string> = {
  front: 'Front',
  back: 'Back',
  side: 'Side',
  detail: 'Detail',
  lifestyle: 'Lifestyle',
  other: 'Additional view',
}

function getGalleryImageUrl(image?: unknown) {
  if (!image) return undefined
  if (typeof image === 'string') return image
  return urlFor(image as any).width(900).height(1200).fit('crop').quality(88).auto('format').url()
}

function getSizeGuideUrl(image?: unknown) {
  if (!image) return undefined
  if (typeof image === 'string') return image
  return urlFor(image as any).width(1400).fit('max').quality(90).auto('format').url()
}

export default async function ProductPage({params}: {params: {slug: string}}) {
  const product = await getProductBySlug(params.slug)

  if (!product) {
    return notFound()
  }

  const galleryImages: ProductImage[] = product.images?.length
    ? product.images
    : product.image
      ? [{
          ...(typeof product.image === 'object' ? product.image : {}),
          _key: 'legacy-image',
          view: 'front',
        }]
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

              const label = galleryImage.view ? viewLabels[galleryImage.view] : `View ${index + 1}`
              return (
                <figure className="product__gallery-item" key={galleryImage._key ?? `${label}-${index}`}>
                  <Image
                    src={imageUrl}
                    alt={galleryImage.alt || `${product.name} — ${label}`}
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
              <p><strong>Price</strong><span>{formatPrice(product.price)}</span></p>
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

            <a
              href={`${WA_LINK}?text=${encodeURIComponent(`Hi! I want to order: ${product.name}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-fill"
            >
              Enquire on WhatsApp
            </a>
          </section>
        </div>
      </div>
    </main>
  )
}
