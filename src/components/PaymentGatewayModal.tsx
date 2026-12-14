import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, ShieldCheck, X, XCircle } from 'lucide-react';
import type { CreatePaymentOrderResponse } from '../services/apiClient';
import type { PaymentMethodCode, ShippingDetails } from '../types';
import { formatCurrency } from '../utils/format';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

interface PaymentGatewayModalProps {
  isOpen: boolean;
  orderIntent: CreatePaymentOrderResponse;
  paymentMethod: PaymentMethodCode;
  shipping: ShippingDetails;
  isSubmitting: boolean;
  onVerifyOutcome: (params: {
    outcome: 'success' | 'failed' | 'cancelled';
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    failureReason?: string;
  }) => Promise<void>;
}

const METHOD_DISPLAY: Record<PaymentMethodCode, string> = {
  upi: 'UPI Instant Payment',
  debit_card: 'Debit Card',
  credit_card: 'Credit Card',
  net_banking: 'Net Banking',
  wallet: 'Digital Wallet',
};

function loadRazorpayCheckoutScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function PaymentGatewayModal({
  isOpen,
  orderIntent,
  paymentMethod,
  shipping,
  isSubmitting,
  onVerifyOutcome,
}: PaymentGatewayModalProps) {
  const [upiHandle, setUpiHandle] = useState('success@razorpay');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank (Test)');
  const [selectedWallet, setSelectedWallet] = useState('PayZapp Test Wallet');
  const [scriptLaunching, setScriptLaunching] = useState(false);

  useEffect(() => {
    if (!isOpen || orderIntent.mode !== 'razorpay_api') return;

    let mounted = true;
    setScriptLaunching(true);

    (async () => {
      const loaded = await loadRazorpayCheckoutScript();
      if (!mounted) return;
      setScriptLaunching(false);

      if (!loaded || !window.Razorpay) {
        return;
      }

      const rzp = new window.Razorpay({
        key: orderIntent.keyId,
        amount: orderIntent.amountCents,
        currency: orderIntent.currency,
        name: 'SHOPNEX Marketplace',
        description: `Order ${orderIntent.orderReference}`,
        order_id: orderIntent.razorpayOrderId,
        prefill: {
          name: shipping.fullName,
          email: shipping.email,
          contact: shipping.phone,
        },
        theme: {
          color: '#0B192C',
        },
        handler: (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          void onVerifyOutcome({
            outcome: 'success',
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
        },
        modal: {
          ondismiss: () => {
            void onVerifyOutcome({
              outcome: 'cancelled',
              failureReason: 'Customer dismissed Razorpay checkout modal.',
            });
          },
        },
      });

      rzp.on('payment.failed', (res) => {
        void onVerifyOutcome({
          outcome: 'failed',
          failureReason: res?.error?.description || 'Razorpay reported payment authorization failure.',
        });
      });

      rzp.open();
    })();

    return () => {
      mounted = false;
    };
  }, [isOpen, orderIntent, shipping, onVerifyOutcome]);

  if (!isOpen) return null;

  if (orderIntent.mode === 'razorpay_api') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xl">
          <ShieldCheck className="mx-auto h-10 w-10 text-blue-600" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
            Razorpay Checkout Active
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {scriptLaunching
              ? 'Loading official Razorpay payment window...'
              : 'Complete your payment in the Razorpay popup. Do not refresh this window.'}
          </p>
          <p className="mt-3 font-mono text-xs text-slate-500">
            Order: {orderIntent.orderReference} · {formatCurrency(orderIntent.total)}
          </p>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() =>
              void onVerifyOutcome({
                outcome: 'cancelled',
                failureReason: 'Customer cancelled payment from modal.',
              })
            }
            className="mt-6 h-10 w-full rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel Payment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rzp-sim-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Gateway Header */}
        <div className="flex items-center justify-between bg-[#0B192C] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-display text-sm font-bold">
              R
            </div>
            <div>
              <h2 id="rzp-sim-title" className="font-display text-base font-semibold">
                Razorpay Test Gateway
              </h2>
              <p className="text-xs text-slate-300">
                SHOPNEX · {orderIntent.orderReference}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() =>
              void onVerifyOutcome({
                outcome: 'cancelled',
                failureReason: 'Checkout cancelled in Razorpay test modal.',
              })
            }
            aria-label="Close payment gateway"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Amount & Test Notice */}
        <div className="border-b border-slate-100 bg-slate-50 px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {METHOD_DISPLAY[paymentMethod]}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">{shipping.email}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(orderIntent.total)}
            </p>
            <p className="text-[11px] font-semibold text-amber-700">
              TEST MODE · NO REAL CHARGE
            </p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {paymentMethod === 'upi' && (
            <div>
              <label htmlFor="upi-id" className="block text-xs font-semibold text-slate-700">
                Test UPI VPA Handle
              </label>
              <input
                id="upi-id"
                type="text"
                value={upiHandle}
                onChange={(e) => setUpiHandle(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Standard Razorpay test handle: <span className="font-mono">success@razorpay</span>
              </p>
            </div>
          )}

          {(paymentMethod === 'credit_card' || paymentMethod === 'debit_card') && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-xs text-slate-700 space-y-1.5">
              <p className="font-semibold text-slate-900">
                Tokenized Card Simulation (Zero Card Data Stored)
              </p>
              <p>
                For security compliance, SHOPNEX never collects or stores live card numbers or CVV values in test simulator mode. Use the test authorization controls below to verify server-side HMAC-SHA256 signing.
              </p>
            </div>
          )}

          {paymentMethod === 'net_banking' && (
            <div>
              <label htmlFor="test-bank" className="block text-xs font-semibold text-slate-700">
                Select Test Bank Portal
              </label>
              <select
                id="test-bank"
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option>HDFC Bank (Test)</option>
                <option>ICICI Bank (Test)</option>
                <option>State Bank of India (Test)</option>
                <option>Axis Bank (Test)</option>
              </select>
            </div>
          )}

          {paymentMethod === 'wallet' && (
            <div>
              <label htmlFor="test-wallet" className="block text-xs font-semibold text-slate-700">
                Select Test Digital Wallet
              </label>
              <select
                id="test-wallet"
                value={selectedWallet}
                onChange={(e) => setSelectedWallet(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option>PayZapp Test Wallet</option>
                <option>PhonePe Sandbox</option>
                <option>Amazon Pay Test</option>
              </select>
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 flex items-center gap-2">
            <Lock className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
            <span>
              Backend will compute authoritative totals and verify an HMAC-SHA256 signature for order{' '}
              <span className="font-mono text-slate-900">{orderIntent.razorpayOrderId}</span>.
            </span>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void onVerifyOutcome({ outcome: 'success' })}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0B192C] px-4 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-50 transition-colors"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {isSubmitting ? 'Verifying Signature...' : `Authorize Test Payment (${formatCurrency(orderIntent.total)})`}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  void onVerifyOutcome({
                    outcome: 'failed',
                    failureReason: 'Simulated bank decline / authentication timeout.',
                  })
                }
                className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 transition-colors"
              >
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Simulate Failure</span>
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  void onVerifyOutcome({
                    outcome: 'cancelled',
                    failureReason: 'Payment cancelled by customer.',
                  })
                }
                className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel Payment</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
