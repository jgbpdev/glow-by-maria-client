'use client';

import { api } from '@/lib/api';
import type { Message } from '@/lib/types';
import { useStore } from '@/context/store';
import { useResource, PageTitle, Loading, ErrorNote } from '@/components/admin/ui';
import { Icon } from '@/components/ui/Icon';
import { cn, fmtDateTime } from '@/lib/format';

export default function AdminMessages() {
  const { toast } = useStore();
  const { data, error, reload } = useResource<Message[]>('/api/admin/messages');
  const act = async (fn: () => Promise<unknown>, msg?: string) => {
    try { await fn(); if (msg) toast(msg); reload(); } catch (e) { toast((e as Error).message, { type: 'error' }); }
  };

  return (
    <>
      <PageTitle title="Messages" subtitle="From the contact form" />
      <ErrorNote message={error} />
      {!data ? <Loading /> : !data.length ? <p className="card text-center text-muted">No messages yet.</p> : (
        <div className="grid gap-3">
          {data.map((m) => (
            <article key={m.id} className={cn('rounded-2xl border bg-white p-5', m.isRead ? 'border-line' : 'border-gold-light shadow-soft')}>
              <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <strong>{m.name}</strong> {!m.isRead && <span className="ml-1 rounded-full bg-gold px-2 py-0.5 text-[0.65rem] font-semibold text-white uppercase">New</span>}
                  <div className="text-sm text-muted">
                    {m.email && <a href={`mailto:${m.email}`} className="hover:text-gold-dark">{m.email}</a>}
                    {m.email && m.phone && ' · '}
                    {m.phone && <a href={`tel:${m.phone}`} className="hover:text-gold-dark">{m.phone}</a>}
                  </div>
                </div>
                <span className="text-xs text-muted">{fmtDateTime(m.createdAt)}</span>
              </div>
              {m.subject && <div className="font-medium">{m.subject}</div>}
              <p className="whitespace-pre-line text-[0.95rem]">{m.message}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => act(() => api(`/api/admin/messages/${m.id}`, { method: 'PATCH', body: { isRead: !m.isRead } }))} className="btn btn-ghost btn-sm">
                  Mark as {m.isRead ? 'unread' : 'read'}
                </button>
                <button onClick={() => confirm('Delete this message?') && act(() => api(`/api/admin/messages/${m.id}`, { method: 'DELETE' }), 'Message deleted')} className="btn btn-ghost btn-sm !text-danger">
                  <Icon name="trash" className="size-4" /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
