'use client';

import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import { useStore } from '@/context/store';
import { cn } from '@/lib/format';

export function SubscribeForm({ compact = false }: { compact?: boolean }) {
  const { toast } = useStore();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/subscribe', { method: 'POST', body: { email } });
      setEmail('');
      toast('Thank you for subscribing! ✨');
    } catch (err) {
      toast((err as Error).message, { type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={cn('flex gap-2', compact ? 'mt-4' : 'mx-auto mt-6 max-w-md flex-col sm:flex-row')}>
      <input
        type="email" required value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email address"
        placeholder={compact ? 'Your email' : 'Enter your email address'}
        className={cn(compact ? '!py-2.5 text-ink' : '!rounded-full !pl-6')}
      />
      <button disabled={busy} className={cn('btn btn-gold', compact && 'btn-sm')}>Subscribe</button>
    </form>
  );
}
