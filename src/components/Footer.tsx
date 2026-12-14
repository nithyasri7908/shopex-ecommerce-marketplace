import { Link } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';

export function Footer() {
  const { categories } = useCatalog();

  return (
    <footer className="border-t border-slate-200 bg-[#0B192C] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link
              to="/"
              className="font-display text-xl font-bold tracking-tight text-white"
            >
              SHOPNEX
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 max-w-xs">
              Multi-category marketplace spanning 16 departments from precision electronics and apparel to home, grocery, wellness, and mobility gear.
            </p>
            <p className="mt-4 text-xs text-slate-500">
              Demo marketplace catalog &amp; Razorpay Test Mode checkout simulation. No live charges are processed in test mode.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Top Departments</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {categories.slice(0, 8).map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/products?category=${category.id}`}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/categories"
                  className="font-medium text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Browse all {categories.length} categories
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Storefront</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/products" className="text-slate-400 hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/cart" className="text-slate-400 hover:text-white transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="text-slate-400 hover:text-white transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/orders" className="text-slate-400 hover:text-white transition-colors">
                  Order History
                </Link>
              </li>
              <li>
                <Link to="/profile" className="text-slate-400 hover:text-white transition-colors">
                  Customer Profile
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-slate-400 hover:text-white transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Company &amp; Support</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="text-slate-400 hover:text-white transition-colors">
                  About SHOPNEX
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-400 hover:text-white transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-slate-400 hover:text-white transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-slate-400 hover:text-white transition-colors">
                  Sign In / Register
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SHOPNEX Marketplace Platform. All rights reserved.</p>
          <p>Free express shipping on orders over $150 · Razorpay HMAC-SHA256 verified checkout</p>
        </div>
      </div>
    </footer>
  );
}
