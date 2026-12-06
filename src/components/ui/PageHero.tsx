import Link from 'next/link';

export function PageHero({ title, crumbs = [] }: { title: string; crumbs?: { href?: string; label: string }[] }) {
  return (
    <div className="border-b border-line bg-ivory bg-[radial-gradient(circle_at_85%_20%,#f7e3df,transparent_55%)] py-12 text-center">
      <div className="container-x">
        <h1 className="mb-1 text-[clamp(2.2rem,4vw,3.2rem)]">{title}</h1>
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/" className="hover:text-gold-dark">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label}> / {c.href ? <Link href={c.href} className="hover:text-gold-dark">{c.label}</Link> : <span>{c.label}</span>}</span>
          ))}
        </nav>
      </div>
    </div>
  );
}
