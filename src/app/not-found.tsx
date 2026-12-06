import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="container-x py-24 text-center">
        <span className="font-script text-4xl text-leaf">Oops!</span>
        <h1 className="mb-3 text-[clamp(2.4rem,5vw,3.6rem)]">Page not found</h1>
        <p className="mb-8 text-muted">The page you&apos;re looking for doesn&apos;t exist or may have moved.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-gold">Go home</Link>
          <Link href="/shop" className="btn btn-outline">Shop products</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
