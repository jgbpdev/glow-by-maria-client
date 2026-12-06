'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import type { Order } from '@/lib/types';
import { OrderDetails } from '@/components/OrderView';

export function TrackForm({ initialOrder, initialPhone }: { initialOrder: string; initialPhone: string }) {
  const [orderNo, setOrderNo] = useState(initialOrder);
  const [phone, setPhone] = useState(initialPhone);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const lookup = useCallback(async (o: string, p: string) => {
    setError('');
    setBusy(true);
    try {
      setOrder(await api<Order>(`/api/orders/track?order=${encodeURIComponent(o.trim())}&phone=${encodeURIComponent(p.trim())}`));
    } catch (err) {
      setOrder(null);
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- auto-lookup when opened from a link */
    if (initialOrder && initialPhone) lookup(initialOrder, initialPhone);
  }, [initialOrder, initialPhone, lookup]);

  const submit = (e: FormEvent) => { e.preventDefault(); lookup(orderNo, phone); };

  return (
    <>
      <form onSubmit={submit} className="card mb-8">
        <p className="mb-4 text-muted">Enter your order number (e.g. GBM2612051234) and the mobile number you used at checkout.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="t-order">Order number</label><input id="t-order" required value={orderNo} onChange={(e) => setOrderNo(e.target.value)} placeholder="GBM…" /></div>
          <div><label htmlFor="t-phone">Mobile number</label><input id="t-phone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" /></div>
        </div>
        {error && <p className="mt-3 text-sm text-danger" role="alert">{error}</p>}
        <button disabled={busy} className="btn btn-gold mt-5 w-full">{busy ? 'Searching…' : 'Track order'}</button>
      </form>
      {order && <OrderDetails order={order} />}
    </>
  );
}
