import { useCallback, useRef, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CreditCard,
  Lock,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PaymentGatewayModal } from '../components/PaymentGatewayModal';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { apiClient, type CreatePaymentOrderResponse } from '../services/apiClient';
import type { PaymentMethodCode } from '../types';
import { formatCurrency } from '../utils/format';

const PAYMENT_OPTIONS: {
  code: PaymentMethodCode;
  title: string;
  subtitle: string;
  icon: typeof Smartphone;
}[] = [
  {
    code: 'upi',
    title: 'UPI Instant Payment',
    subtitle: 'Google Pay, PhonePe, Paytm UPI, BHIM',
    icon: Smartphone,
  },
  {
    code: 'debit_card',
    title: 'Debit Card',
    subtitle: 'Visa, Mastercard, RuPay · Tokenized Razorpay Checkout',
    icon: CreditCard,
  },
  {
    code: 'credit_card',
    title: 'Credit Card',
    subtitle: 'Visa, Mastercard, Amex · 3DS Verified Flow',
    icon: CreditCard,
  },
  {
    code: 'net_banking',
    title: 'Net Banking',
    subtitle: 'All major retail & corporate bank portals',
    icon: Building2,
  },
  {
    code: 'wallet',
    title: 'Digital Wallets',
    subtitle: 'PayZapp, Amazon Pay, PhonePe Wallet',
    icon: Wallet,
  },
];

