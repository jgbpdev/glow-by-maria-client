import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Icon } from '@/components/ui/Icon';

export const metadata: Metadata = { title: 'Order placed', robots: { index: false } };

export default function OrderSuccessPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return (
    <div className="container-x mx-auto my-16 max-w-2xl text-center">
      <div className="mx-auto mb-6 grid size-24 place-items-center rounded-full bg-leaf-soft text-leaf"><Icon name="check" className="size-11" /></div>
      <span className="font-script text-3xl text-leaf">Thank you!</span>
      <h1 className="mb-3 text-[clamp(2rem,4vw,3rem)]">Your order has been placed</h1>
      <Suspense fallback={<div className="skeleton mx-auto h-14 w-64" />}>
        <OrderNumber searchParams={searchParams} />
      </Suspense>
      <p className="mb-8 text-muted">Our team will call you shortly to confirm your order. Please keep your phone nearby. You can track your order any time with your order number and phone.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-gold">Continue shopping</Link>
      </div>
    </div>
  );
}

async function OrderNumber({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { order, phone } = await searchParams;
  if (!order) return null;
  return (
    <>
      <div className="mx-auto mb-2 inline-block rounded-xl border border-dashed border-gold bg-ivory px-6 py-2 text-2xl font-semibold tracking-widest text-gold-dark">{order}</div>
      <div className="mb-6">
        <Link href={`/track?order=${encodeURIComponent(order)}${phone ? `&phone=${encodeURIComponent(phone)}` : ''}`} className="link-gold text-sm">Track this order →</Link>
      </div>
    </>
  );
}
