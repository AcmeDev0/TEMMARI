import {formatPrice, hasSalePrice} from '@/lib/commerce'
export default function ProductPrice({price, compareAtPrice}: {price: number; compareAtPrice?: number | null}) {
  return (
    <span className="product-price">
      {hasSalePrice(price, compareAtPrice) && <del><span className="sr-only">Former price </span>{formatPrice(compareAtPrice!)}</del>}
      <span><span className="sr-only">Current price </span>{formatPrice(price)}</span>
    </span>
  )
}
