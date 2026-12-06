'use client';

import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import { useStore } from '@/context/store';
import { Icon, type IconName } from '@/components/ui/Icon';
import { waLink } from '@/lib/format';

export function ContactInfo() {
  const { settings: s } = useStore();
  const items: [IconName, string, string | undefined, string?][] = [
    ['phone', 'Hotline', s?.phone, s?.phone ? `tel:${s.phone.replace(/[^\d+]/g, '')}` : undefined],
    ['mail', 'Email', s?.email, s?.email ? `mailto:${s.email}` : undefined],
    ['pin', 'Address', s?.address],
    ['clock', 'Open', 'Saturday – Thursday, 10 AM – 8 PM'],
  ];
  return (
    <div>
      <span className="font-script text-3xl text-leaf">Let&apos;s talk</span>
      <h2 className="mb-3 text-4xl">We&apos;d love to hear from you</h2>
      <p className="mb-8 text-muted">Questions about a product, your skin type or an order? Send us a message or reach us directly.</p>
      {items.filter(([, , v]) => v).map(([icon, label, value, href]) => (
        <div key={label} className="mb-5 flex gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-blush text-leaf"><Icon name={icon} /></span>
          <div><strong className="block">{label}</strong>{href ? <a href={href} className="text-muted hover:text-gold-dark">{value}</a> : <span className="text-muted">{value}</span>}</div>
        </div>
      ))}
      <div className="mt-6 flex flex-wrap gap-3">
        {s?.instagram && <a href={s.instagram} target="_blank" rel="noopener" className="btn btn-outline btn-sm"><Icon name="instagram" className="size-4" /> Instagram</a>}
        {s?.whatsapp && <a href={waLink(s.whatsapp)} target="_blank" rel="noopener" className="btn btn-green btn-sm"><Icon name="whatsapp" className="size-4" /> WhatsApp</a>}
      </div>
    </div>
  );
}

export function ContactForm() {
  const { toast } = useStore();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    setError('');
    setBusy(true);
    try {
      await api('/api/contact', { method: 'POST', body: Object.fromEntries(new FormData(f)) });
      f.reset();
      setSent(true);
      toast('Message sent – we will get back to you soon!');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card">
      <h3 className="mb-5 text-2xl">Send a message</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="m-name">Name *</label><input id="m-name" name="name" required maxLength={100} /></div>
        <div><label htmlFor="m-phone">Phone</label><input id="m-phone" name="phone" type="tel" maxLength={20} /></div>
      </div>
      <div className="mt-4"><label htmlFor="m-email">Email</label><input id="m-email" name="email" type="email" maxLength={120} /></div>
      <div className="mt-4"><label htmlFor="m-subject">Subject</label><input id="m-subject" name="subject" maxLength={150} /></div>
      <div className="mt-4"><label htmlFor="m-message">Message *</label><textarea id="m-message" name="message" required maxLength={3000} rows={5} /></div>
      {error && <p className="mt-3 text-sm text-danger" role="alert">{error}</p>}
      {sent && <p className="mt-3 text-sm text-leaf">Thank you! Your message has been received.</p>}
      <button disabled={busy} className="btn btn-gold mt-5">{busy ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}
