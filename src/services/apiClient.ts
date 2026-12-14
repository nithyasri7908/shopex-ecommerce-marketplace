import type {
  Category,
  Order,
  OrderStatus,
  PaymentMethodCode,
  PaymentStatus,
  Product,
  ShippingDetails,
} from '../types';

export interface ServerPricingSummary {
  items: Order['items'];
  originalSubtotal: number;
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  total: number;
  amountCents: number;
}

export interface CreatePaymentOrderResponse {
  razorpayOrderId: string;
  orderReference: string;
  keyId: string;
  mode: 'razorpay_api' | 'test_simulator';
  amountCents: number;
  currency: string;
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  total: number;
  items: Order['items'];
}

export interface AdminOverviewData {
  metrics: {
    totalDemoSales: number;
    totalOrders: number;
    successfulPayments: number;
    totalProducts: number;
    totalCategories: number;
    lowStockCount: number;
    outOfStockCount: number;
    totalCustomers: number;
  };
  salesByCategory: { category: string; revenue: number }[];
  recentOrders: Order[];
  customers: { name: string; email: string; orders: number; spent: number }[];
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const apiClient = {
  getHealth: () =>
    requestJson<{
      ok: boolean;
      gatewayMode: 'razorpay_api' | 'test_simulator';
      testModeActive: boolean;
      productCount: number;
      categoryCount: number;
    }>('/api/health'),

  getCategories: () => requestJson<{ categories: Category[] }>('/api/categories'),

  getProducts: () => requestJson<{ products: Product[]; total: number }>('/api/products'),

  calculateCheckout: (items: { productId: string; quantity: number }[]) =>
    requestJson<{ pricing: ServerPricingSummary }>('/api/checkout/calculate', {
      method: 'POST',
      body: JSON.stringify({ items }),
    }),

  createPaymentOrder: (
    payload: {
      items: { productId: string; quantity: number }[];
      shipping: ShippingDetails;
      paymentMethod: PaymentMethodCode;
      idempotencyKey: string;
      demoUserId?: string;
    },
    idToken?: string | null
  ) =>
    requestJson<CreatePaymentOrderResponse>('/api/payments/create-order', {
      method: 'POST',
      headers: idToken ? { Authorization: `Bearer ${idToken}` } : undefined,
      body: JSON.stringify(payload),
    }),

  verifyPayment: (
    payload: {
      razorpayOrderId: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
      outcome: 'success' | 'failed' | 'cancelled';
      failureReason?: string;
    },
    idToken?: string | null
  ) =>
    requestJson<{ verified: boolean; order: Order }>('/api/payments/verify', {
      method: 'POST',
      headers: idToken ? { Authorization: `Bearer ${idToken}` } : undefined,
      body: JSON.stringify(payload),
    }),

  getOrderByReference: (reference: string) =>
    requestJson<{ order: Order }>(`/api/orders/by-reference/${encodeURIComponent(reference)}`),

  getMyOrders: (idToken: string) =>
    requestJson<{ orders: Order[] }>('/api/orders/mine', {
      headers: { Authorization: `Bearer ${idToken}` },
    }),

  getAdminStatus: () =>
    requestJson<{ envConfigured: boolean; needsFirstRunSetup: boolean }>('/api/admin/status'),

  claimAdminPasscode: (passcode: string) =>
    requestJson<{ token: string; email: string }>('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  loginAdminPasscode: (passcode: string) =>
    requestJson<{ token: string; email: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  getAdminOverview: (token: string) =>
    requestJson<AdminOverviewData>('/api/admin/overview', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  adminCreateProduct: (
    token: string,
    payload: {
      name: string;
      brand: string;
      categorySlug: string;
      subcategory: string;
      description: string;
      price: number;
      discountPrice?: number;
      stockCount: number;
    }
  ) =>
    requestJson<{ product: Product }>('/api/admin/products', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminUpdateProduct: (
    token: string,
    productId: string,
    payload: {
      name?: string;
      price?: number;
      discountPrice?: number | null;
      stockCount?: number;
    }
  ) =>
    requestJson<{ product: Product }>(`/api/admin/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminDeleteProduct: (token: string, productId: string) =>
    requestJson<{ deleted: boolean }>(`/api/admin/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }),

  adminCreateCategory: (
    token: string,
    payload: { name: string; description: string; subcategories: string }
  ) =>
    requestJson<{ category: Category }>('/api/admin/categories', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminUpdateOrder: (
    token: string,
    orderId: string,
    payload: { status?: OrderStatus; paymentStatus?: PaymentStatus }
  ) =>
    requestJson<{ order: Order }>(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
};
