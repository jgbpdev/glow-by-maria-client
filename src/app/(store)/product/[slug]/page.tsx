import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getProduct, getSettings } from '@/lib/server-api';
import { Stars } from '@/components/product/Stars';
import { Price } from '@/components/product/Price';
import { ProductGrid } from '@/components/product/ProductCard';
import { RailHead } from '@/components/ui/SectionHead';
import { Icon } from '@/components/ui/Icon';
import { RecentlyViewed } from '@/components/home/RecentlyViewed';
import { money } from '@/lib/format';
import { BuyBox } from './BuyBox';
import { ProductTabs } from './ProductTabs';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: 'Product not found' };
  return {
    title: p.name,
    description: p.shortDescription ?? undefined,
    openGraph: { title: `${p.name} – Glow by Maria`, description: p.shortDescription ?? undefined, images: p.image ? [p.image] : undefined },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="container-x grid gap-12 py-12 md:grid-cols-2"><div className="skeleton aspect-square" /><div className="skeleton min-h-96" /></div>}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

async function ProductDetail({ params }: Props) {
  const { slug } = await params;
  const [p, s] = await Promise.all([getProduct(slug), getSettings()]);
  if (!p) notFound();

  const save = p.salePrice != null ? p.price - p.salePrice : 0;
  const freeMin = Number(s?.freeShippingMin) || 0;
  const stock = p.stock <= 0
    ? <span className="text-danger">● Out of stock</span>
    : p.stock <= 5 ? <span className="text-[#c07a1a]">● Only {p.stock} left – order soon</span> : <span className="text-leaf">● In stock</span>;

  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: p.image, description: p.shortDescription,
    brand: { '@type': 'Brand', name: 'Glow by Maria' },
    offers: { '@type': 'Offer', priceCurrency: 'BDT', price: p.salePrice ?? p.price, availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
    ...(p.reviewCount > 0 && { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.ratingAvg, reviewCount: p.reviewCount } }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container-x pt-6 text-sm text-muted">
        <Link href="/" className="hover:text-gold-dark">Home</Link> / <Link href="/shop" className="hover:text-gold-dark">Shop</Link> /{' '}
        {p.category && <><Link href={`/shop?category=${p.category.slug}`} className="hover:text-gold-dark">{p.category.name}</Link> / </>}
        <span>{p.name}</span>
      </div>

      <div className="container-x grid gap-10 py-10 md:grid-cols-2 lg:gap-16">
        <div className="self-start overflow-hidden rounded-3xl border border-line bg-ivory md:sticky md:top-44">
          <img src={p.image || '/logo.webp'} alt={p.name} className="aspect-square w-full object-cover" />
        </div>

        <div>
          <span className="text-xs tracking-[0.2em] text-leaf uppercase">{p.category?.name ?? 'Skin care'}</span>
          <h1 className="mt-1.5 mb-2.5 text-[clamp(2rem,3.5vw,2.9rem)]">{p.name}</h1>
          <div className="mb-3 flex items-center gap-3">
            <Stars rating={p.ratingAvg} count={p.reviewCount} />
            <a href="#reviews" className="text-sm text-muted">{p.reviewCount} review{p.reviewCount === 1 ? '' : 's'}</a>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Price product={p} size="lg" />
            {save > 0 && <span className="rounded-full bg-blush px-3 py-1 text-xs font-semibold text-danger">Save {money(save)}</span>}
          </div>
          <p className="mt-4 text-[1.05rem] text-muted">{p.shortDescription}</p>

          <dl className="my-6 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 border-y border-line py-5 text-[0.92rem]">
            {p.size && <><dt className="text-muted">Size</dt><dd>{p.size}</dd></>}
            {p.skinType && <><dt className="text-muted">Skin type</dt><dd>{p.skinType}</dd></>}
            <dt className="text-muted">Availability</dt><dd>{stock}</dd>
            <dt className="text-muted">Brand</dt><dd>Glow by Maria</dd>
          </dl>

          <BuyBox product={p} whatsapp={s?.whatsapp} />

          <div className="my-5 rounded-xl border border-dashed border-gold bg-[#fffbf1] px-5 py-4 text-[0.9rem]">
            <strong className="mb-1 flex items-center gap-2"><Icon name="truck" className="size-[18px]" /> Delivery all over Bangladesh</strong>
            <div className="flex justify-between py-0.5"><span>Inside Dhaka (1–2 days)</span><strong>{money(s?.shippingInside)}</strong></div>
            <div className="flex justify-between py-0.5"><span>Outside Dhaka (2–4 days)</span><strong>{money(s?.shippingOutside)}</strong></div>
            {freeMin > 0 && <div className="flex justify-between py-0.5 text-leaf"><span>Free delivery on orders over</span><strong>{money(freeMin)}</strong></div>}
          </div>

          <ul className="grid gap-2 text-[0.88rem] sm:grid-cols-2">
            {([['shield', '100% Authentic Product'], ['cash', 'Cash on Delivery'], ['return', '7-Day Easy Return'], ['chat', 'Expert Customer Support']] as const).map(([i, t]) => (
              <li key={t} className="flex items-center gap-2"><Icon name={i} className="size-[18px] text-leaf" /> {t}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-x pb-12" id="reviews">
        <ProductTabs product={p} settings={s} />
      </div>

      {p.related.length > 0 && (
        <section className="bg-white py-16">
          <div className="container-x">
            <RailHead script="You may" title="Also Like" href="/shop" linkText="Shop all →" />
            <ProductGrid products={p.related} />
          </div>
        </section>
      )}
      <RecentlyViewed excludeId={p.id} />
    </>
  );
}
