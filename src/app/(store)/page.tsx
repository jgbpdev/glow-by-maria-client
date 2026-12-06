import Link from 'next/link';
import { Suspense } from 'react';
import { getCategories, getProducts, getSettings } from '@/lib/server-api';
import { Icon, categoryIcon, type IconName } from '@/components/ui/Icon';
import { SectionHead, RailHead } from '@/components/ui/SectionHead';
import { GridSkeleton, ProductGrid, ProductRail } from '@/components/product/ProductCard';
import { FeaturedTabs } from '@/components/home/FeaturedTabs';
import { RecentlyViewed } from '@/components/home/RecentlyViewed';
import { SubscribeForm } from '@/components/ui/SubscribeForm';
import { money } from '@/lib/format';

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="border-b border-line bg-white">
        <Suspense fallback={<div className="container-x h-28" />}><UspStrip /></Suspense>
      </div>

      <section className="py-20">
        <div className="container-x">
          <SectionHead script="Shop by" title="Hot Categories" />
          <Suspense fallback={<div className="skeleton h-44" />}><Categories /></Suspense>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="container-x">
          <RailHead script="New" title="Latest Products" href="/shop?sort=newest" />
          <Suspense fallback={<GridSkeleton />}><Latest /></Suspense>
        </div>
      </section>

      <section className="py-20">
        <div className="container-x">
          <Suspense fallback={<GridSkeleton n={8} />}><Featured /></Suspense>
        </div>
      </section>

      <Promo />
      <CategoryBanners />
      <Testimonials />
      <RecentlyViewed />

      <section className="bg-white py-20">
        <div className="container-x">
          <RailHead script="More" title="Recommended For You" href="/shop" linkText="Shop all →" />
          <Suspense fallback={<GridSkeleton n={8} />}><Recommended /></Suspense>
        </div>
      </section>

      <Suspense fallback={null}><Instagram /></Suspense>

      <section className="pb-20">
        <div className="container-x">
          <div className="rounded-3xl bg-blush px-6 py-14 text-center">
            <span className="font-script text-3xl text-leaf">Stay glowing</span>
            <h2 className="text-[clamp(1.9rem,3.4vw,2.8rem)]">Join the Glow Club</h2>
            <p className="text-muted">Be first to know about new launches, exclusive offers and skin care tips.</p>
            <SubscribeForm />
          </div>
        </div>
      </section>
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-cream bg-[radial-gradient(circle_at_80%_40%,rgba(247,227,223,.9),transparent_45%),radial-gradient(circle_at_10%_90%,rgba(231,239,227,.9),transparent_40%)]">
      <div className="container-x grid items-center gap-12 py-14 text-center lg:grid-cols-[1.05fr_1fr] lg:py-20 lg:text-left">
        <div>
          <span className="eyebrow">Natural · Gentle · Effective</span>
          <h1 className="text-[clamp(2.6rem,5vw,4.2rem)]">
            Reveal Your
            <em className="block font-script text-[1.1em] font-normal not-italic text-leaf">Natural Glow</em>
          </h1>
          <p className="mx-auto mt-4 mb-8 max-w-lg text-lg text-muted lg:mx-0">
            Thoughtfully crafted skin care with botanical extracts and proven actives – made for real skin and the Bangladeshi climate. Glow every single day, the gentle way.
          </p>
          <div className="flex flex-wrap justify-center gap-4 lg:justify-start">
            <Link href="/shop" className="btn btn-gold">Shop Now</Link>
            <Link href="/shop?bestseller=1" className="btn btn-outline">Bestsellers</Link>
          </div>
          <div className="mt-11 flex justify-center gap-10 lg:justify-start">
            {[['5,000+', 'Happy Customers'], ['100%', 'Authentic Products'], ['64', 'Districts Delivered']].map(([n, l]) => (
              <div key={l}><strong className="block font-serif text-3xl leading-none text-gold-dark">{n}</strong><span className="text-xs tracking-wide text-muted">{l}</span></div>
            ))}
          </div>
        </div>
        <div className="relative mx-auto grid w-full max-w-md place-items-center lg:max-w-none">
          <div className="relative grid aspect-square w-full max-w-[500px] place-items-center rounded-full bg-white p-[6%] shadow-lift">
            <span className="absolute -inset-3.5 rounded-full border-[1.5px] border-gold-light" />
            <span className="absolute -inset-7 animate-spin-slow rounded-full border border-dashed border-gold/35" />
            <img src="/logo.webp" alt="Glow by Maria logo" className="w-full rounded-full" />
          </div>
          <Icon name="sparkle" className="absolute top-[6%] right-[8%] size-8 animate-twinkle text-gold" />
          <Icon name="sparkle" className="absolute bottom-[12%] left-[2%] size-5 animate-twinkle text-gold [animation-delay:1s]" />
          <div className="absolute -right-2 -bottom-6 hidden animate-float items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm shadow-soft lg:flex">
            <span className="grid size-9 place-items-center rounded-full bg-leaf-soft text-leaf">✓</span>
            <div><strong>Cash on Delivery</strong><br /><span className="text-muted">All over Bangladesh</span></div>
          </div>
          <div className="absolute top-[12%] -left-4 hidden animate-float items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm shadow-soft [animation-delay:2.5s] lg:flex">
            <span className="grid size-9 place-items-center rounded-full bg-leaf-soft text-leaf">❀</span>
            <div><strong>Cruelty-free</strong><br /><span className="text-muted">Botanical formulas</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

