import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategoryCard } from '../components/CategoryCard';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { CUSTOMER_REVIEWS } from '../data/reviews';

export default function Home() {
  const { preferences, updatePreferences } = useAuth();
  const { products, categories, featuredBrands } = useCatalog();
  const { showToast } = useToast();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');

  const dealsOfTheDay = useMemo(
    () => products.filter((p) => p.isDealOfTheDay || (p.discountPrice && p.discountPrice < p.price)).slice(0, 4),
    [products]
  );

  const trendingProducts = useMemo(
    () => products.filter((p) => p.isTrending).slice(0, 4),
    [products]
  );

  const bestSellingProducts = useMemo(
    () => products.filter((p) => p.isBestSeller).slice(0, 4),
    [products]
  );

  const recommendedProducts = useMemo(
    () => products.filter((p) => p.isRecommended).slice(0, 4),
    [products]
  );

  const newArrivals = useMemo(
    () => products.filter((p) => p.isNewArrival).slice(0, 4),
    [products]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const product of products) {
      counts[product.categorySlug] = (counts[product.categorySlug] ?? 0) + 1;
    }
    return counts;
  }, [products]);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    updatePreferences({ newsletterSubscribed: true });
    setNewsletterEmail('');
    showToast('Subscribed to SHOPNEX seasonal releases');
  };

  return (
    <div className="bg-slate-50">
      {/* Quick 16-Category Strip */}
      <div className="border-b border-slate-200 bg-[#0B192C] text-slate-200">
        <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto px-4 py-2.5 text-xs font-medium sm:px-6 lg:px-8">
          <Link
            to="/categories"
            className="inline-flex items-center gap-1 font-semibold text-white whitespace-nowrap shrink-0 hover:text-blue-400"
          >
            <span>All 16 Departments</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <span className="text-slate-600" aria-hidden="true">|</span>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.id}`}
              className="whitespace-nowrap shrink-0 text-slate-300 hover:text-white transition-colors"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Hero Banner */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
                Multi-Category Marketplace · 16 Departments
              </p>
              <h1
                className="mt-3 font-display text-4xl font-bold tracking-tight text-[#0B192C] sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                Everyday objects engineered to last.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600 max-w-lg">
                Discover {products.length} curated demo products spanning flagship electronics, computing, fashion, kitchen appliances, wellness, and daily essentials—backed by verified test checkout.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/products"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/products?discounted=true"
                  className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  Today&rsquo;s Deals
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="aspect-[16/9] h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                <ProductImage
                  src="/src/assets/images/hero_shopnex_showcase_1797231696517.jpg"
                  alt="SHOPNEX flagship headphones, brushed steel espresso maker, and minimalist watch"
                  eager
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column Promise Strip */}
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-100 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Free Shipping Over $150</p>
                <p className="text-xs text-slate-500">Tracked 2–4 day express delivery</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RotateCcw className="mt-0.5 h-5 w-5 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-900">30-Day Easy Returns</p>
                <p className="text-xs text-slate-500">Complimentary return labels</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Razorpay Verified Checkout</p>
                <p className="text-xs text-slate-500">HMAC-SHA256 Test Mode integration</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-900">{products.length} Demo SKUs</p>
                <p className="text-xs text-slate-500">Across {categories.length} departments</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Deals */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Limited Time Markdowns
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B192C] sm:text-3xl">
              Today&rsquo;s Deals
            </h2>
          </div>
          <Link
            to="/products?discounted=true"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            <span>All discounted items</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {dealsOfTheDay.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B192C] sm:text-3xl">
              Featured Departments
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore {categories.length} marketplace categories covering electronics, fashion, home, groceries, and mobility.
            </p>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            <span>View all {categories.length} categories</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.slice(0, 8).map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              productCount={categoryCounts[category.id] ?? 0}
            />
          ))}
        </div>

        {/* Remaining 8 Departments Compact Directory */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {categories.slice(8).map((category) => (
            <Link
              key={category.id}
              to={`/products?category=${category.id}`}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 hover:border-blue-600 transition-colors"
            >
              <span className="text-xs font-semibold text-slate-900 line-clamp-2">
                {category.name}
              </span>
              <span className="mt-2 font-mono text-[11px] text-slate-500 tabular-nums">
                {categoryCounts[category.id] ?? 0} SKUs
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Products */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B192C] sm:text-3xl">
              Trending Products
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Most requested releases across mobile, laptops, outerwear, and kitchen gear.
            </p>
          </div>
          <Link
            to="/products?sort=popularity"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            <span>Shop all products</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {trendingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Featured Brands Strip */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">
              Featured Marketplace Brands
            </h2>
            <Link
              to="/products"
              className="text-xs font-semibold text-blue-600 hover:underline whitespace-nowrap"
            >
              Filter by any brand
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {featuredBrands.map((brand) => (
              <Link
                key={brand}
                to={`/products?brand=${encodeURIComponent(brand)}`}
                className="flex h-14 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-center font-display text-sm font-semibold text-slate-800 hover:border-blue-600 hover:bg-blue-50/40 hover:text-blue-700 transition-colors"
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Discount Offers Banner */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl bg-[#0B192C] text-white">
          <div className="grid grid-cols-1 items-center gap-8 p-8 sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                Seasonal Savings Event
              </p>
              <h2
                className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                Save up to 25% across flagship audio, workstations, kitchenware, and athletic gear.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 max-w-xl">
                Every marked-down release qualifies for complimentary express shipping over $150 and instant Razorpay test checkout verification.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/products?discounted=true"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
                >
                  <span>View Discount Offers</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/products?category=mobiles-electronics"
                  className="inline-flex h-11 items-center rounded-lg border border-slate-600 px-5 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  Shop Electronics
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 p-5">
                <p className="font-mono text-2xl font-bold text-white tabular-nums">16</p>
                <p className="mt-1 text-xs text-slate-300">Specialized store departments</p>
              </div>
              <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 p-5">
                <p className="font-mono text-2xl font-bold text-white tabular-nums">{products.length}</p>
                <p className="mt-1 text-xs text-slate-300">Demo products ready to filter</p>
              </div>
              <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 p-5">
                <p className="font-mono text-2xl font-bold text-white tabular-nums">$150</p>
                <p className="mt-1 text-xs text-slate-300">Free express shipping threshold</p>
              </div>
              <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 p-5">
                <p className="font-mono text-2xl font-bold text-white tabular-nums">5 Modes</p>
                <p className="mt-1 text-xs text-slate-300">UPI, Cards, Net Banking, Wallets</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B192C] sm:text-3xl">
              Best Sellers
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Top-performing customer favorites with standout review scores.
            </p>
          </div>
          <Link
            to="/products?sort=rating-desc"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            <span>Browse top rated</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Recommended For You */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Curated Picks</span>
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B192C] sm:text-3xl">
              Recommended Products
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            <span>Explore catalog</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {recommendedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B192C] sm:text-3xl">
              New Arrivals
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Freshly added releases across hardware, fashion, home, and outdoor categories.
            </p>
          </div>
          <Link
            to="/products?sort=newest"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            <span>Sort by newest</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Customer Reviews + Newsletter */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B192C] sm:text-3xl">
              Verified Customer Reviews
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Feedback from customers who put SHOPNEX essentials through daily work and travel.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {CUSTOMER_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-700">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-6 border-t border-slate-200/80 pt-4">
                  <p className="text-sm font-semibold text-slate-900">{review.author}</p>
                  <p className="text-xs text-slate-500">
                    {review.role} · {review.location}
                  </p>
                  <p className="mt-1 text-xs font-medium text-blue-600">
                    {review.productName} · {review.date}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Newsletter Subscription */}
          <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <h3 className="font-display text-xl font-bold text-[#0B192C] sm:text-2xl">
                  Stay ahead of seasonal restocks
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Receive concise product release notes and member pricing—zero spam, unsubscribe anytime.
                </p>
              </div>
              <div className="lg:col-span-6">
                {preferences.newsletterSubscribed ? (
                  <div className="flex items-center justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50 px-5 py-4">
                    <div className="flex items-center gap-3 text-sm font-medium text-blue-900">
                      <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0" aria-hidden="true" />
                      <span>You are subscribed to SHOPNEX release updates.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => updatePreferences({ newsletterSubscribed: false })}
                      className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
                    >
                      Manage
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleNewsletterSubmit} noValidate>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        type="email"
                        value={newsletterEmail}
                        onChange={(e) => {
                          setNewsletterEmail(e.target.value);
                          if (newsletterError) setNewsletterError('');
                        }}
                        placeholder="you@company.com"
                        aria-label="Email address for newsletter"
                        className="h-11 flex-1 rounded-lg border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                      <button
                        type="submit"
                        className="h-11 rounded-lg bg-[#0B192C] px-6 text-sm font-semibold text-white hover:bg-blue-600 transition-colors whitespace-nowrap"
                      >
                        Subscribe
                      </button>
                    </div>
                    {newsletterError && (
                      <p className="mt-2 text-xs font-medium text-rose-600">{newsletterError}</p>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
