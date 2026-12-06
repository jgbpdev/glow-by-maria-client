'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Order, OrderStatus, PaymentStatus } from '@/lib/types';
import { useStore } from '@/context/store';
import { useResource, PageTitle, Loading, ErrorNote, Table, td, Modal } from '@/components/admin/ui';
import { StatusPill } from '@/components/OrderView';
import { cn, fmtDateTime, money, paymentLabel, statusLabel, waLink, zoneLabel } from '@/lib/format';

const STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrders() {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const { data, error, reload } = useResource<Order[]>(`/api/admin/orders?${new URLSearchParams({ ...(status && { status }), ...(query && { q: query }) })}`);

  // support links like /admin/orders?status=PENDING or ?open=12
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    /* eslint-disable react-hooks/set-state-in-effect -- read deep-link params once */
    if (sp.get('status')) setStatus(sp.get('status')!);
    if (sp.get('open')) setOpenId(Number(sp.get('open')));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  return (
    <>
      <PageTitle title="Orders" subtitle="Confirm, ship and track every order" />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {['', ...STATUSES].map((s) => (
          <button key={s} onClick={() => setStatus(s)}
            className={cn('rounded-full border px-3.5 py-1.5 text-xs transition cursor-pointer', status === s ? 'border-leaf bg-leaf text-white' : 'border-line bg-white hover:border-gold')}>
            {s ? statusLabel(s) : 'All'}
          </button>
        ))}
        <form onSubmit={(e) => { e.preventDefault(); setQuery(q); }} className="ml-auto flex gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order #, name, phone" className="!w-64 !py-2" />
          <button className="btn btn-green btn-sm">Search</button>
        </form>
      </div>
      <ErrorNote message={error} />
      {!data ? <Loading /> : (
        <Table head={['Order', 'Customer', 'Phone', 'Items', 'Total', 'Payment', 'Status', 'Date']} empty={!data.length}>
          {data.map((o) => (
            <tr key={o.id} className="cursor-pointer hover:bg-ivory/60" onClick={() => setOpenId(o.id)}>
              <td className={`${td} font-medium text-gold-dark`}>#{o.orderNumber}</td>
              <td className={td}>{o.customerName}</td>
              <td className={td}>{o.phone}</td>
              <td className={td}>{o._count?.items}</td>
              <td className={`${td} font-medium`}>{money(o.total)}</td>
              <td className={td}><span className="block">{paymentLabel[o.paymentMethod]}</span><StatusPill status={o.paymentStatus} /></td>
              <td className={td}><StatusPill status={o.status} /></td>
              <td className={`${td} text-muted`}>{fmtDateTime(o.createdAt)}</td>
            </tr>
          ))}
        </Table>
      )}
      {openId && <OrderModal id={openId} onClose={() => setOpenId(null)} onChanged={reload} />}
    </>
  );
}

function OrderModal({ id, onClose, onChanged }: { id: number; onClose: () => void; onChanged: () => void }) {
  const { toast } = useStore();
  const { data: o, setData } = useResource<Order>(`/api/admin/orders/${id}`);
  const [busy, setBusy] = useState(false);

  const update = async (body: { status?: OrderStatus; paymentStatus?: PaymentStatus }) => {
    setBusy(true);
    try {
      const updated = await api<Order>(`/api/admin/orders/${id}`, { method: 'PATCH', body });
      setData((prev) => (prev ? { ...prev, ...updated } : prev));
      onChanged();
      toast('Order updated');
    } catch (e) {
      toast((e as Error).message, { type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open title={o ? `Order #${o.orderNumber}` : 'Order'} onClose={onClose} wide>
      {!o ? <Loading /> : (
        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="o-status">Order status</label>
              <select id="o-status" disabled={busy} value={o.status} onChange={(e) => update({ status: e.target.value as OrderStatus })}>
                {STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
              </select>
              <p className="mt-1 text-xs text-muted">Cancelling returns items to stock automatically.</p>
            </div>
            <div>
              <label htmlFor="o-pay">Payment status</label>
              <select id="o-pay" disabled={busy} value={o.paymentStatus} onChange={(e) => update({ paymentStatus: e.target.value as PaymentStatus })}>
                {['UNPAID', 'PAID', 'REFUNDED'].map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
              </select>
            </div>
          </div>

          <div className="grid gap-4 rounded-xl bg-ivory p-4 text-sm sm:grid-cols-2">
            <div>
              <strong className="mb-1 block">Customer</strong>
              {o.customerName}<br />
              <a href={`tel:${o.phone}`} className="text-gold-dark">{o.phone}</a>
              {' · '}<a href={waLink(o.phone, `Hello ${o.customerName}, this is Glow by Maria about your order #${o.orderNumber}.`)} target="_blank" rel="noopener" className="text-leaf">WhatsApp</a>
              {o.email && <><br />{o.email}</>}
            </div>
            <div>
              <strong className="mb-1 block">Delivery ({zoneLabel[o.zone]})</strong>
              {o.address}{o.city ? `, ${o.city}` : ''}
              {o.notes && <><br /><em className="text-muted">Note: {o.notes}</em></>}
            </div>
            <div>
              <strong className="mb-1 block">Payment</strong>
              {paymentLabel[o.paymentMethod]}{o.transactionId && <> · TrxID <code className="rounded bg-white px-1">{o.transactionId}</code></>}
            </div>
            <div><strong className="mb-1 block">Placed</strong>{fmtDateTime(o.createdAt)}</div>
          </div>

          <div>
            {o.items?.map((i) => (
              <div key={i.id} className="flex items-center gap-3 border-b border-line py-2 text-sm last:border-0">
                <img src={i.image || '/logo.webp'} alt="" className="size-11 rounded-lg bg-ivory object-cover" />
                <span className="flex-1">{i.name} <span className="text-muted">× {i.quantity}</span></span>
                <span>{money(i.price * i.quantity)}</span>
              </div>
            ))}
            <div className="mt-3 grid gap-1 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{money(o.subtotal)}</span></div>
              {o.discount > 0 && <div className="flex justify-between text-leaf"><span>Discount ({o.couponCode})</span><span>−{money(o.discount)}</span></div>}
              <div className="flex justify-between"><span>Delivery</span><span>{money(o.shipping)}</span></div>
              <div className="flex justify-between text-lg font-semibold"><span>Total</span><span className="text-gold-dark">{money(o.total)}</span></div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
