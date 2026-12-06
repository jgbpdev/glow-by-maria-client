'use client';

import Link from 'next/link';
import { useStore } from '@/context/store';
import { PageHero } from '@/components/ui/PageHero';
import { Icon } from '@/components/ui/Icon';
import { money } from '@/lib/format';

export default function CartPage() {
  const { cart, cartSubtotal, setQty, removeFromCart, settings: s, ready } = useStore();
  const freeMin = Number(s?.freeShippingMin) || 0;
  const remaining = Math.max(freeMin - cartSubtotal, 0);

  return (
    <>
      <PageHero title="Shopping Cart" crumbs={[{ label: 'Cart' }]} />
      <div className="container-x py-12">
        {!ready ? <div className="skeleton h-64" /> : !cart.length ? (
          <div className="py-16 text-center text-muted">
            <Icon name="bag" className="mx-auto mb-4 size-16 text-gold-light" />
            <h2 className="mb-2 text-3xl text-ink">Your cart is empty</h2>
            <p className="mb-6">Discover our skin care and find your glow.</p>
            <Link href="/shop" className="btn btn-gold">Start shopping</Link>
          </div>
        ) : (
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_380px]">
            <div className="card">
              {cart.map((it) => (
                <div key={it.id} className="grid grid-cols-[72px_1fr] items-center gap-4 border-b border-line py-5 last:border-0 sm:grid-cols-[90px_1fr_auto]">
                  <Link href={`/product/${it.slug}`}><img src={it.image || '/logo.webp'} alt={it.name} className="size-[72px] rounded-xl bg-ivory object-cover sm:size-[90px]" /></Link>
                  <div>
                    <h4 className="text-xl"><Link href={`/product/${it.slug}`} className="hover:text-gold-dark">{it.name}</Link></h4>
                    <div className="text-sm text-muted">{money(it.price)} each</div>
                    <button onClick={() => removeFromCart(it.id)} className="mt-1 text-xs text-muted underline hover:text-danger cursor-pointer">Remove</button>
                  </div>
                  <div className="col-start-2 flex items-center gap-4 sm:col-start-3 sm:flex-col sm:items-end sm:gap-2">
                    <div className="inline-flex items-center rounded-full border border-line bg-white">
                      <button onClick={() => setQty(it.id, it.qty - 1)} className="h-9 w-9 cursor-pointer" aria-label="Decrease">−</button>
                      <span className="w-8 text-center">{it.qty}</span>
                      <button onClick={() => setQty(it.id, it.qty + 1)} className="h-9 w-9 cursor-pointer" aria-label="Increase">+</button>
                    </div>
                    <strong className="text-gold-dark">{money(it.price * it.qty)}</strong>
                  </div>
                </div>
              ))}
            </div>

            <aside className="card lg:sticky lg:top-44">
              <h3 className="mb-4 text-2xl">Order Summary</h3>
              {freeMin > 0 && (
                <div className="mb-4 rounded-xl bg-leaf-soft px-4 py-3 text-sm text-leaf-dark">
                  {remaining > 0 ? <>Add <strong>{money(remaining)}</strong> more for <strong>FREE delivery</strong>!</> : <>🎉 You&apos;ve unlocked <strong>FREE delivery</strong>!</>}
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white"><div className="bg-gold-grad h-full rounded-full transition-all" style={{ width: `${Math.min((cartSubtotal / freeMin) * 100, 100)}%` }} /></div>
                </div>
              )}
              <div className="flex justify-between py-2"><span>Subtotal</span><span>{money(cartSubtotal)}</span></div>
              <div className="flex justify-between py-2 text-sm text-muted"><span>Delivery</span><span>Calculated at checkout</span></div>
              <div className="mt-2 flex justify-between border-t border-line pt-4 text-xl font-semibold"><span>Total</span><span className="text-gold-dark">{money(cartSubtotal)}</span></div>
              <Link href="/checkout" className="btn btn-gold mt-5 w-full">Proceed to checkout</Link>
              <Link href="/shop" className="btn btn-ghost mt-2.5 w-full">Continue shopping</Link>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
