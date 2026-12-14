import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck, ShoppingBag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ProductImage } from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { apiClient, type ServerPricingSummary } from '../services/apiClient';
import type { ShippingDetails } from '../types';
import { formatCurrency } from '../utils/format';

export default function Checkout() {
  const { user } = useAuth();
  const {
    items,
    entries,
    subtotal,
    discountTotal,
    shippingFee,
    total,
    pendingCheckout,
    setPendingCheckout,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState<ShippingDetails>({
    fullName: pendingCheckout?.shipping.fullName || user?.name || '',
    email: pendingCheckout?.shipping.email || user?.email || '',
    phone: pendingCheckout?.shipping.phone || user?.phone || '',
    address: pendingCheckout?.shipping.address || user?.address || '',
    city: pendingCheckout?.shipping.city || user?.city || '',
    state: pendingCheckout?.shipping.state || user?.state || '',
    postalCode: pendingCheckout?.shipping.postalCode || user?.postalCode || '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingDetails, string>>>({});
  const [serverPricing, setServerPricing] = useState<ServerPricingSummary | null>(null);
  const [pricingError, setPricingError] = useState('');

  useEffect(() => {
    if (items.length === 0) return;
    let active = true;
    (async () => {
      try {
        const res = await apiClient.calculateCheckout(entries);
        if (active) {
          setServerPricing(res.pricing);
          setPricingError('');
        }
      } catch (err) {
        if (active) {
          setPricingError(err instanceof Error ? err.message : '');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [items.length, entries]);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <ShoppingBag className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-[#0B192C]">
          No items ready for checkout
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Add products to your shopping bag before entering shipping details.
        </p>
        <Link
          to="/products"
          className="mt-8 inline-flex h-11 items-center rounded-lg bg-[#0B192C] px-6 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  const displaySubtotal = serverPricing?.subtotal ?? subtotal;
  const displayDiscount = serverPricing?.discountTotal ?? discountTotal;
  const displayShipping = serverPricing?.shippingFee ?? shippingFee;
  const displayTotal = serverPricing?.total ?? total;

  const validate = (): boolean => {
    const next: Partial<Record<keyof ShippingDetails, string>> = {};
    if (form.fullName.trim().length < 2) next.fullName = 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Please enter a valid phone number.';
    }
    if (form.address.trim().length < 5) {
      next.address = 'Please enter your street address.';
    }
    if (form.city.trim().length < 2) next.city = 'City is required.';
    if (form.state.trim().length < 2) next.state = 'State or province is required.';
    if (form.postalCode.trim().length < 3) {
      next.postalCode = 'Postal code is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (pricingError) {
      showToast(pricingError, 'error');
      return;
    }
    if (!validate()) {
      showToast('Please fix the highlighted shipping fields', 'error');
      return;
    }

    setPendingCheckout({
      shipping: {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: form.postalCode.trim(),
      },
      paymentMethod: pendingCheckout?.paymentMethod || 'upi',
    });

    navigate('/payment');
  };

  const updateField = (key: keyof ShippingDetails, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0B192C]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Cart</span>
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B192C]">
            Step 1 · Shipping Details
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Next step: select your Razorpay payment method (UPI, Cards, Net Banking, or Wallets).
          </p>
        </div>
      </div>

      <form
        onSubmit={handleContinueToPayment}
        noValidate
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
      >
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">
              Customer &amp; Delivery Address
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="chk-name" className="block text-sm font-medium text-slate-700">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Alex Morgan"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-sm font-medium text-slate-700">
                  Email Address *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="alex@example.com"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="chk-phone" className="block text-sm font-medium text-slate-700">
                  Phone Number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+1 (415) 555-0194"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-address" className="block text-sm font-medium text-slate-700">
                  Street Address *
                </label>
                <input
                  id="chk-address"
                  type="text"
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="420 Market Street, Suite 310"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-rose-600">{errors.address}</p>
                )}
              </div>

              <div>
                <label htmlFor="chk-city" className="block text-sm font-medium text-slate-700">
                  City *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="San Francisco"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city}</p>}
              </div>

              <div>
                <label htmlFor="chk-state" className="block text-sm font-medium text-slate-700">
                  State / Province *
                </label>
                <input
                  id="chk-state"
                  type="text"
                  value={form.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  placeholder="California"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.state && <p className="mt-1 text-xs text-rose-600">{errors.state}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-postal" className="block text-sm font-medium text-slate-700">
                  Postal Code *
                </label>
                <input
                  id="chk-postal"
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => updateField('postalCode', e.target.value)}
                  placeholder="94105"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.postalCode && (
                  <p className="mt-1 text-xs text-rose-600">{errors.postalCode}</p>
                )}
              </div>
            </div>
          </section>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">
              Server-Verified Summary
            </h2>
            <ShieldCheck className="h-5 w-5 text-blue-600" aria-hidden="true" />
          </div>

          {pricingError && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {pricingError}
            </div>
          )}

          <ul className="mt-5 divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.product.id} className="flex items-center gap-3.5 py-3">
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-100">
                  <ProductImage src={item.product.image} alt={item.product.name} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {item.product.name}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    Qty {item.quantity} × {formatCurrency(item.unitPrice)}
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(item.lineSubtotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatCurrency(displaySubtotal)}
              </dd>
            </div>
            {displayDiscount > 0 && (
              <div className="flex items-center justify-between">
                <dt className="text-emerald-700">Discount Savings</dt>
                <dd className="font-mono font-semibold text-emerald-700 tabular-nums">
                  −{formatCurrency(displayDiscount)}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Express Shipping</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                {displayShipping === 0 ? 'Free' : formatCurrency(displayShipping)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
            <span className="text-base font-semibold text-slate-900">Authoritative Total</span>
            <span className="font-mono text-2xl font-bold text-[#0B192C] tabular-nums">
              {formatCurrency(displayTotal)}
            </span>
          </div>

          <button
            type="submit"
            disabled={Boolean(pricingError)}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <span>Continue to Payment</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </aside>
      </form>
    </div>
  );
}
