'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { useStore } from '@/context/store';
import { api } from '@/lib/api';
import type { DeliveryZone, PaymentMethod } from '@/lib/types';
import { PageHero } from '@/components/ui/PageHero';
import { BD_PHONE_RE, cn, money } from '@/lib/format';

export default function CheckoutPage() {
  const { cart, cartSubtotal, clearCart, settings: s, user, ready, toast } = useStore();
  const router = useRouter();
  const [form, setForm] = useState({ customerName: '', phone: '', email: '', address: '', city: '', notes: '', transactionId: '' });
  const [zone, setZone] = useState<DeliveryZone>('INSIDE_DHAKA');
  const [payment, setPayment] = useState<PaymentMethod>('COD');
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // prefill for logged-in customers
  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- prefill once the user loads */
    if (user) setForm((f) => ({ ...f, customerName: f.customerName || user.name, phone: f.phone || user.phone || '', email: f.email || user.email }));
  }, [user]);

  // re-validate coupon when the cart changes
  useEffect(() => {
    if (!coupon) return;
    api<{ code: string; discount: number }>('/api/coupons/validate', { method: 'POST', body: { code: coupon.code, subtotal: cartSubtotal } })
      .then(setCoupon).catch(() => setCoupon(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartSubtotal]);

  const discount = coupon?.discount ?? 0;
  const freeMin = Number(s?.freeShippingMin) || 0;
  const shipping = freeMin > 0 && cartSubtotal - discount >= freeMin ? 0 : Number(zone === 'INSIDE_DHAKA' ? s?.shippingInside : s?.shippingOutside) || 0;
  const total = cartSubtotal - discount + shipping;
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const c = await api<{ code: string; discount: number }>('/api/coupons/validate', { method: 'POST', body: { code: couponInput, subtotal: cartSubtotal } });
      setCoupon(c);
      toast(`Coupon ${c.code} applied – you save ${money(c.discount)}`);
    } catch (err) {
      setCoupon(null);
      toast((err as Error).message, { type: 'error' });
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!BD_PHONE_RE.test(form.phone.replace(/[\s-]/g, ''))) return setError('Please enter a valid Bangladeshi mobile number (e.g. 01712345678).');
    if (payment !== 'COD' && !form.transactionId.trim()) return setError('Please enter your bKash transaction ID.');
    setBusy(true);
    try {
      const order = await api<{ orderNumber: string; total: number }>('/api/orders', {
        method: 'POST',
        body: {
          ...form, zone, paymentMethod: payment, coupon: coupon?.code,
          transactionId: payment === 'COD' ? undefined : form.transactionId,
          items: cart.map((i) => ({ productId: i.id, quantity: i.qty })),
        },
      });
      clearCart();
      router.push(`/order-success?order=${order.orderNumber}&phone=${encodeURIComponent(form.phone)}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  if (ready && !cart.length && !busy) {
    return (
      <>
        <PageHero title="Checkout" crumbs={[{ href: '/cart', label: 'Cart' }, { label: 'Checkout' }]} />
        <div className="py-20 text-center">
          <h2 className="mb-4 text-3xl">Your cart is empty</h2>
          <Link href="/shop" className="btn btn-gold">Start shopping</Link>
        </div>
      </>
    );
  }


  return (
    <>
      <PageHero title="Checkout" crumbs={[{ href: '/cart', label: 'Cart' }, { label: 'Checkout' }]} />
      <form onSubmit={submit} className="container-x grid items-start gap-10 py-12 lg:grid-cols-[1fr_400px]">
        <div className="grid gap-6">
          <section className="card">
            <h3 className="mb-5 text-2xl">Delivery details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="c-name">Full name *</label><input id="c-name" required maxLength={100} value={form.customerName} onChange={set('customerName')} autoComplete="name" /></div>
              <div><label htmlFor="c-phone">Mobile number *</label><input id="c-phone" type="tel" required placeholder="01XXXXXXXXX" value={form.phone} onChange={set('phone')} autoComplete="tel" /></div>
            </div>
            <div className="mt-4"><label htmlFor="c-email">Email (optional)</label><input id="c-email" type="email" value={form.email} onChange={set('email')} autoComplete="email" /></div>
            <div className="mt-4"><label htmlFor="c-address">Full address *</label><textarea id="c-address" required maxLength={400} rows={2} className="!min-h-20" placeholder="House, road, area" value={form.address} onChange={set('address')} autoComplete="street-address" /></div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="c-city">City / District</label><input id="c-city" maxLength={80} value={form.city} onChange={set('city')} /></div>
              <div><label htmlFor="c-notes">Order note (optional)</label><input id="c-notes" maxLength={500} value={form.notes} onChange={set('notes')} placeholder="e.g. call before delivery" /></div>
            </div>
          </section>

          <section className="card">
            <h3 className="mb-5 text-2xl">Delivery area</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {([['INSIDE_DHAKA', 'Inside Dhaka', s?.shippingInside, '1–2 working days'], ['OUTSIDE_DHAKA', 'Outside Dhaka', s?.shippingOutside, '2–4 working days']] as const).map(([v, l, fee, eta]) => (
                <label key={v} className={cn('m-0 flex cursor-pointer items-start gap-3 rounded-xl border p-4 font-normal transition', zone === v ? 'border-gold bg-[#fffbf1]' : 'border-line')}>
                  <input type="radio" name="zone" className="mt-1 accent-leaf" checked={zone === v} onChange={() => setZone(v)} />
                  <span><strong className="block">{l} – {money(fee)}</strong><small className="text-muted">{eta}</small></span>
                </label>
              ))}
            </div>
          </section>

          <section className="card">
            <h3 className="mb-5 text-2xl">Payment method</h3>
            <div className="grid gap-3">
              {([['COD', 'Cash on Delivery', 'Pay in cash when you receive your order'], ['BKASH', 'bKash', 'Send money to our bKash number, then enter the transaction ID']] as const).map(([v, l, d]) => (
                <label key={v} className={cn('m-0 flex cursor-pointer items-start gap-3 rounded-xl border p-4 font-normal transition', payment === v ? 'border-gold bg-[#fffbf1]' : 'border-line')}>
                  <input type="radio" name="payment" className="mt-1 accent-leaf" checked={payment === v} onChange={() => setPayment(v)} />
                  <span><strong className="block">{l}</strong><small className="text-muted">{d}</small></span>
                </label>
              ))}
            </div>
            {payment !== 'COD' && (
              <div className="mt-4 rounded-xl bg-ivory p-4 text-sm">
                <p>Send <strong>{money(total)}</strong> via <strong>bKash</strong> (Send Money) to <strong>{s?.bkashNumber || '—'}</strong>, then enter the transaction ID below.</p>
                <label htmlFor="c-trx" className="mt-3">Transaction ID *</label>
                <input id="c-trx" maxLength={40} value={form.transactionId} onChange={set('transactionId')} placeholder="e.g. 9A7B6C5D4E" />
              </div>
            )}
          </section>
        </div>

        <aside className="card lg:sticky lg:top-44">
          <h3 className="mb-4 text-2xl">Your order</h3>
          <div className="max-h-72 overflow-y-auto">
            {cart.map((i) => (
              <div key={i.id} className="flex items-center gap-3 py-2 text-sm">
                <img src={i.image || '/logo.webp'} alt="" className="size-13 rounded-lg bg-ivory object-cover" />
                <span className="flex-1">{i.name} <span className="text-muted">× {i.qty}</span></span>
                <strong>{money(i.price * i.qty)}</strong>
              </div>
            ))}
          </div>
          <div className="my-4 flex gap-2">
            <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon code" aria-label="Coupon code" />
            <button type="button" onClick={applyCoupon} className="btn btn-green btn-sm">Apply</button>
          </div>
          <div className="flex justify-between py-1.5"><span>Subtotal</span><span>{money(cartSubtotal)}</span></div>
          {coupon && <div className="flex justify-between py-1.5 text-leaf"><span>Discount ({coupon.code})</span><span>−{money(discount)}</span></div>}
          <div className="flex justify-between py-1.5"><span>Delivery</span><span>{shipping ? money(shipping) : 'FREE'}</span></div>
          <div className="mt-2 flex justify-between border-t border-line pt-4 text-xl font-semibold"><span>Total</span><span className="text-gold-dark">{money(total)}</span></div>
          {error && <p className="mt-3 text-sm text-danger" role="alert">{error}</p>}
          <button disabled={busy || !ready} className="btn btn-gold mt-5 w-full">{busy ? 'Placing order…' : 'Place order'}</button>
          <p className="mt-3 text-center text-xs text-muted">By placing your order you agree to our delivery & return policy.</p>
        </aside>
      </form>
    </>
  );
}
