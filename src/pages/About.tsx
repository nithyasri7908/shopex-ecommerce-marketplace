import { ArrowRight, Award, Globe2, Layers, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductImage } from '../components/ProductImage';

export default function About() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Our Philosophy
          </p>
          <h1
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B192C] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            A full-spectrum marketplace built around material honesty and transparent checkout.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            SHOPNEX brings together 16 retail departments—from smartphones, laptops, and tailored apparel to kitchenware, groceries, health essentials, books, and automotive gear—inside a fast, clutter-free shopping experience.
          </p>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Backed by Express server-side pricing validation, Razorpay HMAC-SHA256 payment verification, and Firebase Cloud Firestore persistence, every cart, wishlist, and order workflow mirrors production commerce architecture.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#0B192C] px-6 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
            >
              <span>Explore 112 Products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              Contact Our Team
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <ProductImage
              src="/src/assets/images/hero_shopnex_showcase_1797231696517.jpg"
              alt="SHOPNEX curated hardware, watch, and espresso machine studio display"
            />
          </div>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Layers className="h-6 w-6 text-blue-600" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B192C]">
            16 Departments
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            112 curated demo SKUs organized across specialized subcategories with full technical specs.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <ShieldCheck className="h-6 w-6 text-blue-600" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B192C]">
            Verified Payments
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Server-computed totals with Razorpay Standard Checkout and HMAC-SHA256 signature verification.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Award className="h-6 w-6 text-blue-600" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B192C]">
            2-Year Coverage
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Electronics and appliances include 2-year support coverage and 30-day return protection.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Globe2 className="h-6 w-6 text-blue-600" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B192C]">
            Cloud Sync &amp; RBAC
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Google Sign-In syncs carts, wishlists, and orders to Cloud Firestore alongside role-based admin controls.
          </p>
        </div>
      </div>
    </div>
  );
}
