'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { useStore } from '@/context/store';
import { Icon } from '@/components/ui/Icon';
import { cn, money, waLink } from '@/lib/format';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop All' },
  { href: '/shop?category=serums', label: 'Serums' },
  { href: '/shop?category=moisturizers', label: 'Moisturizers' },
  { href: '/shop?category=cleansers', label: 'Cleansers' },
  { href: '/shop?category=sun-care', label: 'Sun Care' },
  { href: '/shop?category=masks', label: 'Masks' },
  { href: '/shop?sale=1', label: '🔥 Sale', hot: true },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

function SearchForm({ className = '' }: { className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : '/shop');
  };
  return (
    <form onSubmit={submit} role="search" className={cn('flex w-full overflow-hidden rounded-full border-[1.5px] border-gold-light bg-white', className)}>
      <input
        type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products"
        placeholder="Search serums, creams, sunscreen…"
        className="!rounded-none !border-0 !px-5 !py-3 !ring-0"
      />
      <button type="submit" aria-label="Search" className="bg-gold-grad grid place-items-center px-5 text-white cursor-pointer">
        <Icon name="search" />
      </button>
    </form>
  );
}

const navLinkClass = (active: boolean, hot?: boolean) => cn(
  'relative block whitespace-nowrap px-4 py-3.5 text-[0.8rem] uppercase tracking-[0.12em] transition hover:text-gold-light',
  "after:absolute after:bottom-2 after:left-4 after:h-[1.5px] after:bg-gold-light after:transition-all after:content-['']",
  active ? 'text-gold-light after:w-[calc(100%-2rem)]' : 'text-[#f4ead2] after:w-0 hover:after:w-[calc(100%-2rem)]',
  hot && 'font-semibold text-gold-light',
);

/** Category bar links without active state – used as the static Suspense fallback */
function StaticNavLinks() {
  return <>{NAV.map((n) => <li key={n.href}><Link href={n.href} className={navLinkClass(false, n.hot)}>{n.label}</Link></li>)}</>;
}

/** Category bar links with active highlighting (reads the URL, so it streams in) */
function ActiveNavLinks() {
  const pathname = usePathname();
  const [search, setSearch] = useState('');
  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- sync query string after client navigation */
    setSearch(window.location.search);
  }, [pathname]);
  const isActive = (href: string) => {
    const [p, q] = href.split('?');
    if (q) return pathname === p && search.includes(q);
    if (p === '/shop') return pathname === '/shop' && !/category=|sale=/.test(search);
    return pathname === p;
  };
  return (
    <>
      {NAV.map((n) => (
        <li key={n.href}>
          <Link href={n.href} onClick={() => setSearch(n.href.includes('?') ? `?${n.href.split('?')[1]}` : '')} className={navLinkClass(isActive(n.href), n.hot)}>{n.label}</Link>
        </li>
      ))}
    </>
  );
}

