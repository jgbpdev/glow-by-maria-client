'use client';

import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import type { Category, Product } from '@/lib/types';
import { useStore } from '@/context/store';
import { useResource, PageTitle, Loading, ErrorNote, Table, td, Modal } from '@/components/admin/ui';
import { Icon } from '@/components/ui/Icon';
import { cn, money } from '@/lib/format';

type Form = {
  name: string; categoryId: string; price: string; salePrice: string; stock: string; size: string; skinType: string;
  shortDescription: string; description: string; ingredients: string; howToUse: string; image: string;
  featured: boolean; bestseller: boolean; active: boolean;
};

const empty: Form = {
  name: '', categoryId: '', price: '', salePrice: '', stock: '0', size: '', skinType: '', shortDescription: '',
  description: '', ingredients: '', howToUse: '', image: '', featured: false, bestseller: false, active: true,
};

const toForm = (p: Product): Form => ({
  name: p.name, categoryId: p.categoryId ? String(p.categoryId) : '', price: String(p.price), salePrice: p.salePrice != null ? String(p.salePrice) : '',
  stock: String(p.stock), size: p.size ?? '', skinType: p.skinType ?? '', shortDescription: p.shortDescription ?? '', description: p.description ?? '',
  ingredients: p.ingredients ?? '', howToUse: p.howToUse ?? '', image: p.image ?? '', featured: p.featured, bestseller: p.bestseller, active: p.active,
});

