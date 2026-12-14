import { RotateCcw, Star } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

export interface ProductFiltersState {
  category: string;
  subcategory: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
  minRating: number;
  inStockOnly: boolean;
}

interface FilterSidebarProps {
  filters: ProductFiltersState;
  onChange: (next: ProductFiltersState) => void;
  onReset: () => void;
  totalMatching: number;
}

export function FilterSidebar({
  filters,
  onChange,
  onReset,
  totalMatching,
}: FilterSidebarProps) {
  const { categories, brands } = useCatalog();
  const activeCategory = categories.find((c) => c.id === filters.category);

  const hasActiveFilters =
    filters.category !== 'all' ||
    filters.subcategory !== 'all' ||
    filters.brand !== 'all' ||
    filters.minPrice !== '' ||
    filters.maxPrice !== '' ||
    filters.minRating > 0 ||
    filters.inStockOnly;

  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">Filters</h2>
          <p className="text-xs text-slate-500 tabular-nums">{totalMatching} matching items</p>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear all
          </button>
        )}
      </div>

      {/* Category (16 Categories) */}
      <div className="py-4 border-b border-slate-100">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Category ({categories.length})
        </h3>
        <div className="mt-3 max-h-60 overflow-y-auto pr-1 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onChange({ ...filters, category: 'all', subcategory: 'all' })}
            className={`flex h-9 shrink-0 items-center justify-between rounded-lg px-3 text-left text-sm font-medium transition-colors ${
              filters.category === 'all'
                ? 'bg-[#0B192C] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => {
            const active = filters.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onChange({ ...filters, category: cat.id, subcategory: 'all' })}
                className={`flex h-9 shrink-0 items-center justify-between rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#0B192C] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="truncate">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subcategory (contextual when category selected) */}
      {activeCategory && activeCategory.subcategories.length > 0 && (
        <div className="py-4 border-b border-slate-100">
          <label
            htmlFor="subcategory-filter"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Subcategory
          </label>
          <select
            id="subcategory-filter"
            value={filters.subcategory}
            onChange={(e) => onChange({ ...filters, subcategory: e.target.value })}
            className="mt-2.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            <option value="all">All in {activeCategory.name}</option>
            {activeCategory.subcategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Brand */}
      <div className="py-4 border-b border-slate-100">
        <label
          htmlFor="brand-filter"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          Brand
        </label>
        <select
          id="brand-filter"
          value={filters.brand}
          onChange={(e) => onChange({ ...filters, brand: e.target.value })}
          className="mt-2.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
        >
          <option value="all">All Brands ({brands.length})</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div className="py-4 border-b border-slate-100">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Price Range (USD)
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="min-price" className="block text-xs text-slate-500 mb-1">
              Min
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              placeholder="0"
              value={filters.minPrice}
              onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="block text-xs text-slate-500 mb-1">
              Max
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              placeholder="2500"
              value={filters.maxPrice}
              onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {[
            { label: 'Under $75', min: '', max: '75' },
            { label: '$75–$250', min: '75', max: '250' },
            { label: '$250+', min: '250', max: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                onChange({ ...filters, minPrice: preset.min, maxPrice: preset.max })
              }
              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-blue-600 hover:text-blue-600 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="py-4 border-b border-slate-100">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Minimum Rating
        </h3>
        <div className="mt-3 flex flex-col gap-1.5">
          {[
            { label: 'All Ratings', value: 0 },
            { label: '4.5 & Up', value: 4.5 },
            { label: '4.8 & Up', value: 4.8 },
          ].map((option) => {
            const active = filters.minRating === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onChange({ ...filters, minRating: option.value })}
                className={`flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-slate-700 hover:bg-slate-100 border border-transparent'
                }`}
              >
                {option.value > 0 && (
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                )}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability */}
      <div className="pt-4">
        <label className="flex cursor-pointer items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-700">In stock only</span>
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
        </label>
      </div>
    </aside>
  );
}
