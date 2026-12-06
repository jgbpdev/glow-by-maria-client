'use client';

import Link from 'next/link';
import { api } from '@/lib/api';
import { useStore } from '@/context/store';
import { useResource, PageTitle, Loading, ErrorNote, Table, td } from '@/components/admin/ui';
import { Stars } from '@/components/product/Stars';
import { Icon } from '@/components/ui/Icon';
import { fmtDate } from '@/lib/format';

type AdminReview = { id: number; name: string; rating: number; comment: string | null; approved: boolean; createdAt: string; product: { name: string; slug: string } };

export default function AdminReviews() {
  const { toast } = useStore();
  const { data, error, reload } = useResource<AdminReview[]>('/api/admin/reviews');
  const act = async (fn: () => Promise<unknown>, msg: string) => {
    try { await fn(); toast(msg); reload(); } catch (e) { toast((e as Error).message, { type: 'error' }); }
  };

  return (
    <>
      <PageTitle title="Reviews" subtitle="Hide a review to remove it from the product page without deleting it" />
      <ErrorNote message={error} />
      {!data ? <Loading /> : (
        <Table head={['Product', 'Customer', 'Rating', 'Review', 'Date', 'Visible', '']} empty={!data.length}>
          {data.map((r) => (
            <tr key={r.id} className={r.approved ? '' : 'opacity-55'}>
              <td className={td}><Link href={`/product/${r.product.slug}`} target="_blank" className="text-gold-dark">{r.product.name}</Link></td>
              <td className={td}>{r.name}</td>
              <td className={td}><Stars rating={r.rating} /></td>
              <td className={`${td} max-w-xs`}>{r.comment || <span className="text-muted">—</span>}</td>
              <td className={`${td} text-muted`}>{fmtDate(r.createdAt)}</td>
              <td className={td}>
                <input type="checkbox" className="accent-leaf" aria-label="Visible" checked={r.approved}
                  onChange={(e) => act(() => api(`/api/admin/reviews/${r.id}`, { method: 'PATCH', body: { approved: e.target.checked } }), e.target.checked ? 'Review shown' : 'Review hidden')} />
              </td>
              <td className={`${td} text-right`}>
                <button onClick={() => confirm('Delete this review?') && act(() => api(`/api/admin/reviews/${r.id}`, { method: 'DELETE' }), 'Review deleted')}
                  className="inline-grid size-9 place-items-center rounded-full text-danger hover:bg-[#fbe4e1] cursor-pointer" aria-label="Delete review"><Icon name="trash" className="size-4" /></button>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
