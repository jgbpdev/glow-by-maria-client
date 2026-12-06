'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import type { Settings } from '@/lib/types';
import { useStore } from '@/context/store';
import { useResource, PageTitle, Loading, ErrorNote } from '@/components/admin/ui';

const FIELDS: { key: keyof Settings; label: string; hint?: string; type?: string }[][] = [
  [
    { key: 'storeName', label: 'Store name' },
    { key: 'tagline', label: 'Tagline' },
    { key: 'announcement', label: 'Announcement bar', hint: 'Shown at the top of every page. Leave empty to hide.' },
  ],
  [
    { key: 'phone', label: 'Hotline phone' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'address', label: 'Address' },
    { key: 'whatsapp', label: 'WhatsApp number', hint: 'e.g. 01712345678 – enables WhatsApp buttons' },
    { key: 'instagram', label: 'Instagram URL', type: 'url' },
    { key: 'facebook', label: 'Facebook URL', type: 'url' },
  ],
  [
    { key: 'shippingInside', label: 'Delivery inside Dhaka (৳)', type: 'number' },
    { key: 'shippingOutside', label: 'Delivery outside Dhaka (৳)', type: 'number' },
    { key: 'freeShippingMin', label: 'Free delivery from (৳)', type: 'number', hint: '0 = never free' },
    { key: 'bkashNumber', label: 'bKash number' },
  ],
];
const SECTIONS = ['Store', 'Contact & social', 'Delivery & payment'];

export default function AdminSettings() {
  const { toast } = useStore();
  const { data, error } = useResource<Settings>('/api/admin/settings');
  const [form, setForm] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- copy loaded settings into the editable form */
    if (data) setForm(data);
  }, [data]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      setForm(await api<Settings>('/api/admin/settings', { method: 'PUT', body: form }));
      toast('Settings saved – the storefront updates on next page load');
    } catch (err) { toast((err as Error).message, { type: 'error' }); } finally { setBusy(false); }
  };

  const changePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    try {
      await api('/api/auth/password', { method: 'PUT', body: Object.fromEntries(new FormData(f)) });
      f.reset();
      toast('Admin password updated');
    } catch (err) { toast((err as Error).message, { type: 'error' }); }
  };

  return (
    <>
      <PageTitle title="Settings" subtitle="Store details, delivery charges and payment numbers" />
      <ErrorNote message={error} />
      {!form ? <Loading /> : (
        <form onSubmit={save} className="grid gap-6">
          {FIELDS.map((group, gi) => (
            <section key={gi} className="card">
              <h2 className="mb-4 text-2xl">{SECTIONS[gi]}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {group.map((fld) => (
                  <div key={fld.key} className={fld.key === 'announcement' ? 'md:col-span-2' : ''}>
                    <label htmlFor={`s-${fld.key}`}>{fld.label}</label>
                    <input id={`s-${fld.key}`} type={fld.type ?? 'text'} min={fld.type === 'number' ? 0 : undefined}
                      value={form[fld.key]} onChange={(e) => setForm((f) => (f ? { ...f, [fld.key]: e.target.value } : f))} />
                    {fld.hint && <p className="mt-1 text-xs text-muted">{fld.hint}</p>}
                  </div>
                ))}
              </div>
            </section>
          ))}
          <div><button disabled={busy} className="btn btn-gold">{busy ? 'Saving…' : 'Save settings'}</button></div>
        </form>
      )}

      <form onSubmit={changePassword} className="card mt-8 max-w-lg">
        <h2 className="mb-4 text-2xl">Change admin password</h2>
        <div className="mb-3"><label htmlFor="pw-cur">Current password</label><input id="pw-cur" name="current" type="password" required autoComplete="current-password" /></div>
        <div className="mb-4"><label htmlFor="pw-new">New password (8+ characters)</label><input id="pw-new" name="password" type="password" required minLength={8} autoComplete="new-password" /></div>
        <button className="btn btn-green">Update password</button>
      </form>
    </>
  );
}
