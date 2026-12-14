import { useState } from 'react';
import { ChevronDown, Heart, Menu, Search, ShieldCheck, ShoppingBag, User, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useWishlist } from '../context/WishlistContext';
import { SearchBar } from './SearchBar';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { isAuthenticated, isAdmin, user } = useAuth();
  const { categories } = useCatalog();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6 lg:gap-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-tight text-[#0B192C] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          SHOPNEX
        </Link>

        {/* Zone 2: Clean single-line navigation links + 16-Category Mega Menu */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5">
          {NAV_LINKS.slice(0, 2).map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                  isActive
                    ? 'border-blue-600 text-[#0B192C]'
                    : 'border-transparent text-slate-600 hover:text-[#0B192C]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}

          <div
            className="relative"
            onMouseEnter={() => setMegaMenuOpen(true)}
            onMouseLeave={() => setMegaMenuOpen(false)}
          >
            <NavLink
              to="/categories"
              className={({ isActive }) =>
                `inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                  isActive
                    ? 'border-blue-600 text-[#0B192C]'
                    : 'border-transparent text-slate-600 hover:text-[#0B192C]'
                }`
              }
            >
              <span>Categories</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </NavLink>

            {megaMenuOpen && (
              <div className="absolute left-0 top-full z-50 w-[680px] pt-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <p className="font-display text-sm font-semibold text-slate-900">
                      All {categories.length} Marketplace Departments
                    </p>
                    <Link
                      to="/categories"
                      onClick={() => setMegaMenuOpen(false)}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      View full directory
                    </Link>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-4">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/products?category=${cat.id}`}
                        onClick={() => setMegaMenuOpen(false)}
                        className="rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {NAV_LINKS.slice(2).map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                  isActive
                    ? 'border-blue-600 text-[#0B192C]'
                    : 'border-transparent text-slate-600 hover:text-[#0B192C]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}

          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `inline-flex items-center gap-1 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                  isActive
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-blue-600 hover:text-blue-700'
                }`
              }
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Admin</span>
            </NavLink>
          )}
        </nav>

        {/* Zone 3: Search + Utility Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden md:block w-56 xl:w-64">
            <SearchBar compact placeholder="Search catalog..." />
          </div>

          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label="Toggle search bar"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlistCount} saved items)`}
            className="relative flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0"
          >
            <Heart className="h-5 w-5" aria-hidden="true" />
            {wishlistCount > 0 && (
              <span className="font-mono text-xs font-semibold text-blue-600 tabular-nums">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to={isAuthenticated ? '/profile' : '/login'}
            aria-label={isAuthenticated ? `Account: ${user?.name}` : 'Sign in to account'}
            className="flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0B192C] transition-colors whitespace-nowrap shrink-0"
          >
            <User className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline max-w-[96px] truncate">
              {isAuthenticated ? user?.name.split(' ')[0] : 'Sign In'}
            </span>
          </Link>

          <Link
            to="/cart"
            aria-label={`Shopping cart (${itemCount} items)`}
            className="flex h-10 items-center gap-2 rounded-lg bg-[#0B192C] px-3.5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="font-mono text-xs tabular-nums">{itemCount}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Mobile Search */}
      {mobileSearchOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <SearchBar onSubmitted={() => setMobileSearchOpen(false)} />
        </div>
      )}

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="max-h-[80vh] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {[...NAV_LINKS, { to: '/categories', label: 'All 16 Categories' }].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex h-11 items-center rounded-lg px-3 text-sm font-medium ${
                    isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-blue-700 hover:bg-blue-50"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Admin Console</span>
              </NavLink>
            )}
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Shop Categories
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4 flex items-center justify-between gap-2">
            <Link
              to={isAuthenticated ? '/profile' : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-10 flex-1 items-center justify-center rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {isAuthenticated ? 'My Profile' : 'Sign In'}
            </Link>
            <Link
              to="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-10 flex-1 items-center justify-center rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Order History
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
