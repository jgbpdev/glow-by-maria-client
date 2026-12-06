'use client';

import Link from 'next/link';
import { useStore } from '@/context/store';
import { PageHero } from '@/components/ui/PageHero';
import { ProductGrid } from '@/components/product/ProductCard';
import { Icon } from '@/components/ui/Icon';

export default function WishlistPage() {
  const { wishlist, ready } = useStore();
  return (
    <>
      <PageHero title="My Wishlist" crumbs={[{ label: 'Wishlist' }]} />
      <div className="container-x py-12">
        {!ready ? <div className="skeleton h-64" /> : wishlist.length ? <ProductGrid products={wishlist} /> : (
          <div className="py-16 text-center text-muted">
            <Icon name="heart" className="mx-auto mb-4 size-16 text-gold-light" />
            <h2 className="mb-2 text-3xl text-ink">Your wishlist is empty</h2>
            <p className="mb-6">Tap the ♥ on any product to save it for later.</p>
            <Link href="/shop" className="btn btn-gold">Browse products</Link>
          </div>
        )}
      </div>
    </>
  );
}
