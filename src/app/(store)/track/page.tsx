import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHero } from '@/components/ui/PageHero';
import { TrackForm } from './TrackForm';

export const metadata: Metadata = { title: 'Track Your Order' };

export default function TrackPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return (
    <>
      <PageHero title="Track Your Order" crumbs={[{ label: 'Track Order' }]} />
      <div className="container-x mx-auto max-w-2xl py-12">
        <Suspense fallback={<div className="skeleton h-60" />}>
          <TrackLoader searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function TrackLoader({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { order = '', phone = '' } = await searchParams;
  return <TrackForm initialOrder={order} initialPhone={phone} />;
}
