'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Product } from '@/lib/types';
import { useStore } from '@/context/store';
import { Icon } from '@/components/ui/Icon';
import { cn, waLink } from '@/lib/format';

export function BuyBox({ product: p, whatsapp }: { product: Product; whatsapp?: string }) {
  const { addToCart, toggleWishlist, inWishlist, addRecent, toast } = useStore();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [url, setUrl] = useState('');
  const out = p.stock <= 0;
  const max = Math.max(p.stock, 1);
  const wished = inWishlist(p.id);

  useEffect(() => {
    addRecent(p);
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- page URL only exists in the browser */
    setUrl(window.location.href);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id]);

  const clamp = (v: number) => Math.max(1, Math.min(Number.isFinite(v) ? v : 1, max));

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center rounded-full border border-line bg-white" aria-label="Quantity">
          <button type="button" onClick={() => setQty((q) => clamp(q - 1))} className="h-12 w-11 text-xl cursor-pointer" aria-label="Decrease">−</button>
          <input type="number" value={qty} min={1} max={max} onChange={(e) => setQty(clamp(parseInt(e.target.value, 10)))} aria-label="Quantity" className="!w-12 !border-0 !p-0 text-center !ring-0 [appearance:textfield]" />
          <button type="button" onClick={() => setQty((q) => clamp(q + 1))} className="h-12 w-11 text-xl cursor-pointer" aria-label="Increase">+</button>
        </div>
        <button disabled={out} className="btn btn-ghost" onClick={() => { addToCart(p, qty); toast(`${p.name} added to cart`, { link: { href: '/cart', text: 'View cart' } }); }}>
          <Icon name="bag" className="size-[18px]" /> Add to cart
        </button>
        <button disabled={out} className="btn btn-gold" onClick={() => { addToCart(p, qty); router.push('/checkout'); }}>Buy now</button>
        <button
          onClick={() => { const on = toggleWishlist(p); toast(on ? 'Added to wishlist ♥' : 'Removed from wishlist'); }}
          aria-label="Add to wishlist" aria-pressed={wished}
          className={cn('grid size-12 place-items-center rounded-full border border-line transition hover:border-gold cursor-pointer', wished && 'text-danger')}
        >
          <Icon name="heart" fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>

      {whatsapp && (
        <a className="btn btn-green w-full" target="_blank" rel="noopener" href={waLink(whatsapp, `Hi! I want to order: ${p.name} ${url}`)}>
          <Icon name="whatsapp" className="size-[18px]" /> Order on WhatsApp
        </a>
      )}

      <div className="mt-4 flex items-center gap-2 text-sm text-muted">
        Share:
        <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener" aria-label="Share on Facebook" className="grid size-9 place-items-center rounded-full border border-line bg-white text-ink hover:border-gold"><Icon name="facebook" className="size-4" /></a>
        <a href={`https://wa.me/?text=${encodeURIComponent(`${p.name} – ${url}`)}`} target="_blank" rel="noopener" aria-label="Share on WhatsApp" className="grid size-9 place-items-center rounded-full border border-line bg-white text-ink hover:border-gold"><Icon name="whatsapp" className="size-4" /></a>
        <button onClick={() => navigator.clipboard?.writeText(url).then(() => toast('Link copied!'))} aria-label="Copy link" className="grid size-9 place-items-center rounded-full border border-line bg-white text-ink hover:border-gold cursor-pointer"><Icon name="share" className="size-4" /></button>
      </div>
    </>
  );
}
