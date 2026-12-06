'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useStore } from '@/context/store';
import { Icon } from '@/components/ui/Icon';
import { waLink } from '@/lib/format';
import { SubscribeForm } from '@/components/ui/SubscribeForm';

export function Footer() {
  const { settings: s } = useStore();
  const wa = waLink(s?.whatsapp);
  // read the clock in the browser only (keeps the prerendered shell static)
  const [year, setYear] = useState(2026);
  /* eslint-disable-next-line react-hooks/set-state-in-effect -- client-only clock read */
  useEffect(() => setYear(new Date().getFullYear()), []);

  return (
    <>
      <footer className="bg-leaf-dark pt-16 text-[#d9cfb8]">
        <div className="container-x grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
          <div>
            <img src="/logo.webp" alt="Glow by Maria" className="mb-5 w-44 rounded-2xl bg-white p-2" />
            <p className="text-[0.92rem]">Gentle, effective skin care made with nature&apos;s finest ingredients – crafted to reveal your natural glow. 100% authentic, delivered all over Bangladesh.</p>
            <div className="mt-4 flex gap-2.5">
              {[
                s?.instagram && { href: s.instagram, icon: 'instagram' as const, label: 'Instagram' },
                s?.facebook && { href: s.facebook, icon: 'facebook' as const, label: 'Facebook' },
                wa && { href: wa, icon: 'whatsapp' as const, label: 'WhatsApp' },
              ].filter(Boolean).map((x) => x && (
                <a key={x.label} href={x.href} target="_blank" rel="noopener" aria-label={x.label} className="grid size-10 place-items-center rounded-full border border-gold-light/40 text-gold-light transition hover:bg-gold-light hover:text-leaf-dark">
                  <Icon name={x.icon} className="size-[18px]" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="mb-4 text-xl text-gold-light">Shop</h4>
            <ul className="grid gap-2 text-[0.92rem]">
              {[['/shop', 'All Products'], ['/shop?bestseller=1', 'Bestsellers'], ['/shop?sale=1', 'On Sale'], ['/shop?category=serums', 'Serums'], ['/shop?category=sun-care', 'Sun Care'], ['/wishlist', 'Wishlist']].map(([h, t]) => (
                <li key={h}><Link href={h} className="hover:text-gold-light">{t}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-xl text-gold-light">Customer Care</h4>
            <ul className="grid gap-2 text-[0.92rem]">
              {[['/account', 'My Account'], ['/track', 'Track Order'], ['/contact#faq', 'FAQs'], ['/about', 'About Us'], ['/contact', 'Contact Us']].map(([h, t]) => (
                <li key={h}><Link href={h} className="hover:text-gold-light">{t}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-xl text-gold-light">Stay Connected</h4>
            <ul className="grid gap-2 text-[0.92rem]">
              {s?.phone && <li className="flex gap-2"><Icon name="phone" className="size-4 shrink-0 mt-1" /> Hotline: {s.phone}</li>}
              {s?.email && <li className="flex gap-2"><Icon name="mail" className="size-4 shrink-0 mt-1" /> {s.email}</li>}
              {s?.address && <li className="flex gap-2"><Icon name="pin" className="size-4 shrink-0 mt-1" /> {s.address}</li>}
            </ul>
            <SubscribeForm compact />
          </div>
        </div>
        <div className="container-x mt-12 flex flex-wrap justify-between gap-4 border-t border-white/10 py-5 text-[0.82rem]">
          <span>© {year} Glow by Maria · ladyglamourbd.com · All rights reserved.</span>
          <div className="flex flex-wrap gap-2 text-[0.72rem] font-semibold">
            <span className="rounded-md bg-white px-2.5 py-0.5 text-ink">Cash on Delivery</span>
            <span className="rounded-md bg-white px-2.5 py-0.5 text-[#e2136e]">bKash</span>
          </div>
        </div>
      </footer>

      {/* floating buttons – stacked, so any missing link leaves no gap */}
      <div className="fixed bottom-6 left-6 z-[60] flex flex-col gap-4">
        {wa && (
          <a href={waLink(s?.whatsapp, 'Hi Glow by Maria! I want to order:')} target="_blank" rel="noopener" aria-label="Order on WhatsApp"
            className="grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-lift transition hover:scale-110">
            <Icon name="whatsapp" className="size-7" />
          </a>
        )}
        {s?.instagram && (
          <a href={s.instagram} target="_blank" rel="noopener" aria-label="Instagram"
            className="grid size-14 place-items-center rounded-full text-white shadow-lift transition hover:scale-110 bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fd5949_45%,#d6249f_60%,#285AEB_90%)]">
            <Icon name="instagram" className="size-6" />
          </a>
        )}
        {s?.facebook && (
          <a href={s.facebook} target="_blank" rel="noopener" aria-label="Facebook"
            className="grid size-14 place-items-center rounded-full bg-[#1877f2] text-white shadow-lift transition hover:scale-110">
            <Icon name="facebook" className="size-6" />
          </a>
        )}
      </div>
    </>
  );
}
