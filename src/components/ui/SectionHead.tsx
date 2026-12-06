import Link from 'next/link';
import type { ReactNode } from 'react';

/** Centered heading with script eyebrow + ornament divider */
export function SectionHead({ script, title, children }: { script: string; title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <span className="-mb-1 block font-script text-3xl text-leaf">{script}</span>
      <h2 className="text-[clamp(1.9rem,3.4vw,2.8rem)]">{title}</h2>
      <div className="divider">❦</div>
      {children && <p className="text-muted">{children}</p>}
    </div>
  );
}

/** Left-aligned rail heading with optional link / actions */
export function RailHead({ script, title, href, linkText = 'View all →', children }: { script: string; title: string; href?: string; linkText?: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
      <h2 className="text-[clamp(1.6rem,2.6vw,2.2rem)]"><span className="mr-1.5 font-script font-normal text-leaf">{script}</span>{title}</h2>
      {children}
      {href && <Link href={href} className="link-gold text-sm">{linkText}</Link>}
    </div>
  );
}