export default function AdminProducts() {
  const { toast } = useStore();
  const products = useResource<Product[]>('/api/admin/products');
  const categories = useResource<Category[]>('/api/categories');
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [catsOpen, setCatsOpen] = useState(false);
  const [filter, setFilter] = useState('');

  const remove = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone. (Tip: untick "Visible in store" to hide it instead.)`)) return;
    try {
      await api(`/api/admin/products/${p.id}`, { method: 'DELETE' });
      toast('Product deleted');
      products.reload();
    } catch (e) { toast((e as Error).message, { type: 'error' }); }
  };

  const list = (products.data ?? []).filter((p) => p.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <>
      <PageTitle title="Products" subtitle={`${products.data?.length ?? 0} products`}>
        <div className="flex gap-2">
          <button onClick={() => setCatsOpen(true)} className="btn btn-ghost btn-sm">Categories</button>
          <button onClick={() => setEditing('new')} className="btn btn-gold btn-sm"><Icon name="plus" className="size-4" /> Add product</button>
        </div>
      </PageTitle>
      <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter products…" className="mb-4 !max-w-sm" />
      <ErrorNote message={products.error} />
      {!products.data ? <Loading /> : (
        <Table head={['Product', 'Category', 'Price', 'Stock', 'Flags', '']} empty={!list.length}>
          {list.map((p) => (
            <tr key={p.id} className={cn('hover:bg-ivory/60', !p.active && 'opacity-55')}>
              <td className={td}>
                <div className="flex items-center gap-3">
                  <img src={p.image || '/logo.webp'} alt="" className="size-12 rounded-lg bg-ivory object-cover" />
                  <div><div className="font-medium">{p.name}</div><div className="text-xs text-muted">{p.size}</div></div>
                </div>
              </td>
              <td className={td}>{p.category?.name ?? '—'}</td>
              <td className={td}>
                {p.salePrice != null ? <><strong className="text-gold-dark">{money(p.salePrice)}</strong> <s className="text-xs text-muted">{money(p.price)}</s></> : money(p.price)}
              </td>
              <td className={td}><span className={p.stock === 0 ? 'font-semibold text-danger' : p.stock <= 5 ? 'font-semibold text-[#c07a1a]' : ''}>{p.stock}</span></td>
              <td className={`${td} text-xs`}>
                {!p.active && <span className="mr-1 rounded bg-[#f1ede7] px-1.5 py-0.5">Hidden</span>}
                {p.featured && <span className="mr-1 rounded bg-leaf-soft px-1.5 py-0.5 text-leaf-dark">Featured</span>}
                {p.bestseller && <span className="rounded bg-[#fff3d6] px-1.5 py-0.5 text-[#9a6a00]">Bestseller</span>}
              </td>
              <td className={`${td} whitespace-nowrap text-right`}>
                <button onClick={() => setEditing(p)} className="mr-1 inline-grid size-9 place-items-center rounded-full hover:bg-ivory cursor-pointer" aria-label={`Edit ${p.name}`}><Icon name="edit" className="size-4" /></button>
                <button onClick={() => remove(p)} className="inline-grid size-9 place-items-center rounded-full text-danger hover:bg-[#fbe4e1] cursor-pointer" aria-label={`Delete ${p.name}`}><Icon name="trash" className="size-4" /></button>
              </td>
            </tr>
          ))}
        </Table>
      )}

      {editing && (
        <ProductForm
          product={editing === 'new' ? null : editing}
          categories={categories.data ?? []}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); products.reload(); categories.reload(); }}
        />
      )}
      <CategoriesModal open={catsOpen} categories={categories.data ?? []} onClose={() => setCatsOpen(false)} onChanged={() => { categories.reload(); products.reload(); }} />
    </>
  );
}

const NEW_CATEGORY = '__new__';

function ProductForm({ product, categories, onClose, onSaved }: { product: Product | null; categories: Category[]; onClose: () => void; onSaved: () => void }) {
  const { toast } = useStore();
  const [f, setF] = useState<Form>(product ? toForm(product) : empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const set =(k: keyof Form) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  const flag = (k: 'featured' | 'bestseller' | 'active') => (e: { target: { checked: boolean } }) => setF((x) => ({ ...x, [k]: e.target.checked }));

  const upload = async (file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    setUploading(true);
    try {
      const { url } = await api<{ url: string }>('/api/admin/upload', { method: 'POST', body: fd });
      setF((x) => ({ ...x, image: url }));
    } catch (e) { toast((e as Error).message, { type: 'error' }); } finally { setUploading(false); }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      let categoryId: number | null = f.categoryId && f.categoryId !== NEW_CATEGORY ? Number(f.categoryId) : null;
      if (f.categoryId === NEW_CATEGORY) {
        // reuse an existing category with the same name, otherwise create it
        const name = newCategory.trim();
        const existing = categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
        categoryId = existing
          ? existing.id
          : (await api<Category>('/api/admin/categories', { method: 'POST', body: { name, sortOrder: categories.length } })).id;
        setF((x) => ({ ...x, categoryId: String(categoryId) }));
      }
      const body = { ...f, categoryId, salePrice: f.salePrice === '' ? null : f.salePrice };
      await api(product ? `/api/admin/products/${product.id}` : '/api/admin/products', { method: product ? 'PUT' : 'POST', body });
      toast(product ? 'Product updated' : 'Product created');
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open title={product ? 'Edit product' : 'Add product'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
          <div>
            <div className="mb-2 aspect-square overflow-hidden rounded-xl border border-line bg-ivory">
              {f.image ? <img src={f.image} alt="" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-xs text-muted">No image</div>}
            </div>
            <label className="btn btn-ghost btn-sm m-0 w-full">
              {uploading ? 'Uploading…' : 'Upload image'}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            </label>
          </div>
          <div className="grid gap-4">
            <div><label htmlFor="p-name">Name *</label><input id="p-name" required value={f.name} onChange={set('name')} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="p-cat">Category</label>
                <select id="p-cat" value={f.categoryId} onChange={set('categoryId')}>
                  <option value="">— None —</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  <option value={NEW_CATEGORY}>+ Add new category…</option>
                </select>
                {f.categoryId === NEW_CATEGORY && (
                  <input aria-label="New category name" className="mt-2" required autoFocus maxLength={80} placeholder="Type the new category name"
                    value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
                )}
              </div>
              <div><label htmlFor="p-size">Size</label><input id="p-size" placeholder="e.g. 30 ml" value={f.size} onChange={set('size')} /></div>
            </div>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label htmlFor="p-price">Price (৳) *</label><input id="p-price" type="number" min={0} step={1} required value={f.price} onChange={set('price')} /></div>
          <div><label htmlFor="p-sale">Sale price (৳)</label><input id="p-sale" type="number" min={0} step={1} value={f.salePrice} onChange={set('salePrice')} placeholder="optional" /></div>
          <div><label htmlFor="p-stock">Stock *</label><input id="p-stock" type="number" min={0} step={1} required value={f.stock} onChange={set('stock')} /></div>
        </div>
        <div><label htmlFor="p-skin">Skin type</label><input id="p-skin" placeholder="e.g. Oily skin, Acne-prone skin" value={f.skinType} onChange={set('skinType')} /></div>
        <div><label htmlFor="p-short">Short description</label><input id="p-short" maxLength={300} value={f.shortDescription} onChange={set('shortDescription')} /></div>
        <div><label htmlFor="p-desc">Full description</label><textarea id="p-desc" rows={4} value={f.description} onChange={set('description')} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="p-ingr">Ingredients</label><textarea id="p-ingr" rows={3} value={f.ingredients} onChange={set('ingredients')} /></div>
          <div><label htmlFor="p-how">How to use</label><textarea id="p-how" rows={3} value={f.howToUse} onChange={set('howToUse')} /></div>
        </div>
        <div className="flex flex-wrap gap-5">
          <label className="m-0 flex cursor-pointer items-center gap-2 font-normal"><input type="checkbox" className="accent-leaf" checked={f.active} onChange={flag('active')} /> Visible in store</label>
          <label className="m-0 flex cursor-pointer items-center gap-2 font-normal"><input type="checkbox" className="accent-leaf" checked={f.featured} onChange={flag('featured')} /> Featured</label>
          <label className="m-0 flex cursor-pointer items-center gap-2 font-normal"><input type="checkbox" className="accent-leaf" checked={f.bestseller} onChange={flag('bestseller')} /> Bestseller</label>
        </div>
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button disabled={busy || uploading} className="btn btn-gold">{busy ? 'Saving…' : 'Save product'}</button>
        </div>
      </form>
    </Modal>
  );
}

function CategoriesModal({ open, categories, onClose, onChanged }: { open: boolean; categories: Category[]; onClose: () => void; onChanged: () => void }) {
  const { toast } = useStore();
  const [name, setName] = useState('');

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    try { await fn(); toast(msg); onChanged(); } catch (e) { toast((e as Error).message, { type: 'error' }); }
  };

  return (
    <Modal open={open} title="Categories" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); run(() => api('/api/admin/categories', { method: 'POST', body: { name, sortOrder: categories.length } }), 'Category added').then(() => setName('')); }} className="mb-4 flex gap-2">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" />
        <button className="btn btn-gold btn-sm">Add</button>
      </form>
      <ul className="divide-y divide-line">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-2 py-2.5">
            <span>{c.name} <span className="text-xs text-muted">({c.productCount} products)</span></span>
            <span className="flex gap-1">
              <button className="grid size-8 place-items-center rounded-full hover:bg-ivory cursor-pointer" aria-label={`Rename ${c.name}`}
                onClick={() => { const n = prompt('Rename category', c.name); if (n?.trim()) run(() => api(`/api/admin/categories/${c.id}`, { method: 'PUT', body: { name: n, description: c.description ?? '', sortOrder: c.sortOrder ?? 0 } }), 'Category renamed'); }}>
                <Icon name="edit" className="size-4" />
              </button>
              <button className="grid size-8 place-items-center rounded-full text-danger hover:bg-[#fbe4e1] cursor-pointer" aria-label={`Delete ${c.name}`}
                onClick={() => { if (confirm(`Delete category "${c.name}"? Products stay but lose this category.`)) run(() => api(`/api/admin/categories/${c.id}`, { method: 'DELETE' }), 'Category deleted'); }}>
                <Icon name="trash" className="size-4" />
              </button>
            </span>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
