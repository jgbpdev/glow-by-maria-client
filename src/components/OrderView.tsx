import type { Order } from '@/lib/types';
import { ORDER_STEPS, cn, fmtDate, money, paymentLabel, statusClass, statusLabel, zoneLabel } from '@/lib/format';

export function StatusPill({ status }: { status: keyof typeof statusClass }) {
  return <span className={cn('status-pill', statusClass[status])}>{statusLabel(status)}</span>;
}

export function OrderTimeline({ status }: { status: Order['status'] }) {
  if (status === 'CANCELLED') return <p className="my-4 rounded-xl bg-[#fbe4e1] p-4 text-center text-danger">This order was cancelled.</p>;
  const idx = ORDER_STEPS.indexOf(status);
  return (
    <ol className="relative my-8 flex justify-between before:absolute before:top-4 before:right-[8%] before:left-[8%] before:h-0.5 before:bg-line">
      {ORDER_STEPS.map((s, i) => (
        <li key={s} className={cn('relative flex-1 text-center text-xs', i <= idx ? 'text-ink' : 'text-muted')}>
          <span className={cn('mx-auto mb-2 grid size-8 place-items-center rounded-full border-2 text-xs', i <= idx ? 'border-leaf bg-leaf text-white' : 'border-line bg-white')}>{i <= idx ? '✓' : i + 1}</span>
          <span className="hidden sm:inline">{statusLabel(s)}</span>
        </li>
      ))}
    </ol>
  );
}

export function OrderDetails({ order: o }: { order: Order }) {
  return (
    <div className="card text-left">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div><strong className="text-lg">#{o.orderNumber}</strong> <span className="text-sm text-muted">· {fmtDate(o.createdAt)}</span></div>
        <div className="flex gap-2"><StatusPill status={o.status} /><StatusPill status={o.paymentStatus} /></div>
      </div>
      <OrderTimeline status={o.status} />
      {o.items?.map((i, k) => (
        <div key={k} className="flex items-center gap-3 py-2 text-sm">
          <img src={i.image || '/logo.webp'} alt="" className="size-12 rounded-lg bg-ivory object-cover" />
          <span className="flex-1">{i.name} <span className="text-muted">× {i.quantity}</span></span>
          <strong>{money(i.price * i.quantity)}</strong>
        </div>
      ))}
      <div className="mt-3 border-t border-line pt-3 text-sm">
        <div className="flex justify-between py-1"><span>Subtotal</span><span>{money(o.subtotal)}</span></div>
        {o.discount > 0 && <div className="flex justify-between py-1 text-leaf"><span>Discount {o.couponCode && `(${o.couponCode})`}</span><span>−{money(o.discount)}</span></div>}
        <div className="flex justify-between py-1"><span>Delivery ({zoneLabel[o.zone]})</span><span>{o.shipping ? money(o.shipping) : 'FREE'}</span></div>
        <div className="flex justify-between pt-2 text-lg font-semibold"><span>Total</span><span className="text-gold-dark">{money(o.total)}</span></div>
      </div>
      <div className="mt-4 grid gap-1 rounded-xl bg-ivory p-4 text-sm">
        <div><strong>Deliver to:</strong> {o.customerName}, {o.phone}</div>
        <div>{o.address}{o.city ? `, ${o.city}` : ''}</div>
        <div><strong>Payment:</strong> {paymentLabel[o.paymentMethod]}{o.transactionId ? ` (TrxID: ${o.transactionId})` : ''}</div>
      </div>
    </div>
  );
}
