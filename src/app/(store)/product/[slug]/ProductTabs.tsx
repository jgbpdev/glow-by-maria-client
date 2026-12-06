'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import type { ProductDetail, Settings } from '@/lib/types';
import { api } from '@/lib/api';
import { useStore } from '@/context/store';
import { Stars } from '@/components/product/Stars';
import { cn, fmtDate, money } from '@/lib/format';

export function ProductTabs({ product: p, settings: s }: { product: ProductDetail; settings: Settings | null }) {
  const tabs = [
    { key: 'desc', label: 'Description', show: true },
    { key: 'ingr', label: 'Ingredients', show: !!p.ingredients },
    { key: 'how', label: 'How to use', show: !!p.howToUse },
    { key: 'rev', label: `Reviews (${p.reviewCount})`, show: true },
    { key: 'ship', label: 'Delivery & Returns', show: true },
  ].filter((t) => t.show);
  const [active, setActive] = useState('desc');

  // jump to reviews when the "#reviews" link is clicked
  useEffect(() => {
    const onHash = () => { if (location.hash === '#reviews') setActive('rev'); };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const freeMin = Number(s?.freeShippingMin) || 0;

  return (
    <div>
      <div className="flex flex-wrap gap-1 border-b border-line" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key} role="tab" aria-selected={active === t.key} onClick={() => setActive(t.key)}
            className={cn('-mb-px border-b-2 px-5 py-3 text-sm tracking-wider uppercase transition cursor-pointer', active === t.key ? 'border-gold text-gold-dark' : 'border-transparent text-muted')}
          >{t.label}</button>
        ))}
      </div>
      <div className="py-6 whitespace-pre-line">
        {active === 'desc' && <p>{p.description || p.shortDescription}</p>}
        {active === 'ingr' && <><p>{p.ingredients}</p><p className="mt-3 text-sm text-muted">Always patch test before first use. For external use only.</p></>}
        {active === 'how' && <p>{p.howToUse}</p>}
        {active === 'rev' && (
          <div className="grid gap-12 whitespace-normal md:grid-cols-[1.2fr_1fr]">
            <div>
              {p.reviews.length ? p.reviews.map((r) => (
                <div key={r.id} className="border-b border-line py-5">
                  <div className="flex justify-between gap-4"><strong>{r.name}</strong><small className="text-muted">{fmtDate(r.createdAt)}</small></div>
                  <Stars rating={r.rating} />
                  {r.comment && <p className="mt-1.5">{r.comment}</p>}
                </div>
              )) : <p className="text-muted">No reviews yet. Be the first to review this product!</p>}
            </div>
            <ReviewForm productId={p.id} />
          </div>
        )}
        {active === 'ship' && (
          <div className="space-y-3 whitespace-normal">
            <p><strong>Delivery:</strong> Inside Dhaka {money(s?.shippingInside)} (1–2 working days) · Outside Dhaka {money(s?.shippingOutside)} (2–4 working days).{freeMin > 0 && ` Free delivery on orders over ${money(freeMin)}.`}</p>
            <p><strong>Payment:</strong> Cash on Delivery or bKash.</p>
            <p><strong>Returns:</strong> If you receive a damaged or wrong product, contact us within 7 days of delivery with photos and we will replace it or refund you. Opened/used products cannot be returned for hygiene reasons.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ReviewForm({ productId }: { productId: number }) {
  const { user, toast } = useStore();
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- prefill once the user loads */
    if (user && !name) setName(user.name);
  }, [user, name]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api(`/api/products/${productId}/reviews`, { method: 'POST', body: { name, rating, comment } });
      toast('Thank you for your review! ✨');
      setComment('');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card self-start">
      <h3 className="mb-4 text-2xl">Write a review</h3>
      <div className="mb-4">
        <span className="mb-1.5 block text-sm font-medium">Your rating</span>
        <div className="flex gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setRating(n)}
              className={cn('text-3xl transition cursor-pointer', n <= rating ? 'text-[#e2b13c]' : 'text-[#ddd]')}>★</button>
          ))}
        </div>
      </div>
      <div className="mb-4"><label htmlFor="rv-name">Name</label><input id="rv-name" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="mb-4"><label htmlFor="rv-comment">Your review</label><textarea id="rv-comment" maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How did it work for your skin?" /></div>
      {error && <p className="mb-3 text-sm text-danger">{error}</p>}
      <button disabled={busy} className="btn btn-gold w-full">{busy ? 'Submitting…' : 'Submit review'}</button>
    </form>
  );
}
