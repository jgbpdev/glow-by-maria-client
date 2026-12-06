'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useStore } from '@/context/store';
import { api } from '@/lib/api';
import type { User } from '@/lib/types';
import { Icon, type IconName } from '@/components/ui/Icon';
import { cn } from '@/lib/format';

const NAV: [string, string, IconName][] = [
  ['/admin', 'Dashboard', 'grid'],
  ['/admin/orders', 'Orders', 'box'],
  ['/admin/products', 'Products', 'bag'],
  ['/admin/coupons', 'Coupons', 'ticket'],
  ['/admin/customers', 'Customers', 'users'],
  ['/admin/reviews', 'Reviews', 'star'],
  ['/admin/messages', 'Messages', 'mail'],
  ['/admin/settings', 'Settings', 'settings'],
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, ready, logout } = useStore();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);

  if (!ready) return <div className="grid min-h-screen place-items-center text-muted">Loading…</div>;
  if (user?.role !== 'ADMIN') return <AdminLogin notAdmin={!!user} />;

  return (
    <div className="min-h-screen bg-[#f7f3ec] lg:grid lg:grid-cols-[250px_1fr]">
      <aside className={cn('fixed inset-y-0 left-0 z-[100] w-64 bg-leaf-dark text-[#e6dcc2] transition-transform lg:static lg:w-auto lg:translate-x-0', menu ? 'translate-x-0' : '-translate-x-full')}>
        <div className="p-5">
          <Link href="/admin" className="block rounded-xl bg-white p-2"><img src="/logo.webp" alt="Glow by Maria" className="mx-auto h-20" /></Link>
          <p className="mt-3 text-center text-xs tracking-widest text-gold-light uppercase">Admin panel</p>
        </div>
        <nav className="grid gap-0.5 px-3">
          {NAV.map(([href, label, icon]) => {
            const active = href === '/admin' ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} onClick={() => setMenu(false)}
                className={cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition', active ? 'bg-white/10 text-gold-light' : 'hover:bg-white/5 hover:text-white')}>
                <Icon name={icon} className="size-[18px]" /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 grid gap-1 border-t border-white/10 px-3 pt-4 text-sm">
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-white/5"><Icon name="external" className="size-[18px]" /> View store</Link>
          <button onClick={logout} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-white/5 cursor-pointer"><Icon name="logout" className="size-[18px]" /> Logout</button>
        </div>
      </aside>
      {menu && <div className="fixed inset-0 z-[90] bg-black/40 lg:hidden" onClick={() => setMenu(false)} />}

      <div className="min-w-0">
        <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-line bg-white px-5">
          <button onClick={() => setMenu(true)} className="lg:hidden cursor-pointer" aria-label="Open menu"><Icon name="menu" /></button>
          <span className="hidden font-script text-2xl text-leaf lg:block">Glow by Maria</span>
          <span className="text-sm text-muted">Hi, <strong className="text-ink">{user.name}</strong></span>
        </header>
        <main className="p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

function AdminLogin({ notAdmin }: { notAdmin: boolean }) {
  const { setUser, logout } = useStore();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { user } = await api<{ user: User }>('/api/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(e.currentTarget)) });
      if (user.role !== 'ADMIN') setError('This account does not have admin access.');
      setUser(user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_80%_20%,#f7e3df,transparent_50%)] bg-cream p-4">
      <form onSubmit={submit} className="card w-full max-w-sm shadow-lift">
        <img src="/logo.webp" alt="Glow by Maria" className="mx-auto mb-2 h-28" />
        <h1 className="mb-1 text-center text-2xl">Admin login</h1>
        <p className="mb-6 text-center text-sm text-muted">Manage products, orders and your store.</p>
        {notAdmin && <p className="mb-4 rounded-lg bg-[#fff3d6] p-3 text-sm">You are logged in as a customer. <button type="button" onClick={logout} className="underline cursor-pointer">Log out</button> and sign in with the admin account.</p>}
        <div className="mb-4"><label htmlFor="a-email">Email</label><input id="a-email" name="email" type="email" required autoComplete="username" /></div>
        <div className="mb-4"><label htmlFor="a-pass">Password</label><input id="a-pass" name="password" type="password" required autoComplete="current-password" /></div>
        {error && <p className="mb-3 text-sm text-danger">{error}</p>}
        <button disabled={busy} className="btn btn-gold w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link href="/" className="mt-4 block text-center text-sm text-muted hover:text-gold-dark">← Back to store</Link>
      </form>
    </div>
  );
}
