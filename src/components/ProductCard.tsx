import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import type { Product } from '../types';
import { formatCurrency, getDiscountPercent, getEffectivePrice } from '../utils/format';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const wishlisted = isInWishlist(product.id);
  const effectivePrice = getEffectivePrice(product);
  const discountPercent = getDiscountPercent(product.price, product.discountPrice);
  const isOutOfStock = product.availability === 'Out of Stock';

  const handleAddToCart = () => {
    const added = addToCart(product.id, 1);
    if (added) {
      showToast(`Added ${product.name} to cart`);
    } else {
      showToast('This item is currently out of stock', 'error');
    }
  };

  const handleToggleWishlist = () => {
    const nextState = toggleWishlist(product.id);
    showToast(
      nextState ? `Saved ${product.name} to wishlist` : `Removed ${product.name} from wishlist`,
      'info'
    );
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <Link
          to={`/products/${product.slug}`}
          className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
        >
          <ProductImage
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={wishlisted}
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            wishlisted
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-slate-200/90 bg-white/95 text-slate-700 hover:border-slate-300 hover:text-blue-600'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="truncate font-medium uppercase tracking-wider">{product.category}</span>
            <span
              className={`shrink-0 font-medium ${
                isOutOfStock
                  ? 'text-rose-600'
                  : product.availability === 'Low Stock'
                  ? 'text-amber-700'
                  : 'text-slate-600'
              }`}
            >
              {product.availability}
            </span>
          </div>

          <Link
            to={`/products/${product.slug}`}
            className="mt-1.5 block focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="font-display text-base font-semibold text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1 text-xs text-slate-500 line-clamp-1">
            {product.brand}
            {product.isDemoProduct ? ' · Demo Item' : ''}
          </p>

          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-slate-900 tabular-nums">{product.rating.toFixed(1)}</span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="tabular-nums text-slate-500">{product.reviewCount} reviews</span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
              {formatCurrency(effectivePrice)}
            </span>
            {discountPercent !== null && (
              <>
                <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                  {formatCurrency(product.price)}
                </span>
                <span className="text-xs font-semibold text-blue-600 tabular-nums">
                  Save {discountPercent}%
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className={`mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
              isOutOfStock
                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : 'bg-[#0B192C] text-white hover:bg-blue-600'
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