async function UspStrip() {
  const s = await getSettings();
  const freeMin = Number(s?.freeShippingMin) || 0;
  const items: [IconName, string, string][] = [
    ['truck', 'Fast Delivery', freeMin ? `Free on orders over ${money(freeMin).replace('.00', '')}` : 'All over Bangladesh'],
    ['cash', 'Cash on Delivery', 'Pay when you receive'],
    ['shield', '100% Authentic', 'Original Glow by Maria'],
    ['return', '7-Day Easy Return', 'Hassle-free policy'],
    ['chat', 'Expert Support', 'Chat or call us anytime'],
  ];
  return (
    <div className="container-x grid gap-5 py-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
      {items.map(([icon, t, d]) => (
        <div key={t} className="flex items-center gap-3.5">
          <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold-light bg-ivory text-gold-dark"><Icon name={icon} /></span>
          <div><h4 className="font-sans text-[0.95rem] font-semibold">{t}</h4><p className="text-[0.8rem] text-muted">{d}</p></div>
        </div>
      ))}
    </div>
  );
}

async function Categories() {
  const cats = await getCategories();
  if (!cats.length) return <BackendOffline />;
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
      {cats.map((c) => (
        <Link key={c.id} href={`/shop?category=${c.slug}`} className="rounded-2xl border border-line bg-white px-3 py-7 text-center transition duration-300 hover:-translate-y-1.5 hover:border-gold-light hover:shadow-soft">
          <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-blush text-leaf"><Icon name={categoryIcon(c.slug)} className="size-7" /></div>
          <h4 className="text-lg">{c.name}</h4>
          <span className="text-xs text-muted">{c.productCount} products</span>
        </Link>
      ))}
    </div>
  );
}

async function Latest() {
  return <ProductRail products={await getProducts('sort=newest&limit=8')} />;
}

async function Featured() {
  const [featured, bestseller, sale, rating] = await Promise.all([
    getProducts('featured=1&limit=8'), getProducts('bestseller=1&limit=8'), getProducts('sale=1&limit=8'), getProducts('sort=rating&limit=8'),
  ]);
  return (
    <FeaturedTabs tabs={[
      { key: 'featured', label: 'Popular', products: featured },
      { key: 'bestseller', label: 'Top Selling', products: bestseller },
      { key: 'sale', label: 'On Sale', products: sale },
      { key: 'rating', label: 'Top Rated', products: rating },
    ]} />
  );
}

async function Recommended() {
  return <ProductGrid products={await getProducts('limit=8')} />;
}

async function Instagram() {
  const [s, products] = await Promise.all([getSettings(), getProducts('limit=6&sort=rating')]);
  const ig = s?.instagram || 'https://www.instagram.com/glowbymaria_929';
  return (
    <section className="py-20 text-center">
      <div className="container-x">
        <span className="block font-script text-3xl text-leaf">Follow our glow</span>
        <h2 className="text-[clamp(1.9rem,3.4vw,2.8rem)]">@glowbymaria_929</h2>
        <p className="text-muted">Skin tips, new launches, offers & real results – join our community on Instagram.</p>
        <div className="my-8 grid grid-cols-3 gap-3 md:grid-cols-6">
          {products.map((p) => (
            <a key={p.id} href={ig} target="_blank" rel="noopener" aria-label="Instagram" className="group relative aspect-square overflow-hidden rounded-xl bg-ivory">
              <img src={p.image || '/logo.webp'} alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-110" />
              <span className="absolute inset-0 grid place-items-center bg-leaf/55 text-white opacity-0 transition group-hover:opacity-100"><Icon name="instagram" className="size-8" /></span>
            </a>
          ))}
        </div>
        <a href={ig} target="_blank" rel="noopener" className="btn btn-green">Follow on Instagram</a>
      </div>
    </section>
  );
}

