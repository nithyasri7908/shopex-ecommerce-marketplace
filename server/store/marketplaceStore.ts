import crypto from 'crypto';
import { CATEGORIES } from '../../src/data/categories.ts';
import { PRODUCTS } from '../../src/data/products.ts';
import type { Category, Order, PaymentMethodCode, PaymentStatus, Product } from '../../src/types/index.ts';

export interface StoredPaymentIntent {
  razorpayOrderId: string;
  orderReference: string;
  userId: string;
  customerEmail: string;
  customerName: string;
  amountCents: number;
  currency: string;
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethodCode;
  status: PaymentStatus;
  mode: 'razorpay_api' | 'test_simulator';
  items: Order['items'];
  shipping: Order['shipping'];
  createdAt: string;
  idempotencyKey?: string;
}

interface AdminSession {
  token: string;
  email: string;
  expiresAt: number;
}

const seededOrders: Order[] = [
  {
    id: 'ord-seed-2026-1041',
    reference: 'SNX-2026-1041',
    userId: 'demo-user-01',
    createdAt: '2026-11-18T14:22:00.000Z',
    status: 'Delivered',
    paymentStatus: 'Successful',
    paymentMethod: 'upi',
    paymentMethodLabel: 'UPI (Razorpay Test Mode)',
    paymentReference: 'pay_test_991847210',
    razorpayOrderId: 'order_test_991847210',
    razorpayPaymentId: 'pay_test_991847210',
    isTestTransaction: true,
    items: [
      {
        productId: PRODUCTS[0].id,
        name: PRODUCTS[0].name,
        brand: PRODUCTS[0].brand,
        image: PRODUCTS[0].image,
        originalPrice: PRODUCTS[0].price,
        unitPrice: PRODUCTS[0].discountPrice ?? PRODUCTS[0].price,
        quantity: 1,
      },
    ],
    subtotal: 279,
    discountTotal: 70,
    shippingFee: 0,
    total: 279,
    shipping: {
      fullName: 'Alex Morgan',
      email: 'alex.morgan@shopnex.demo',
      phone: '+1 (415) 555-0194',
      address: '420 Market Street, Suite 310',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94105',
    },
    trackingSteps: [
      { label: 'Order Placed', timestamp: '2026-11-18T14:22:00.000Z', completed: true },
      { label: 'Payment Verified', timestamp: '2026-11-18T14:23:00.000Z', completed: true },
      { label: 'Shipped via Express Carrier', timestamp: '2026-11-19T09:10:00.000Z', completed: true },
      { label: 'Delivered', timestamp: '2026-11-21T16:45:00.000Z', completed: true },
    ],
  },
  {
    id: 'ord-seed-2026-1089',
    reference: 'SNX-2026-1089',
    userId: 'demo-user-01',
    createdAt: '2026-12-03T09:15:00.000Z',
    status: 'Shipped',
    paymentStatus: 'Successful',
    paymentMethod: 'credit_card',
    paymentMethodLabel: 'Credit Card (Razorpay Test Mode)',
    paymentReference: 'pay_test_883104921',
    razorpayOrderId: 'order_test_883104921',
    razorpayPaymentId: 'pay_test_883104921',
    isTestTransaction: true,
    items: [
      {
        productId: PRODUCTS[56].id,
        name: PRODUCTS[56].name,
        brand: PRODUCTS[56].brand,
        image: PRODUCTS[56].image,
        originalPrice: PRODUCTS[56].price,
        unitPrice: PRODUCTS[56].discountPrice ?? PRODUCTS[56].price,
        quantity: 1,
      },
    ],
    subtotal: 459,
    discountTotal: 90,
    shippingFee: 0,
    total: 459,
    shipping: {
      fullName: 'Alex Morgan',
      email: 'alex.morgan@shopnex.demo',
      phone: '+1 (415) 555-0194',
      address: '420 Market Street, Suite 310',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94105',
    },
    trackingSteps: [
      { label: 'Order Placed', timestamp: '2026-12-03T09:15:00.000Z', completed: true },
      { label: 'Payment Verified', timestamp: '2026-12-03T09:16:00.000Z', completed: true },
      { label: 'Shipped via Express Carrier', timestamp: '2026-12-04T11:30:00.000Z', completed: true },
      { label: 'Out for Delivery', timestamp: 'Estimated Dec 15', completed: false },
    ],
  },
];

class MarketplaceStore {
  products: Product[] = PRODUCTS.map((p) => ({ ...p }));
  categories: Category[] = CATEGORIES.map((c) => ({ ...c, subcategories: [...c.subcategories] }));
  orders: Order[] = [...seededOrders];
  paymentIntents = new Map<string, StoredPaymentIntent>();
  idempotencyMap = new Map<string, StoredPaymentIntent>();
  processedPaymentIds = new Set<string>();
  ephemeralTestSecret = crypto.randomBytes(32).toString('hex');

  // Admin credential bootstrap state (in-memory scrypt hash when ADMIN_PASSCODE env is unset)
  claimedAdminPasswordHash: string | null = null;
  claimedAdminSalt: string | null = null;
  adminSessions = new Map<string, AdminSession>();

  getProductById(id: string): Product | undefined {
    return this.products.find((p) => p.id === id);
  }

  getProductBySlug(slug: string): Product | undefined {
    return this.products.find((p) => p.slug === slug);
  }

  upsertProduct(product: Product): Product {
    const idx = this.products.findIndex((p) => p.id === product.id);
    if (idx >= 0) {
      this.products[idx] = product;
    } else {
      this.products.unshift(product);
    }
    return product;
  }

  deleteProduct(id: string): boolean {
    const before = this.products.length;
    this.products = this.products.filter((p) => p.id !== id);
    return this.products.length < before;
  }

  decrementStock(productId: string, quantity: number): void {
    const prod = this.getProductById(productId);
    if (!prod) return;
    prod.stockCount = Math.max(0, prod.stockCount - quantity);
    prod.availability =
      prod.stockCount === 0
        ? 'Out of Stock'
        : prod.stockCount <= 6
        ? 'Low Stock'
        : 'In Stock';
  }

  createAdminSession(email: string): string {
    const token = crypto.randomBytes(32).toString('hex');
    this.adminSessions.set(token, {
      token,
      email,
      expiresAt: Date.now() + 8 * 60 * 60 * 1000,
    });
    return token;
  }

  verifyAdminSession(token: string): AdminSession | null {
    const session = this.adminSessions.get(token);
    if (!session) return null;
    if (session.expiresAt < Date.now()) {
      this.adminSessions.delete(token);
      return null;
    }
    return session;
  }

  hashPassword(password: string, salt?: string): { hash: string; salt: string } {
    const usedSalt = salt ?? crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
    return { hash: derived, salt: usedSalt };
  }

  verifyScryptPassword(password: string, expectedHash: string, salt: string): boolean {
    const { hash } = this.hashPassword(password, salt);
    const a = Buffer.from(hash, 'hex');
    const b = Buffer.from(expectedHash, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
}

export const marketplaceStore = new MarketplaceStore();
