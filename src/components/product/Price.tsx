import type { Product } from '@/lib/types';
import { money } from '@/lib/format';

export function Price({ product: p, size = 'md', className = '' }: { product: Pick<Product, 'price' | 'salePrice'>; size?: 'md' | 'lg'; className?: string }) {
  const now = size === 'lg' ? 'text-3xl' : 'text-lg';
  const was = size === 'lg' ? 'text-lg' : 'text-sm';
  return (
    <div className={`flex items-baseline gap-2 ${className}`}>
      <span className={`${now} font-semibold text-gold-dark`}>{money(p.salePrice ?? p.price)}</span>
      {p.salePrice != null && <span className={`${was} text-muted line-through`}>{money(p.price)}</span>}
    </div>
  );
}
