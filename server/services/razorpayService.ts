import crypto from 'crypto';
import type { Order, PaymentMethodCode, PaymentStatus, ShippingDetails } from '../../src/types/index.ts';
import { marketplaceStore, type StoredPaymentIntent } from '../store/marketplaceStore.ts';

const FREE_SHIPPING_THRESHOLD = 150;
const FLAT_SHIPPING_FEE = 12;

export interface CartItemInput {
  productId: string;
  quantity: number;
}

export interface ServerPricingResult {
  items: Order['items'];
  originalSubtotal: number;
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  total: number;
  amountCents: number;
}

export function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || '';
  const isConfigured = Boolean(keyId && keySecret);
  return {
    keyId,
    keySecret,
    webhookSecret,
    isConfigured,
    signingSecret: keySecret || marketplaceStore.ephemeralTestSecret,
  };
}

export function calculateAuthoritativePricing(cartItems: CartItemInput[]): ServerPricingResult {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new Error('Cart must contain at least one item.');
  }
  if (cartItems.length > 50) {
    throw new Error('Cart exceeds maximum allowed line items.');
  }

  const mergedQuantities = new Map<string, number>();
  for (const entry of cartItems) {
    if (!entry || typeof entry.productId !== 'string') {
      throw new Error('Invalid product identifier in cart.');
    }
    const qty = Number(entry.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 25) {
      throw new Error('Product quantity must be between 1 and 25.');
    }
    mergedQuantities.set(entry.productId, (mergedQuantities.get(entry.productId) ?? 0) + qty);
  }

  const items: Order['items'] = [];
  let originalSubtotal = 0;
  let subtotal = 0;

  for (const [productId, quantity] of mergedQuantities.entries()) {
    const product = marketplaceStore.getProductById(productId);
    if (!product) {
      throw new Error(`Product ${productId} was not found in the catalog.`);
    }
    if (product.availability === 'Out of Stock' || product.stockCount < quantity) {
      throw new Error(`Insufficient stock available for ${product.name}.`);
    }

    const unitPrice =
      product.discountPrice !== undefined && product.discountPrice < product.price
        ? product.discountPrice
        : product.price;

    originalSubtotal += product.price * quantity;
    subtotal += unitPrice * quantity;

    items.push({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      image: product.image,
      originalPrice: product.price,
      unitPrice,
      quantity,
    });
  }

  const discountTotal = Math.max(0, Number((originalSubtotal - subtotal).toFixed(2)));
  const roundedSubtotal = Number(subtotal.toFixed(2));
  const shippingFee = roundedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = Number((roundedSubtotal + shippingFee).toFixed(2));
  const amountCents = Math.round(total * 100);

  return {
    items,
    originalSubtotal: Number(originalSubtotal.toFixed(2)),
    subtotal: roundedSubtotal,
    discountTotal,
    shippingFee,
    total,
    amountCents,
  };
}

function getPaymentMethodLabel(code: PaymentMethodCode, isTest: boolean): string {
  const labels: Record<PaymentMethodCode, string> = {
    upi: 'UPI',
    debit_card: 'Debit Card',
    credit_card: 'Credit Card',
    net_banking: 'Net Banking',
    wallet: 'Digital Wallet',
  };
  const base = labels[code] ?? 'Online Payment';
  return isTest ? `${base} (Razorpay Test Mode)` : `${base} (Razorpay)`;
}

