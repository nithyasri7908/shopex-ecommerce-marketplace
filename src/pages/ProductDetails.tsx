import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { formatCurrency, getDiscountPercent, getEffectivePrice } from '../utils/format';

export default function ProductDetails() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { products, getProductBySlug } = useCatalog();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  const product = useMemo(
    () => (slug ? getProductBySlug(slug) : undefined),
    [slug, getProductBySlug]
  );

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const list = [product.image, ...(product.gallery || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [product]);

  useEffect(() => {
    setQuantity(1);
    setSelectedImageIdx(0);
  }, [slug]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
      .slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Catalog Lookup
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#0B192C]">
          Product not found
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          The product you requested could not be located or may have been removed.
        </p>
        <Link
          to="/products"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-[#0B192C] px-6 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Products</span>
        </Link>
      </div>
    );
  }

  const effectivePrice = getEffectivePrice(product);
  const discountPercent = getDiscountPercent(product.price, product.discountPrice);
  const wishlisted = isInWishlist(product.id);
  const isOutOfStock = product.availability === 'Out of Stock';
  const maxStock = Math.max(product.stockCount, 1);

  const handleAddToCart = () => {
    const added = addToCart(product.id, quantity);
    if (added) {
      showToast(`Added ${quantity} × ${product.name} to cart`);
    } else {
      showToast('This item is currently out of stock', 'error');
    }
  };

  const handleBuyNow = () => {
    const added = addToCart(product.id, quantity);
    if (added) {
      navigate('/checkout');
    } else {
      showToast('This item is currently out of stock', 'error');
    }
  };

  const handleToggleWishlist = () => {
    const saved = toggleWishlist(product.id);
    showToast(
      saved ? `Saved ${product.name} to wishlist` : `Removed ${product.name} from wishlist`,
      'info'
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0B192C] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Products</span>
        </Link>
        <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-slate-900">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/products?category=${product.categorySlug}`} className="hover:text-slate-900">
            {product.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-800 font-medium">{product.name}</span>
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Sticky Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <ProductImage
              src={galleryImages[selectedImageIdx] || product.image}
              alt={product.name}
              eager
              className="h-full w-full object-cover"
            />
          </div>

          {galleryImages.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-[4/3] overflow-hidden rounded-xl border-2 bg-slate-100 transition-colors ${
                    selectedImageIdx === idx
                      ? 'border-blue-600'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <ProductImage src={imgUrl} alt={`${product.name} view ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Purchase Info */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-semibold uppercase tracking-wider text-blue-600">
                {product.category} · {product.subcategory} · {product.brand}
              </span>
              <span className="font-mono">
                SKU {product.sku}
                {product.isDemoProduct ? ' · Demo Product' : ''}
              </span>
            </div>

            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B192C] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span className="font-semibold text-slate-900 tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-slate-500 tabular-nums">
                  ({product.reviewCount} reviews)
                </span>
              </div>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <span
                className={`font-semibold ${
                  isOutOfStock
                    ? 'text-rose-600'
                    : product.availability === 'Low Stock'
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }`}
              >
                {product.availability}
                {product.stockCount > 0 ? ` (${product.stockCount} available)` : ''}
              </span>
            </div>

            <div className="mt-6 flex items-baseline gap-3 border-y border-slate-100 py-5">
              <span className="font-mono text-3xl font-bold text-[#0B192C] tabular-nums">
                {formatCurrency(effectivePrice)}
              </span>
              {discountPercent !== null && (
                <>
                  <span className="font-mono text-base text-slate-400 line-through tabular-nums">
                    {formatCurrency(product.price)}
                  </span>
                  <span className="text-sm font-semibold text-blue-600 tabular-nums">
                    Save {discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">
              {product.description}
            </p>

            <ul className="mt-5 space-y-2">
              {product.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <Check className="mt-0.5 h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>

            {/* Quantity + Action Buttons */}
            <div className="mt-7 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex h-12 items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-1 sm:w-36">
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-md text-slate-700 hover:bg-slate-200/70 disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={isOutOfStock || quantity >= maxStock}
                    onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-md text-slate-700 hover:bg-slate-200/70 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold transition-colors whitespace-nowrap ${
                    isOutOfStock
                      ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  aria-pressed={wishlisted}
                  className={`flex h-12 items-center justify-center gap-2 rounded-lg border px-5 text-sm font-semibold transition-colors whitespace-nowrap ${
                    wishlisted
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>{wishlisted ? 'Saved' : 'Wishlist'}</span>
                </button>
              </div>

              {!isOutOfStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0B192C] px-6 text-sm font-semibold text-white hover:bg-[#132743] transition-colors"
                >
                  <Zap className="h-4 w-4 text-blue-400" aria-hidden="true" />
                  <span>Buy Now · Proceed to Checkout</span>
                </button>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <Truck className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
                <span>Free express shipping on orders over $150</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
                <span>2-year warranty &amp; 30-day returns</span>
              </div>
            </div>

            <div className="mt-7 border-t border-slate-100 pt-6">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Specifications
              </h2>
              <dl className="mt-3 divide-y divide-slate-100 text-sm">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">{key}</dt>
                    <dd className="text-right font-medium text-slate-900 tabular-nums">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0B192C]">
                Related in {product.category}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Complementary picks from the same department.
              </p>
            </div>
            <Link
              to={`/products?category=${product.categorySlug}`}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              View all
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
