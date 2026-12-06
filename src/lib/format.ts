import type { DeliveryZone, OrderStatus, PaymentMethod, PaymentStatus, Product } from './types';

/** 1250 → "1,250.00৳" (same style as the reference store) */
export const money = (n: number | string | null | undefined) =>
  `${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}৳`;

export const effectivePrice = (p: Pick<Product, 'price' | 'salePrice'>) => p.salePrice ?? p.price;

export const discountPercent = (p: Pick<Product, 'price' | 'salePrice'>) =>
  p.salePrice != null && p.price > 0 ? Math.round((1 - p.salePrice / p.price) * 100) : 0;

export const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const fmtDateTime = (s: string) =>
  new Date(s).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const ORDER_STEPS: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export const statusLabel = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

export const statusClass: Record<OrderStatus | PaymentStatus, string> = {
  PENDING: 'bg-[#fff3d6] text-[#9a6a00]',
  CONFIRMED: 'bg-[#e4eefc] text-[#2c5aa0]',
  PROCESSING: 'bg-[#e4eefc] text-[#2c5aa0]',
  SHIPPED: 'bg-[#efe4fb] text-[#6b3fa0]',
  DELIVERED: 'bg-leaf-soft text-leaf-dark',
  PAID: 'bg-leaf-soft text-leaf-dark',
  CANCELLED: 'bg-[#fbe4e1] text-danger',
  REFUNDED: 'bg-[#fbe4e1] text-danger',
  UNPAID: 'bg-[#f1ede7] text-muted',
};

export const paymentLabel: Record<PaymentMethod, string> = { COD: 'Cash on Delivery', BKASH: 'bKash', NAGAD: 'Nagad' };
export const zoneLabel: Record<DeliveryZone, string> = { INSIDE_DHAKA: 'Inside Dhaka', OUTSIDE_DHAKA: 'Outside Dhaka' };

export const waLink = (num: string | undefined, text = '') =>
  num ? `https://wa.me/${num.replace(/\D/g, '').replace(/^0/, '880')}${text ? `?text=${encodeURIComponent(text)}` : ''}` : '';

export const BD_PHONE_RE = /^(?:\+?88)?01[3-9]\d{8}$/;

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
