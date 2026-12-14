import { ArrowRight, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductImage } from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatOrderDate } from '../utils/format';

export default function OrderHistory() {
  const { orders } = useAuth();

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Package className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-[#0B192C]">No orders yet</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your verified test orders and shipment timelines will appear here once you complete checkout.
        </p>
        <Link
          to="/products"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          <span>Explore Products</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Account Orders
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B192C]">
          Order History ({orders.length})
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Includes verified Razorpay Test Mode transactions and simulated fulfillment timelines.
        </p>
      </div>

      <div className="mt-8 space-y-6">
        {orders.map((order) => (
          <article
            key={order.id}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50 px-6 py-4">
              <div className="flex flex-wrap gap-6 text-xs">
                <div>
                  <p className="text-slate-500">Order Reference</p>
                  <p className="mt-0.5 font-mono font-semibold text-slate-900">
                    {order.reference}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Placed On</p>
                  <p className="mt-0.5 font-medium text-slate-900">
                    {formatOrderDate(order.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Payment</p>
                  <p
                    className={`mt-0.5 font-semibold ${
                      order.paymentStatus === 'Successful'
                        ? 'text-emerald-700'
                        : order.paymentStatus === 'Refunded'
                        ? 'text-amber-700'
                        : 'text-rose-600'
                    }`}
                  >
                    {order.paymentStatus} · {order.paymentMethodLabel}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Order Status</p>
                  <p className="mt-0.5 font-semibold text-blue-600">{order.status}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs text-slate-500">Total</p>
                  <p className="font-mono text-base font-bold text-[#0B192C] tabular-nums">
                    {formatCurrency(order.total)}
                  </p>
                </div>
                <Link
                  to={`/order-confirmation/${order.reference}`}
                  state={{ order }}
                  className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  View Receipt
                </Link>
              </div>
            </div>

            <div className="divide-y divide-slate-100 px-6">
              {order.items.map((item) => (
                <div key={item.productId} className="flex items-center gap-4 py-4">
                  <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-100">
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
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
