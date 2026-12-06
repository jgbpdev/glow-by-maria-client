import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getCategories, getProducts } from '@/lib/server-api';
import { PageHero } from '@/components/ui/PageHero';
import { GridSkeleton, ProductGrid } from '@/components/product/ProductCard';
import { ShopFilters, SortSelect } from './ShopFilters';

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Shop Glow by Maria serums, moisturizers, cleansers, toners, sunscreen and masks. Cash on Delivery all over Bangladesh.',
};

type SP = Record<string, string | string[] | undefined>;
const KEYS = ['category', 'q', 'sort', 'skin', 'min', 'max', 'sale', 'bestseller'] as const;

export default function ShopPage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <Suspense fallback={<><PageHero title="Shop" /><div className="container-x py-12"><GridSkeleton n={8} /></div></>}>
      <ShopContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ShopContent({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const params: Record<string, string> = {};
  for (const k of KEYS) {
    const v = sp[k];
    if (typeof v === 'string' && v) params[k] = v;
  }
  const [categories, products] = await Promise.all([getCategories(), getProducts(new URLSearchParams(params).toString())]);
  const cat = categories.find((c) => c.slug === params.category);
  const title = params.q ? `Search: “${params.q}”` : params.sale ? 'On Sale' : params.bestseller ? 'Bestsellers' : cat?.name ?? 'Shop All';

  return (
    <>
      <PageHero title={title} crumbs={[{ href: '/shop', label: 'Shop' }, ...(title !== 'Shop All' ? [{ label: title }] : [])]} />
      <div className="container-x grid gap-10 py-12 lg:grid-cols-[260px_1fr]">
        <ShopFilters categories={categories} params={params} />
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <span className="text-muted">{products.length} product{products.length === 1 ? '' : 's'}</span>
            <SortSelect value={params.sort ?? ''} params={params} />
          </div>
          <ProductGrid products={products} empty="No products match your filters. Try clearing some filters." />
        </div>
      </div>
    </>
  );
}
