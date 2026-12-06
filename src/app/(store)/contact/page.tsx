import type { Metadata } from 'next';
import { PageHero } from '@/components/ui/PageHero';
import { SectionHead } from '@/components/ui/SectionHead';
import { ContactForm, ContactInfo } from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with Glow by Maria – questions about products, orders or delivery. FAQs included.',
};

const faqs = [
  ['How long does delivery take?', 'Inside Dhaka 1–2 working days, outside Dhaka 2–4 working days. Our team calls you to confirm every order before dispatch.'],
  ['Do you offer Cash on Delivery?', 'Yes! Cash on Delivery is available all over Bangladesh. You can also pay in advance with bKash.'],
  ['Are your products suitable for sensitive skin?', 'Our formulas are gentle and free from harsh fragrances. We still recommend a patch test before first use. Check each product\'s "Skin type" for guidance.'],
  ['Can I return a product?', 'If you receive a damaged or wrong product, contact us within 7 days with photos and we will replace it or refund you. Opened products cannot be returned for hygiene reasons.'],
  ['How do I track my order?', 'Use the "Track Your Order" page with your order number and phone number, or log in to your account to see all your orders.'],
  ['How do I use a coupon code?', 'Enter your coupon in the "Coupon code" box at checkout and press Apply. The discount is shown before you place the order.'],
];

export default function ContactPage() {
  return (
    <>
      <PageHero title="Contact Us" crumbs={[{ label: 'Contact' }]} />
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1fr_1.4fr]">
        <ContactInfo />
        <ContactForm />
      </div>
      <section className="bg-ivory py-20" id="faq">
        <div className="container-x max-w-3xl">
          <SectionHead script="Need help?" title="Frequently Asked Questions" />
          {faqs.map(([q, a]) => (
            <details key={q} className="group mb-3 rounded-xl border border-line bg-white px-5 py-4">
              <summary className="flex cursor-pointer list-none justify-between gap-4 font-medium after:text-xl after:leading-none after:text-gold after:content-['+'] group-open:after:content-['–']">{q}</summary>
              <p className="mt-3 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
