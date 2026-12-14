import { Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResolvedCartItem } from '../context/CartContext';
import { formatCurrency } from '../utils/format';
import { ProductImage } from './ProductImage';

interface CartItemProps {
  item: ResolvedCartItem;
  onUpdateQuantity: (productId: string, nextQty: number) => void;
  onRemove: (productId: string) => void;
}

export function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  const { product, quantity, unitPrice, lineSubtotal } = item;
  const maxStock = Math.max(product.stockCount, 1);

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex items-start gap-4">
        <Link
          to={`/products/${product.slug}`}
          className="h-24 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-100 border border-slate-100"
        >
          <ProductImage src={product.image} alt={product.name} />
        </Link>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {product.category} · {product.brand}
          </p>
          <Link
            to={`/products/${product.slug}`}
            className="mt-1 block font-display text-base font-semibold text-slate-900 hover:text-blue-600 transition-colors"
          >
            {product.name}
          </Link>
          <p className="mt-1 font-mono text-sm text-slate-600 tabular-nums">
            {formatCurrency(unitPrice)} each
          </p>
          <p className="mt-1 text-xs text-slate-500">
            SKU {product.sku} · {product.availability}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
        <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => onUpdateQuantity(product.id, quantity - 1)}
            aria-label={`Decrease quantity of ${product.name}`}
            className="flex h-10 w-10 items-center justify-center text-slate-700 hover:bg-slate-200/70 rounded-l-lg transition-colors"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span
            aria-label="Quantity"
            className="min-w-[2.5rem] text-center font-mono text-sm font-semibold text-slate-900 tabular-nums"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(product.id, quantity + 1)}
            disabled={quantity >= maxStock}
            aria-label={`Increase quantity of ${product.name}`}
            className="flex h-10 w-10 items-center justify-center text-slate-700 hover:bg-slate-200/70 disabled:opacity-40 disabled:cursor-not-allowed rounded-r-lg transition-colors"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-slate-500">Subtotal</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums">
              {formatCurrency(lineSubtotal)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRemove(product.id)}
            aria-label={`Remove ${product.name} from cart`}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
