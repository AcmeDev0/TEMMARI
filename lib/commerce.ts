export function formatPrice(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`
}
export function hasSalePrice(price: number, compareAtPrice?: number | null): boolean {
  return Number.isFinite(price) && price > 0 && typeof compareAtPrice === 'number'
    && Number.isFinite(compareAtPrice) && compareAtPrice > price
}
export const WA_NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER ?? '2348164599116'
export const WA_LINK = `https://wa.me/${WA_NUMBER}`
