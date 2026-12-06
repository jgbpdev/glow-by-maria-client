'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useResource, PageTitle, Loading, ErrorNote, Table, td } from '@/components/admin/ui';
import { StatusPill } from '@/components/OrderView';
import { Icon, type IconName } from '@/components/ui/Icon';
import { fmtDateTime, money } from '@/lib/format';
import type { OrderStatus } from '@/lib/types';

type Stats = {
  orders: number; revenue: number; pending: number; products: number; customers: number; unread: number; subscribers: number;
  lowStock: { id: number; name: string; stock: number }[];
  recent: { id: number; orderNumber: string; customerName: string; total: number; status: OrderStatus; createdAt: string }[];
  daily: { day: string; orders: number; revenue: number }[];
};

export default function Dashboard() {
  const { data, error } = useResource<Stats>('/api/admin/stats');
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading />;

  const cards: [string, string | number, IconName, string?][] = [
    ['Total revenue', money(data.revenue), 'cash'],
    ['Orders', data.orders, 'box', '/admin/orders'],
    ['Pending orders', data.pending, 'clock', '/admin/orders?status=PENDING'],
    ['Products', data.products, 'bag', '/admin/products'],
    ['Customers', data.customers, 'users', '/admin/customers'],
    ['Unread messages', data.unread, 'mail', '/admin/messages'],
  ];

  return (
    <>
      <PageTitle title="Dashboard" subtitle="Your store at a glance" />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value, icon, href]) => {
          const inner = (
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 transition hover:border-gold-light">
              <span className="grid size-12 place-items-center rounded-full bg-blush text-leaf"><Icon name={icon} /></span>
              <div><div className="text-sm text-muted">{label}</div><div className="font-serif text-3xl font-semibold leading-tight">{value}</div></div>
            </div>
          );
          return href ? <Link key={label} href={href}>{inner}</Link> : <div key={label}>{inner}</div>;
        })}
      </div>

      <RevenueChart daily={data.daily} />

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-2xl">Recent orders</h2><Link href="/admin/orders" className="link-gold text-sm">All orders →</Link></div>
          <Table head={['Order', 'Customer', 'Total', 'Status', 'Date']} empty={!data.recent.length}>
            {data.recent.map((o) => (
              <tr key={o.id} className="hover:bg-ivory/60">
                <td className={td}><Link href={`/admin/orders?open=${o.id}`} className="font-medium text-gold-dark">#{o.orderNumber}</Link></td>
                <td className={td}>{o.customerName}</td>
                <td className={td}>{money(o.total)}</td>
                <td className={td}><StatusPill status={o.status} /></td>
                <td className={`${td} text-muted`}>{fmtDateTime(o.createdAt)}</td>
              </tr>
            ))}
          </Table>
        </div>
        <div>
          <h2 className="mb-3 text-2xl">Low stock</h2>
          <div className="rounded-2xl border border-line bg-white p-2">
            {data.lowStock.length ? data.lowStock.map((p) => (
              <Link key={p.id} href="/admin/products" className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm hover:bg-ivory">
                <span>{p.name}</span>
                <span className={p.stock === 0 ? 'font-semibold text-danger' : 'font-semibold text-[#c07a1a]'}>{p.stock === 0 ? 'Out of stock' : `${p.stock} left`}</span>
              </Link>
            )) : <p className="p-4 text-sm text-muted">✓ All products are well stocked.</p>}
          </div>
          <p className="mt-4 text-sm text-muted">{data.subscribers} newsletter subscriber{data.subscribers === 1 ? '' : 's'}</p>
        </div>
      </div>
    </>
  );
}

/** Single-series bar chart: daily revenue, last 14 days. Hover tooltip + table view. */
function RevenueChart({ daily }: { daily: Stats['daily'] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const max = Math.max(...daily.map((d) => d.revenue), 1);
  // nice rounded axis max
  const step = Math.pow(10, Math.floor(Math.log10(max)));
  const axisMax = Math.ceil(max / step) * step;
  const ticks = [0, axisMax / 2, axisMax];
  const total = daily.reduce((s, d) => s + d.revenue, 0);
  const dayLabel = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  const W = 700, H = 220, padL = 56, padB = 28, padT = 12;
  const plotW = W - padL - 8, plotH = H - padB - padT;
  const slot = plotW / daily.length;
  const barW = Math.min(28, slot - 2); // ≥2px gap between bars
  const y = (v: number) => padT + plotH - (v / axisMax) * plotH;

  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-2xl">Revenue – last 14 days</h2>
          <p className="text-sm text-muted">{money(total)} from {daily.reduce((s, d) => s + d.orders, 0)} orders (excluding cancelled)</p>
        </div>
        <button onClick={() => setAsTable((v) => !v)} className="btn btn-ghost btn-sm">{asTable ? 'Show chart' : 'View as table'}</button>
      </div>

      {asTable ? (
        <Table head={['Day', 'Orders', 'Revenue']}>
          {daily.map((d) => (
            <tr key={d.day}><td className={td}>{dayLabel(d.day)}</td><td className={td}>{d.orders}</td><td className={td}>{money(d.revenue)}</td></tr>
          ))}
        </Table>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Daily revenue bar chart for the last 14 days" onMouseLeave={() => setHover(null)}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={padL} x2={W - 8} y1={y(t)} y2={y(t)} stroke="#ece2d3" strokeWidth={1} />
                <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#7a6f63">{t >= 1000 ? `${t / 1000}k` : t}৳</text>
              </g>
            ))}
            {daily.map((d, i) => {
              const x = padL + i * slot + (slot - barW) / 2;
              const h = Math.max((d.revenue / axisMax) * plotH, d.revenue > 0 ? 2 : 0);
              const r = Math.min(4, h / 2, barW / 2);
              return (
                <g key={d.day} onMouseEnter={() => setHover(i)}>
                  {/* hit target larger than the mark */}
                  <rect x={padL + i * slot} y={padT} width={slot} height={plotH} fill="transparent" />
                  {h > 0 && (
                    <path
                      d={`M${x},${padT + plotH} V${padT + plotH - h + r} Q${x},${padT + plotH - h} ${x + r},${padT + plotH - h} H${x + barW - r} Q${x + barW},${padT + plotH - h} ${x + barW},${padT + plotH - h + r} V${padT + plotH} Z`}
                      fill="#3a8a45" opacity={hover === null || hover === i ? 1 : 0.45}
                    />
                  )}
                  {(i % 2 === 0 || i === daily.length - 1) && (
                    <text x={padL + i * slot + slot / 2} y={H - 8} textAnchor="middle" fontSize="11" fill="#7a6f63">{dayLabel(d.day)}</text>
                  )}
                </g>
              );
            })}
            <line x1={padL} x2={W - 8} y1={padT + plotH} y2={padT + plotH} stroke="#cfc3b0" strokeWidth={1} />
          </svg>
          {hover !== null && (
            <div className="pointer-events-none absolute top-2 rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-soft"
              style={{ left: `clamp(0px, calc(${((padL + hover * slot + slot / 2) / W) * 100}% - 60px), calc(100% - 130px))` }}>
              <div className="font-semibold">{dayLabel(daily[hover].day)}</div>
              <div>{money(daily[hover].revenue)}</div>
              <div className="text-muted">{daily[hover].orders} order{daily[hover].orders === 1 ? '' : 's'}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
