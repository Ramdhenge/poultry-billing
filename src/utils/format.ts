import { ProductRow, RateTier } from '../types/billing';

export function formatToday(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mm}.${d.getFullYear()}`;
}

export function escHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getTierRate(product: ProductRow, tier: RateTier): number {
  if (tier === 'distributor') return product.distributor_rate ?? product.rate ?? 0;
  if (tier === 'mrp') return product.mrp ?? product.rate ?? 0;
  return product.farmer_rate ?? product.rate ?? 0;
}