export function Header() {
  const { settings: s, cartCount, cartSubtotal, wishlist, user } = useStore();
  const [open, setOpen] = useState(false);
  const wa = waLink(s?.whatsapp);

  return (
    <>
      {/* top bar */}
      <div className="bg-leaf-dark text-[0.78rem] text-[#e6dcc2]">
        <div className="container-x flex min-h-9 flex-wrap items-center justify-center gap-4 md:justify-between">
          <div className="hidden flex-wrap items-center gap-5 md:flex">
            {s?.instagram && <a href={s.instagram} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 hover:text-gold-light"><Icon name="instagram" className="size-3.5" /> Instagram</a>}
            {s?.facebook && <a href={s.facebook} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 hover:text-gold-light"><Icon name="facebook" className="size-3.5" /> Facebook</a>}
            {wa && <a href={wa} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 hover:text-gold-light"><Icon name="whatsapp" className="size-3.5" /> WhatsApp Order</a>}
            <span className="inline-flex items-center gap-1.5"><Icon name="clock" className="size-3.5" /> Open Sat – Thu, 10 AM – 8 PM</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/track" className="inline-flex items-center gap-1.5 hover:text-gold-light"><Icon name="truck" className="size-3.5" /> Track Your Order</Link>
            <Link href="/contact#faq" className="hover:text-gold-light">FAQs</Link>
            <Link href="/contact" className="hover:text-gold-light">Contact Us</Link>
          </div>
        </div>
      </div>

      {s?.announcement && (
        <div className="bg-gold-grad px-4 py-2 text-center text-[0.82rem] tracking-wide text-white [text-shadow:0_1px_1px_rgba(0,0,0,.18)]">
          ✨ {s.announcement}
          <Link href="/shop?sale=1" className="ml-2.5 border-b border-white font-semibold">SHOP SALE →</Link>
        </div>
      )}

      <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-x grid h-[76px] grid-cols-[auto_1fr] items-center gap-6 lg:h-24 lg:grid-cols-[auto_1fr_auto]">
          <div className="flex items-center gap-1">
            <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-10 place-items-center rounded-full hover:bg-ivory lg:hidden cursor-pointer">
              <Icon name="menu" />
            </button>
            <Link href="/" aria-label="Glow by Maria home">
              <img src="/logo.webp" alt="Glow by Maria – Skin Care Products" className="h-14 w-auto mix-blend-multiply lg:h-[76px]" />
            </Link>
          </div>

          <SearchForm className="hidden max-w-[560px] justify-self-center lg:flex" />

          <div className="flex items-center gap-1 justify-self-end">
            {s?.phone && (
              <a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`} className="mr-2 hidden items-center gap-2 leading-tight xl:flex">
                <span className="grid size-10 place-items-center rounded-full bg-blush text-leaf"><Icon name="phone" className="size-[18px]" /></span>
                <span><small className="block text-[0.68rem] uppercase tracking-wider text-muted">Hotline 24/7</small><strong className="text-sm text-leaf-dark">{s.phone}</strong></span>
              </a>
            )}
            <Link href="/wishlist" aria-label="Wishlist" className="relative grid size-11 place-items-center rounded-full hover:bg-ivory hover:text-gold-dark">
              <Icon name="heart" className="size-[22px]" />
              <span className="absolute top-0.5 right-0 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-leaf px-1 text-[0.68rem] font-semibold text-white">{wishlist.length}</span>
            </Link>
            <Link href={user?.role === 'ADMIN' ? '/admin' : '/account'} aria-label="My account" title={user ? user.name : 'Login / Register'} className="grid size-11 place-items-center rounded-full hover:bg-ivory hover:text-gold-dark">
              <Icon name="user" className="size-[22px]" />
            </Link>
            <Link href="/cart" aria-label="Cart" className="ml-1 flex items-center gap-2 rounded-full border-line transition hover:border-gold sm:border sm:bg-ivory sm:py-1 sm:pr-4 sm:pl-1">
              <span className="relative grid size-10 place-items-center rounded-full bg-white">
                <Icon name="bag" className="size-[22px]" />
                <span className="absolute -top-0.5 -right-1 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-leaf px-1 text-[0.68rem] font-semibold text-white">{cartCount}</span>
              </span>
              <span className="hidden leading-tight sm:block">
                <small className="block text-[0.68rem] text-muted">{cartCount} items</small>
                <strong className="text-sm text-gold-dark">{money(cartSubtotal)}</strong>
              </span>
            </Link>
          </div>
        </div>

        <div className="container-x pb-3 lg:hidden"><SearchForm /></div>

        {/* category bar */}
        <nav aria-label="Main" className="bg-leaf">
          <div className="container-x">
            <ul className="no-scrollbar hidden h-[50px] items-center overflow-x-auto lg:flex">
              <Suspense fallback={<StaticNavLinks />}><ActiveNavLinks /></Suspense>
            </ul>
          </div>
        </nav>
      </header>

      {/* mobile drawer */}
      <div className={cn('fixed inset-0 z-[120] bg-black/40 transition lg:hidden', open ? 'opacity-100' : 'pointer-events-none opacity-0')} onClick={() => setOpen(false)} />
      <aside className={cn('fixed inset-y-0 left-0 z-[130] w-[78%] max-w-xs overflow-y-auto bg-leaf-dark py-6 shadow-lift transition-transform lg:hidden', open ? 'translate-x-0' : '-translate-x-full')} aria-hidden={!open}>
        <div className="mb-4 flex items-center justify-between px-6">
          <span className="font-script text-3xl text-gold-light">Glow by Maria</span>
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="text-white cursor-pointer"><Icon name="close" /></button>
        </div>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-white/10 px-6 py-4 text-sm uppercase tracking-widest text-[#f4ead2] hover:text-gold-light">{n.label}</Link>
        ))}
        <Link href="/track" className="block px-6 py-4 text-sm uppercase tracking-widest text-[#f4ead2]">Track Order</Link>
        <Link href="/account" className="block px-6 py-4 text-sm uppercase tracking-widest text-[#f4ead2]">{user ? 'My Account' : 'Login / Register'}</Link>
      </aside>
    </>
  );
}