export async function createPaymentOrder(params: {
  userId: string;
  items: CartItemInput[];
  shipping: ShippingDetails;
  paymentMethod: PaymentMethodCode;
  idempotencyKey?: string;
}): Promise<StoredPaymentIntent & { keyId: string }> {
  if (params.idempotencyKey) {
    const existing = marketplaceStore.idempotencyMap.get(params.idempotencyKey);
    if (existing) {
      const cfg = getRazorpayConfig();
      return { ...existing, keyId: cfg.keyId || 'rzp_test_simulator' };
    }
  }

  const pricing = calculateAuthoritativePricing(params.items);
  const cfg = getRazorpayConfig();
  const orderReference = `SNX-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;

  let razorpayOrderId = `order_test_${crypto.randomBytes(6).toString('hex')}`;
  let mode: 'razorpay_api' | 'test_simulator' = 'test_simulator';

  if (cfg.isConfigured) {
    const authHeader = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString('base64');
    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: pricing.amountCents,
        currency: 'USD',
        receipt: orderReference,
        notes: {
          customerEmail: params.shipping.email,
          paymentMethod: params.paymentMethod,
        },
      }),
    });

    if (!rzpResponse.ok) {
      const errText = await rzpResponse.text();
      throw new Error(`Razorpay order creation failed: ${errText.slice(0, 200)}`);
    }

    const rzpJson = (await rzpResponse.json()) as { id: string };
    razorpayOrderId = rzpJson.id;
    mode = 'razorpay_api';
  }

  const intent: StoredPaymentIntent = {
    razorpayOrderId,
    orderReference,
    userId: params.userId,
    customerEmail: params.shipping.email,
    customerName: params.shipping.fullName,
    amountCents: pricing.amountCents,
    currency: 'USD',
    subtotal: pricing.subtotal,
    discountTotal: pricing.discountTotal,
    shippingFee: pricing.shippingFee,
    total: pricing.total,
    paymentMethod: params.paymentMethod,
    status: 'Pending',
    mode,
    items: pricing.items,
    shipping: params.shipping,
    createdAt: new Date().toISOString(),
    idempotencyKey: params.idempotencyKey,
  };

  marketplaceStore.paymentIntents.set(razorpayOrderId, intent);
  if (params.idempotencyKey) {
    marketplaceStore.idempotencyMap.set(params.idempotencyKey, intent);
  }

  return {
    ...intent,
    keyId: cfg.keyId || 'rzp_test_simulator',
  };
}

export function verifyHmacSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  providedSignature: string
): boolean {
  const { signingSecret } = getRazorpayConfig();
  const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto.createHmac('sha256', signingSecret).update(payload).digest('hex');
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(providedSignature, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyWebhookSignature(rawBody: Buffer, signatureHeader: string): boolean {
  const { webhookSecret } = getRazorpayConfig();
  if (!webhookSecret || !signatureHeader) return false;
  const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(signatureHeader, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function completeVerifiedPayment(params: {
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  outcome: 'success' | 'failed' | 'cancelled';
  failureReason?: string;
}): { order: Order; intent: StoredPaymentIntent } {
  const intent = marketplaceStore.paymentIntents.get(params.razorpayOrderId);
  if (!intent) {
    throw new Error('Payment order reference was not found.');
  }

  // Prevent duplicate order creation if already processed
  const existingOrder = marketplaceStore.orders.find(
    (o) => o.razorpayOrderId === params.razorpayOrderId
  );
  if (existingOrder && existingOrder.paymentStatus === 'Successful') {
    return { order: existingOrder, intent };
  }

  const isTest = intent.mode === 'test_simulator' || getRazorpayConfig().keyId.startsWith('rzp_test_');

  if (params.outcome === 'failed' || params.outcome === 'cancelled') {
    const nextPaymentStatus: PaymentStatus =
      params.outcome === 'cancelled' ? 'Cancelled' : 'Failed';
    intent.status = nextPaymentStatus;

    const failedOrder: Order = {
      id: `ord-${Date.now()}`,
      reference: intent.orderReference,
      userId: intent.userId,
      createdAt: intent.createdAt,
      status: 'Cancelled',
      paymentStatus: nextPaymentStatus,
      paymentMethod: intent.paymentMethod,
      paymentMethodLabel: getPaymentMethodLabel(intent.paymentMethod, isTest),
      paymentReference: params.razorpayPaymentId || `pay_declined_${Date.now()}`,
      razorpayOrderId: intent.razorpayOrderId,
      isTestTransaction: isTest,
      items: intent.items,
      subtotal: intent.subtotal,
      discountTotal: intent.discountTotal,
      shippingFee: intent.shippingFee,
      total: intent.total,
      shipping: intent.shipping,
      trackingSteps: [
        { label: 'Checkout Initiated', timestamp: intent.createdAt, completed: true },
        {
          label:
            nextPaymentStatus === 'Cancelled'
              ? 'Payment Cancelled by Customer'
              : params.failureReason || 'Payment Authorization Failed',
          timestamp: new Date().toISOString(),
          completed: true,
        },
      ],
    };

    if (!existingOrder) {
      marketplaceStore.orders.unshift(failedOrder);
    }
    return { order: failedOrder, intent };
  }

  // Verify signature before marking PAID
  let paymentId = params.razorpayPaymentId || '';
  let signature = params.razorpaySignature || '';

  if (intent.mode === 'test_simulator' && !paymentId) {
    // Generate server-signed test payment credentials for test simulator flow
    paymentId = `pay_test_${crypto.randomBytes(6).toString('hex')}`;
    const { signingSecret } = getRazorpayConfig();
    signature = crypto
      .createHmac('sha256', signingSecret)
      .update(`${intent.razorpayOrderId}|${paymentId}`)
      .digest('hex');
  }

  if (!paymentId || !signature) {
    throw new Error('Missing payment ID or cryptographic signature.');
  }

  if (marketplaceStore.processedPaymentIds.has(paymentId)) {
    throw new Error('Duplicate payment reference detected.');
  }

  const valid = verifyHmacSignature(intent.razorpayOrderId, paymentId, signature);
  if (!valid) {
    intent.status = 'Failed';
    throw new Error('Payment signature verification failed.');
  }

  marketplaceStore.processedPaymentIds.add(paymentId);
  intent.status = 'Successful';

  // Decrement authoritative inventory on verified payment
  for (const line of intent.items) {
    marketplaceStore.decrementStock(line.productId, line.quantity);
  }

  const now = new Date().toISOString();
  const confirmedOrder: Order = {
    id: `ord-${Date.now()}`,
    reference: intent.orderReference,
    userId: intent.userId,
    createdAt: intent.createdAt,
    status: 'Confirmed',
    paymentStatus: 'Successful',
    paymentMethod: intent.paymentMethod,
    paymentMethodLabel: getPaymentMethodLabel(intent.paymentMethod, isTest),
    paymentReference: paymentId,
    razorpayOrderId: intent.razorpayOrderId,
    razorpayPaymentId: paymentId,
    isTestTransaction: isTest,
    items: intent.items,
    subtotal: intent.subtotal,
    discountTotal: intent.discountTotal,
    shippingFee: intent.shippingFee,
    total: intent.total,
    shipping: intent.shipping,
    trackingSteps: [
      { label: 'Order Placed', timestamp: intent.createdAt, completed: true },
      { label: 'Payment Signature Verified', timestamp: now, completed: true },
      { label: 'Preparing Shipment', timestamp: 'Queued for dispatch', completed: false },
      { label: 'In Transit', timestamp: 'Pending carrier scan', completed: false },
    ],
  };

  if (existingOrder) {
    const idx = marketplaceStore.orders.findIndex((o) => o.id === existingOrder.id);
    if (idx >= 0) marketplaceStore.orders[idx] = confirmedOrder;
  } else {
    marketplaceStore.orders.unshift(confirmedOrder);
  }

  return { order: confirmedOrder, intent };
}
