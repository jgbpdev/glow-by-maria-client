'use client';

import { useStore } from '@/context/store';
import { ProductRail } from '@/components/product/ProductCard';
import { RailHead } from '@/components/ui/SectionHead';

export function RecentlyViewed({ excludeId }: { excludeId?: number }) {
  const { recent, ready } = useStore();
  const list = recent.filter((p) => p.id !== excludeId);
  if (!ready || !list.length) return null;
  return (
    <section className="py-16">
      <div className="container-x">
        <RailHead script="Your" title="Recently Viewed" />
        <ProductRail products={list} />
      </div>
    </section>
  );
}
