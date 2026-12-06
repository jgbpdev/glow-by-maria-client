'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import type { CartItem, Product, Settings, User } from '@/lib/types';

/** Minimal product shape kept in localStorage for wishlist / recently viewed */
export type MiniProduct = Pick<Product, 'id' | 'slug' | 'name' | 'image' | 'price' | 'salePrice' | 'stock' | 'ratingAvg' | 'reviewCount' | 'bestseller'> & {
  category: Product['category'];
};

type Toast = { id: number; msg: string; type?: 'error'; link?: { href: string; text: string } };

type Store = {
  ready: boolean;
  settings: Settings | null;
  user: User | null;
  setUser: (u: User | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (p: Product | MiniProduct, qty?: number) => void;
  setQty: (id: number, qty: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  wishlist: MiniProduct[];
  inWishlist: (id: number) => boolean;
  toggleWishlist: (p: Product | MiniProduct) => boolean;
  recent: MiniProduct[];
  addRecent: (p: Product) => void;
  toast: (msg: string, opts?: Omit<Toast, 'id' | 'msg'>) => void;
};

const StoreContext = createContext<Store | null>(null);

const read = <T,>(key: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
};

const mini = (p: Product | MiniProduct): MiniProduct => ({
  id: p.id, slug: p.slug, name: p.name, image: p.image, price: p.price, salePrice: p.salePrice, stock: p.stock,
  ratingAvg: p.ratingAvg, reviewCount: p.reviewCount, bestseller: p.bestseller, category: p.category,
});

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<MiniProduct[]>([]);
  const [recent, setRecent] = useState<MiniProduct[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  // hydrate from localStorage + load settings/user once
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from browser storage */
    setCart(read('gbm_cart', []));
    setWishlist(read('gbm_wish', []));
    setRecent(read('gbm_recent', []));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    api<Settings>('/api/settings').then(setSettings).catch(() => {});
    api<User | null>('/api/auth/me').then(setUser).catch(() => {});
    // keep tabs in sync
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'gbm_cart') setCart(read('gbm_cart', []));
      if (e.key === 'gbm_wish') setWishlist(read('gbm_wish', []));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => { if (ready) localStorage.setItem('gbm_cart', JSON.stringify(cart)); }, [cart, ready]);
  useEffect(() => { if (ready) localStorage.setItem('gbm_wish', JSON.stringify(wishlist)); }, [wishlist, ready]);
  useEffect(() => { if (ready) localStorage.setItem('gbm_recent', JSON.stringify(recent)); }, [recent, ready]);

  const toast = useCallback<Store['toast']>((msg, opts = {}) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, msg, ...opts }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const addToCart = useCallback<Store['addToCart']>((p, qty = 1) => {
    setCart((items) => {
      const max = p.stock > 0 ? p.stock : 0;
      const found = items.find((x) => x.id === p.id);
      if (found) return items.map((x) => (x.id === p.id ? { ...x, qty: Math.min(x.qty + qty, max), stock: max } : x));
      return [...items, { id: p.id, slug: p.slug, name: p.name, image: p.image, price: p.salePrice ?? p.price, stock: max, qty: Math.min(qty, max) }];
    });
  }, []);

  const setQty = useCallback((id: number, qty: number) => {
    setCart((items) => items.map((x) => (x.id === id ? { ...x, qty: Math.max(1, Math.min(qty, x.stock || 99)) } : x)));
  }, []);

  const toggleWishlist = useCallback((p: Product | MiniProduct) => {
    const on = !wishlist.some((x) => x.id === p.id);
    setWishlist((w) => (on ? [mini(p), ...w.filter((x) => x.id !== p.id)] : w.filter((x) => x.id !== p.id)));
    return on;
  }, [wishlist]);

  const refreshUser = useCallback(async () => {
    setUser(await api<User | null>('/api/auth/me').catch(() => null));
  }, []);

  const logout = useCallback(async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
  }, []);

  const value = useMemo<Store>(() => ({
    ready, settings, user, setUser, refreshUser, logout,
    cart,
    cartCount: cart.reduce((s, x) => s + x.qty, 0),
    cartSubtotal: cart.reduce((s, x) => s + x.qty * x.price, 0),
    addToCart, setQty,
    removeFromCart: (id) => setCart((items) => items.filter((x) => x.id !== id)),
    clearCart: () => setCart([]),
    wishlist,
    inWishlist: (id) => wishlist.some((x) => x.id === id),
    toggleWishlist,
    recent,
    addRecent: (p) => setRecent((r) => [mini(p), ...r.filter((x) => x.id !== p.id)].slice(0, 10)),
    toast,
  }), [ready, settings, user, refreshUser, logout, cart, addToCart, setQty, wishlist, toggleWishlist, recent, toast]);

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div className="fixed right-6 bottom-6 z-[200] grid gap-2.5" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`flex max-w-sm animate-toast items-center gap-3 rounded-xl px-5 py-3.5 text-sm text-white shadow-lift ${t.type === 'error' ? 'bg-danger' : 'bg-leaf-dark'}`}>
            <span>{t.msg}</span>
            {t.link && <Link href={t.link.href} className="ml-auto whitespace-nowrap text-gold-light underline">{t.link.text}</Link>}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
