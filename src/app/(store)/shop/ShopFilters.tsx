'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import type { Category } from '@/lib/types';
import { cn } from '@/lib/format';
import { Icon } from '@/components/ui/Icon';

const SKINS = [['', 'All skin types'], ['Dry', 'Dry skin'], ['Oily', 'Oily skin'], ['Sensitive', 'Sensitive skin'], ['Acne', 'Acne-prone'], ['Dull', 'Dull skin']];

function useParamNav(params: Record<string, string>) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const go = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    start(() => router.push(`/shop${next.size ? `?${next}` : ''}`, { scroll: false }));
  };
  return { go, pending, clear: () => start(() => router.push('/shop')) };
}

export function ShopFilters({ categories, params }: { categories: Category[]; params: Record<string, string> }) {
  const { go, clear, pending } = useParamNav(params);
  const [open, setOpen] = useState(false);
  const total = categories.reduce((s, c) => s + (c.productCount ?? 0), 0);

  const apply = (u: Record<string, string | undefined>) => { go(u); setOpen(false); };
  const submitPrice = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    apply({ min: String(f.get('min') || ''), max: String(f.get('max') || '') });
  };

  const item = (active: boolean) =>
    cn('flex w-full justify-between rounded-lg px-3 py-2 text-left text-[0.93rem] transition hover:bg-ivory cursor-pointer', active && 'bg-blush font-medium text-leaf-dark');

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn btn-ghost btn-sm justify-self-start lg:hidden">☰ Filters</button>
      {open && <div className="fixed inset-0 z-[90] bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside
        aria-label="Filters"
        className={cn(
          'border border-line bg-white p-6 transition-transform lg:sticky lg:top-44 lg:block lg:self-start lg:rounded-2xl',
          'fixed inset-y-0 left-0 z-[100] w-[80%] max-w-xs overflow-y-auto lg:static lg:w-auto lg:max-w-none lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-[105%]',
          pending && 'opacity-70',
        )}
      >
        <div className="flex items-center justify-between">
          <h4 className="font-sans text-xs font-semibold tracking-[0.16em] text-leaf uppercase">Categories</h4>
          <button onClick={() => setOpen(false)} className="lg:hidden cursor-pointer" aria-label="Close filters"><Icon name="close" /></button>
        </div>
        <ul className="mt-3 grid gap-1">
          <li><button className={item(!params.category)} onClick={() => apply({ category: undefined })}>All products <span className="text-muted">{total}</span></button></li>
          {categories.map((c) => (
            <li key={c.id}><button className={item(params.category === c.slug)} onClick={() => apply({ category: c.slug })}>{c.name} <span className="text-muted">{c.productCount}</span></button></li>
          ))}
        </ul>

        <h4 className="mt-6 mb-3 font-sans text-xs font-semibold tracking-[0.16em] text-leaf uppercase">Skin type</h4>
        <ul className="grid gap-1">
          {SKINS.map(([v, l]) => (
            <li key={l}><button className={item((params.skin ?? '') === v)} onClick={() => apply({ skin: v })}>{l}</button></li>
          ))}
        </ul>

        <h4 className="mt-6 mb-3 font-sans text-xs font-semibold tracking-[0.16em] text-leaf uppercase">Price (৳)</h4>
        <form onSubmit={submitPrice} key={`${params.min}-${params.max}`}>
          <div className="flex items-center gap-2">
            <input type="number" name="min" min={0} placeholder="Min" defaultValue={params.min} aria-label="Minimum price" />
            <span>–</span>
            <input type="number" name="max" min={0} placeholder="Max" defaultValue={params.max} aria-label="Maximum price" />
          </div>
          <button className="btn btn-green btn-sm mt-3 w-full">Apply</button>
        </form>

        <h4 className="mt-6 mb-3 font-sans text-xs font-semibold tracking-[0.16em] text-leaf uppercase">Offers</h4>
        <label className="flex cursor-pointer items-center gap-2 font-normal">
          <input type="checkbox" className="accent-leaf" checked={!!params.sale} onChange={(e) => apply({ sale: e.target.checked ? '1' : undefined })} /> On sale
        </label>
        <label className="flex cursor-pointer items-center gap-2 font-normal">
          <input type="checkbox" className="accent-leaf" checked={!!params.bestseller} onChange={(e) => apply({ bestseller: e.target.checked ? '1' : undefined })} /> Bestsellers
        </label>

        <button onClick={() => { clear(); setOpen(false); }} className="btn btn-ghost btn-sm mt-6 w-full">Clear all filters</button>
      </aside>
    </>
  );
}

export function SortSelect({ value, params }: { value: string; params: Record<string, string> }) {
  const { go } = useParamNav(params);
  return (
    <label className="m-0 flex items-center gap-2 font-normal">
      <span className="text-muted">Sort by</span>
      <select value={value} onChange={(e) => go({ sort: e.target.value })} className="!w-auto">
        <option value="">Featured</option>
        <option value="newest">Newest</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
        <option value="rating">Top Rated</option>
        <option value="name">Name A–Z</option>
      </select>
    </label>
  );
}
