import { Product } from '../types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getEffectivePrice(product: Pick<Product, 'price' | 'discountPrice'>): number {
  return product.discountPrice !== undefined && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;
}

export function getDiscountPercent(price: number, discountPrice?: number): number | null {
  if (discountPrice === undefined || discountPrice >= price || price <= 0) {
    return null;
  }
  return Math.round(((price - discountPrice) / price) * 100);
}

export function formatOrderDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}