export default function PaymentSelection() {
  const navigate = useNavigate();
  const { user, getIdToken, saveVerifiedOrder } = useAuth();
  const {
    items,
    entries,
    subtotal,
    discountTotal,
    shippingFee,
    total,
    pendingCheckout,
    setPendingCheckout,
    clearCart,
  } = useCart();
  const { refreshCatalog } = useCatalog();
  const { showToast } = useToast();

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodCode>(
    pendingCheckout?.paymentMethod || 'upi'
  );
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [activeIntent, setActiveIntent] = useState<CreatePaymentOrderResponse | null>(null);
  const idempotencyRef = useRef<string>(`chk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  if (!pendingCheckout?.shipping || items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-[#0B192C]">
          Shipping step required first
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Complete your shipping address before choosing a payment method.
        </p>
        <Link
          to={items.length > 0 ? '/checkout' : '/cart'}
          className="mt-6 inline-flex h-11 items-center rounded-lg bg-[#0B192C] px-6 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
        >
          {items.length > 0 ? 'Go to Shipping Form' : 'Return to Cart'}
        </Link>
      </div>
    );
  }

  const handleLaunchRazorpay = async () => {
    setCreatingOrder(true);
    try {
      const idToken = await getIdToken();
      const orderIntent = await apiClient.createPaymentOrder(
        {
          items: entries,
          shipping: pendingCheckout.shipping,
          paymentMethod: selectedMethod,
          idempotencyKey: idempotencyRef.current,
          demoUserId: user?.id,
        },
        idToken
      );

      setPendingCheckout({
        ...pendingCheckout,
        paymentMethod: selectedMethod,
        orderIntent,
      });
      setActiveIntent(orderIntent);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to start payment order.';
      showToast(msg, 'error');
    } finally {
      setCreatingOrder(false);
    }
  };

  const handleVerifyOutcome = useCallback(
    async ({
      outcome,
      razorpayPaymentId,
      razorpaySignature,
      failureReason,
    }: {
      outcome: 'success' | 'failed' | 'cancelled';
      razorpayPaymentId?: string;
      razorpaySignature?: string;
      failureReason?: string;
    }) => {
      if (!activeIntent) return;
      setVerifyingPayment(true);
      try {
        const idToken = await getIdToken();
        const res = await apiClient.verifyPayment(
          {
            razorpayOrderId: activeIntent.razorpayOrderId,
            razorpayPaymentId,
            razorpaySignature,
            outcome,
            failureReason,
          },
          idToken
        );

        await saveVerifiedOrder(res.order);
        setActiveIntent(null);

        if (res.verified) {
          clearCart();
          setPendingCheckout(null);
          void refreshCatalog();
          showToast(`Payment verified · Order ${res.order.reference}`);
          navigate(`/payment/success/${res.order.reference}`, {
            replace: true,
            state: { order: res.order },
          });
        } else {
          // Rotate idempotency key so user can cleanly retry with a fresh order intent
          idempotencyRef.current = `chk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
          setPendingCheckout({
            ...pendingCheckout,
            paymentMethod: selectedMethod,
            failureReason: failureReason || `Payment ${res.order.paymentStatus}`,
          });
          navigate('/payment/failure', {
            replace: true,
            state: { order: res.order, reason: failureReason },
          });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Payment verification failed.';
        setActiveIntent(null);
        showToast(msg, 'error');
        navigate('/payment/failure', {
          replace: true,
          state: { reason: msg },
        });
      } finally {
        setVerifyingPayment(false);
      }
    },
    [
      activeIntent,
      getIdToken,
      saveVerifiedOrder,
      clearCart,
      setPendingCheckout,
      refreshCatalog,
      showToast,
      navigate,
      pendingCheckout,
      selectedMethod,
    ]
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-slate-200 pb-6">
        <Link
          to="/checkout"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0B192C]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Edit Shipping Details</span>
        </Link>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B192C]">
          Step 2 · Payment Method
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Choose how you want to pay via Razorpay Standard Checkout. Totals are enforced server-side.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-3 lg:col-span-7">
          {PAYMENT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = selectedMethod === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => setSelectedMethod(opt.code)}
                className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-all ${
                  active
                    ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${
                    active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <p className="font-display text-base font-semibold text-slate-900">{opt.title}</p>
                  <p className="text-xs text-slate-500">{opt.subtitle}</p>
                </div>
                <span
                  className={`h-4 w-4 rounded-full border-2 ${
                    active ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                  }`}
                />
              </button>
            );
          })}

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
            <p className="font-semibold text-slate-900">Delivering to:</p>
            <p className="mt-1">
              {pendingCheckout.shipping.fullName} · {pendingCheckout.shipping.phone}
            </p>
            <p>
              {pendingCheckout.shipping.address}, {pendingCheckout.shipping.city},{' '}
              {pendingCheckout.shipping.state} {pendingCheckout.shipping.postalCode}
            </p>
          </div>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-[#0B192C]">Payment Summary</h2>

          <dl className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Items Subtotal</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatCurrency(subtotal)}
              </dd>
            </div>
            {discountTotal > 0 && (
              <div className="flex items-center justify-between">
                <dt className="text-emerald-700">Markdown Savings</dt>
                <dd className="font-mono font-semibold text-emerald-700 tabular-nums">
                  −{formatCurrency(discountTotal)}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Shipping</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-base font-semibold text-slate-900">Total Payable</span>
            <span className="font-mono text-2xl font-bold text-[#0B192C] tabular-nums">
              {formatCurrency(total)}
            </span>
          </div>

          <button
            type="button"
            disabled={creatingOrder || verifyingPayment}
            onClick={() => void handleLaunchRazorpay()}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0B192C] px-6 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-50 transition-colors"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>
              {creatingOrder
                ? 'Creating Razorpay Order...'
                : `Pay ${formatCurrency(total)} via Razorpay`}
            </span>
          </button>

          <p className="mt-3 text-center text-[11px] text-slate-500">
            Test Mode supported · Cryptographic HMAC-SHA256 verification on backend
          </p>
        </aside>
      </div>

      {activeIntent && (
        <PaymentGatewayModal
          isOpen={Boolean(activeIntent)}
          orderIntent={activeIntent}
          paymentMethod={selectedMethod}
          shipping={pendingCheckout.shipping}
          isSubmitting={verifyingPayment}
          onVerifyOutcome={handleVerifyOutcome}
        />
      )}
    </div>
  );
}
