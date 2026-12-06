// Shared types – mirror the backend (Prisma) response shapes.

export type Category = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  sortOrder?: number;
  productCount?: number;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  categoryId: number | null;
  category: Pick<Category, 'id' | 'name' | 'slug'> | null;
  price: number;
  salePrice: number | null;
  stock: number;
  size: string | null;
  skinType: string | null;
  shortDescription: string | null;
  description: string | null;
  ingredients: string | null;
  howToUse: string | null;
  image: string | null;
  featured: boolean;
  bestseller: boolean;
  active: boolean;
  ratingAvg: number;
  reviewCount: number;
  createdAt: string;
};

export type Review = { id: number; name: string; rating: number; comment: string | null; createdAt: string };

export type ProductDetail = Product & { reviews: Review[]; related: Product[] };

export type Settings = {
  storeName: string; tagline: string; phone: string; email: string; address: string;
  instagram: string; facebook: string; whatsapp: string;
  shippingInside: string; shippingOutside: string; freeShippingMin: string;
  bkashNumber: string; announcement: string;
};

export type Role = 'CUSTOMER' | 'ADMIN';
export type User = { id: number; name: string; email: string; phone: string | null; role: Role };

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';
export type PaymentMethod = 'COD' | 'BKASH' | 'NAGAD';
export type DeliveryZone = 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA';

export type OrderItem = { id?: number; productId?: number | null; name: string; image: string | null; price: number; quantity: number };

export type Order = {
  id: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string | null;
  address: string;
  city: string | null;
  zone: DeliveryZone;
  notes: string | null;
  paymentMethod: PaymentMethod;
  transactionId: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode: string | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
  _count?: { items: number };
};

export type CartItem = {
  id: number; slug: string; name: string; image: string | null; price: number; stock: number; qty: number;
};

export type Coupon = {
  id: number; code: string; type: 'PERCENT' | 'FIXED'; value: number; minOrder: number; active: boolean; expiresAt: string | null;
};

export type Message = {
  id: number; name: string; email: string | null; phone: string | null; subject: string | null; message: string; isRead: boolean; createdAt: string;
};
