import { ArrowLeft, RefreshCw, XCircle } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import type { Order } from '../types';

export default function PaymentFailure() {
  const location = useLocation();
  const { items } = useCart();
  const state = (location.state as { order?: Order; reason?: string } | null) || {};
  const statusLabel = state.order?.paymentStatus || 'Failed';
  const reason =
    state.reason ||
    'The payment authorization was declined or cancelled before signature verification completed.';

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <XCircle className="h-8 w-8" aria-hidden="true" />
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-rose-600">
          Payment Status: {statusLabel}
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B192C]">
          Payment Was Not Completed
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{reason}</p>

        {state.order && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-1.5">
            <p>
              Order Reference:{' '}
              <span className="font-mono font-semibold text-slate-900">
                {state.order.reference}
              </span>
            </p>
            <p>
              Payment Method: <span className="font-medium">{state.order.paymentMethodLabel}</span>
            </p>
            <p>Your cart items have been preserved so you can retry immediately.</p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to={items.length > 0 ? '/payment' : '/cart'}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry Payment</span>
          </Link>
          <Link
            to="/cart"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Cart</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
