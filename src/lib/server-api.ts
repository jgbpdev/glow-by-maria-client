import 'server-only';
import type { Category, Product, ProductDetail, Settings } from './types';

// Server Components talk to the backend directly (no proxy hop).
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

/**
 * Uncached fetch: the catalog is always fresh (admin edits show instantly).
 * With Cache Components these reads happen at request time, so callers
 * render inside <Suspense>.
 */
async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_URL}${path}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null; // backend offline → caller shows a friendly fallback
  }
}

export const getProducts = async (query = '') => (await get<Product[]>(`/api/products${query ? `?${query}` : ''}`)) ?? [];
export const getProduct = (slug: string) => get<ProductDetail>(`/api/products/${encodeURIComponent(slug)}`);
export const getCategories = async () => (await get<Category[]>('/api/categories')) ?? [];
export const getSettings = () => get<Settings>('/api/settings');
