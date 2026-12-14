import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductImage } from '../components/ProductImage';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { formatCurrency, getEffectivePrice } from '../utils/format';

export default function Wishlist() {
  const { wishlistProducts, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const handleMoveToCart = (productId: string, name: string) => {
    const added = addToCart(productId, 1);
    if (added) {
      removeFromWishlist(productId);
      showToast(`Moved ${name} to cart`);
    } else {
      showToast('This item is currently out of stock', 'error');
    }
  };

  if (wishlistProducts.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Heart className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-[#0B192C]">
          Your wishlist is empty
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Save products you want to compare or purchase later—your list stays persisted in this browser.
        </p>
        <Link
          to="/products"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          <span>Browse Products</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Saved Items
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B192C]">
            Wishlist ({wishlistProducts.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            clearWishlist();
            showToast('Cleared wishlist', 'info');
          }}
          className="text-sm font-medium text-rose-600 hover:text-rose-700 self-start sm:self-auto"
        >
          Clear Wishlist
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {wishlistProducts.map((product) => {
          const price = getEffectivePrice(product);
          const isOutOfStock = product.availability === 'Out of Stock';

          return (
            <article
              key={product.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <Link
                to={`/products/${product.slug}`}
                className="aspect-[4/3] w-full overflow-hidden bg-slate-100"
              >
                <ProductImage src={product.image} alt={product.name} />
              </Link>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    {product.category} · {product.availability}
                  </p>
                  <Link
                    to={`/products/${product.slug}`}
                    className="mt-1.5 block font-display text-base font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-2 font-mono text-base font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(price)}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => handleMoveToCart(product.id, product.name)}
                    className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                      isOutOfStock
                        ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                        : 'bg-[#0B192C] text-white hover:bg-blue-600'
                    }`}
                  >
                    <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{isOutOfStock ? 'Out of Stock' : 'Move to Cart'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      removeFromWishlist(product.id);
                      showToast(`Removed ${product.name} from wishlist`, 'info');
                    }}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-colors shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
