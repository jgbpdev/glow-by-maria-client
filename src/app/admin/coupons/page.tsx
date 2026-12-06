'use client';

import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import type { Coupon } from '@/lib/types';
import { useStore } from '@/context/store';
import { useResource, PageTitle, Loading, ErrorNote, Table, td } from '@/components/admin/ui';
import { Icon } from '@/components/ui/Icon';
import { fmtDate, money } from '@/lib/format';

export default function AdminCoupons() {
  const { toast } = useStore();
  const { data, error, reload } = useResource<Coupon[]>('/api/admin/coupons');
  const [form, setForm] = useState({ code: '', type: 'PERCENT', value: '', minOrder: '0', expiresAt: '' });
  const [formError, setFormError] = useState('');
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    try {
      await api('/api/admin/coupons', { method: 'POST', body: form });
      setForm({ code: '', type: 'PERCENT', value: '', minOrder: '0', expiresAt: '' });
      toast('Coupon created');
      reload();
    } catch (err) { setFormError((err as Error).message); }
  };
  const act = async (fn: () => Promise<unknown>, msg: string) => {
    try { await fn(); toast(msg); reload(); } catch (e) { toast((e as Error).message, { type: 'error' }); }
  };

  return (
    <>
      <PageTitle title="Coupons" subtitle="Discount codes customers can use at checkout" />
      <form onSubmit={create} className="card mb-6 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_auto]">
        <div><label htmlFor="cp-code">Code</label><input id="cp-code" required value={form.code} onChange={set('code')} placeholder="EID20" /></div>
        <div><label htmlFor="cp-type">Type</label><select id="cp-type" value={form.type} onChange={set('type')}><option value="PERCENT">Percent %</option><option value="FIXED">Fixed ৳</option></select></div>
        <div><label htmlFor="cp-val">Value</label><input id="cp-val" type="number" min={1} required value={form.value} onChange={set('value')} /></div>
        <div><label htmlFor="cp-min">Min order (৳)</label><input id="cp-min" type="number" min={0} value={form.minOrder} onChange={set('minOrder')} /></div>
        <div><label htmlFor="cp-exp">Expires</label><input id="cp-exp" type="date" value={form.expiresAt} onChange={set('expiresAt')} /></div>
        <button className="btn btn-gold"><Icon name="plus" className="size-4" /> Create</button>
        {formError && <p className="text-sm text-danger sm:col-span-full">{formError}</p>}
      </form>
      <ErrorNote message={error} />
      {!data ? <Loading /> : (
        <Table head={['Code', 'Discount', 'Min order', 'Expires', 'Status', '']} empty={!data.length}>
          {data.map((c) => (
            <tr key={c.id}>
              <td className={`${td} font-semibold tracking-wider`}>{c.code}</td>
              <td className={td}>{c.type === 'PERCENT' ? `${c.value}%` : money(c.value)}</td>
              <td className={td}>{c.minOrder ? money(c.minOrder) : '—'}</td>
              <td className={td}>{c.expiresAt ? fmtDate(c.expiresAt) : 'Never'}</td>
              <td className={td}>
                <label className="m-0 flex cursor-pointer items-center gap-2 font-normal">
                  <input type="checkbox" className="accent-leaf" checked={c.active} onChange={(e) => act(() => api(`/api/admin/coupons/${c.id}`, { method: 'PATCH', body: { active: e.target.checked } }), e.target.checked ? 'Coupon activated' : 'Coupon paused')} />
                  {c.active ? 'Active' : 'Paused'}
                </label>
              </td>
              <td className={`${td} text-right`}>
                <button onClick={() => confirm(`Delete coupon ${c.code}?`) && act(() => api(`/api/admin/coupons/${c.id}`, { method: 'DELETE' }), 'Coupon deleted')}
                  className="inline-grid size-9 place-items-center rounded-full text-danger hover:bg-[#fbe4e1] cursor-pointer" aria-label={`Delete ${c.code}`}><Icon name="trash" className="size-4" /></button>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
