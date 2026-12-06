'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Product } from '@/lib/types';
import { useStore, type MiniProduct } from '@/context/store';
import { Icon } from '@/components/ui/Icon';
import { Stars } from './Stars';
import { Price } from './Price';
import { cn, discountPercent } from '@/lib/format';

export function ProductCard({ product: p }: { product: Product | MiniProduct }) {
  const { addToCart, toggleWishlist, inWishlist, toast } = useStore();
  const router = useRouter();
  const out = p.stock <= 0;
  const off = discountPercent(p);
  const url = `/product/${p.slug}`;
  const wished = inWishlist(p.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition duration-300 hover:-translate-y-1.5 hover:shadow-lift">
      <div className="relative aspect-square overflow-hidden bg-ivory">
        <Link href={url}>
          <img src={p.image || '/logo.webp'} alt={p.name} loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-105" />
        </Link>
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {off > 0 && <span className="rounded-full bg-danger px-2.5 py-1 text-[0.66rem] font-semibold tracking-wider text-white uppercase">-{off}%</span>}
          {p.bestseller && <span className="bg-gold-grad rounded-full px-2.5 py-1 text-[0.66rem] font-semibold tracking-wider text-white uppercase">Bestseller</span>}
          {out && <span className="rounded-full bg-[#555] px-2.5 py-1 text-[0.66rem] font-semibold tracking-wider text-white uppercase">Sold out</span>}
        </div>
        <button
          type="button" aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wished}
          onClick={() => { const on = toggleWishlist(p); toast(on ? 'Added to your wishlist ♥' : 'Removed from wishlist', on ? { link: { href: '/wishlist', text: 'View' } } : {}); }}
          className={cn('absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white shadow-md transition hover:text-danger cursor-pointer', wished && 'text-danger')}
        >
          <Icon name="heart" className="size-[17px]" fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-5">
        <span className="text-[0.68rem] tracking-[0.16em] text-leaf uppercase">{p.category?.name || 'Skin care'}</span>
        <h3 className="text-[1.05rem] sm:text-xl"><Link href={url} className="hover:text-gold-dark">{p.name}</Link></h3>
        <Stars rating={p.ratingAvg} count={p.reviewCount} />
        <Price product={p} className="mt-auto pt-1.5" />
        <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
          <button
            disabled={out} className="btn btn-ghost btn-sm !px-2"
            onClick={() => { addToCart(p); toast(`${p.name} added to cart`, { link: { href: '/cart', text: 'View cart' } }); }}
          >Add to cart</button>
          <button disabled={out} className="btn btn-gold btn-sm !px-2" onClick={() => { addToCart(p); router.push('/checkout'); }}>Buy now</button>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, empty = 'No products found.' }: { products: (Product | MiniProduct)[]; empty?: string }) {
  if (!products.length) {
    return (
      <div className="py-16 text-center text-muted">
        <Icon name="leaf" className="mx-auto mb-3 size-16 text-gold-light" />
        <p>{empty}</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3.5 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}

export function ProductRail({ products }: { products: (Product | MiniProduct)[] }) {
  return (
    <div className="no-scrollbar grid snap-x snap-mandatory auto-cols-[46%] grid-flow-col gap-3.5 overflow-x-auto pb-2 sm:auto-cols-[minmax(240px,1fr)] sm:gap-6">
      {products.map((p) => <div key={p.id} className="snap-start"><ProductCard product={p} /></div>)}
    </div>
  );
}

export function GridSkeleton({ n = 4 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3.5 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: n }, (_, i) => <div key={i} className="skeleton min-h-[360px]" />)}
    </div>
  );
}
