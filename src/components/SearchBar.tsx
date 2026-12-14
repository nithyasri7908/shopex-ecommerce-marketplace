import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { formatCurrency, getEffectivePrice } from '../utils/format';
import { ProductImage } from './ProductImage';

interface SearchBarProps {
  value?: string;
  onChange?: (next: string) => void;
  placeholder?: string;
  compact?: boolean;
  onSubmitted?: () => void;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search 112 products, brands, categories...',
  compact = false,
  onSubmitted,
}: SearchBarProps) {
  const [internalQuery, setInternalQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { products, categories } = useCatalog();

  const isControlled = value !== undefined && onChange !== undefined;
  const currentValue = isControlled ? value : internalQuery;
  const trimmed = currentValue.trim().toLowerCase();

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const suggestions = useMemo(() => {
    if (trimmed.length < 2) return { products: [], categories: [] };
    const matchedProducts = products
      .filter((p) => {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.subcategory}`.toLowerCase();
        return hay.includes(trimmed);
      })
      .slice(0, 5);
    const matchedCategories = categories
      .filter((c) => c.name.toLowerCase().includes(trimmed))
      .slice(0, 3);
    return { products: matchedProducts, categories: matchedCategories };
  }, [trimmed, products, categories]);

  const hasSuggestions =
    trimmed.length >= 2 &&
    (suggestions.products.length > 0 || suggestions.categories.length > 0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    if (isControlled) {
      onChange(next);
    } else {
      setInternalQuery(next);
    }
    setOpen(true);
  };

  const handleClear = () => {
    if (isControlled) {
      onChange('');
    } else {
      setInternalQuery('');
    }
    setOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = currentValue.trim();
    if (!isControlled) {
      navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
    }
    setOpen(false);
    onSubmitted?.();
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex w-full items-center" role="search">
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={currentValue}
          onChange={handleChange}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
          placeholder={placeholder}
          aria-label="Search products"
          aria-expanded={open && hasSuggestions}
          autoComplete="off"
          className={`w-full rounded-lg border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
            compact ? 'h-9 pl-9 pr-8 text-sm' : 'h-11 pl-10 pr-10 text-sm'
          }`}
        />
        {currentValue && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search query"
            className="absolute right-2.5 flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {open && hasSuggestions && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          {suggestions.categories.length > 0 && (
            <div className="border-b border-slate-100 bg-slate-50/70 px-3 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Categories
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {suggestions.categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/products?category=${cat.id}`}
                    onClick={() => {
                      setOpen(false);
                      onSubmitted?.();
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-600 hover:text-blue-600"
                  >
                    <span>{cat.name}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {suggestions.products.length > 0 && (
            <ul className="divide-y divide-slate-100">
              {suggestions.products.map((product) => (
                <li key={product.id}>
                  <Link
                    to={`/products/${product.slug}`}
                    onClick={() => {
                      setOpen(false);
                      onSubmitted?.();
                    }}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 transition-colors"
                  >
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                      <ProductImage src={product.image} alt={product.name} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{product.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {product.brand} · {product.category}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums shrink-0">
                      {formatCurrency(getEffectivePrice(product))}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            className="flex w-full items-center justify-between border-t border-slate-100 bg-slate-50 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <span>See all results for &ldquo;{currentValue.trim()}&rdquo;</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
