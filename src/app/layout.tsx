import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Great_Vibes, Jost } from 'next/font/google';
import { StoreProvider } from '@/context/store';
import './globals.css';

const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], style: ['normal', 'italic'], variable: '--font-cormorant' });
const greatVibes = Great_Vibes({ subsets: ['latin'], weight: '400', variable: '--font-great-vibes' });
const jost = Jost({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-jost' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://ladyglamourbd.com'),
  title: { default: 'Glow by Maria – Skin Care Products | Reveal Your Natural Glow', template: '%s – Glow by Maria' },
  description: 'Glow by Maria – premium, nature-inspired skin care in Bangladesh. Serums, moisturizers, cleansers, sunscreen & masks. Cash on Delivery all over Bangladesh.',
  icons: { icon: '/logo.webp', apple: '/logo.webp' },
  openGraph: { title: 'Glow by Maria – Skin Care Products', images: ['/logo.webp'], type: 'website' },
};

export const viewport: Viewport = { themeColor: '#2f5d34' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${greatVibes.variable} ${jost.variable}`}>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
