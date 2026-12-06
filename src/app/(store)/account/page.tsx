'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { useStore } from '@/context/store';
import { api } from '@/lib/api';
import type { Order, User } from '@/lib/types';
import { PageHero } from '@/components/ui/PageHero';
import { OrderDetails } from '@/components/OrderView';

export default function AccountPage() {
  const { user, ready } = useStore();
  return (
    <>
      <PageHero title={user ? 'My Account' : 'Login / Register'} crumbs={[{ label: 'Account' }]} />
      <div className="container-x py-12">
        {!ready ? <div className="skeleton h-64" /> : user ? <Dashboard user={user} /> : <AuthForms />}
      </div>
    </>
  );
}

function AuthForms() {
  const { setUser, toast } = useStore();
  const router = useRouter();
  const [err, setErr] = useState({ login: '', register: '' });
  const [busy, setBusy] = useState(false);

  const handle = (kind: 'login' | 'register') => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr({ login: '', register: '' });
    setBusy(true);
    try {
      const body = Object.fromEntries(new FormData(e.currentTarget));
      const { user } = await api<{ user: User }>(`/api/auth/${kind}`, { method: 'POST', body });
      setUser(user);
      toast(kind === 'login' ? `Welcome back, ${user.name}!` : 'Account created – welcome to Glow by Maria! ✨');
      if (user.role === 'ADMIN') router.push('/admin');
    } catch (error) {
      setErr((x) => ({ ...x, [kind]: (error as Error).message }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
      <form onSubmit={handle('login')} className="card">
        <h2 className="mb-1 text-3xl">Login</h2>
        <p className="mb-5 text-sm text-muted">Welcome back! Sign in to see your orders.</p>
        <div className="mb-4"><label htmlFor="l-email">Email</label><input id="l-email" name="email" type="email" required autoComplete="email" /></div>
        <div className="mb-4"><label htmlFor="l-pass">Password</label><input id="l-pass" name="password" type="password" required autoComplete="current-password" /></div>
        {err.login && <p className="mb-3 text-sm text-danger">{err.login}</p>}
        <button disabled={busy} className="btn btn-gold w-full">Login</button>
      </form>
      <form onSubmit={handle('register')} className="card">
        <h2 className="mb-1 text-3xl">Create account</h2>
        <p className="mb-5 text-sm text-muted">Faster checkout and order history.</p>
        <div className="mb-4"><label htmlFor="r-name">Full name</label><input id="r-name" name="name" required autoComplete="name" /></div>
        <div className="mb-4"><label htmlFor="r-email">Email</label><input id="r-email" name="email" type="email" required autoComplete="email" /></div>
        <div className="mb-4"><label htmlFor="r-phone">Mobile (optional)</label><input id="r-phone" name="phone" type="tel" placeholder="01XXXXXXXXX" autoComplete="tel" /></div>
        <div className="mb-4"><label htmlFor="r-pass">Password</label><input id="r-pass" name="password" type="password" required minLength={6} autoComplete="new-password" /></div>
        {err.register && <p className="mb-3 text-sm text-danger">{err.register}</p>}
        <button disabled={busy} className="btn btn-green w-full">Create account</button>
      </form>
    </div>
  );
}

function Dashboard({ user }: { user: User }) {
  const { logout, toast } = useStore();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    api<Order[]>('/api/orders/mine').then(setOrders).catch(() => setOrders([]));
  }, []);

  const changePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    try {
      await api('/api/auth/password', { method: 'PUT', body: Object.fromEntries(new FormData(f)) });
      f.reset();
      toast('Password updated.');
    } catch (err) {
      toast((err as Error).message, { type: 'error' });
    }
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[300px_1fr]">
      <aside className="card">
        <div className="mx-auto mb-3 grid size-16 place-items-center rounded-full bg-blush font-serif text-3xl text-leaf">{user.name[0]}</div>
        <h3 className="text-center text-2xl">{user.name}</h3>
        <p className="text-center text-sm text-muted">{user.email}{user.phone ? ` · ${user.phone}` : ''}</p>
        {user.role === 'ADMIN' && <Link href="/admin" className="btn btn-gold mt-4 w-full">Open admin panel</Link>}
        <form onSubmit={changePassword} className="mt-6 border-t border-line pt-5">
          <h4 className="mb-3 font-sans text-sm font-semibold">Change password</h4>
          <input name="current" type="password" required placeholder="Current password" className="mb-2" autoComplete="current-password" />
          <input name="password" type="password" required minLength={8} placeholder="New password (8+ chars)" className="mb-3" autoComplete="new-password" />
          <button className="btn btn-ghost btn-sm w-full">Update password</button>
        </form>
        <button onClick={() => { logout(); toast('Logged out.'); }} className="btn btn-ghost btn-sm mt-3 w-full">Logout</button>
      </aside>
      <div>
        <h2 className="mb-5 text-3xl">My orders</h2>
        {orders === null ? <div className="skeleton h-48" /> : orders.length ? (
          <div className="grid gap-5">{orders.map((o) => <OrderDetails key={o.id} order={o} />)}</div>
        ) : (
          <div className="card text-center text-muted">
            <p className="mb-4">You haven&apos;t placed any orders yet.</p>
            <Link href="/shop" className="btn btn-gold">Start shopping</Link>
          </div>
        )}
      </div>
    </div>
  );
}
