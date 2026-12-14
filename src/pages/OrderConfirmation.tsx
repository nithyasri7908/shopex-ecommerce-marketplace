import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, MapPin, PackageCheck, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ProductImage } from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../services/apiClient';
import type { Order } from '../types';
import { formatCurrency, formatOrderDate } from '../utils/format';

export default function OrderConfirmation() {
  const { reference } = useParams<{ reference: string }>();
  const location = useLocation();
  const { getOrderByReference } = useAuth();
  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const [order, setOrder] = useState<Order | undefined>(
    stateOrder || (reference ? getOrderByReference(reference) : undefined)
  );

  useEffect(() => {
    if (order || !reference) return;
    let active = true;
    (async () => {
      try {
        const res = await apiClient.getOrderByReference(reference);
        if (active) setOrder(res.order);
      } catch {
        // Not found
      }
    })();
    return () => {
      active = false;
    };
  }, [order, reference]);

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-3xl font-bold text-[#0B192C]">Order reference not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          We could not find an order matching reference {reference}.
        </p>
        <Link
          to="/products"
          className="mt-8 inline-flex h-11 items-center rounded-lg bg-[#0B192C] px-6 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shrink-0">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Order {order.status} · Payment {order.paymentStatus}
              </p>
              <h1 className="mt-0.5 font-display text-2xl font-bold text-[#0B192C] sm:text-3xl">
                Thank you, {order.shipping.fullName.split(' ')[0]}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Order <span className="font-mono font-semibold text-slate-900">{order.reference}</span>{' '}
                was placed on {formatOrderDate(order.createdAt)}.
              </p>
            </div>
          </div>
          <Link
            to="/orders"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap self-start sm:self-auto"
          >
            <span>Order History</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Tracking Timeline */}
        <div className="mt-6 border-b border-slate-100 pb-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Simulated Fulfillment &amp; Tracking Timeline
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
            {order.trackingSteps.map((step) => (
              <div
                key={step.label}
                className={`rounded-xl border p-3.5 text-xs ${
                  step.completed
                    ? 'border-blue-200 bg-blue-50/50 text-slate-900'
                    : 'border-slate-200 bg-slate-50 text-slate-500'
                }`}
              >
                <p className="font-semibold">{step.label}</p>
                <p className="mt-1 text-[11px] opacity-80">
                  {step.timestamp.includes('T') ? formatOrderDate(step.timestamp) : step.timestamp}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Shipping & Payment Details */}
        <div className="mt-6 grid grid-cols-1 gap-6 border-b border-slate-100 pb-6 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <MapPin className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>Delivery Address</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900">{order.shipping.fullName}</p>
            <p className="mt-1 text-sm text-slate-600">{order.shipping.address}</p>
            <p className="text-sm text-slate-600">
              {order.shipping.city}, {order.shipping.state} {order.shipping.postalCode}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {order.shipping.email} · {order.shipping.phone}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <PackageCheck className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>Payment &amp; Status</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              {order.paymentMethodLabel}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-600">
              Ref: {order.paymentReference}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Order Status: <span className="font-semibold text-slate-900">{order.status}</span>
            </p>
            {order.isTestTransaction && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                <span>Razorpay Test Mode transaction</span>
              </p>
            )}
          </div>
        </div>

        {/* Items */}
        <div className="mt-6">
          <h2 className="font-display text-base font-bold text-[#0B192C]">Items Ordered</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {order.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-4 py-3.5">
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-100">
                  <ProductImage src={item.image} alt={item.name} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-semibold text-slate-900">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {item.brand} · Qty {item.quantity} × {formatCurrency(item.unitPrice)}
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals */}
        <dl className="mt-6 space-y-2 border-t border-slate-200 pt-5 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-slate-600">Subtotal</dt>
            <dd className="font-mono font-semibold text-slate-900 tabular-nums">
              {formatCurrency(order.subtotal)}
            </dd>
          </div>
          {order.discountTotal > 0 && (
            <div className="flex items-center justify-between">
              <dt className="text-emerald-700">Discount Savings</dt>
              <dd className="font-mono font-semibold text-emerald-700 tabular-nums">
                −{formatCurrency(order.discountTotal)}
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between">
            <dt className="text-slate-600">Shipping</dt>
            <dd className="font-mono font-semibold text-slate-900 tabular-nums">
              {order.shippingFee === 0 ? 'Free' : formatCurrency(order.shippingFee)}
            </dd>
          </div>
          <div className="flex items-center justify-between pt-2 text-base font-bold text-[#0B192C]">
            <dt>Total Paid</dt>
            <dd className="font-mono text-xl tabular-nums">{formatCurrency(order.total)}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-slate-100 pt-6">
          <Link
            to="/products"
            className="inline-flex h-11 items-center rounded-lg bg-[#0B192C] px-6 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
          >
            Continue Shopping
          </Link>
          <Link
            to="/orders"
            className="inline-flex h-11 items-center rounded-lg border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            View All Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
