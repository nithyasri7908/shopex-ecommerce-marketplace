import { ArrowLeft, ArrowRight, ShoppingBag, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CartItem } from '../components/CartItem';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';

export default function Cart() {
  const {
    items,
    itemCount,
    subtotal,
    discountTotal,
    shippingFee,
    freeShippingThreshold,
    freeShippingRemaining,
    total,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { showToast } = useToast();

  const handleRemove = (productId: string, name: string) => {
    removeFromCart(productId);
    showToast(`Removed ${name} from cart`, 'info');
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <ShoppingBag className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-[#0B192C]">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Explore our 16 departments to add electronics, fashion, appliances, or daily essentials.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/products"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/wishlist"
            className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            View Wishlist
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Shopping Bag
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B192C]">
            Your Cart ({itemCount})
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0B192C]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Continue Shopping</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              clearCart();
              showToast('Cart cleared', 'info');
            }}
            className="text-sm font-medium text-rose-600 hover:text-rose-700"
          >
            Clear Cart
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <CartItem
              key={item.product.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={(id) => handleRemove(id, item.product.name)}
            />
          ))}
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-4 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-bold text-[#0B192C]">Order Summary</h2>

          <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
            <div className="flex items-center gap-2 font-medium text-slate-800">
              <Truck className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
              {freeShippingRemaining > 0 ? (
                <span>
                  Add <span className="font-mono font-semibold">{formatCurrency(freeShippingRemaining)}</span> more for free express shipping.
                </span>
              ) : (
                <span>You qualify for complimentary express shipping.</span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{
                  width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%`,
                }}
              />
            </div>
          </div>

          <dl className="mt-5 space-y-3 border-b border-slate-100 pb-5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Subtotal ({itemCount} items)</dt>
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

          <div className="mt-5 flex items-center justify-between">
            <span className="text-base font-semibold text-slate-900">Estimated Total</span>
            <span className="font-mono text-2xl font-bold text-[#0B192C] tabular-nums">
              {formatCurrency(total)}
            </span>
          </div>

          <Link
            to="/checkout"
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            to="/products"
            className="mt-3 flex h-10 w-full items-center justify-center rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
