import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/ui/PageHero';
import { SectionHead } from '@/components/ui/SectionHead';
import { Icon, type IconName } from '@/components/ui/Icon';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'The story behind Glow by Maria – gentle, botanical skin care made for Bangladeshi skin and climate.',
};

const values: [IconName, string, string][] = [
  ['leaf', 'Botanical & Gentle', 'Rose, aloe, rice water, turmeric and saffron – time-honoured ingredients paired with proven actives.'],
  ['shield', '100% Authentic', 'Every product is original Glow by Maria, sealed and stored with care before it reaches you.'],
  ['sun', 'Made for Our Climate', 'Lightweight, non-sticky textures that work beautifully in heat and humidity.'],
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="Our Story" crumbs={[{ label: 'About' }]} />
      <section className="py-20">
        <div className="container-x grid items-center gap-14 md:grid-cols-2">
          <div className="rounded-3xl bg-white p-8 shadow-lift"><img src="/logo.webp" alt="Glow by Maria" /></div>
          <div>
            <span className="eyebrow">Hello, I&apos;m Maria</span>
            <h2 className="mb-4 text-[clamp(1.9rem,3.4vw,2.8rem)]">Skin care that celebrates <span className="font-script font-normal text-leaf">your natural glow</span></h2>
            <p className="mb-4 text-muted">Glow by Maria was born from a simple belief: every woman deserves skin care that is gentle, honest and genuinely effective. Inspired by the beauty rituals passed down through generations – rose water, turmeric, rice water – we blend nature&apos;s finest ingredients with modern skin science.</p>
            <p className="mb-6 text-muted">Each formula is created with Bangladeshi skin and weather in mind: lightweight, non-greasy and kind to sensitive skin. No harsh promises – just healthy, radiant skin you&apos;ll love.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-gold">Shop the collection</Link>
              <a href="https://www.instagram.com/glowbymaria_929" target="_blank" rel="noopener" className="btn btn-outline"><Icon name="instagram" className="size-4" /> Follow us</a>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-ivory py-20">
        <div className="container-x">
          <SectionHead script="What we stand for" title="Our Promise" />
          <div className="grid gap-6 md:grid-cols-3">
            {values.map(([icon, title, text]) => (
              <div key={title} className="rounded-2xl border border-line bg-white px-6 py-8 text-center">
                <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-blush text-leaf"><Icon name={icon} className="size-7" /></div>
                <h3 className="mb-2 text-2xl">{title}</h3>
                <p className="text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
