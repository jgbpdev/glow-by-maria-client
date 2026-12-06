'use client';

import { useState } from 'react';
import type { Product } from '@/lib/types';
import { ProductGrid } from '@/components/product/ProductCard';
import { RailHead } from '@/components/ui/SectionHead';
import { cn } from '@/lib/format';

type Tab = { key: string; label: string; products: Product[] };

export function FeaturedTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(tabs[0]?.key);
  const current = tabs.find((t) => t.key === active) ?? tabs[0];
  return (
    <>
      <RailHead script="Our" title="Featured Products">
        <div className="flex flex-wrap gap-1.5" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.key} role="tab" aria-selected={t.key === active} onClick={() => setActive(t.key)}
              className={cn('rounded-full border px-4 py-2 text-[0.8rem] tracking-wide transition cursor-pointer', t.key === active ? 'border-leaf bg-leaf text-white' : 'border-line bg-white hover:border-gold')}
            >{t.label}</button>
          ))}
        </div>
      </RailHead>
      <ProductGrid products={current?.products ?? []} />
    </>
  );
}
