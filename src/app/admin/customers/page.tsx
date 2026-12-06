'use client';

import { useResource, PageTitle, Loading, ErrorNote, Table, td } from '@/components/admin/ui';
import { fmtDate } from '@/lib/format';

type Customer = { id: number; name: string; email: string; phone: string | null; createdAt: string; _count: { orders: number } };
type Subscriber = { id: number; email: string; createdAt: string };

export default function AdminCustomers() {
  const customers = useResource<Customer[]>('/api/admin/customers');
  const subs = useResource<Subscriber[]>('/api/admin/subscribers');

  const exportCsv = () => {
    const rows = [['email', 'subscribed'], ...(subs.data ?? []).map((s) => [s.email, s.createdAt.slice(0, 10)])];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'glow-subscribers.csv' });
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <PageTitle title="Customers" subtitle="Registered accounts and newsletter subscribers" />
      <ErrorNote message={customers.error} />
      {!customers.data ? <Loading /> : (
        <Table head={['Name', 'Email', 'Phone', 'Orders', 'Joined']} empty={!customers.data.length}>
          {customers.data.map((c) => (
            <tr key={c.id}>
              <td className={`${td} font-medium`}>{c.name}</td>
              <td className={td}>{c.email}</td>
              <td className={td}>{c.phone ?? '—'}</td>
              <td className={td}>{c._count.orders}</td>
              <td className={`${td} text-muted`}>{fmtDate(c.createdAt)}</td>
            </tr>
          ))}
        </Table>
      )}

      <div className="mt-10 mb-4 flex items-end justify-between">
        <h2 className="text-2xl">Newsletter subscribers <span className="text-base text-muted">({subs.data?.length ?? 0})</span></h2>
        <button onClick={exportCsv} disabled={!subs.data?.length} className="btn btn-ghost btn-sm">Export CSV</button>
      </div>
      {!subs.data ? <Loading /> : (
        <Table head={['Email', 'Subscribed']} empty={!subs.data.length}>
          {subs.data.map((s) => (
            <tr key={s.id}><td className={td}>{s.email}</td><td className={`${td} text-muted`}>{fmtDate(s.createdAt)}</td></tr>
          ))}
        </Table>
      )}
    </>
  );
}
