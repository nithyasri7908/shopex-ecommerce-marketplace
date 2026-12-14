import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import {
  optionalFirebaseAuth,
  requireAdmin,
  requireFirebaseAuth,
  type RequestWithAuth,
} from '../middleware/authMiddleware.ts';
import {
  calculateAuthoritativePricing,
  completeVerifiedPayment,
  createPaymentOrder,
  getRazorpayConfig,
  verifyWebhookSignature,
} from '../services/razorpayService.ts';
import { marketplaceStore } from '../store/marketplaceStore.ts';
import type {
  Category,
  OrderStatus,
  PaymentMethodCode,
  PaymentStatus,
  Product,
  ShippingDetails,
} from '../../src/types/index.ts';
import { createStudioProductSvg } from '../../src/utils/productArtwork.ts';

export const apiRouter = express.Router();

const VALID_PAYMENT_METHODS: PaymentMethodCode[] = [
  'upi',
  'debit_card',
  'credit_card',
  'net_banking',
  'wallet',
];

function validateShipping(input: unknown): { ok: true; data: ShippingDetails } | { ok: false; error: string } {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Shipping information is required.' };
  }
  const s = input as Record<string, unknown>;
  const fullName = typeof s.fullName === 'string' ? s.fullName.trim() : '';
  const email = typeof s.email === 'string' ? s.email.trim() : '';
  const phone = typeof s.phone === 'string' ? s.phone.trim() : '';
  const address = typeof s.address === 'string' ? s.address.trim() : '';
  const city = typeof s.city === 'string' ? s.city.trim() : '';
  const state = typeof s.state === 'string' ? s.state.trim() : '';
  const postalCode = typeof s.postalCode === 'string' ? s.postalCode.trim() : '';

  if (fullName.length < 2 || fullName.length > 120) {
    return { ok: false, error: 'Please provide a valid recipient full name.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }
  if (phone.replace(/\D/g, '').length < 7 || phone.length > 32) {
    return { ok: false, error: 'Please provide a valid phone number.' };
  }
  if (address.length < 5 || address.length > 240) {
    return { ok: false, error: 'Please provide a complete shipping street address.' };
  }
  if (city.length < 2 || city.length > 100) {
    return { ok: false, error: 'Please provide a valid city.' };
  }
  if (state.length < 2 || state.length > 100) {
    return { ok: false, error: 'Please provide a valid state or province.' };
  }
  if (postalCode.length < 3 || postalCode.length > 24) {
    return { ok: false, error: 'Please provide a valid postal code.' };
  }

  return {
    ok: true,
    data: { fullName, email, phone, address, city, state, postalCode },
  };
}

// Health & Gateway Status (no secrets exposed)
apiRouter.get('/health', (_req: Request, res: Response) => {
  const rzp = getRazorpayConfig();
  res.json({
    ok: true,
    gatewayMode: rzp.isConfigured ? 'razorpay_api' : 'test_simulator',
    testModeActive: !rzp.isConfigured || rzp.keyId.startsWith('rzp_test_'),
    productCount: marketplaceStore.products.length,
    categoryCount: marketplaceStore.categories.length,
  });
});

// Public Categories & Products API
apiRouter.get('/categories', (_req: Request, res: Response) => {
  res.json({ categories: marketplaceStore.categories });
});

apiRouter.get('/products', (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'all';
  const brand = typeof req.query.brand === 'string' ? req.query.brand.trim() : 'all';
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;
  const minRating = req.query.minRating ? Number(req.query.minRating) : 0;
  const inStockOnly = req.query.inStockOnly === 'true';
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'popularity';

  const matching = marketplaceStore.products.filter((p) => {
    if (category !== 'all' && p.categorySlug !== category) return false;
    if (brand !== 'all' && p.brand !== brand) return false;
    if (inStockOnly && p.availability === 'Out of Stock') return false;
    if (minRating > 0 && p.rating < minRating) return false;

    const effective =
      p.discountPrice !== undefined && p.discountPrice < p.price ? p.discountPrice : p.price;
    if (minPrice !== null && !Number.isNaN(minPrice) && effective < minPrice) return false;
    if (maxPrice !== null && !Number.isNaN(maxPrice) && effective > maxPrice) return false;

    if (q) {
      const hay = `${p.name} ${p.brand} ${p.category} ${p.subcategory} ${p.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...matching].sort((a, b) => {
    const priceA = a.discountPrice ?? a.price;
    const priceB = b.discountPrice ?? b.price;
    if (sort === 'price-asc') return priceA - priceB;
    if (sort === 'price-desc') return priceB - priceA;
    if (sort === 'rating-desc') return b.rating - a.rating || b.reviewCount - a.reviewCount;
    if (sort === 'newest') return b.createdAt.localeCompare(a.createdAt);
    return b.popularity - a.popularity;
  });

  res.json({ products: sorted, total: sorted.length });
});

apiRouter.get('/products/:id', (req: Request, res: Response) => {
  const param = req.params.id;
  const product =
    marketplaceStore.getProductById(param) ?? marketplaceStore.getProductBySlug(param);
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.json({ product });
});

// Authoritative Backend Pricing Calculation
apiRouter.post('/checkout/calculate', (req: Request, res: Response) => {
  try {
    const pricing = calculateAuthoritativePricing(req.body?.items);
    res.json({ pricing });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to calculate cart pricing.';
    res.status(400).json({ error: msg });
  }
});

// Razorpay Order Creation (server computes totals; never trusts frontend amounts)
apiRouter.post(
  '/payments/create-order',
  optionalFirebaseAuth,
  async (req: RequestWithAuth, res: Response) => {
    try {
      const shippingResult = validateShipping(req.body?.shipping);
      if (!shippingResult.ok) {
        res.status(400).json({ error: shippingResult.error });
        return;
      }

      const paymentMethod = req.body?.paymentMethod as PaymentMethodCode;
      if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
        res.status(400).json({ error: 'Please select a valid payment method.' });
        return;
      }

      const idempotencyKey =
        typeof req.body?.idempotencyKey === 'string' && req.body.idempotencyKey.trim()
          ? req.body.idempotencyKey.trim().slice(0, 128)
          : undefined;

      const userId =
        req.authUser?.uid ||
        (typeof req.body?.demoUserId === 'string' && req.body.demoUserId.trim()
          ? req.body.demoUserId.trim().slice(0, 128)
          : 'guest');

      const orderIntent = await createPaymentOrder({
        userId,
        items: req.body?.items,
        shipping: shippingResult.data,
        paymentMethod,
        idempotencyKey,
      });

      res.status(201).json({
        razorpayOrderId: orderIntent.razorpayOrderId,
        orderReference: orderIntent.orderReference,
        keyId: orderIntent.keyId,
        mode: orderIntent.mode,
        amountCents: orderIntent.amountCents,
        currency: orderIntent.currency,
        subtotal: orderIntent.subtotal,
        discountTotal: orderIntent.discountTotal,
        shippingFee: orderIntent.shippingFee,
        total: orderIntent.total,
        items: orderIntent.items,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to initialize payment order.';
      res.status(400).json({ error: msg });
    }
  }
);

// Razorpay Signature Verification & Order Finalization
apiRouter.post(
  '/payments/verify',
  optionalFirebaseAuth,
  (req: RequestWithAuth, res: Response) => {
    try {
      const razorpayOrderId =
        typeof req.body?.razorpayOrderId === 'string' ? req.body.razorpayOrderId.trim() : '';
      const razorpayPaymentId =
        typeof req.body?.razorpayPaymentId === 'string' ? req.body.razorpayPaymentId.trim() : undefined;
      const razorpaySignature =
        typeof req.body?.razorpaySignature === 'string' ? req.body.razorpaySignature.trim() : undefined;
      const outcome = req.body?.outcome as 'success' | 'failed' | 'cancelled';

      if (!razorpayOrderId) {
        res.status(400).json({ error: 'razorpayOrderId is required.' });
        return;
      }

      if (!['success', 'failed', 'cancelled'].includes(outcome)) {
        res.status(400).json({ error: 'Invalid payment verification outcome.' });
        return;
      }

      const result = completeVerifiedPayment({
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        outcome,
        failureReason:
          typeof req.body?.failureReason === 'string' ? req.body.failureReason.slice(0, 200) : undefined,
      });

      res.json({
        verified: result.order.paymentStatus === 'Successful',
        order: result.order,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment verification failed.';
      res.status(400).json({ error: msg });
    }
  }
);

// Razorpay Webhook Verification Endpoint
apiRouter.post('/payments/webhook', (req: RequestWithAuth, res: Response) => {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.rawBody;

  if (typeof signature !== 'string' || !rawBody) {
    res.status(400).json({ error: 'Missing webhook signature or payload.' });
    return;
  }

  if (!verifyWebhookSignature(rawBody, signature)) {
    res.status(401).json({ error: 'Invalid webhook signature.' });
    return;
  }

  const event = req.body as {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string } } };
  };

  const rzpOrderId = event?.payload?.payment?.entity?.order_id;
  const rzpPaymentId = event?.payload?.payment?.entity?.id;

  if (event?.event === 'payment.failed' && rzpOrderId) {
    const existing = marketplaceStore.orders.find((o) => o.razorpayOrderId === rzpOrderId);
    if (existing && existing.paymentStatus === 'Pending') {
      existing.paymentStatus = 'Failed';
      existing.status = 'Cancelled';
    }
  } else if (event?.event === 'refund.created' && rzpPaymentId) {
    const existing = marketplaceStore.orders.find((o) => o.razorpayPaymentId === rzpPaymentId);
    if (existing) {
      existing.paymentStatus = 'Refunded';
      existing.status = 'Cancelled';
    }
  }

  res.json({ received: true });
});

// Order Lookup
apiRouter.get('/orders/by-reference/:reference', (req: Request, res: Response) => {
  const order = marketplaceStore.orders.find((o) => o.reference === req.params.reference);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  res.json({ order });
});

apiRouter.get('/orders/mine', requireFirebaseAuth, (req: RequestWithAuth, res: Response) => {
  const uid = req.authUser?.uid;
  const userOrders = marketplaceStore.orders.filter((o) => o.userId === uid);
  res.json({ orders: userOrders });
});

// ========================
// ADMIN AUTH & RBAC ROUTES
// ========================

apiRouter.get('/admin/status', (_req: Request, res: Response) => {
  const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
  const claimedSet = Boolean(marketplaceStore.claimedAdminPasswordHash);
  res.json({
    envConfigured: envPasscodeSet,
    needsFirstRunSetup: !envPasscodeSet && !claimedSet,
  });
});

apiRouter.post('/admin/claim', (req: Request, res: Response) => {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    res.status(409).json({ error: 'Admin passcode is already managed by server environment configuration.' });
    return;
  }
  if (marketplaceStore.claimedAdminPasswordHash) {
    res.status(409).json({ error: 'Admin passcode has already been claimed.' });
    return;
  }

  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
  if (passcode.length < 8 || passcode.length > 128) {
    res.status(400).json({ error: 'Admin passcode must be between 8 and 128 characters.' });
    return;
  }

  const { hash, salt } = marketplaceStore.hashPassword(passcode);
  marketplaceStore.claimedAdminPasswordHash = hash;
  marketplaceStore.claimedAdminSalt = salt;

  const token = marketplaceStore.createAdminSession('admin@shopnex.local');
  res.status(201).json({ token, email: 'admin@shopnex.local' });
});

apiRouter.post('/admin/login', (req: Request, res: Response) => {
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
  if (!passcode) {
    res.status(400).json({ error: 'Passcode is required.' });
    return;
  }

  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    const a = crypto.createHash('sha256').update(passcode).digest();
    const b = crypto.createHash('sha256').update(envPasscode).digest();
    if (!crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }
    const token = marketplaceStore.createAdminSession('admin@shopnex.local');
    res.json({ token, email: 'admin@shopnex.local' });
    return;
  }

  if (!marketplaceStore.claimedAdminPasswordHash || !marketplaceStore.claimedAdminSalt) {
    res.status(400).json({ error: 'Please complete first-run admin setup first.' });
    return;
  }

  const ok = marketplaceStore.verifyScryptPassword(
    passcode,
    marketplaceStore.claimedAdminPasswordHash,
    marketplaceStore.claimedAdminSalt
  );
  if (!ok) {
    res.status(401).json({ error: 'Invalid administrator passcode.' });
    return;
  }

  const token = marketplaceStore.createAdminSession('admin@shopnex.local');
  res.json({ token, email: 'admin@shopnex.local' });
});

// Protected Admin Operations
apiRouter.get('/admin/overview', requireAdmin, (_req: Request, res: Response) => {
  const orders = marketplaceStore.orders;
  const products = marketplaceStore.products;
  const paidOrders = orders.filter((o) => o.paymentStatus === 'Successful');
  const totalSales = Number(paidOrders.reduce((sum, o) => sum + o.total, 0).toFixed(2));
  const lowStockCount = products.filter((p) => p.stockCount > 0 && p.stockCount <= 6).length;
  const outOfStockCount = products.filter((p) => p.stockCount === 0).length;

  const categorySalesMap = new Map<string, number>();
  for (const order of paidOrders) {
    for (const item of order.items) {
      const prod = marketplaceStore.getProductById(item.productId);
      const cat = prod?.category ?? 'Other';
      categorySalesMap.set(cat, (categorySalesMap.get(cat) ?? 0) + item.unitPrice * item.quantity);
    }
  }

  const salesByCategory = Array.from(categorySalesMap.entries())
    .map(([category, revenue]) => ({ category, revenue: Number(revenue.toFixed(2)) }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  const customersMap = new Map<string, { name: string; email: string; orders: number; spent: number }>();
  for (const order of orders) {
    const key = order.shipping.email.toLowerCase();
    const existing = customersMap.get(key);
    const spent = order.paymentStatus === 'Successful' ? order.total : 0;
    if (existing) {
      existing.orders += 1;
      existing.spent = Number((existing.spent + spent).toFixed(2));
    } else {
      customersMap.set(key, {
        name: order.shipping.fullName,
        email: order.shipping.email,
        orders: 1,
        spent: Number(spent.toFixed(2)),
      });
    }
  }

  res.json({
    metrics: {
      totalDemoSales: totalSales,
      totalOrders: orders.length,
      successfulPayments: paidOrders.length,
      totalProducts: products.length,
      totalCategories: marketplaceStore.categories.length,
      lowStockCount,
      outOfStockCount,
      totalCustomers: customersMap.size,
    },
    salesByCategory,
    recentOrders: orders.slice(0, 25),
    customers: Array.from(customersMap.values()),
  });
});

apiRouter.post('/admin/products', requireAdmin, (req: Request, res: Response) => {
  const b = req.body as Record<string, unknown>;
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const brand = typeof b.brand === 'string' ? b.brand.trim() : '';
  const categorySlug = typeof b.categorySlug === 'string' ? b.categorySlug.trim() : '';
  const subcategory = typeof b.subcategory === 'string' ? b.subcategory.trim() : 'General';
  const description = typeof b.description === 'string' ? b.description.trim() : '';
  const price = Number(b.price);
  const discountPrice = b.discountPrice !== undefined && b.discountPrice !== '' ? Number(b.discountPrice) : undefined;
  const stockCount = Number(b.stockCount ?? 20);

  const category = marketplaceStore.categories.find((c) => c.id === categorySlug);
  if (!name || !brand || !category || Number.isNaN(price) || price <= 0) {
    res.status(400).json({ error: 'Valid name, brand, category, and positive price are required.' });
    return;
  }
  if (discountPrice !== undefined && (Number.isNaN(discountPrice) || discountPrice < 0 || discountPrice > price)) {
    res.status(400).json({ error: 'Discount price must be between 0 and original price.' });
    return;
  }
  if (Number.isNaN(stockCount) || stockCount < 0) {
    res.status(400).json({ error: 'Stock count must be zero or greater.' });
    return;
  }

  const id = `snx-adm-${Date.now()}`;
  const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
  const newProduct: Product = {
    id,
    slug,
    sku: `SNX-ADM-${Date.now().toString().slice(-4)}`,
    name,
    brand,
    description: description || `${name} by ${brand} in ${category.name}.`,
    highlights: ['Added via SHOPNEX Admin Console', 'Covered by standard return policy'],
    price,
    discountPrice,
    category: category.name,
    categorySlug: category.id,
    subcategory,
    rating: 4.8,
    reviewCount: 1,
    popularity: 85,
    stockCount,
    availability: stockCount === 0 ? 'Out of Stock' : stockCount <= 6 ? 'Low Stock' : 'In Stock',
    image: createStudioProductSvg('dock', '#2563EB'),
    isNewArrival: true,
    isDemoProduct: true,
    createdAt: new Date().toISOString(),
    specs: { Brand: brand, Department: category.name, SKU: `SNX-ADM-${Date.now().toString().slice(-4)}` },
  };

  marketplaceStore.upsertProduct(newProduct);
  res.status(201).json({ product: newProduct });
});

apiRouter.patch('/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
  const existing = marketplaceStore.getProductById(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const b = req.body as Record<string, unknown>;
  const nextPrice = b.price !== undefined ? Number(b.price) : existing.price;
  const nextDiscount =
    b.discountPrice === null || b.discountPrice === ''
      ? undefined
      : b.discountPrice !== undefined
      ? Number(b.discountPrice)
      : existing.discountPrice;
  const nextStock = b.stockCount !== undefined ? Number(b.stockCount) : existing.stockCount;

  if (Number.isNaN(nextPrice) || nextPrice <= 0) {
    res.status(400).json({ error: 'Price must be positive.' });
    return;
  }
  if (nextDiscount !== undefined && (Number.isNaN(nextDiscount) || nextDiscount < 0 || nextDiscount > nextPrice)) {
    res.status(400).json({ error: 'Discount price cannot exceed original price.' });
    return;
  }
  if (Number.isNaN(nextStock) || nextStock < 0) {
    res.status(400).json({ error: 'Stock count cannot be negative.' });
    return;
  }

  const updated: Product = {
    ...existing,
    name: typeof b.name === 'string' && b.name.trim() ? b.name.trim() : existing.name,
    price: nextPrice,
    discountPrice: nextDiscount,
    stockCount: nextStock,
    availability: nextStock === 0 ? 'Out of Stock' : nextStock <= 6 ? 'Low Stock' : 'In Stock',
  };

  marketplaceStore.upsertProduct(updated);
  res.json({ product: updated });
});

apiRouter.delete('/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
  const deleted = marketplaceStore.deleteProduct(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.json({ deleted: true });
});

apiRouter.post('/admin/categories', requireAdmin, (req: Request, res: Response) => {
  const b = req.body as Record<string, unknown>;
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const description = typeof b.description === 'string' ? b.description.trim() : '';
  const subcategoriesRaw = typeof b.subcategories === 'string' ? b.subcategories : '';
  const subcategories = subcategoriesRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (!name || subcategories.length === 0) {
    res.status(400).json({ error: 'Category name and at least one subcategory are required.' });
    return;
  }

  const id = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') as Category['id'];

  if (marketplaceStore.categories.some((c) => c.id === id)) {
    res.status(409).json({ error: 'Category already exists.' });
    return;
  }

  const newCat: Category = {
    id,
    name,
    description: description || `${name} essentials curated on SHOPNEX.`,
    image: createStudioProductSvg('bag', '#2563EB'),
    subcategories,
    featuredLabel: 'Admin Category',
  };

  marketplaceStore.categories.push(newCat);
  res.status(201).json({ category: newCat });
});

apiRouter.patch('/admin/orders/:id', requireAdmin, (req: Request, res: Response) => {
  const order = marketplaceStore.orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const validStatuses: OrderStatus[] = [
    'Confirmed',
    'Preparing Shipment',
    'Shipped',
    'Delivered',
    'Cancelled',
  ];
  const validPaymentStatuses: PaymentStatus[] = [
    'Pending',
    'Successful',
    'Failed',
    'Cancelled',
    'Refunded',
  ];

  const nextStatus = req.body?.status as OrderStatus | undefined;
  const nextPayStatus = req.body?.paymentStatus as PaymentStatus | undefined;

  if (nextStatus && validStatuses.includes(nextStatus)) {
    order.status = nextStatus;
    if (!order.trackingSteps.some((t) => t.label === nextStatus)) {
      order.trackingSteps.push({
        label: nextStatus,
        timestamp: new Date().toISOString(),
        completed: true,
      });
    }
  }
  if (nextPayStatus && validPaymentStatuses.includes(nextPayStatus)) {
    order.paymentStatus = nextPayStatus;
  }

  res.json({ order });
});
