import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../services/apiClient';
import type { Order } from '../types';
import { formatCurrency, formatOrderDate } from '../utils/format';

export default function PaymentSuccess() {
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
        // Ignore if not found
      }
    })();
    return () => {
      active = false;
    };
  }, [order, reference]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Payment Status: Successful
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B192C]">
          Payment Verified &amp; Order Confirmed
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your Razorpay signature was cryptographically verified on the server and your order is queued for dispatch.
        </p>

        {order && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-500">Order Reference</span>
              <span className="font-mono font-semibold text-slate-900">{order.reference}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-500">Payment Reference</span>
              <span className="font-mono text-xs font-semibold text-slate-800">
                {order.paymentReference}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-medium text-slate-900">{order.paymentMethodLabel}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-500">Placed On</span>
              <span className="text-slate-800">{formatOrderDate(order.createdAt)}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
              <span className="font-semibold text-slate-900">Amount Paid</span>
              <span className="font-mono text-lg font-bold text-[#0B192C] tabular-nums">
                {formatCurrency(order.total)}
              </span>
            </div>
            {order.isTestTransaction && (
              <p className="flex items-center gap-1.5 pt-1 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
                <span>Razorpay Test Mode transaction — no real funds were debited.</span>
              </p>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {order && (
            <Link
              to={`/order-confirmation/${order.reference}`}
              state={{ order }}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#0B192C] px-5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>View Full Order Receipt</span>
            </Link>
          )}
          <Link
            to="/orders"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <span>Track in Order History</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