function Promo() {
  return (
    <section className="pb-20">
      <div className="container-x">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-gradient-to-r from-leaf-dark to-leaf p-10 text-[#f4ead2] md:grid-cols-[1.3fr_1fr] md:p-16">
          <div>
            <span className="font-script text-4xl text-gold-light">Exclusive offer</span>
            <h2 className="text-[clamp(1.9rem,3.4vw,2.8rem)] text-white">Get 10% Off Your Glow Order</h2>
            <p>Use the code below at checkout on orders above 1,000৳. Treat your skin to something special.</p>
            <div className="mt-2 mb-6 inline-block rounded-lg border-[1.5px] border-dashed border-gold-light px-5 py-2 font-semibold tracking-[0.2em] text-gold-light">GLOW10</div>
            <div><Link href="/shop" className="btn btn-gold">Buy Now</Link></div>
          </div>
          <svg viewBox="0 0 200 200" fill="none" stroke="#f2d98c" strokeWidth={1.2} className="mx-auto hidden w-4/5 md:block" aria-hidden>
            <circle cx="100" cy="100" r="90" strokeDasharray="3 5" /><circle cx="100" cy="100" r="70" />
            <path d="M60 140c0-50 30-80 80-80 0 50-28 82-78 82" fill="rgba(242,217,140,.12)" /><path d="M60 140l45-45" />
            <path d="M150 40l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#f2d98c" />
          </svg>
        </div>
      </div>
    </section>
  );
}

function CategoryBanners() {
  const banners = [
    { href: '/shop?category=serums', img: 'vitamin-c-radiance-serum', script: 'Targeted care', title: 'Serums', bg: 'from-[#fde8e5] to-[#f8d5cf]' },
    { href: '/shop?category=cleansers', img: 'aloe-gentle-foaming-cleanser', script: 'Fresh start', title: 'Cleansers', bg: 'from-[#e9f1e4] to-[#d6e6cf]' },
    { href: '/shop?category=masks', img: 'turmeric-saffron-glow-mask', script: 'Weekly ritual', title: 'Glow Masks', bg: 'from-[#fbf1db] to-[#f3e0b5]' },
  ];
  return (
    <section className="bg-white py-20">
      <div className="container-x grid gap-6 md:grid-cols-3">
        {banners.map((b) => (
          <Link key={b.href} href={b.href} className={`group relative isolate flex min-h-60 flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br p-8 ${b.bg}`}>
            <img src={`/uploads/products/${b.img}.svg`} alt="" className="absolute top-1/2 -right-[10%] -z-10 w-[65%] -translate-y-1/2 mix-blend-multiply transition duration-500 group-hover:scale-105" />
            <span className="font-script text-2xl text-leaf">{b.script}</span>
            <h3 className="text-3xl">{b.title}</h3>
            <span className="link-gold self-start text-xs tracking-widest uppercase">Shop now</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Testimonials() {
  const t = [
    ['N', 'Nusrat Jahan', 'Dhaka', 'The Vitamin C serum faded my dark spots in a few weeks. My skin has never looked this bright!'],
    ['S', 'Sadia Karim', 'Chattogram', "Finally a sunscreen that doesn't leave a white cast and isn't sticky in our humid weather."],
    ['M', 'Mim Hossain', 'Sylhet', "Used the Turmeric Glow Mask before my cousin's holud – everyone asked about my skin. Fast delivery too!"],
  ];
  return (
    <section className="bg-blush py-20">
      <div className="container-x">
        <SectionHead script="Loved by you" title="What Our Customers Say" />
        <div className="grid gap-6 md:grid-cols-3">
          {t.map(([a, name, city, text]) => (
            <figure key={name} className="relative rounded-2xl border border-line bg-white p-8">
              <span className="absolute -top-2 right-5 font-serif text-8xl leading-none text-gold-light">&ldquo;</span>
              <div className="text-sm text-[#e2b13c]">★★★★★</div>
              <blockquote className="mt-2 font-serif text-xl italic">{text}</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-blush font-serif text-xl font-semibold text-leaf">{a}</span>
                <div><strong>{name}</strong><br /><small className="text-muted">{city}</small></div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function BackendOffline() {
  return (
    <div className="card text-center text-muted">
      <p>Our store is waking up – please refresh in a moment.</p>
    </div>
  );
}
